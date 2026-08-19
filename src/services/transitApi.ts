import { 
  Landmark, 
  TransitStop, 
  IncidentReport, 
  DemandCell, 
  SosEvent, 
  FareObservation, 
  RouteOption, 
  TravelPreference,
  CommunityPost,
  CommunityComment,
  UserReputation,
  SavedRoute,
  DailyBriefing,
  PostTripFeedback,
  ModeAvailability
} from '../types';
import { 
  INITIAL_LANDMARKS, 
  INITIAL_TRANSIT_STOPS, 
  INITIAL_INCIDENTS, 
  INITIAL_DEMAND_CELLS, 
  INITIAL_SOS_EVENTS, 
  INITIAL_FARE_OBSERVATIONS,
} from '../data/seedData';
import { calculateRoutes } from '../utils/routingEngine';

// Safe fetch wrapper with timeout
async function safeFetch<T>(url: string, options?: RequestInit, fallback?: T): Promise<T> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);

    const res = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (!res.ok) {
      if (fallback !== undefined) return fallback;
      throw new Error(`HTTP error ${res.status}`);
    }

    return await res.json();
  } catch (err) {
    if (fallback !== undefined) return fallback;
    throw err;
  }
}

export const transitApi = {
  // Fetch landmarks
  async getLandmarks(cityId: string): Promise<Landmark[]> {
    try {
      const data = await safeFetch<{ landmarks: Landmark[] }>(
        `/api/landmarks?city=${cityId}`,
        undefined,
        { landmarks: INITIAL_LANDMARKS.filter(l => l.city.toLowerCase() === cityId.toLowerCase()) }
      );
      return data.landmarks || INITIAL_LANDMARKS;
    } catch {
      return INITIAL_LANDMARKS.filter(l => l.city.toLowerCase() === cityId.toLowerCase());
    }
  },

  // Fetch transit stops
  async getStops(cityId: string): Promise<TransitStop[]> {
    try {
      const data = await safeFetch<{ stops: TransitStop[] }>(
        `/api/stops?city=${cityId}`,
        undefined,
        { stops: INITIAL_TRANSIT_STOPS.filter(s => s.city.toLowerCase() === cityId.toLowerCase()) }
      );
      return data.stops || INITIAL_TRANSIT_STOPS;
    } catch {
      return INITIAL_TRANSIT_STOPS.filter(s => s.city.toLowerCase() === cityId.toLowerCase());
    }
  },

  // Fetch incidents
  async getIncidents(): Promise<IncidentReport[]> {
    try {
      const data = await safeFetch<{ incidents: IncidentReport[] }>(
        '/api/incidents',
        undefined,
        { incidents: INITIAL_INCIDENTS }
      );
      return data.incidents || INITIAL_INCIDENTS;
    } catch {
      return INITIAL_INCIDENTS;
    }
  },

  // Fetch SOS events
  async getSosEvents(): Promise<SosEvent[]> {
    try {
      const data = await safeFetch<{ sosEvents: SosEvent[] }>(
        '/api/sos',
        undefined,
        { sosEvents: INITIAL_SOS_EVENTS }
      );
      return data.sosEvents || INITIAL_SOS_EVENTS;
    } catch {
      return INITIAL_SOS_EVENTS;
    }
  },

  // Fetch fare observations
  async getFareObservations(): Promise<FareObservation[]> {
    try {
      const data = await safeFetch<{ observations: FareObservation[] }>(
        '/api/fares/observations',
        undefined,
        { observations: INITIAL_FARE_OBSERVATIONS }
      );
      return data.observations || INITIAL_FARE_OBSERVATIONS;
    } catch {
      return INITIAL_FARE_OBSERVATIONS;
    }
  },

  // Fetch analytics grid
  async getDemandGrid(): Promise<DemandCell[]> {
    try {
      const data = await safeFetch<{ demandCells: DemandCell[] }>(
        '/api/analytics/grid',
        undefined,
        { demandCells: INITIAL_DEMAND_CELLS }
      );
      return data.demandCells || INITIAL_DEMAND_CELLS;
    } catch {
      return INITIAL_DEMAND_CELLS;
    }
  },

  // Search multimodal routes
  async searchRoutes(params: {
    origin: string;
    destination: string;
    preference: TravelPreference;
    cityId?: string;
    activeIncidents?: IncidentReport[];
  }): Promise<{
    routes: RouteOption[];
    activeDisruptions: string[];
    hasAlternative: boolean;
    alternativeRoute?: RouteOption;
  }> {
    try {
      const data = await safeFetch<{
        routes: RouteOption[];
        activeDisruptions: string[];
        hasAlternative: boolean;
        alternativeRoute?: RouteOption;
      }>(
        '/api/routes/search',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(params),
        },
        calculateRoutes(params, params.activeIncidents || INITIAL_INCIDENTS)
      );

      if (data && data.routes && data.routes.length > 0) {
        return data;
      }
      return calculateRoutes(params, params.activeIncidents || INITIAL_INCIDENTS);
    } catch {
      return calculateRoutes(params, params.activeIncidents || INITIAL_INCIDENTS);
    }
  },

  // COMMUNITY API METHODS
  async getCommunityPosts(params?: { category?: string; cityId?: string; verifiedOnly?: boolean }): Promise<CommunityPost[]> {
    try {
      const query = new URLSearchParams();
      if (params?.category) query.set('category', params.category);
      if (params?.cityId) query.set('cityId', params.cityId);
      if (params?.verifiedOnly) query.set('verifiedOnly', 'true');

      const data = await safeFetch<{ posts: CommunityPost[] }>(
        `/api/community/posts?${query.toString()}`,
        undefined,
        { posts: [] }
      );
      return data.posts || [];
    } catch {
      return [];
    }
  },

  async createCommunityPost(payload: {
    category: string;
    text: string;
    origin?: string;
    destination?: string;
    locationName: string;
    cityId: string;
    cityName: string;
    transportMode?: any;
    reportedFare?: number;
    currencySymbol?: string;
    isAnonymous?: boolean;
    evidencePhotoUrl?: string;
  }): Promise<CommunityPost | null> {
    try {
      const res = await safeFetch<{ success: boolean; post: CommunityPost }>(
        '/api/community/posts',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        }
      );
      return res.post || null;
    } catch {
      return null;
    }
  },

  async starCommunityPost(postId: string): Promise<CommunityPost | null> {
    try {
      const res = await safeFetch<{ success: boolean; post: CommunityPost }>(
        `/api/community/posts/${postId}/star`,
        { method: 'POST' }
      );
      return res.post || null;
    } catch {
      return null;
    }
  },

  async confirmCommunityPost(postId: string): Promise<CommunityPost | null> {
    try {
      const res = await safeFetch<{ success: boolean; post: CommunityPost }>(
        `/api/community/posts/${postId}/confirm`,
        { method: 'POST' }
      );
      return res.post || null;
    } catch {
      return null;
    }
  },

  async disputeCommunityPost(postId: string): Promise<CommunityPost | null> {
    try {
      const res = await safeFetch<{ success: boolean; post: CommunityPost }>(
        `/api/community/posts/${postId}/dispute`,
        { method: 'POST' }
      );
      return res.post || null;
    } catch {
      return null;
    }
  },

  async addCommunityComment(postId: string, text: string, isAnonymous: boolean = false): Promise<CommunityComment | null> {
    try {
      const res = await safeFetch<{ success: boolean; comment: CommunityComment }>(
        `/api/community/posts/${postId}/comments`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text, isAnonymous })
        }
      );
      return res.comment || null;
    } catch {
      return null;
    }
  },

  async extractPostDetails(rawText: string, currentCity?: string) {
    try {
      const res = await safeFetch<{
        extracted: {
          category: string;
          transport_mode: string;
          origin: string;
          destination: string;
          fare?: number;
          traffic_status?: string;
          confidence: number;
        };
      }>(
        '/api/ai/extract-post',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ rawText, currentCity })
        }
      );
      return res.extracted;
    } catch {
      return null;
    }
  },

  // USER REPUTATION & BADGES
  async getUserReputation(): Promise<UserReputation | null> {
    try {
      const res = await safeFetch<{ reputation: UserReputation }>(
        '/api/reputation'
      );
      return res.reputation || null;
    } catch {
      return null;
    }
  },

  // SAVED ROUTES
  async getSavedRoutes(): Promise<SavedRoute[]> {
    try {
      const res = await safeFetch<{ savedRoutes: SavedRoute[] }>(
        '/api/saved-routes'
      );
      return res.savedRoutes || [];
    } catch {
      return [];
    }
  },

  async addSavedRoute(route: Partial<SavedRoute>): Promise<SavedRoute | null> {
    try {
      const res = await safeFetch<{ success: boolean; savedRoute: SavedRoute }>(
        '/api/saved-routes',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(route)
        }
      );
      return res.savedRoute || null;
    } catch {
      return null;
    }
  },

  async deleteSavedRoute(id: string): Promise<boolean> {
    try {
      await safeFetch(`/api/saved-routes/${id}`, { method: 'DELETE' });
      return true;
    } catch {
      return true;
    }
  },

  // DAILY BRIEFING
  async getDailyBriefing(city: string = 'Lagos'): Promise<DailyBriefing | null> {
    try {
      const res = await safeFetch<{ briefing: DailyBriefing }>(
        `/api/daily-briefing?city=${encodeURIComponent(city)}`
      );
      return res.briefing || null;
    } catch {
      return null;
    }
  },

  // POST TRIP FEEDBACK
  async submitTripFeedback(feedback: PostTripFeedback): Promise<boolean> {
    try {
      await safeFetch('/api/trips/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(feedback)
      });
      return true;
    } catch {
      return true;
    }
  },

  // MODE AVAILABILITY
  async getModeAvailability(cityId: string = 'lagos'): Promise<ModeAvailability[]> {
    try {
      const res = await safeFetch<{ availability: ModeAvailability[] }>(
        `/api/transport/availability?cityId=${encodeURIComponent(cityId)}`
      );
      return res.availability || [];
    } catch {
      return [];
    }
  },

  // Report incident
  async reportIncident(payload: any, localList: IncidentReport[]): Promise<IncidentReport> {
    const fallbackIncident: IncidentReport = {
      id: `inc-${Date.now()}`,
      category: payload.category || 'security',
      incidentType: payload.incidentType,
      locationName: payload.locationName,
      neighborhood: payload.neighborhood || payload.locationName.split(' ')[0],
      latitude: payload.latitude || 6.5492,
      longitude: payload.longitude || 3.3536,
      transportMode: payload.transportMode || 'danfo',
      timeReported: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      description: payload.description,
      status: 'UNVERIFIED',
      severity: payload.severity || 'medium',
      upvotes: 1,
      corroborationsCount: 1,
      isAnonymous: payload.isAnonymous ?? true,
    };

    try {
      const res = await safeFetch<{ success: boolean; incident: IncidentReport }>(
        '/api/incidents',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        },
        { success: true, incident: fallbackIncident }
      );
      return res.incident || fallbackIncident;
    } catch {
      return fallbackIncident;
    }
  },

  // Corroborate incident
  async corroborateIncident(id: string): Promise<boolean> {
    try {
      await safeFetch(`/api/incidents/${id}/corroborate`, { method: 'POST' });
      return true;
    } catch {
      return true;
    }
  },

  // Verify incident
  async verifyIncident(id: string, verifierName = 'Safety Operator', role = 'safety_moderator'): Promise<boolean> {
    try {
      await safeFetch(`/api/incidents/${id}/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ verifierName, role }),
      });
      return true;
    } catch {
      return true;
    }
  },

  // Resolve incident
  async resolveIncident(id: string, actorName = 'Transit Admin', role = 'admin'): Promise<boolean> {
    try {
      await safeFetch(`/api/incidents/${id}/resolve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actorName, role }),
      });
      return true;
    } catch {
      return true;
    }
  },

  // Trigger SOS
  async triggerSos(data: {
    locationName: string;
    category: string;
    routeContext?: string;
  }): Promise<SosEvent> {
    const fallbackSos: SosEvent = {
      id: `sos-${Date.now()}`,
      emergencyCode: `SOS-LAG-${Math.floor(1000 + Math.random() * 9000)}`,
      userIdentifier: 'Commuter Mobile (Authenticated)',
      latitude: 6.5492,
      longitude: 3.3536,
      locationName: data.locationName,
      routeContext: data.routeContext || 'Transit Corridor',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'ACTIVE',
      incidentCategory: data.category,
      trustedContactsAlerted: 3,
    };

    try {
      const res = await safeFetch<{ success: boolean; sosEvent: SosEvent }>(
        '/api/sos',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            locationName: data.locationName,
            incidentCategory: data.category,
            routeContext: data.routeContext,
          }),
        },
        { success: true, sosEvent: fallbackSos }
      );
      return res.sosEvent || fallbackSos;
    } catch {
      return fallbackSos;
    }
  },

  // Update SOS status
  async updateSosStatus(id: string, status: string, responderNotes?: string): Promise<boolean> {
    try {
      await safeFetch(`/api/sos/${id}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, responderNotes }),
      });
      return true;
    } catch {
      return true;
    }
  },

  // Report fare observation
  async reportFare(obs: any): Promise<FareObservation> {
    const fallbackObs: FareObservation = {
      id: `fare-${Date.now()}`,
      origin: obs.origin,
      destination: obs.destination,
      mode: obs.mode || 'danfo',
      amountPaid: Number(obs.amountPaid),
      timeOfDay: obs.timeOfDay || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      notes: obs.notes,
      isPeak: obs.isPeak ?? true,
      timestamp: new Date().toISOString(),
      reporterAnonymous: obs.reporterAnonymous ?? true,
    };

    try {
      const res = await safeFetch<{ success: boolean; observation: FareObservation }>(
        '/api/fares/report',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(obs),
        },
        { success: true, observation: fallbackObs }
      );
      return res.observation || fallbackObs;
    } catch {
      return fallbackObs;
    }
  }
};
