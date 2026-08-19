import { GoogleGenAI } from '@google/genai';
import { store } from './store';

let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI | null {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

export async function askRouteWiseAi(userQuery: string, context?: { origin?: string; destination?: string }): Promise<string> {
  const ai = getAiClient();
  
  // Format current live transit status for grounding
  const activeIncidentsSummary = store.incidents
    .slice(0, 4)
    .map(i => `- ${i.incidentType} near ${i.locationName} (${i.status}): ${i.description}`)
    .join('\n');

  const liveContextPrompt = `
CURRENT ROUTEWISE TRANSIT GROUNDING DATA:
- Active Cities: Lagos (Live), Nairobi (Beta), Accra (Beta), Johannesburg (Preview).
- Common Transit Modes: Danfo (yellow minibus), Keke NAPEP (tricycle), BRT (high-capacity dedicated lane, Cowry card), LASWA Ferry, Shared Express Taxis, Walking.
- Known High-Traffic Concourse Pairs:
  * Ojota -> Yaba: ₦800–₦1,100 (54 min, Keke -> Danfo -> BRT)
  * Ikeja -> CMS Marina: ₦750–₦1,000 (48 min, Keke -> BRT)
  * Oshodi -> Lekki: ₦1,100–₦1,500 (52 min, Danfo -> Danfo / Shared cab)
  * Berger -> Victoria Island: ₦1,200–₦1,600 (65 min, BRT / Express Danfo)
- Active Incident/Disruption Reports:
${activeIncidentsSummary || 'No major active disruptions reported.'}
`;

  if (!ai) {
    // Graceful offline heuristic response when no API key is set
    return getHeuristicResponse(userQuery, context);
  }

  try {
    const systemInstruction = `
You are "RouteWise AI", the intelligent informal transportation, fare intelligence & public safety assistant for African urban transit.
You understand the real journey people take: walking to landmarks, boarding Kekes, transferring to Danfos, entering BRT terminals with Cowry smart cards, crossing footbridges, and negotiating informal fares.

Guidelines:
1. Always give practical, grounded, human transit instructions with local landmarks (underbridges, motor parks, major filling stations, bus stops).
2. For fares, always give realistic ranges (e.g. ₦800–₦1,100) with peak/off-peak explanations, never rigid fixed prices.
3. For safety questions, give clear, sensible guidance without generating undue panic (e.g., recommend well-lit loading bays, advise keeping phones zipped away on crowded ramps, remind commuters about the RouteWise SOS and USSD *384*768# backup).
4. If a route or area is unknown, state clearly: "I don't have enough verified transit data for this specific corridor yet." Never hallucinate impossible routes.
5. Keep your tone encouraging, urban-savvy, concise, and helpful.
`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: `${liveContextPrompt}\n\nUser Question: ${userQuery}`,
      config: {
        systemInstruction,
        temperature: 0.7,
      }
    });

    return response.text || 'I could not generate a route recommendation at this moment. Please try searching on the main map.';
  } catch (err) {
    console.error('Gemini API query error:', err);
    return getHeuristicResponse(userQuery, context);
  }
}

function getHeuristicResponse(query: string, context?: { origin?: string; destination?: string }): string {
  const q = query.toLowerCase();

  if (q.includes('ojota') && q.includes('yaba')) {
    return `For **Ojota → Yaba**, the recommended journey is:
1. **Walk to Ojota Underbridge** near the footbridge ramp.
2. Take a **Keke toward Anthony** (₦250–₦350, ~12 min).
3. Get down at **Anthony Bus Stop** and board a yellow **Danfo toward Oshodi** (₦300–₦450, ~16 min).
4. At **Oshodi**, enter Terminal 3 and tap your Cowry card for the **BRT direct to Yaba** (₦250–₦300, ~18 min).
5. Walk 250m into Sabo Tech Hub.

**Total Est. Fare:** ₦800–₦1,100  
**Travel Time:** ~54 min (2 transfers)  
**Safety Rating:** 🟢 Lower reported risk. Stay alert on pedestrian footbridges.`;
  }

  if (q.includes('1000') || q.includes('₦1000') || q.includes('budget') || q.includes('cheap')) {
    return `With a **₦1,000 budget**, you can easily travel between major Lagos Mainland hubs. For example, from Ojota to Yaba on a budget:
- Take the standard public bus along Ikorodu Road to Fadeyi (₦350–₦450).
- Transfer to a local Danfo into Yaba (₦250–₦300).
- **Total Cost:** ~₦600–₦750, leaving you with ₦250+ change!`;
  }

  if (q.includes('night') || q.includes('safe') || q.includes('alone')) {
    return `**Safety Advice for Night Commuting:**
- Prefer dedicated **BRT corridors** and well-lit terminals (like Oshodi Terminal 3, Maryland Mall, or Ojota BRT concourse).
- Keep bags zipped and in front of you on pedestrian footbridges.
- If you feel unsafe or experience misconduct, press the **SOS** button in the RouteWise app or dial **\*384\*768# → 6** from any mobile phone.`;
  }

  return `RouteWise transit intelligence is tracking routes across Lagos, Nairobi, and Accra.
For optimal travel:
- Search your origin and destination on the map.
- Check live **Fare Intelligence** ranges and community observations.
- If internet is slow or unavailable, dial **\*384\*768#** for instant offline USSD navigation!`;
}
