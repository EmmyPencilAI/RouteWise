import React, { useState } from 'react';
import { 
  Sparkles, 
  Send, 
  X, 
  Zap,
} from 'lucide-react';
import { CityConfig } from '../types';

interface AiAssistantDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  currentCity?: CityConfig;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

export const AiAssistantDrawer: React.FC<AiAssistantDrawerProps> = ({
  isOpen,
  onClose,
  currentCity,
}) => {
  const cityName = currentCity?.name || 'Nigeria';
  const currencySymbol = currentCity?.currencySymbol || '₦';

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      sender: 'ai',
      text: `Hello. I am **RouteWise AI**, your multimodal transit intelligence guide for **${cityName}**.\n\nAsk me about local loading parks, minibus/keke routes, realistic corridor fare ranges, safe walkways, or alternative bypasses.`,
      timestamp: 'Just now',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSend = async (queryText?: string) => {
    const textToSend = queryText || input;
    if (!textToSend.trim()) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!queryText) setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/ai/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          query: textToSend,
          city: cityName,
          currency: currencySymbol
        }),
      });
      const data = await res.json();

      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: data.answer || 'I could not process that query. Please try searching on the main map.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch {
      // Fallback local intelligence response
      let fallbackText = `Here is the RouteWise intelligence for ${cityName}:\n\n`;
      if (textToSend.toLowerCase().includes('fare') || textToSend.toLowerCase().includes('cost') || textToSend.toLowerCase().includes('budget')) {
        fallbackText += `• **Tariff Estimate**: Standard transit in ${cityName} typically ranges between ${currencySymbol}300 to ${currencySymbol}800 depending on distance and peak congestion. Always carry smaller denominations.`;
      } else if (textToSend.toLowerCase().includes('safe') || textToSend.toLowerCase().includes('night')) {
        fallbackText += `• **Safety Intelligence**: Prefer well-illuminated major parks, formal transit terminals, and verified transit cooperatives. Check the RouteWise Safety Radar before departure.`;
      } else {
        fallbackText += `• **Routing Recommendation**: For ${textToSend}, take the main arterial corridor from the nearest concourse. Minibuses and tricycles operate regular departures from central motor parks.`;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `fallback-${Date.now()}`,
          sender: 'ai',
          text: fallbackText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const samplePrompts = currentCity?.sampleCorridors?.length
    ? [
        `How do I travel from ${currentCity.sampleCorridors[0].origin} to ${currentCity.sampleCorridors[0].destination}?`,
        `What is the typical fare on the ${currentCity.sampleCorridors[0].origin} corridor?`,
        `What are the safest transit terminals in ${cityName} at night?`,
        `Which transport modes are available in ${cityName}?`
      ]
    : [
        `How do I travel from Ojota to Yaba on a ₦1,000 budget?`,
        `What are the safest transit corridors to travel at night?`,
        `Where do I board Keke or Minibuses in ${cityName}?`,
        `How do regulated bus passes work across the city?`,
      ];

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white w-full max-w-md h-full shadow-[8px_0px_0px_#000] border-l-2 border-black flex flex-col animate-in slide-in-from-right duration-200">
        {/* Top Header */}
        <div className="bg-black text-white p-5 border-b-2 border-black flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-orange-600 text-white font-display font-black text-xs flex items-center justify-center border border-white">
              AI
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display text-sm font-black uppercase tracking-wider text-white">RouteWise AI</h3>
                <span className="text-[9px] font-mono font-bold bg-orange-600 text-white px-1.5 py-0.2">
                  {cityName}
                </span>
              </div>
              <p className="text-[10px] text-white/60 font-mono">Transit Grounded Reasoning</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 bg-white hover:bg-orange-500 text-black flex items-center justify-center border border-white transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 p-5 overflow-y-auto space-y-4 bg-[#FAFAFA]">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex gap-2.5 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {m.sender === 'ai' && (
                <div className="w-7 h-7 bg-orange-600 text-white font-mono text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5 border border-black">
                  RW
                </div>
              )}

              <div
                className={`max-w-[85%] p-3.5 text-xs font-sans leading-relaxed border-2 ${
                  m.sender === 'user'
                    ? 'bg-black text-white border-black shadow-[2px_2px_0px_#ea580c] font-medium'
                    : 'bg-white text-black border-black shadow-[3px_3px_0px_#000]'
                }`}
              >
                <div className="whitespace-pre-wrap">{m.text}</div>
                <div
                  className={`text-[9px] font-mono mt-1 text-right ${
                    m.sender === 'user' ? 'text-white/60' : 'text-black/40'
                  }`}
                >
                  {m.timestamp}
                </div>
              </div>

              {m.sender === 'user' && (
                <div className="w-7 h-7 bg-[#F4F4F4] text-black font-mono text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5 border border-black">
                  ME
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex gap-2 items-center text-xs font-mono text-black bg-white p-3 border-2 border-black shadow-[2px_2px_0px_#000] w-fit">
              <Sparkles className="w-3.5 h-3.5 text-orange-600 animate-spin" />
              <span>RouteWise AI is calculating multimodal reasoning for {cityName}...</span>
            </div>
          )}
        </div>

        {/* Suggested Quick Prompts */}
        <div className="p-3 border-t-2 border-black bg-white">
          <div className="text-[9px] font-mono font-black uppercase tracking-widest text-black/50 mb-1.5 flex items-center gap-1">
            <Zap className="w-3 h-3 text-orange-600" />
            <span>Suggested Inquiries ({cityName}):</span>
          </div>
          <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {samplePrompts.map((p, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(p)}
                className="px-2.5 py-1 bg-[#F4F4F4] hover:bg-orange-600 hover:text-white text-black text-[10px] font-mono font-bold uppercase whitespace-nowrap border border-black transition cursor-pointer"
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {/* Input Bar */}
        <div className="p-3 bg-white border-t-2 border-black flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder={`Ask about ${cityName} fares, bus stops, routes...`}
            className="flex-1 px-3 py-2.5 bg-[#FBFBFB] border-2 border-black font-sans text-xs font-bold text-black focus:bg-white focus:border-orange-600 focus:outline-hidden transition"
          />
          <button
            onClick={() => handleSend()}
            disabled={loading || !input.trim()}
            className="w-10 h-10 bg-orange-600 hover:bg-black disabled:opacity-30 text-white flex items-center justify-center border-2 border-black shadow-[2px_2px_0px_#000] transition cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
