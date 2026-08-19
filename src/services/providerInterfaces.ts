/**
 * ROUTEWISE PLUGGABLE TRANSPORT DATA LAYER & PROVIDER INTERFACES
 * Decouples RouteWise from any single map, transit, notification, or emergency vendor.
 */

import { 
  RouteOption, 
  IncidentReport, 
  FareObservation, 
  SosEvent, 
  CommunityPost,
  DemandCell,
  TransportMode
} from '../types';

export interface MapProvider {
  name: string;
  version: string;
  getTileUrl: () => string;
  getAttribution: () => string;
  reverseGeocode: (lat: number, lng: number) => Promise<string>;
  calculatePolyline: (coords: [number, number][]) => Promise<[number, number][]>;
}

export interface TransitProvider {
  name: string;
  supportedCities: string[];
  searchMultimodalRoutes: (params: {
    origin: string;
    destination: string;
    cityId: string;
    modes?: TransportMode[];
    preference?: string;
  }) => Promise<RouteOption[]>;
  getRealtimeVehiclePositions?: (routeId: string) => Promise<Array<{ id: string; lat: number; lng: number }>>;
}

export interface TrafficProvider {
  name: string;
  getCorridorCongestionLevel: (origin: string, destination: string, cityId: string) => Promise<'smooth' | 'moderate' | 'heavy' | 'gridlock'>;
  getCongestionDelayMinutes: (segmentId: string) => Promise<number>;
}

export interface TransportDataProvider {
  name: string;
  getFareObservations: (origin: string, destination: string) => Promise<FareObservation[]>;
  getDemandHotspots: (cityId: string) => Promise<DemandCell[]>;
  getCommunityPosts: (cityId: string, limit?: number) => Promise<CommunityPost[]>;
  submitObservation: (observation: Partial<FareObservation>) => Promise<boolean>;
}

export interface NotificationProvider {
  name: string;
  sendPushAlert: (userId: string, title: string, body: string, data?: Record<string, any>) => Promise<boolean>;
  sendSmsAlert: (phoneNumber: string, message: string) => Promise<boolean>;
  broadcastCorridorAlert: (corridorKey: string, alertText: string) => Promise<number>;
}

export interface UssdProvider {
  name: string;
  gatewayCode: string;
  processSessionRequest: (sessionId: string, phoneNumber: string, input: string) => Promise<{
    responseMessage: string;
    closeSession: boolean;
  }>;
}

export interface EmergencyProvider {
  name: string;
  agencyName: string;
  isIntegrationLive: boolean; // Must reflect real integration status - never claim live if mocked
  dispatchSosBeacon: (sos: SosEvent) => Promise<{
    dispatchTicketId: string;
    acknowledged: boolean;
    assignedUnit?: string;
    etaMinutes?: number;
  }>;
}
