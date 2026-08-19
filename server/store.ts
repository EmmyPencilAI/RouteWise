import { 
  Landmark, 
  TransitStop, 
  IncidentReport, 
  DemandCell, 
  FareObservation, 
  SosEvent, 
  AuditLog, 
  RouteOption,
  TransportEvent,
  UserRole
} from '../src/types';
import { 
  INITIAL_LANDMARKS, 
  INITIAL_TRANSIT_STOPS, 
  INITIAL_INCIDENTS, 
  INITIAL_DEMAND_CELLS, 
  INITIAL_FARE_OBSERVATIONS, 
  INITIAL_SOS_EVENTS, 
  INITIAL_AUDIT_LOGS,
  DEMO_OJOTA_TO_YABA_ROUTES,
  DISRUPTION_ALTERNATIVE_ROUTE
} from '../src/data/seedData';

class TransitStore {
  landmarks: Landmark[] = [...INITIAL_LANDMARKS];
  stops: TransitStop[] = [...INITIAL_TRANSIT_STOPS];
  incidents: IncidentReport[] = [...INITIAL_INCIDENTS];
  demandCells: DemandCell[] = [...INITIAL_DEMAND_CELLS];
  fareObservations: FareObservation[] = [...INITIAL_FARE_OBSERVATIONS];
  sosEvents: SosEvent[] = [...INITIAL_SOS_EVENTS];
  auditLogs: AuditLog[] = [...INITIAL_AUDIT_LOGS];
  
  // Redis-like Cache Map
  cache: Map<string, { value: any; expiresAt: number }> = new Map();

  // Event Stream (Simulated Apache Kafka event log)
  eventStream: TransportEvent[] = [
    {
      id: 'evt-1',
      eventType: 'fare_reported',
      timestamp: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
      payload: { origin: 'Anthony', destination: 'Oshodi', mode: 'danfo', amount: 350 },
      source: 'commuter-web-app'
    },
    {
      id: 'evt-2',
      eventType: 'incident_reported',
      timestamp: new Date(Date.now() - 1000 * 60 * 8).toISOString(),
      payload: { category: 'transportation', location: 'Oshodi Terminal 2', type: 'Overcharging' },
      source: 'commuter-ussd'
    },
    {
      id: 'evt-3',
      eventType: 'sos_triggered',
      timestamp: new Date(Date.now() - 1000 * 60 * 4).toISOString(),
      payload: { emergencyId: 'sos-1042', location: 'Oshodi Overhead Bridge' },
      source: 'sos-quick-trigger'
    },
    {
      id: 'evt-4',
      eventType: 'demand_observed',
      timestamp: new Date(Date.now() - 1000 * 60 * 1).toISOString(),
      payload: { cellId: 'cell-cms', ratio: 2.1, waitingMin: 15 },
      source: 'h3-stream-aggregator'
    }
  ];

  constructor() {
    this.initCache();
  }

  initCache() {
    this.setCache('city:lagos:active_alerts', {
      count: this.incidents.length,
      criticalCount: this.incidents.filter(i => i.severity === 'high' || i.severity === 'critical').length
    }, 600000);
  }

  // Cache operations
  getCache(key: string) {
    const item = this.cache.get(key);
    if (!item) return null;
    if (Date.now() > item.expiresAt) {
      this.cache.delete(key);
      return null;
    }
    return item.value;
  }

  setCache(key: string, value: any, ttlMs: number = 300000) {
    this.cache.set(key, { value, expiresAt: Date.now() + ttlMs });
  }

  // Kafka Event Stream Dispatcher
  publishEvent(eventType: TransportEvent['eventType'], payload: Record<string, any>, source: string = 'api-gateway') {
    const event: TransportEvent = {
      id: `evt-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      eventType,
      timestamp: new Date().toISOString(),
      payload,
      source
    };
    this.eventStream.unshift(event);
    if (this.eventStream.length > 100) {
      this.eventStream.pop();
    }
    return event;
  }

  // Audit Logging
  addAuditLog(actor: string, role: UserRole, action: string, resource: string, reason: string, agency?: string, ipAddress?: string) {
    const log: AuditLog = {
      id: `audit-${Date.now()}`,
      timestamp: new Date().toISOString(),
      actor,
      role,
      agency,
      action,
      resource,
      reason,
      ipAddress: ipAddress || '127.0.0.1'
    };
    this.auditLogs.unshift(log);
    return log;
  }

  // Incident Operations
  addIncident(incidentData: Omit<IncidentReport, 'id' | 'timeReported' | 'upvotes' | 'corroborationsCount' | 'status'>) {
    const newIncident: IncidentReport = {
      ...incidentData,
      id: `inc-${Date.now()}`,
      timeReported: 'Just now',
      status: 'UNVERIFIED',
      upvotes: 1,
      corroborationsCount: 1,
    };
    this.incidents.unshift(newIncident);

    // Publish event
    this.publishEvent('incident_reported', {
      incidentId: newIncident.id,
      category: newIncident.category,
      type: newIncident.incidentType,
      location: newIncident.locationName
    }, 'incident-service');

    // Update risk in nearest demand cell
    this.recalculateCellRisks();

    return newIncident;
  }

  corroborateIncident(id: string) {
    const inc = this.incidents.find(i => i.id === id);
    if (!inc) return null;
    inc.upvotes += 1;
    inc.corroborationsCount += 1;
    if (inc.corroborationsCount >= 3 && inc.status === 'UNVERIFIED') {
      inc.status = 'CORROBORATED';
    }
    this.publishEvent('incident_reported', { incidentId: id, action: 'corroborated', count: inc.corroborationsCount });
    return inc;
  }

  verifyIncident(id: string, verifierName: string, role: UserRole) {
    const inc = this.incidents.find(i => i.id === id);
    if (!inc) return null;
    inc.status = 'VERIFIED';
    this.addAuditLog(verifierName, role, 'VERIFY_INCIDENT', `Incident ${id} (${inc.incidentType})`, 'Verified via official review / safety operator checks');
    this.publishEvent('route_disruption_reported', { incidentId: id, status: 'VERIFIED', location: inc.locationName });
    return inc;
  }

  resolveIncident(id: string, actorName: string, role: UserRole) {
    const inc = this.incidents.find(i => i.id === id);
    if (!inc) return null;
    inc.status = 'RESOLVED';
    this.addAuditLog(actorName, role, 'RESOLVE_INCIDENT', `Incident ${id}`, 'Incident cleared / conditions returned to normal');
    this.publishEvent('route_status_changed', { incidentId: id, status: 'RESOLVED' });
    this.recalculateCellRisks();
    return inc;
  }

  // Fare Operations
  addFareObservation(obs: Omit<FareObservation, 'id' | 'timestamp'>) {
    const newObs: FareObservation = {
      ...obs,
      id: `fare-obs-${Date.now()}`,
      timestamp: new Date().toISOString()
    };
    this.fareObservations.unshift(newObs);
    this.publishEvent('fare_reported', {
      origin: obs.origin,
      destination: obs.destination,
      mode: obs.mode,
      amountPaid: obs.amountPaid
    }, 'fare-community-engine');
    return newObs;
  }

  getFareAnalytics(origin: string, destination: string, mode?: string) {
    const matching = this.fareObservations.filter(f => 
      f.origin.toLowerCase().includes(origin.toLowerCase()) || 
      f.destination.toLowerCase().includes(destination.toLowerCase())
    );

    const amounts = matching.length > 0 ? matching.map(f => f.amountPaid) : [300, 350, 400, 450];
    const avg = Math.round(amounts.reduce((a, b) => a + b, 0) / amounts.length);
    const min = Math.min(...amounts);
    const max = Math.max(...amounts);

    return {
      origin,
      destination,
      mode: mode || 'Danfo / Multimodal',
      currentEstimate: `₦${min}–₦${max}`,
      averageFare: avg,
      sevenDayAverage: Math.round(avg * 0.96),
      thirtyDayAverage: Math.round(avg * 0.92),
      trendPercentage: 5.4,
      trendDirection: 'up' as const,
      confidence: amounts.length >= 3 ? 'High' : 'Medium',
      recentObservationsCount: matching.length || 4,
      isPeakAdjusted: true,
      lastUpdated: '12 minutes ago'
    };
  }

  // SOS Management
  createSos(userIdentifier: string, latitude: number, longitude: number, locationName: string, routeContext?: string, incidentCategory?: string) {
    const codeNum = Math.floor(1000 + Math.random() * 9000);
    const newSos: SosEvent = {
      id: `sos-${Date.now()}`,
      emergencyCode: `SOS-NG-${codeNum}`,
      status: 'ACTIVE',
      time: 'Just now',
      latitude: latitude || 6.5492,
      longitude: longitude || 3.3536,
      locationName: locationName || 'Oshodi Transport Terminal Concourse',
      routeContext: routeContext || 'Active commute',
      incidentCategory: incidentCategory || 'Immediate Threat / Security Risk',
      userIdentifier,
      trustedContactsAlerted: 2,
      agencyNotified: 'Lagos State Emergency Management Agency (LASEMA) & Rapid Response Squad (RRS)',
      notes: [
        `Emergency triggered at ${new Date().toLocaleTimeString()}`,
        'Automated dispatch SMS transmitted to 2 emergency contacts',
        'Secure token payload sent to RRS Command Dispatch'
      ]
    };
    this.sosEvents.unshift(newSos);
    this.addAuditLog('System Auto-Dispatcher', 'commuter', 'TRIGGER_SOS', newSos.emergencyCode, 'Commuter triggered SOS button', 'LASEMA/RRS');
    this.publishEvent('sos_triggered', { emergencyId: newSos.id, code: newSos.emergencyCode, location: newSos.locationName }, 'sos-engine');
    return newSos;
  }

  updateSosStatus(id: string, status: SosEvent['status'], actor: string, role: UserRole, responderNotes?: string, agency?: string) {
    const sos = this.sosEvents.find(s => s.id === id);
    if (!sos) return null;
    sos.status = status;
    if (responderNotes) {
      sos.responderNotes = responderNotes;
      sos.notes?.push(`[${status}] by ${actor}: ${responderNotes}`);
    }
    this.addAuditLog(actor, role, `SOS_${status}`, sos.emergencyCode, responderNotes || `Updated SOS status to ${status}`, agency || 'Emergency Agency');
    this.publishEvent('sos_triggered', { emergencyId: id, status, updatedBy: actor });
    return sos;
  }

  recalculateCellRisks() {
    this.demandCells = this.demandCells.map(cell => {
      const activeInCell = this.incidents.filter(i => 
        i.status !== 'RESOLVED' && 
        i.neighborhood.toLowerCase().includes(cell.name.split(' ')[0].toLowerCase())
      );
      let riskLevel: DemandCell['riskLevel'] = 'LOW';
      if (activeInCell.some(i => i.severity === 'critical')) riskLevel = 'CRITICAL';
      else if (activeInCell.some(i => i.severity === 'high')) riskLevel = 'ELEVATED';
      else if (activeInCell.length >= 2) riskLevel = 'MODERATE';

      return {
        ...cell,
        reportedIncidentsCount: activeInCell.length,
        riskLevel
      };
    });
  }
}

export const store = new TransitStore();
