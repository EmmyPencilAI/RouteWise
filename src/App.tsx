import React, { useState, useEffect } from 'react';
import { 
  CityConfig, 
  UserRole, 
  RouteOption, 
  RouteSegment, 
  Landmark, 
  TransitStop, 
  IncidentReport, 
  DemandCell, 
  SosEvent, 
  FareObservation, 
  TravelPreference,
  SosStatus 
} from './types';
import { CITIES } from './data/seedData';
import { Header } from './components/Header';
import { MapComponent } from './components/MapComponent';
import { RouteSearch } from './components/RouteSearch';
import { RouteDetailModal } from './components/RouteDetailModal';
import { LiveTripMode } from './components/LiveTripMode';
import { FareIntelligenceView } from './components/FareIntelligenceView';
import { IncidentReportingModal } from './components/IncidentReportingModal';
import { IncidentListView } from './components/IncidentListView';
import { SosEmergencyModal } from './components/SosEmergencyModal';
import { AgencyEmergencyDashboard } from './components/AgencyEmergencyDashboard';
import { SafetyModeratorPortal } from './components/SafetyModeratorPortal';
import { OperatorPortal } from './components/OperatorPortal';
import { UssdPhoneSimulator } from './components/UssdPhoneSimulator';
import { AiAssistantDrawer } from './components/AiAssistantDrawer';
import { AnalyticsAndEventsDashboard } from './components/AnalyticsAndEventsDashboard';
import { 
  Bus, 
  MapPin, 
  Coins, 
  ShieldAlert, 
  Radio, 
  Sparkles, 
  AlertTriangle,
  Building,
  UserCheck
} from 'lucide-react';

export function App() {
  // Global App State
  const [currentCity, setCurrentCity] = useState<CityConfig>(CITIES[0]); // Lagos
  const [activeRole, setActiveRole] = useState<UserRole>('commuter');
  const [activeTab, setActiveTab] = useState<string>('navigate');

  // Search & Navigation State
  const [origin, setOrigin] = useState('Ojota');
  const [destination, setDestination] = useState('Yaba');
  const [preference, setPreference] = useState<TravelPreference>('balanced');
  const [routes, setRoutes] = useState<RouteOption[]>([]);
  const [selectedRoute, setSelectedRoute] = useState<RouteOption | null>(null);
  const [selectedSegmentId, setSelectedSegmentId] = useState<string | null>(null);
  const [activeDisruptions, setActiveDisruptions] = useState<string[]>([]);
  const [hasAlternative, setHasAlternative] = useState(false);
  const [alternativeRoute, setAlternativeRoute] = useState<RouteOption | undefined>(undefined);
  const [isSearching, setIsSearching] = useState(false);

  // Live Trip State
  const [isLiveTripActive, setIsLiveTripActive] = useState(false);
  const [liveRoute, setLiveRoute] = useState<RouteOption | null>(null);

  // Domain Store Data State
  const [landmarks, setLandmarks] = useState<Landmark[]>([]);
  const [stops, setStops] = useState<TransitStop[]>([]);
  const [incidents, setIncidents] = useState<IncidentReport[]>([]);
  const [demandCells, setDemandCells] = useState<DemandCell[]>([]);
  const [sosEvents, setSosEvents] = useState<SosEvent[]>([]);
  const [fareObservations, setFareObservations] = useState<FareObservation[]>([]);

  // Modals & Drawers
  const [detailModalRoute, setDetailModalRoute] = useState<RouteOption | null>(null);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isSosModalOpen, setIsSosModalOpen] = useState(false);
  const [isAiDrawerOpen, setIsAiDrawerOpen] = useState(false);

  // Initial Data Fetch
  useEffect(() => {
    fetchInitialData();
    handleSearchRoutes();
  }, [currentCity]);

  const fetchInitialData = async () => {
    try {
      const [lmRes, stopsRes, incRes, sosRes, obsRes, gridRes] = await Promise.all([
        fetch(`/api/landmarks?city=${currentCity.id}`),
        fetch(`/api/stops?city=${currentCity.id}`),
        fetch('/api/incidents'),
        fetch('/api/sos'),
        fetch('/api/fares/observations'),
        fetch('/api/analytics/grid'),
      ]);

      const lmData = await lmRes.json();
      const stopsData = await stopsRes.json();
      const incData = await incRes.json();
      const sosData = await sosRes.json();
      const obsData = await obsRes.json();
      const gridData = await gridRes.json();

      setLandmarks(lmData.landmarks || []);
      setStops(stopsData.stops || []);
      setIncidents(incData.incidents || []);
      setSosEvents(sosData.sosEvents || []);
      setFareObservations(obsData.observations || []);
      setDemandCells(gridData.demandCells || []);
    } catch (err) {
      console.error('Error fetching RouteWise initial data:', err);
    }
  };

  const handleSearchRoutes = async () => {
    setIsSearching(true);
    try {
      const res = await fetch('/api/routes/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          origin,
          destination,
          preference,
        }),
      });
      const data = await res.json();
      setRoutes(data.routes || []);
      setActiveDisruptions(data.activeDisruptions || []);
      setHasAlternative(data.hasAlternative || false);
      setAlternativeRoute(data.alternativeRoute);

      if (data.routes && data.routes.length > 0) {
        setSelectedRoute(data.routes[0]);
      }
    } catch (err) {
      console.error('Error searching routes:', err);
    } finally {
      setIsSearching(false);
    }
  };

  // Incident Actions
  const handleCreateIncident = async (payload: any) => {
    try {
      const res = await fetch('/api/incidents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.incident) {
        setIncidents((prev) => [data.incident, ...prev]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCorroborateIncident = async (id: string) => {
    try {
      const res = await fetch(`/api/incidents/${id}/corroborate`, { method: 'POST' });
      const data = await res.json();
      if (data.incident) {
        setIncidents((prev) => prev.map((i) => (i.id === id ? data.incident : i)));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleVerifyIncident = async (id: string) => {
    try {
      const res = await fetch(`/api/incidents/${id}/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ verifierName: 'Safety Officer On-Duty', role: activeRole }),
      });
      const data = await res.json();
      if (data.incident) {
        setIncidents((prev) => prev.map((i) => (i.id === id ? data.incident : i)));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleResolveIncident = async (id: string) => {
    try {
      const res = await fetch(`/api/incidents/${id}/resolve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actorName: 'Transit Operator / Safety Desk', role: activeRole }),
      });
      const data = await res.json();
      if (data.incident) {
        setIncidents((prev) => prev.map((i) => (i.id === id ? data.incident : i)));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // SOS Actions
  const handleTriggerSos = async (payload: { locationName: string; category: string }): Promise<SosEvent | null> => {
    try {
      const res = await fetch('/api/sos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          locationName: payload.locationName,
          incidentCategory: payload.category,
          routeContext: selectedRoute ? `${selectedRoute.origin} → ${selectedRoute.destination}` : undefined,
          latitude: 6.5492,
          longitude: 3.3536,
        }),
      });
      const data = await res.json();
      if (data.sosEvent) {
        setSosEvents((prev) => [data.sosEvent, ...prev]);
        return data.sosEvent;
      }
    } catch (err) {
      console.error(err);
    }
    return null;
  };

  const handleUpdateSosStatus = async (id: string, status: SosStatus, responderNotes?: string) => {
    try {
      const res = await fetch(`/api/sos/${id}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status,
          responderNotes,
          actor: 'Agency Responder Desk',
          role: activeRole,
        }),
      });
      const data = await res.json();
      if (data.sosEvent) {
        setSosEvents((prev) => prev.map((s) => (s.id === id ? data.sosEvent : s)));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Fare Observation Action
  const handleAddFareObservation = async (obs: Omit<FareObservation, 'id' | 'timestamp'>) => {
    try {
      const res = await fetch('/api/fares/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(obs),
      });
      const data = await res.json();
      if (data.observation) {
        setFareObservations((prev) => [data.observation, ...prev]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Live Trip Mode Actions
  const handleStartLiveTrip = (route: RouteOption) => {
    setLiveRoute(route);
    setIsLiveTripActive(true);
    setActiveTab('navigate');
  };

  const handleExitLiveTrip = () => {
    setIsLiveTripActive(false);
    setLiveRoute(null);
  };

  const activeSosCount = sosEvents.filter((s) => s.status === 'ACTIVE').length;
  const activeIncidentsCount = incidents.filter((i) => i.status !== 'RESOLVED').length;

  return (
    <div className="min-h-screen bg-[#FCFCFC] text-[#1A1A1A] flex flex-col font-sans selection:bg-black selection:text-white architectural-grid">
      {/* Top Main Navigation Header */}
      <Header
        currentCity={currentCity}
        onSelectCity={setCurrentCity}
        activeRole={activeRole}
        onSelectRole={setActiveRole}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenSos={() => setIsSosModalOpen(true)}
        onOpenAi={() => setIsAiDrawerOpen(true)}
        onOpenUssd={() => setActiveTab('ussd')}
        activeSosCount={activeSosCount}
        activeIncidentsCount={activeIncidentsCount}
      />

      {/* Role Notice Pill Banner for Agency / Safety Moderator */}
      {activeRole === 'agency' && (
        <div className="bg-black text-white text-xs py-2.5 px-4 border-b-2 border-red-600">
          <div className="max-w-7xl mx-auto flex items-center justify-between font-mono">
            <div className="flex items-center gap-2 font-bold">
              <span className="w-2 h-2 bg-red-500 animate-ping"></span>
              <span>[ EMERGENCY AGENCY PARTNER: LASEMA / RRS DISPATCH ACTIVE ]</span>
            </div>
            <button
              onClick={() => setActiveTab('agency_hub')}
              className="text-xs uppercase font-bold text-red-400 hover:text-white underline cursor-pointer"
            >
              Open Dispatch Hub →
            </button>
          </div>
        </div>
      )}

      {activeRole === 'safety_moderator' && (
        <div className="bg-black text-white text-xs py-2.5 px-4 border-b-2 border-amber-500">
          <div className="max-w-7xl mx-auto flex items-center justify-between font-mono">
            <div className="flex items-center gap-2 font-bold">
              <span className="w-2 h-2 bg-amber-400"></span>
              <span>[ SAFETY MODERATOR: {incidents.filter(i => i.status !== 'RESOLVED').length} PENDING COMMUNITY AUDITS ]</span>
            </div>
            <button
              onClick={() => setActiveTab('mod_queue')}
              className="text-xs uppercase font-bold text-amber-300 hover:text-white underline cursor-pointer"
            >
              Open Triage Queue →
            </button>
          </div>
        </div>
      )}

      {/* Main Content View Switcher */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-3 sm:p-4 lg:p-6">
        {/* VIEW 1: Navigate & Multimodal Journey Search (Dual-Pane) */}
        {activeTab === 'navigate' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left Pane: Search Controls or Live Trip Mode */}
            <div className="lg:col-span-5 space-y-4">
              {isLiveTripActive && liveRoute ? (
                <LiveTripMode
                  route={liveRoute}
                  onExit={handleExitLiveTrip}
                  onOpenSos={() => setIsSosModalOpen(true)}
                  onOpenFareReport={(seg) => {
                    setActiveTab('fares');
                  }}
                  onSwitchAlternative={() => {
                    if (alternativeRoute) {
                      setLiveRoute(alternativeRoute);
                      setSelectedRoute(alternativeRoute);
                    }
                  }}
                />
              ) : (
                <RouteSearch
                  origin={origin}
                  setOrigin={setOrigin}
                  destination={destination}
                  setDestination={setDestination}
                  preference={preference}
                  setPreference={setPreference}
                  onSearch={handleSearchRoutes}
                  routes={routes}
                  selectedRoute={selectedRoute}
                  onSelectRoute={(r) => {
                    setSelectedRoute(r);
                    setSelectedSegmentId(null);
                  }}
                  onViewDetails={(r) => setDetailModalRoute(r)}
                  onStartLiveTrip={handleStartLiveTrip}
                  activeDisruptions={activeDisruptions}
                  hasAlternative={hasAlternative}
                  alternativeRoute={alternativeRoute}
                  isSearching={isSearching}
                />
              )}
            </div>

            {/* Right Pane: Interactive Leaflet Map */}
            <div className="lg:col-span-7 h-[550px] lg:h-[calc(100vh-140px)] sticky top-20">
              <MapComponent
                city={currentCity}
                landmarks={landmarks}
                stops={stops}
                incidents={incidents}
                demandCells={demandCells}
                sosEvents={sosEvents}
                selectedRoute={selectedRoute}
                selectedSegmentId={selectedSegmentId}
                onSelectLandmark={(lm) => {
                  setOrigin(lm.name);
                  handleSearchRoutes();
                }}
                onSelectStop={(st) => {
                  setDestination(st.name);
                  handleSearchRoutes();
                }}
              />
            </div>
          </div>
        )}

        {/* VIEW 2: Full Map View */}
        {activeTab === 'map' && (
          <div className="h-[calc(100vh-140px)] w-full">
            <MapComponent
              city={currentCity}
              landmarks={landmarks}
              stops={stops}
              incidents={incidents}
              demandCells={demandCells}
              sosEvents={sosEvents}
              selectedRoute={selectedRoute}
              selectedSegmentId={selectedSegmentId}
            />
          </div>
        )}

        {/* VIEW 3: Fare Intelligence */}
        {activeTab === 'fares' && (
          <FareIntelligenceView
            observations={fareObservations}
            onAddObservation={handleAddFareObservation}
            currency={currentCity.currency}
          />
        )}

        {/* VIEW 4: Public Safety & Threat Radar */}
        {activeTab === 'safety' && (
          <IncidentListView
            incidents={incidents}
            onOpenReportModal={() => setIsReportModalOpen(true)}
            onCorroborate={handleCorroborateIncident}
            onVerify={handleVerifyIncident}
            onResolve={handleResolveIncident}
            userRole={activeRole}
          />
        )}

        {/* VIEW 5: USSD Phone Simulator */}
        {activeTab === 'ussd' && (
          <UssdPhoneSimulator
            onTriggerSosDirect={() => setIsSosModalOpen(true)}
          />
        )}

        {/* VIEW 6: Geospatial H3 & Kafka Event Stream */}
        {activeTab === 'analytics' && (
          <AnalyticsAndEventsDashboard />
        )}

        {/* SPECIAL ROLE VIEW: Agency Emergency Hub */}
        {activeTab === 'agency_hub' && (
          <AgencyEmergencyDashboard
            sosEvents={sosEvents}
            onUpdateStatus={handleUpdateSosStatus}
          />
        )}

        {/* SPECIAL ROLE VIEW: Safety Moderator Queue */}
        {activeTab === 'mod_queue' && (
          <SafetyModeratorPortal
            incidents={incidents}
            onVerify={handleVerifyIncident}
            onResolve={handleResolveIncident}
          />
        )}

        {/* SPECIAL ROLE VIEW: Operator Portal */}
        {activeTab === 'operator_portal' && (
          <OperatorPortal
            onBroadcastAlert={(msg) => {
              handleCreateIncident({
                category: 'disruption',
                incidentType: 'Operator Concourse Advisory',
                locationName: 'Oshodi Transport Concourse',
                description: msg,
                severity: 'low',
                isAnonymous: false,
              });
            }}
            onUpdateOperatorFare={(corridor, minF, maxF) => {
              handleAddFareObservation({
                origin: corridor.split('-')[0].trim(),
                destination: corridor.split('-')[1]?.trim() || 'Oshodi',
                mode: 'danfo',
                amountPaid: Math.round((minF + maxF) / 2),
                timeOfDay: 'Official Park Tariff',
                notes: `Union verified tariff: ₦${minF}–₦${maxF}`,
                isPeak: true,
                reporterAnonymous: false,
              });
            }}
          />
        )}
      </main>

      {/* Floating Bottom Quick Action Bar on Mobile */}
      <div className="lg:hidden fixed bottom-4 right-4 z-40 flex items-center gap-2">
        <button
          onClick={() => setIsAiDrawerOpen(true)}
          className="w-12 h-12 bg-white text-black border-2 border-black shadow-[3px_3px_0px_#000] flex items-center justify-center cursor-pointer active:translate-x-0.5 active:translate-y-0.5 font-bold"
          title="Ask RouteWise AI"
        >
          <Sparkles className="w-5 h-5 text-orange-600" />
        </button>

        <button
          onClick={() => setIsSosModalOpen(true)}
          className="w-12 h-12 bg-black text-white border-2 border-black shadow-[3px_3px_0px_#dc2626] flex items-center justify-center font-display font-black text-xs cursor-pointer active:translate-x-0.5 active:translate-y-0.5"
          title="Emergency Distress SOS"
        >
          SOS
        </button>
      </div>

      {/* Route Detail Modal */}
      {detailModalRoute && (
        <RouteDetailModal
          route={detailModalRoute}
          onClose={() => setDetailModalRoute(null)}
          onStartLiveTrip={(r) => {
            handleStartLiveTrip(r);
            setDetailModalRoute(null);
          }}
          onReportFare={(seg) => {
            setDetailModalRoute(null);
            setActiveTab('fares');
          }}
        />
      )}

      {/* Incident Reporting Modal */}
      {isReportModalOpen && (
        <IncidentReportingModal
          onClose={() => setIsReportModalOpen(false)}
          onSubmit={handleCreateIncident}
        />
      )}

      {/* SOS Emergency Modal */}
      {isSosModalOpen && (
        <SosEmergencyModal
          onClose={() => setIsSosModalOpen(false)}
          onTriggerSos={handleTriggerSos}
          currentLocationName={selectedRoute?.origin || 'Oshodi Concourse'}
        />
      )}

      {/* RouteWise AI Drawer */}
      <AiAssistantDrawer
        isOpen={isAiDrawerOpen}
        onClose={() => setIsAiDrawerOpen(false)}
      />
    </div>
  );
}

export default App;
