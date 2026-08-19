import React, { useState, useEffect } from 'react';
import { 
  CityConfig, 
  CountryConfig,
  LanguageCode,
  UserRole, 
  RouteOption, 
  Landmark, 
  TransitStop, 
  IncidentReport, 
  DemandCell, 
  SosEvent, 
  FareObservation, 
  TravelPreference,
  SosStatus 
} from './types';
import { 
  COUNTRIES, 
  CITIES_DATA, 
  ALL_NIGERIA_LANDMARKS, 
  ALL_NIGERIA_TRANSIT_STOPS 
} from './data/nigeriaCitiesData';
import { 
  INITIAL_INCIDENTS, 
  INITIAL_DEMAND_CELLS, 
  INITIAL_SOS_EVENTS, 
  INITIAL_FARE_OBSERVATIONS,
  DEMO_OJOTA_TO_YABA_ROUTES,
  DISRUPTION_ALTERNATIVE_ROUTE
} from './data/seedData';
import { transitApi } from './services/transitApi';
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
import { CommunityFeed } from './components/CommunityFeed';
import { WhatsHappeningAroundMe } from './components/WhatsHappeningAroundMe';
import { CreateCommunityPostModal } from './components/CreateCommunityPostModal';
import { DailyBriefingModal } from './components/DailyBriefingModal';
import { SavedRoutesWidget } from './components/SavedRoutesWidget';
import { UserReputationModal } from './components/UserReputationModal';
import { PostTripFeedbackModal } from './components/PostTripFeedbackModal';
import { 
  Sparkles, 
  MessageSquare,
  Award,
  Bookmark,
  ArrowLeft,
  X
} from 'lucide-react';

export function App() {
  // Global Country, City, Language, & Role State
  const [currentCountry, setCurrentCountry] = useState<CountryConfig>(COUNTRIES[0]); // Nigeria
  const [currentCity, setCurrentCity] = useState<CityConfig>(CITIES_DATA[0]); // Lagos
  const [currentLang, setCurrentLang] = useState<LanguageCode>('en'); // English default
  const [activeRole, setActiveRole] = useState<UserRole>('commuter');
  const [activeTab, setActiveTab] = useState<string>('navigate');

  // Search & Navigation State
  const [origin, setOrigin] = useState('Ojota');
  const [destination, setDestination] = useState('Yaba');
  const [preference, setPreference] = useState<TravelPreference>('balanced');
  const [routes, setRoutes] = useState<RouteOption[]>(DEMO_OJOTA_TO_YABA_ROUTES);
  const [selectedRoute, setSelectedRoute] = useState<RouteOption | null>(DEMO_OJOTA_TO_YABA_ROUTES[0]);
  const [selectedSegmentId, setSelectedSegmentId] = useState<string | null>(null);
  const [activeDisruptions, setActiveDisruptions] = useState<string[]>([]);
  const [hasAlternative, setHasAlternative] = useState(true);
  const [alternativeRoute, setAlternativeRoute] = useState<RouteOption | undefined>(DISRUPTION_ALTERNATIVE_ROUTE);
  const [isSearching, setIsSearching] = useState(false);

  // Live Trip State
  const [isLiveTripActive, setIsLiveTripActive] = useState(false);
  const [liveRoute, setLiveRoute] = useState<RouteOption | null>(null);

  // Domain Store Data State
  const [landmarks, setLandmarks] = useState<Landmark[]>(
    ALL_NIGERIA_LANDMARKS.filter(l => l.city.toLowerCase() === currentCity.id || l.city.toLowerCase() === currentCity.name.toLowerCase())
  );
  const [stops, setStops] = useState<TransitStop[]>(
    ALL_NIGERIA_TRANSIT_STOPS.filter(s => s.city.toLowerCase() === currentCity.id || s.city.toLowerCase() === currentCity.name.toLowerCase())
  );
  const [incidents, setIncidents] = useState<IncidentReport[]>(INITIAL_INCIDENTS);
  const [demandCells, setDemandCells] = useState<DemandCell[]>(INITIAL_DEMAND_CELLS);
  const [sosEvents, setSosEvents] = useState<SosEvent[]>(INITIAL_SOS_EVENTS);
  const [fareObservations, setFareObservations] = useState<FareObservation[]>(INITIAL_FARE_OBSERVATIONS);

  // Modals & Drawers
  const [detailModalRoute, setDetailModalRoute] = useState<RouteOption | null>(null);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isSosModalOpen, setIsSosModalOpen] = useState(false);
  const [isAiDrawerOpen, setIsAiDrawerOpen] = useState(false);
  const [isCommunityPostModalOpen, setIsCommunityPostModalOpen] = useState(false);
  const [isDailyBriefingOpen, setIsDailyBriefingOpen] = useState(false);
  const [isSavedRoutesOpen, setIsSavedRoutesOpen] = useState(false);
  const [isReputationModalOpen, setIsReputationModalOpen] = useState(false);
  const [isTripFeedbackOpen, setIsTripFeedbackOpen] = useState(false);
  const [completedTripDetails, setCompletedTripDetails] = useState<{ origin: string; destination: string; predictedFare?: number } | undefined>(undefined);

  // When city changes, set default origin & destination from city sample corridors
  const handleSelectCity = (newCity: CityConfig) => {
    setCurrentCity(newCity);
    if (newCity.sampleCorridors && newCity.sampleCorridors.length > 0) {
      setOrigin(newCity.sampleCorridors[0].origin);
      setDestination(newCity.sampleCorridors[0].destination);
    }
  };

  // Sync Data on city change
  useEffect(() => {
    fetchInitialData();
    handleSearchRoutes();
  }, [currentCity]);

  const fetchInitialData = async () => {
    try {
      const [lms, stps, incs, soses, fares, cells] = await Promise.all([
        transitApi.getLandmarks(currentCity.id),
        transitApi.getStops(currentCity.id),
        transitApi.getIncidents(),
        transitApi.getSosEvents(),
        transitApi.getFareObservations(),
        transitApi.getDemandGrid(),
      ]);

      const filteredLms = lms.filter(
        l => l.city.toLowerCase() === currentCity.id ||
             l.city.toLowerCase() === currentCity.name.toLowerCase()
      );
      const filteredStps = stps.filter(
        s => s.city.toLowerCase() === currentCity.id ||
             s.city.toLowerCase() === currentCity.name.toLowerCase()
      );

      setLandmarks(filteredLms.length > 0 ? filteredLms : ALL_NIGERIA_LANDMARKS.filter(l => l.city.toLowerCase() === currentCity.id));
      setStops(filteredStps.length > 0 ? filteredStps : ALL_NIGERIA_TRANSIT_STOPS.filter(s => s.city.toLowerCase() === currentCity.id));
      setIncidents(incs);
      setSosEvents(soses);
      setFareObservations(fares);
      setDemandCells(cells);
    } catch (err) {
      console.warn('Network offline or initial fetch fallback active:', err);
    }
  };

  const handleSearchRoutes = async (originOverride?: string, destinationOverride?: string) => {
    setIsSearching(true);
    const searchOrigin = originOverride || origin;
    const searchDestination = destinationOverride || destination;

    try {
      const data = await transitApi.searchRoutes({
        origin: searchOrigin,
        destination: searchDestination,
        preference,
        cityId: currentCity.id,
        activeIncidents: incidents,
      });

      setRoutes(data.routes || []);
      setActiveDisruptions(data.activeDisruptions || []);
      setHasAlternative(data.hasAlternative || false);
      setAlternativeRoute(data.alternativeRoute);

      if (data.routes && data.routes.length > 0) {
        setSelectedRoute(data.routes[0]);
      }
    } catch (err) {
      console.warn('Fallback search applied:', err);
    } finally {
      setIsSearching(false);
    }
  };

  // Incident Actions
  const handleCreateIncident = async (payload: any) => {
    try {
      const newInc = await transitApi.reportIncident(payload, incidents);
      setIncidents((prev) => [newInc, ...prev]);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCorroborateIncident = async (id: string) => {
    setIncidents((prev) =>
      prev.map((i) =>
        i.id === id
          ? {
              ...i,
              corroborationsCount: i.corroborationsCount + 1,
              status: i.corroborationsCount + 1 >= 3 && i.status === 'UNVERIFIED' ? 'CORROBORATED' : i.status,
            }
          : i
      )
    );
    await transitApi.corroborateIncident(id);
  };

  const handleVerifyIncident = async (id: string) => {
    setIncidents((prev) =>
      prev.map((i) => (i.id === id ? { ...i, status: 'VERIFIED' } : i))
    );
    await transitApi.verifyIncident(id, 'Safety Officer On-Duty', activeRole);
  };

  const handleResolveIncident = async (id: string) => {
    setIncidents((prev) =>
      prev.map((i) => (i.id === id ? { ...i, status: 'RESOLVED' } : i))
    );
    await transitApi.resolveIncident(id, 'Transit Operator', activeRole);
  };

  // SOS Actions
  const handleTriggerSos = async (payload: { locationName: string; category: string }): Promise<SosEvent | null> => {
    try {
      const newSos = await transitApi.triggerSos({
        locationName: payload.locationName,
        category: payload.category,
        routeContext: selectedRoute ? `${selectedRoute.origin} → ${selectedRoute.destination}` : undefined,
      });
      setSosEvents((prev) => [newSos, ...prev]);
      return newSos;
    } catch (err) {
      console.error(err);
      return null;
    }
  };

  const handleUpdateSosStatus = async (id: string, status: SosStatus, responderNotes?: string) => {
    setSosEvents((prev) =>
      prev.map((s) =>
        s.id === id
          ? {
              ...s,
              status,
              responderNotes: responderNotes || s.responderNotes,
            }
          : s
      )
    );
    await transitApi.updateSosStatus(id, status, responderNotes);
  };

  // Fare Observation Action
  const handleAddFareObservation = async (obs: Omit<FareObservation, 'id' | 'timestamp'>) => {
    try {
      const newObs = await transitApi.reportFare(obs);
      setFareObservations((prev) => [newObs, ...prev]);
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
    if (liveRoute) {
      setCompletedTripDetails({
        origin: liveRoute.origin,
        destination: liveRoute.destination,
        predictedFare: liveRoute.fareRange.max
      });
      setIsTripFeedbackOpen(true);
    }
    setIsLiveTripActive(false);
    setLiveRoute(null);
  };

  const activeSosCount = sosEvents.filter((s) => s.status === 'ACTIVE').length;
  const activeIncidentsCount = incidents.filter((i) => i.status !== 'RESOLVED').length;

  return (
    <div className="min-h-screen bg-[#FCFCFC] text-[#1A1A1A] flex flex-col font-sans selection:bg-orange-600 selection:text-white architectural-grid">
      {/* Top Main Navigation Header */}
      <Header
        currentCountry={currentCountry}
        onSelectCountry={setCurrentCountry}
        currentCity={currentCity}
        onSelectCity={handleSelectCity}
        currentLang={currentLang}
        onSelectLang={setCurrentLang}
        activeRole={activeRole}
        onSelectRole={setActiveRole}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenSos={() => setIsSosModalOpen(true)}
        onOpenAi={() => setIsAiDrawerOpen(true)}
        onOpenUssd={() => setActiveTab('ussd')}
        onOpenReputation={() => setIsReputationModalOpen(true)}
        onOpenSavedRoutes={() => setIsSavedRoutesOpen(true)}
        onOpenDailyBriefing={() => setIsDailyBriefingOpen(true)}
        activeSosCount={activeSosCount}
        activeIncidentsCount={activeIncidentsCount}
      />

      {/* Role Notice Pill Banner for Agency / Safety Moderator */}
      {activeRole === 'agency' && (
        <div className="bg-black text-white text-xs py-2.5 px-4 border-b-2 border-red-600">
          <div className="max-w-7xl mx-auto flex items-center justify-between font-mono">
            <div className="flex items-center gap-2 font-bold">
              <span className="w-2 h-2 bg-red-500 animate-ping"></span>
              <span>[ EMERGENCY AGENCY PARTNER: LASEMA / STATE DISPATCH ACTIVE ]</span>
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
      <main className="flex-1 max-w-7xl w-full mx-auto p-3 sm:p-4 lg:p-6 space-y-6">
        {/* VIEW 1: Navigate & Multimodal Journey Search (Dual-Pane) */}
        {activeTab === 'navigate' && (
          <div className="space-y-6">
            {/* What's Happening Around Me Card */}
            <WhatsHappeningAroundMe
              currentCity={currentCity}
              onOpenDailyBriefing={() => setIsDailyBriefingOpen(true)}
              onOpenSavedRoutes={() => setIsSavedRoutesOpen(true)}
              onOpenCommunityFeed={() => setActiveTab('community')}
              onSelectSavedRoute={(savedOrig, savedDest) => {
                setOrigin(savedOrig);
                setDestination(savedDest);
                handleSearchRoutes(savedOrig, savedDest);
              }}
            />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Left Pane: Search Controls or Live Trip Mode */}
              <div className="lg:col-span-5 space-y-4">
                {isLiveTripActive && liveRoute ? (
                  <LiveTripMode
                    route={liveRoute}
                    onExit={handleExitLiveTrip}
                    onOpenSos={() => setIsSosModalOpen(true)}
                    onOpenFareReport={() => {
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
                    currentCity={currentCity}
                    currentLang={currentLang}
                    landmarks={landmarks}
                    origin={origin}
                    setOrigin={setOrigin}
                    destination={destination}
                    setDestination={setDestination}
                    preference={preference}
                    setPreference={setPreference}
                    onSearch={() => handleSearchRoutes()}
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
              <div className="lg:col-span-7 h-[550px] lg:h-[calc(100vh-180px)] sticky top-20">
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
                    handleSearchRoutes(lm.name, destination);
                  }}
                  onSelectStop={(st) => {
                    setDestination(st.name);
                    handleSearchRoutes(origin, st.name);
                  }}
                />
              </div>
            </div>
          </div>
        )}

        {/* VIEW 2: Community Live Wire Feed */}
        {activeTab === 'community' && (
          <CommunityFeed
            currentCity={currentCity}
            onOpenCreateModal={() => setIsCommunityPostModalOpen(true)}
            onOpenReputationModal={() => setIsReputationModalOpen(true)}
            onBack={() => setActiveTab('navigate')}
          />
        )}

        {/* VIEW 3: Full Map View */}
        {activeTab === 'map' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between bg-white border-2 border-black p-3 shadow-[3px_3px_0px_#000]">
              <button
                onClick={() => setActiveTab('navigate')}
                className="inline-flex items-center gap-2 text-black hover:text-orange-600 font-mono font-bold text-xs uppercase transition cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>← Back to Route Planner & Navigation</span>
              </button>
              <button
                onClick={() => setActiveTab('navigate')}
                className="w-7 h-7 bg-neutral-100 hover:bg-neutral-200 text-black border border-black flex items-center justify-center transition cursor-pointer"
                title="Close Full Map"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="h-[calc(100vh-200px)] w-full">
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
          </div>
        )}

        {/* VIEW 4: Fare Intelligence */}
        {activeTab === 'fares' && (
          <FareIntelligenceView
            currentCity={currentCity}
            observations={fareObservations}
            onAddObservation={handleAddFareObservation}
            currency={currentCity.currencySymbol}
            onBack={() => setActiveTab('navigate')}
          />
        )}

        {/* VIEW 5: Public Safety & Threat Radar */}
        {activeTab === 'safety' && (
          <IncidentListView
            incidents={incidents}
            onOpenReportModal={() => setIsReportModalOpen(true)}
            onCorroborate={handleCorroborateIncident}
            onVerify={handleVerifyIncident}
            onResolve={handleResolveIncident}
            userRole={activeRole}
            onBack={() => setActiveTab('navigate')}
          />
        )}

        {/* VIEW 6: USSD Phone Simulator */}
        {activeTab === 'ussd' && (
          <UssdPhoneSimulator
            onTriggerSosDirect={() => setIsSosModalOpen(true)}
            onBack={() => setActiveTab('navigate')}
          />
        )}

        {/* VIEW 7: Geospatial H3 & Kafka Event Stream */}
        {activeTab === 'analytics' && (
          <AnalyticsAndEventsDashboard 
            onBack={() => setActiveTab('navigate')}
          />
        )}

        {/* SPECIAL ROLE VIEW: Agency Emergency Hub */}
        {activeTab === 'agency_hub' && (
          <AgencyEmergencyDashboard
            sosEvents={sosEvents}
            onUpdateStatus={handleUpdateSosStatus}
            onBack={() => setActiveTab('navigate')}
          />
        )}

        {/* SPECIAL ROLE VIEW: Safety Moderator Queue */}
        {activeTab === 'mod_queue' && (
          <SafetyModeratorPortal
            incidents={incidents}
            onVerify={handleVerifyIncident}
            onResolve={handleResolveIncident}
            onBack={() => setActiveTab('navigate')}
          />
        )}

        {/* SPECIAL ROLE VIEW: Operator Portal */}
        {activeTab === 'operator_portal' && (
          <OperatorPortal
            onBack={() => setActiveTab('navigate')}
            onBroadcastAlert={(msg) => {
              handleCreateIncident({
                category: 'disruption',
                incidentType: 'Operator Concourse Advisory',
                locationName: `${currentCity.name} Transport Concourse`,
                description: msg,
                severity: 'low',
                isAnonymous: false,
              });
            }}
            onUpdateOperatorFare={(corridor, minF, maxF) => {
              handleAddFareObservation({
                origin: corridor.split('-')[0].trim(),
                destination: corridor.split('-')[1]?.trim() || 'Central Concourse',
                mode: 'danfo',
                amountPaid: Math.round((minF + maxF) / 2),
                timeOfDay: 'Official Park Tariff',
                notes: `Union verified tariff: ${currentCity.currencySymbol}${minF}–${currentCity.currencySymbol}${maxF}`,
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
          onClick={() => setIsCommunityPostModalOpen(true)}
          className="w-12 h-12 bg-orange-600 text-white border-2 border-black shadow-[3px_3px_0px_#000] flex items-center justify-center cursor-pointer active:translate-x-0.5 active:translate-y-0.5 font-bold"
          title="Post Transit Update"
        >
          <MessageSquare className="w-5 h-5 text-white" />
        </button>

        <button
          onClick={() => setIsAiDrawerOpen(true)}
          className="w-12 h-12 bg-white text-black border-2 border-black shadow-[3px_3px_0px_#000] flex items-center justify-center cursor-pointer active:translate-x-0.5 active:translate-y-0.5 font-bold"
          title="Ask RouteWise AI"
        >
          <Sparkles className="w-5 h-5 text-orange-600" />
        </button>

        <button
          onClick={() => setIsSosModalOpen(true)}
          className="w-12 h-12 bg-red-600 text-white border-2 border-black shadow-[3px_3px_0px_#000] flex items-center justify-center font-display font-black text-xs cursor-pointer active:translate-x-0.5 active:translate-y-0.5"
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
          onReportFare={() => {
            setDetailModalRoute(null);
            setActiveTab('fares');
          }}
        />
      )}

      {/* Incident Reporting Modal */}
      {isReportModalOpen && (
        <IncidentReportingModal
          currentCity={currentCity}
          onClose={() => setIsReportModalOpen(false)}
          onSubmit={handleCreateIncident}
        />
      )}

      {/* SOS Emergency Modal */}
      {isSosModalOpen && (
        <SosEmergencyModal
          onClose={() => setIsSosModalOpen(false)}
          onTriggerSos={handleTriggerSos}
          currentLocationName={selectedRoute?.origin || `${currentCity.name} Central Concourse`}
        />
      )}

      {/* RouteWise AI Drawer */}
      <AiAssistantDrawer
        isOpen={isAiDrawerOpen}
        onClose={() => setIsAiDrawerOpen(false)}
        currentCity={currentCity}
      />

      {/* Create Community Post Modal */}
      <CreateCommunityPostModal
        isOpen={isCommunityPostModalOpen}
        onClose={() => setIsCommunityPostModalOpen(false)}
        currentCity={currentCity}
        onPostCreated={() => {
          // If on community tab, refresh is handled automatically or state synced
        }}
      />

      {/* Daily Briefing Modal */}
      <DailyBriefingModal
        isOpen={isDailyBriefingOpen}
        onClose={() => setIsDailyBriefingOpen(false)}
        currentCity={currentCity}
        onSelectRoute={(orig, dest) => {
          setOrigin(orig);
          setDestination(dest);
          handleSearchRoutes(orig, dest);
          setActiveTab('navigate');
        }}
      />

      {/* Saved Routes Widget Modal */}
      <SavedRoutesWidget
        isOpen={isSavedRoutesOpen}
        onClose={() => setIsSavedRoutesOpen(false)}
        currentCity={currentCity}
        onSelectRoute={(orig, dest) => {
          setOrigin(orig);
          setDestination(dest);
          handleSearchRoutes(orig, dest);
          setActiveTab('navigate');
        }}
      />

      {/* User Reputation & Badges Modal */}
      <UserReputationModal
        isOpen={isReputationModalOpen}
        onClose={() => setIsReputationModalOpen(false)}
      />

      {/* Post Trip Feedback Modal */}
      <PostTripFeedbackModal
        isOpen={isTripFeedbackOpen}
        onClose={() => setIsTripFeedbackOpen(false)}
        tripDetails={completedTripDetails}
      />
    </div>
  );
}

export default App;
