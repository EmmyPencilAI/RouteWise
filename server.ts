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
    const { origin, destination, preference, maxWalkingMeters, accessibleOnly } = req.body;
    const result = searchRoutes({
      origin: origin || 'Ojota',
      destination: destination || 'Yaba',
      preference: preference || 'balanced',
      maxWalkingMeters,
      accessibleOnly
    });
    res.json(result);
  });

  // 6. Fare Intelligence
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

  // 7. Incident & Threat Reports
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

  // 8. SOS Emergency System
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

  // 9. Telecom USSD Simulator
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

  // 10. Geospatial Analytics & H3 Grids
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

  // 11. Event Stream / Kafka inspector
  app.get('/api/events', (req, res) => {
    res.json({ events: store.eventStream });
  });

  // 12. Security Audit Logs
  app.get('/api/audit-logs', (req, res) => {
    res.json({ auditLogs: store.auditLogs });
  });

  // 13. RouteWise AI Assistant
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
