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

export type ReportStatus = 'UNVERIFIED' | 'CORROBORATED' | 'VERIFIED' | 'RESOLVED' | 'DISMISSED';

export type IncidentCategory = 'security' | 'transportation' | 'road' | 'disruption';

export type UserRole = 
  | 'commuter'
  | 'operator'
  | 'admin'
  | 'safety_moderator'
  | 'agency'
  | 'super_admin';

export type FreshnessStatus = 'LIVE' | 'RECENT' | 'AGING' | 'STALE';

export type CommunityCategory = 
  | 'fare'
  | 'traffic'
  | 'transport'
  | 'safety'
  | 'road'
  | 'disruption'
  | 'route_tip'
  | 'other';

export interface CommunityComment {
  id: string;
  postId: string;
  authorName: string;
  authorReputationTitle?: string;
  authorBadge?: string;
  text: string;
  timestamp: string;
  isAnonymous: boolean;
  usefulStars: number;
  extractedFare?: number;
  extractedTime?: string;
}

export interface CommunityPost {
  id: string;
  category: CommunityCategory;
  title?: string;
  text: string;
  origin?: string;
  destination?: string;
  locationName: string;
  cityId: string;
  cityName: string;
  transportMode?: TransportMode;
  reportedFare?: number;
  currencySymbol?: string;
  authorName: string;
  authorRole?: string;
  authorBadge?: string;
  authorReputationScore?: number;
  timestamp: string;
  createdAtMs: number;
  freshness: FreshnessStatus;
  status: ReportStatus;
  usefulStars: number;
  hasStarred?: boolean;
  confirmationsCount: number;
  hasConfirmed?: boolean;
  disputesCount: number;
  hasDisputed?: boolean;
  commentsCount: number;
  comments?: CommunityComment[];
  isAnonymous: boolean;
  evidencePhotoUrl?: string;
  confidenceScore: number; // 0 - 1.0
  source: 'COMMUNITY' | 'OFFICIAL' | 'OPERATOR' | 'SYSTEM' | 'PREDICTION';
  coordinates?: [number, number];
  isAnomaly?: boolean;
  anomalyDetails?: string;
}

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
  fareMin?: number;
  fareMax?: number;
  currencySymbol?: string;
  conductorCall?: string;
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
  fareRange?: string;
  totalFareMin?: number;
  totalFareMax?: number;
  currencySymbol?: string;
  summary?: string;
  safetyRating?: number;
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
  confirmedByCount?: number;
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
  id?: string;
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
    | 'supply_observed'
    | 'route_status_changed'
    | 'sos_triggered'
    | 'community_post_created'
    | 'community_post_confirmed'
    | 'community_post_starred'
    | 'prediction_feedback_received';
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
  target?: string;
  status?: string;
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

export type LanguageCode = 'en' | 'pcm' | 'yo' | 'ig' | 'ha';

export interface CountryConfig {
  id: string;
  name: string;
  code: string;
  currency: string;
  currencySymbol: string;
  defaultCityId: string;
  emergencyNumber: string;
  ussdCode: string;
  status: 'active' | 'beta' | 'planned';
}

export interface StateRegionConfig {
  id: string;
  name: string;
  countryId: string;
  capital: string;
}

export interface CityConfig {
  id: string;
  name: string;
  stateId: string;
  stateName: string;
  country: string;
  countryId: string;
  currency: string;
  currencySymbol: string;
  center: [number, number];
  zoom: number;
  status: 'active' | 'beta' | 'coming_soon';
  activeRoutesCount: number;
  stopsCount: number;
  availableModes: TransportMode[];
  localTerminology: {
    minibus: string; // e.g. "Danfo", "Micra", "Trotro", "Matatu"
    tricycle: string; // e.g. "Keke", "Tuk-tuk"
    motorcycle: string; // e.g. "Okada", "Boda Boda", "Achaba"
    terminal: string; // e.g. "Motor Park", "Bus Stop", "Garage"
  };
  sampleCorridors: {
    origin: string;
    destination: string;
    label: string;
  }[];
}

// User Reputation & Badges
export interface Badge {
  id: string;
  name: string;
  icon: string;
  description: string;
  currentProgress: number;
  targetProgress: number;
  isUnlocked: boolean;
  category: 'fare' | 'scout' | 'safety' | 'explorer' | 'champion';
}

export interface UserReputation {
  userId: string;
  displayName: string;
  title: string; // e.g. "Transit Insider", "Route Scout"
  level: number;
  usefulStarsReceived: number;
  confirmedReportsCount: number;
  accuracyRate: number; // e.g. 92%
  totalContributions: number;
  activeStreakDays: number;
  badges: Badge[];
}

// Saved Routes & Daily Briefing
export interface SavedRoute {
  id: string;
  label: string; // e.g. "Home → Work"
  origin: string;
  destination: string;
  cityName: string;
  preferredMode?: string;
  typicalFare: number;
  typicalMinutes: number;
  currentTrafficStatus: 'smooth' | 'moderate' | 'heavy';
  activeDisruptionsCount: number;
  fareTrend: number; // e.g. 0% or +15%
  lastUpdated: string;
}

export interface DailyBriefing {
  cityName: string;
  greeting: string;
  savedRoutesSummary: {
    routeLabel: string;
    status: 'normal' | 'disrupted' | 'heavy_traffic';
    note: string;
  }[];
  cityWideFareTrend: string;
  activeDisruptionsCount: number;
  communityHighlightsCount: number;
}

// Post Trip Feedback
export interface PostTripFeedback {
  tripId: string;
  routeId: string;
  origin: string;
  destination: string;
  instructionsAccurate: 'yes' | 'partially' | 'no';
  fareAccurate: 'exact' | 'close' | 'wrong';
  actualFarePaid?: number;
  notes?: string;
  timestamp: string;
}

// Mode Availability
export interface ModeAvailability {
  mode: TransportMode;
  label: string;
  level: 'HIGH' | 'MEDIUM' | 'LOW' | 'UNAVAILABLE';
  queueStatus: 'Short' | 'Moderate' | 'Very Long';
  recentReportsCount: number;
}
