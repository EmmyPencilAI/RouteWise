import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import { store } from './server/store';
import { searchRoutes } from './server/routingEngine';
import { handleUssdRequest } from './server/ussdEngine';
import { askRouteWiseAi } from './server/gemini';
import { CITIES } from './src/data/seedData';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API ROUTES (FIRST)

  // 1. Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', service: 'RouteWise Transit Engine', version: '1.0.0' });
  });

  // 2. Cities
  app.get('/api/cities', (req, res) => {
    res.json({ cities: CITIES });
  });

  // 3. Landmarks
  app.get('/api/landmarks', (req, res) => {
    const { city } = req.query;
    let list = store.landmarks;
    if (city && typeof city === 'string') {
      list = list.filter(l => l.city.toLowerCase() === city.toLowerCase());
    }
    res.json({ landmarks: list });
  });

  // 4. Transit Stops
  app.get('/api/stops', (req, res) => {
    const { city } = req.query;
    let list = store.stops;
    if (city && typeof city === 'string') {
      list = list.filter(s => s.city.toLowerCase() === city.toLowerCase());
    }
    res.json({ stops: list });
  });

  // 5. Route Search
  app.post('/api/routes/search', (req, res) => {
    const { origin, destination, preference, maxWalkingMeters, accessibleOnly, cityId } = req.body;
    const result = searchRoutes({
      origin: origin || 'Ojota',
      destination: destination || 'Yaba',
      preference: preference || 'balanced',
      maxWalkingMeters,
      accessibleOnly,
      cityId
    });
    res.json(result);
  });

  // 6. Community System & Feed
  app.get('/api/community/posts', (req, res) => {
    const { category, cityId, verifiedOnly } = req.query;
    const posts = store.getCommunityPosts({
      category: category as string,
      cityId: cityId as string,
      verifiedOnly: verifiedOnly === 'true'
    });
    res.json({ posts });
  });

  app.post('/api/community/posts', (req, res) => {
    const { category, text, origin, destination, locationName, cityId, cityName, transportMode, reportedFare, currencySymbol, isAnonymous, evidencePhotoUrl } = req.body;
    if (!text || !category) {
      return res.status(400).json({ error: 'Category and text are required' });
    }
    const newPost = store.addCommunityPost({
      category,
      text,
      origin,
      destination,
      locationName,
      cityId,
      cityName,
      transportMode,
      reportedFare: reportedFare ? Number(reportedFare) : undefined,
      currencySymbol,
      isAnonymous,
      evidencePhotoUrl
    });
    res.json({ success: true, post: newPost });
  });

  app.post('/api/community/posts/:id/star', (req, res) => {
    const updated = store.starPost(req.params.id);
    if (!updated) return res.status(404).json({ error: 'Post not found' });
    res.json({ success: true, post: updated });
  });

  app.post('/api/community/posts/:id/confirm', (req, res) => {
    const updated = store.confirmPost(req.params.id);
    if (!updated) return res.status(404).json({ error: 'Post not found' });
    res.json({ success: true, post: updated });
  });

  app.post('/api/community/posts/:id/dispute', (req, res) => {
    const updated = store.disputePost(req.params.id);
    if (!updated) return res.status(404).json({ error: 'Post not found' });
    res.json({ success: true, post: updated });
  });

  app.post('/api/community/posts/:id/comments', (req, res) => {
    const { text, isAnonymous } = req.body;
    if (!text) return res.status(400).json({ error: 'Comment text is required' });
    const comment = store.addComment(req.params.id, text, isAnonymous);
    if (!comment) return res.status(404).json({ error: 'Post not found' });
    res.json({ success: true, comment });
  });

  // AI Unstructured Text Extractor for Community Posts
  app.post('/api/ai/extract-post', (req, res) => {
    const { rawText, currentCity } = req.body;
    if (!rawText) return res.status(400).json({ error: 'rawText is required' });

    const lower = rawText.toLowerCase();
    
    // Heuristic rule-based extraction
    let transport_mode: string | undefined;
    if (lower.includes('danfo') || lower.includes('bus') || lower.includes('micra')) transport_mode = 'danfo';
    else if (lower.includes('keke') || lower.includes('tricycle') || lower.includes('marwa')) transport_mode = 'keke';
    else if (lower.includes('brt')) transport_mode = 'brt';
    else if (lower.includes('taxi') || lower.includes('cab') || lower.includes('along')) transport_mode = 'taxi';
    else if (lower.includes('okada') || lower.includes('bike') || lower.includes('achaba')) transport_mode = 'motorcycle';
    else if (lower.includes('ferry') || lower.includes('boat')) transport_mode = 'ferry';

    // Fare extraction
    let fare: number | undefined;
    const fareMatch = rawText.match(/₦\s?(\d+)|(\d+)\s?(naira|k)/i) || rawText.match(/\b(\d{3,4})\b/);
    if (fareMatch) {
      fare = parseInt(fareMatch[1] || fareMatch[2] || fareMatch[0], 10);
      if (fareMatch[3] && fareMatch[3].toLowerCase() === 'k') fare *= 1000;
    }

    // Origin -> Destination pattern
    let origin: string | undefined;
    let destination: string | undefined;
    const toMatch = rawText.match(/from\s+([A-Za-z0-9\s]+?)\s+to\s+([A-Za-z0-9\s,.]+)/i) ||
                   rawText.match(/([A-Za-z0-9]+)\s*(?:to|->|→)\s*([A-Za-z0-9\s]+)/i);
    if (toMatch) {
      origin = toMatch[1].trim();
      destination = toMatch[2].trim().replace(/[.,!].*$/, '');
    }

    // Traffic status
    let traffic_status: string | undefined;
    if (lower.includes('heavy') || lower.includes('crazy') || lower.includes('gridlock') || lower.includes('standstill')) {
      traffic_status = 'heavy';
    } else if (lower.includes('clear') || lower.includes('smooth') || lower.includes('free')) {
      traffic_status = 'smooth';
    }

    // Category detection
    let category = 'transport';
    if (fare) category = 'fare';
    else if (traffic_status || lower.includes('traffic') || lower.includes('jam')) category = 'traffic';
    else if (lower.includes('safe') || lower.includes('light') || lower.includes('thief') || lower.includes('robbery')) category = 'safety';
    else if (lower.includes('flood') || lower.includes('pothole') || lower.includes('road')) category = 'road';
    else if (lower.includes('strike') || lower.includes('closed') || lower.includes('divert')) category = 'disruption';

    res.json({
      extracted: {
        category,
        transport_mode: transport_mode || 'danfo',
        origin: origin || (currentCity ? `${currentCity} Central` : 'Origin'),
        destination: destination || 'Destination',
        fare,
        traffic_status,
        confidence: fare && origin && destination ? 0.9 : 0.7
      }
    });
  });

  // 7. User Reputation & Badges
  app.get('/api/reputation', (req, res) => {
    res.json({ reputation: store.userReputation });
  });

  // 8. Saved Routes
  app.get('/api/saved-routes', (req, res) => {
    res.json({ savedRoutes: store.getSavedRoutes() });
  });

  app.post('/api/saved-routes', (req, res) => {
    const { label, origin, destination, cityName, preferredMode, typicalFare, typicalMinutes } = req.body;
    if (!origin || !destination) {
      return res.status(400).json({ error: 'Origin and destination are required' });
    }
    const newRoute = store.addSavedRoute({
      label: label || `${origin} → ${destination}`,
      origin,
      destination,
      cityName: cityName || 'Lagos',
      preferredMode,
      typicalFare: Number(typicalFare) || 500,
      typicalMinutes: Number(typicalMinutes) || 45,
      currentTrafficStatus: 'smooth',
      activeDisruptionsCount: 0,
      fareTrend: 0
    });
    res.json({ success: true, savedRoute: newRoute });
  });

  app.delete('/api/saved-routes/:id', (req, res) => {
    store.deleteSavedRoute(req.params.id);
    res.json({ success: true });
  });

  // 9. Daily Briefing
  app.get('/api/daily-briefing', (req, res) => {
    const cityName = (req.query.city as string) || 'Lagos';
    const briefing = store.getDailyBriefing(cityName);
    res.json({ briefing });
  });

  // 10. Post Trip Feedback
  app.post('/api/trips/feedback', (req, res) => {
    const { tripId, routeId, origin, destination, instructionsAccurate, fareAccurate, actualFarePaid, notes } = req.body;
    const feedback = store.submitTripFeedback({
      tripId: tripId || `trip-${Date.now()}`,
      routeId: routeId || 'route-opt-1',
      origin: origin || 'Ojota',
      destination: destination || 'Yaba',
      instructionsAccurate: instructionsAccurate || 'yes',
      fareAccurate: fareAccurate || 'exact',
      actualFarePaid: actualFarePaid ? Number(actualFarePaid) : undefined,
      notes,
      timestamp: new Date().toISOString()
    });
    res.json({ success: true, feedback, reputationEarned: '+1 Star' });
  });

  // 11. Transport Mode Availability
  app.get('/api/transport/availability', (req, res) => {
    const cityId = (req.query.cityId as string) || 'lagos';
    const availability = store.getModeAvailability(cityId);
    res.json({ availability });
  });

  // 12. Fare Intelligence
  app.get('/api/fares/analytics', (req, res) => {
    const origin = (req.query.origin as string) || 'Ojota';
    const destination = (req.query.destination as string) || 'Yaba';
    const mode = (req.query.mode as string) || 'Multimodal';
    const analytics = store.getFareAnalytics(origin, destination, mode);
    res.json({ analytics });
  });

  app.get('/api/fares/observations', (req, res) => {
    res.json({ observations: store.fareObservations });
  });

  app.post('/api/fares/report', (req, res) => {
    const { origin, destination, mode, amountPaid, timeOfDay, notes, isPeak, reporterAnonymous } = req.body;
    if (!origin || !destination || !amountPaid) {
      return res.status(400).json({ error: 'Origin, destination, and amount are required' });
    }
    const newObs = store.addFareObservation({
      origin,
      destination,
      mode: mode || 'danfo',
      amountPaid: Number(amountPaid),
      timeOfDay: timeOfDay || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      notes,
      isPeak: isPeak ?? true,
      reporterAnonymous: reporterAnonymous ?? true,
    });
    res.json({ success: true, observation: newObs });
  });

  // 13. Incident & Threat Reports
  app.get('/api/incidents', (req, res) => {
    const { status, category } = req.query;
    let list = store.incidents;
    if (status && typeof status === 'string') {
      list = list.filter(i => i.status === status);
    }
    if (category && typeof category === 'string') {
      list = list.filter(i => i.category === category);
    }
    res.json({ incidents: list });
  });

  app.post('/api/incidents', (req, res) => {
    const { category, incidentType, locationName, neighborhood, latitude, longitude, transportMode, description, severity, isAnonymous } = req.body;
    if (!incidentType || !locationName) {
      return res.status(400).json({ error: 'Incident type and location are required' });
    }
    const newIncident = store.addIncident({
      category: category || 'security',
      incidentType,
      locationName,
      neighborhood: neighborhood || locationName.split(' ')[0],
      latitude: Number(latitude) || 6.5492,
      longitude: Number(longitude) || 3.3536,
      transportMode: transportMode || 'danfo',
      description: description || 'User reported transportation incident',
      severity: severity || 'medium',
      isAnonymous: isAnonymous ?? true,
    });
    res.json({ success: true, incident: newIncident });
  });

  app.post('/api/incidents/:id/corroborate', (req, res) => {
    const updated = store.corroborateIncident(req.params.id);
    if (!updated) return res.status(404).json({ error: 'Incident not found' });
    res.json({ success: true, incident: updated });
  });

  app.post('/api/incidents/:id/verify', (req, res) => {
    const { verifierName, role } = req.body;
    const updated = store.verifyIncident(req.params.id, verifierName || 'Safety Operator', role || 'safety_moderator');
    if (!updated) return res.status(404).json({ error: 'Incident not found' });
    res.json({ success: true, incident: updated });
  });

  app.post('/api/incidents/:id/resolve', (req, res) => {
    const { actorName, role } = req.body;
    const updated = store.resolveIncident(req.params.id, actorName || 'Transit Admin', role || 'admin');
    if (!updated) return res.status(404).json({ error: 'Incident not found' });
    res.json({ success: true, incident: updated });
  });

  // 14. SOS Emergency System
  app.get('/api/sos', (req, res) => {
    res.json({ sosEvents: store.sosEvents });
  });

  app.post('/api/sos', (req, res) => {
    const { userIdentifier, latitude, longitude, locationName, routeContext, incidentCategory } = req.body;
    const sos = store.createSos(
      userIdentifier || 'Mobile Commuter (Authenticated)',
      Number(latitude) || 6.5492,
      Number(longitude) || 3.3536,
      locationName || 'Oshodi Transport Concourse',
      routeContext,
      incidentCategory
    );
    res.json({ success: true, sosEvent: sos });
  });

  app.post('/api/sos/:id/status', (req, res) => {
    const { status, actor, role, responderNotes, agency } = req.body;
    const updated = store.updateSosStatus(
      req.params.id,
      status,
      actor || 'Agency Dispatcher',
      role || 'agency',
      responderNotes,
      agency
    );
    if (!updated) return res.status(404).json({ error: 'SOS Event not found' });
    res.json({ success: true, sosEvent: updated });
  });

  // 15. Telecom USSD Simulator
  app.post('/api/ussd', (req, res) => {
    const { sessionId, phoneNumber, text } = req.body;
    const sId = sessionId || `ussd-session-${Date.now()}`;
    const pNumber = phoneNumber || '+2348031234567';
    const ussdResult = handleUssdRequest(sId, pNumber, text || '');
    res.json({
      sessionId: sId,
      response: ussdResult.response,
      shouldClose: ussdResult.shouldClose,
      actionTaken: ussdResult.actionTaken
    });
  });

  // 16. Geospatial Analytics & H3 Grids
  app.get('/api/analytics/grid', (req, res) => {
    res.json({
      demandCells: store.demandCells,
      summary: {
        totalActiveVehicles: store.demandCells.reduce((acc, c) => acc + c.activeVehicles, 0),
        averageWaitMin: 9,
        highDemandAreas: store.demandCells.filter(c => c.demandLevel === 'High' || c.demandLevel === 'Surge').map(c => c.name),
        activeEmergencies: store.sosEvents.filter(s => s.status === 'ACTIVE').length
      }
    });
  });

  // 17. Event Stream / Kafka inspector
  app.get('/api/events', (req, res) => {
    res.json({ events: store.eventStream });
  });

  // 18. Security Audit Logs
  app.get('/api/audit-logs', (req, res) => {
    res.json({ auditLogs: store.auditLogs });
  });

  // 19. RouteWise AI Assistant
  app.post('/api/ai/assistant', async (req, res) => {
    const { query, context } = req.body;
    if (!query) {
      return res.status(400).json({ error: 'Query is required' });
    }
    const answer = await askRouteWiseAi(query, context);
    res.json({ answer });
  });

  // VITE MIDDLEWARE SETUP
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`RouteWise Full-Stack Server active on http://0.0.0.0:${PORT}`);
  });
}

startServer();
