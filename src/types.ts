export type TransportMode = 
  | 'walking'
  | 'danfo'
  | 'keke'
  | 'brt'
  | 'bus'
  | 'minibus'
  | 'taxi'
  | 'motorcycle'
  | 'train'
  | 'ferry';

export type TravelPreference = 
  | 'balanced'
  | 'fastest'
  | 'cheapest'
  | 'safer'
  | 'fewer_transfers'
  | 'less_walking'
  | 'accessible';

export type RiskLevel = 'LOW' | 'MODERATE' | 'ELEVATED' | 'CRITICAL';

export type ReportStatus = 'UNVERIFIED' | 'CORROBORATED' | 'VERIFIED' | 'RESOLVED';

export type IncidentCategory = 'security' | 'transportation' | 'road' | 'disruption';

export type UserRole = 
  | 'commuter'
  | 'operator'
  | 'admin'
  | 'safety_moderator'
  | 'agency'
  | 'super_admin';

export interface Landmark {
  id: string;
  name: string;
  category: 'terminal' | 'bus_stop' | 'market' | 'bridge' | 'junction' | 'institution' | 'jetty' | 'station';
  latitude: number;
  longitude: number;
  city: string;
  neighborhood: string;
  description: string;
  localTips: string;
  alternativeNames: string[];
  active: boolean;
  verified: boolean;
}

export interface TransitStop {
  id: string;
  name: string;
  code: string;
  city: string;
  neighborhood: string;
  latitude: number;
  longitude: number;
  modes: TransportMode[];
  isTransferHub: boolean;
  accessible: boolean;
  lightingScore: number; // 1-5
  policePostNearby: boolean;
  activeDisruptionsCount: number;
}

export interface RouteSegment {
  id: string;
  mode: TransportMode;
  originName: string;
  originCoord: [number, number]; // [lat, lng]
  destinationName: string;
  destinationCoord: [number, number];
  boardingPoint: string;
  dropoffPoint: string;
  estimatedMinutes: number;
  minFare: number;
  maxFare: number;
  averageFare: number;
  humanInstruction: string;
  localTips: string;
  confidenceScore: 'Low' | 'Medium' | 'High';
  safetyScore: number; // 0-100 (higher = safer)
  frequencyMin: number;
  pathPolyline: [number, number][];
}

export interface RouteOption {
  id: string;
  title: string;
  priorityType: TravelPreference;
  origin: string;
  destination: string;
  totalMinutes: number;
  minFare: number;
  maxFare: number;
  averageFare: number;
  currency: string;
  transferCount: number;
  walkingDistanceMeters: number;
  safetyScore: number; // 0-100
  riskLevel: RiskLevel;
  riskReason?: string;
  modes: TransportMode[];
  segments: RouteSegment[];
  activeDisruptions: string[];
  recommendedTag?: string;
}

export interface FareObservation {
  id: string;
  routeSegmentId?: string;
  origin: string;
  destination: string;
  mode: TransportMode;
  amountPaid: number;
  timeOfDay: string;
  timestamp: string;
  notes?: string;
  isPeak: boolean;
  reporterAnonymous: boolean;
}

export interface IncidentReport {
  id: string;
  category: IncidentCategory;
  incidentType: string;
  locationName: string;
  latitude: number;
  longitude: number;
  neighborhood: string;
  transportMode?: TransportMode;
  timeReported: string;
  description: string;
  status: ReportStatus;
  upvotes: number;
  corroborationsCount: number;
  isAnonymous: boolean;
  photoUrl?: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  impactOnTransit?: string;
}

export type SosStatus = 'ACTIVE' | 'ACKNOWLEDGED' | 'DISPATCHED' | 'RESOLVED';

export interface KafkaEvent {
  eventId: string;
  topic: string;
  eventType: string;
  timestamp: string;
  payload: Record<string, any>;
  latencyMs?: number;
}

export interface SosEvent {
  id: string;
  emergencyCode: string;
  status: 'ACTIVE' | 'ACKNOWLEDGED' | 'DISPATCHED' | 'RESOLVED';
  time: string;
  latitude: number;
  longitude: number;
  locationName: string;
  routeContext?: string;
  incidentCategory: string;
  userIdentifier: string;
  trustedContactsAlerted: number;
  agencyNotified?: string;
  notes?: string[];
  responderNotes?: string;
}

export interface DemandCell {
  cellId: string;
  name: string;
  center: [number, number];
  bounds: [number, number][];
  demandLevel: 'Low' | 'Medium' | 'High' | 'Surge';
  supplyLevel: 'Low' | 'Medium' | 'High';
  ratio: number;
  expectedWaitMin: number;
  activeVehicles: number;
  reportedIncidentsCount: number;
  fareTrendPercentage: number; // e.g. +5.4%
  riskLevel: RiskLevel;
}

export interface TransportEvent {
  id: string;
  eventType: 
    | 'vehicle_location_updated'
    | 'transport_availability_changed'
    | 'fare_reported'
    | 'route_disruption_reported'
    | 'incident_reported'
    | 'trip_started'
    | 'trip_completed'
    | 'demand_observed'
    | 'route_status_changed'
    | 'sos_triggered';
  timestamp: string;
  payload: Record<string, any>;
  source: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  actor: string;
  role: UserRole;
  agency?: string;
  action: string;
  resource: string;
  reason: string;
  ipAddress?: string;
}

export interface UssdSessionState {
  sessionId: string;
  phoneNumber: string;
  currentStep: string;
  data: {
    origin?: string;
    destination?: string;
    selectedRouteOption?: number;
    incidentCategory?: string;
    incidentLocation?: string;
    incidentDetails?: string;
    sosConfirmed?: boolean;
  };
}

export interface CityConfig {
  id: string;
  name: string;
  country: string;
  currency: string;
  center: [number, number];
  zoom: number;
  status: 'active' | 'beta' | 'coming_soon';
  activeRoutesCount: number;
  stopsCount: number;
}
