import { RouteOption, TravelPreference, TransportMode, RouteSegment, CityConfig } from '../types';
import { DEMO_OJOTA_TO_YABA_ROUTES, DISRUPTION_ALTERNATIVE_ROUTE, INITIAL_INCIDENTS } from '../data/seedData';
import { CITIES_DATA, ALL_NIGERIA_LANDMARKS } from '../data/nigeriaCitiesData';

interface SearchParams {
  origin: string;
  destination: string;
  preference?: TravelPreference;
  cityId?: string;
  maxWalkingMeters?: number;
  accessibleOnly?: boolean;
}

export function calculateRoutes(
  params: SearchParams,
  activeIncidents = INITIAL_INCIDENTS
): { 
  routes: RouteOption[]; 
  activeDisruptions: string[]; 
  hasAlternative: boolean;
  alternativeRoute?: RouteOption;
} {
  const originQuery = (params.origin || 'Ojota').trim();
  const destQuery = (params.destination || 'Yaba').trim();
  const pref = params.preference || 'balanced';
  const cityId = params.cityId || 'lagos';

  const city = CITIES_DATA.find(c => c.id === cityId) || CITIES_DATA[0];

  // Check active incidents along corridors
  const activeCorridorIncidents = activeIncidents.filter(i => 
    i.status !== 'RESOLVED' && 
    (i.locationName.toLowerCase().includes(originQuery.toLowerCase()) || 
     i.locationName.toLowerCase().includes(destQuery.toLowerCase()) ||
     i.locationName.toLowerCase().includes('oshodi') ||
     i.locationName.toLowerCase().includes('berger') ||
     i.locationName.toLowerCase().includes('iwo road') ||
     i.locationName.toLowerCase().includes('mile 1'))
  );

  let activeDisruptionMessages: string[] = [];
  if (activeCorridorIncidents.length > 0) {
    activeDisruptionMessages = activeCorridorIncidents.map(i => 
      `${i.incidentType} reported near ${i.locationName} (${i.status})`
    );
  }

  // If Lagos and Ojota -> Yaba
  if (
    city.id === 'lagos' &&
    (originQuery.toLowerCase().includes('ojota') || originQuery.toLowerCase().includes('maryland') || originQuery.toLowerCase().includes('berger')) &&
    (destQuery.toLowerCase().includes('yaba') || destQuery.toLowerCase().includes('sabo') || destQuery.toLowerCase().includes('tejuosho'))
  ) {
    let routes = [...DEMO_OJOTA_TO_YABA_ROUTES];

    if (pref === 'cheapest') {
      routes.sort((a, b) => a.averageFare - b.averageFare);
    } else if (pref === 'fastest') {
      routes.sort((a, b) => a.totalMinutes - b.totalMinutes);
    } else if (pref === 'safer') {
      routes.sort((a, b) => b.safetyScore - a.safetyScore);
    } else if (pref === 'fewer_transfers') {
      routes.sort((a, b) => a.transferCount - b.transferCount);
    } else if (pref === 'less_walking') {
      routes.sort((a, b) => a.walkingDistanceMeters - b.walkingDistanceMeters);
    }

    return {
      routes,
      activeDisruptions: activeDisruptionMessages,
      hasAlternative: true,
      alternativeRoute: DISRUPTION_ALTERNATIVE_ROUTE
    };
  }

  // Dynamically generate intelligent multimodal journey for the selected city
  const dynamicRoutes = generateDynamicCityRoutes(originQuery, destQuery, pref, city);
  
  return {
    routes: dynamicRoutes,
    activeDisruptions: activeDisruptionMessages,
    hasAlternative: dynamicRoutes.length > 1,
    alternativeRoute: dynamicRoutes.length > 1 ? dynamicRoutes[1] : undefined
  };
}

function generateDynamicCityRoutes(
  origin: string, 
  destination: string, 
  pref: TravelPreference,
  city: CityConfig
): RouteOption[] {
  const orig = origin || (city.sampleCorridors[0]?.origin || 'Central Park');
  const dest = destination || (city.sampleCorridors[0]?.destination || 'Town Concourse');
  const currency = city.currencySymbol || '₦';
  const minibusName = city.localTerminology.minibus || 'Minibus';
  const tricycleName = city.localTerminology.tricycle || 'Tricycle';
  const centerLat = city.center[0];
  const centerLng = city.center[1];

  // Coordinates synthesis around the city center
  const originCoord: [number, number] = [centerLat + 0.024, centerLng - 0.018];
  const midCoord1: [number, number] = [centerLat + 0.010, centerLng - 0.005];
  const midCoord2: [number, number] = [centerLat - 0.008, centerLng + 0.012];
  const destCoord: [number, number] = [centerLat - 0.022, centerLng + 0.020];

  // Option 1: Balanced (Primary Multimodal Journey)
  const opt1: RouteOption = {
    id: `route-${city.id}-${Date.now()}-1`,
    title: `Option 1: Balanced (${minibusName} + ${tricycleName} Feeder)`,
    priorityType: 'balanced',
    origin: orig,
    destination: dest,
    totalMinutes: 42,
    minFare: 650,
    maxFare: 850,
    averageFare: 750,
    currency,
    transferCount: 1,
    walkingDistanceMeters: 340,
    safetyScore: 88,
    riskLevel: 'LOW',
    riskReason: `Well-lit transfer points along the primary ${city.name} transit corridor.`,
    recommendedTag: 'RECOMMENDED',
    modes: ['walking', 'keke', 'minibus', 'walking'],
    activeDisruptions: [],
    segments: [
      {
        id: `seg-${city.id}-1`,
        mode: 'walking',
        originName: `${orig} Concourse`,
        originCoord,
        destinationName: `${orig} ${tricycleName} Feeder Stand`,
        destinationCoord: [originCoord[0] - 0.002, originCoord[1] + 0.002],
        boardingPoint: `Beside pedestrian crossing / ${city.localTerminology.terminal}`,
        dropoffPoint: `${tricycleName} loading queue`,
        estimatedMinutes: 4,
        minFare: 0,
        maxFare: 0,
        averageFare: 0,
        humanInstruction: `Walk 180m from ${orig} toward the ${tricycleName} loading stand on the left side of the junction.`,
        localTips: `Look for the official loading bay sign near ${orig}.`,
        confidenceScore: 'High',
        safetyScore: 90,
        frequencyMin: 0,
        pathPolyline: [originCoord, [originCoord[0] - 0.002, originCoord[1] + 0.002]]
      },
      {
        id: `seg-${city.id}-2`,
        mode: 'keke',
        originName: `${orig} ${tricycleName} Feeder Stand`,
        originCoord: [originCoord[0] - 0.002, originCoord[1] + 0.002],
        destinationName: `Main Central Transfer Junction`,
        destinationCoord: midCoord1,
        boardingPoint: `${tricycleName} direct line`,
        dropoffPoint: `Main junction commercial bank apron`,
        estimatedMinutes: 12,
        minFare: 250,
        maxFare: 350,
        averageFare: 300,
        humanInstruction: `Take ${tricycleName} straight to the central transfer junction. Tell the operator you are dropping at the ${minibusName} garage.`,
        localTips: 'Have exact cash ready to avoid delay.',
        confidenceScore: 'High',
        safetyScore: 86,
        frequencyMin: 2,
        pathPolyline: [[originCoord[0] - 0.002, originCoord[1] + 0.002], midCoord1]
      },
      {
        id: `seg-${city.id}-3`,
        mode: 'minibus',
        originName: `Main Central Transfer Junction`,
        originCoord: midCoord1,
        destinationName: `${dest} Concourse`,
        destinationCoord: destCoord,
        boardingPoint: `Main ${minibusName} express bay`,
        dropoffPoint: `${dest} passenger dropoff gate`,
        estimatedMinutes: 22,
        minFare: 400,
        maxFare: 500,
        averageFare: 450,
        humanInstruction: `Board the direct ${minibusName} heading straight toward ${dest}.`,
        localTips: `Sit near the front row for an easy exit at ${dest}.`,
        confidenceScore: 'High',
        safetyScore: 87,
        frequencyMin: 4,
        pathPolyline: [midCoord1, midCoord2, destCoord]
      },
      {
        id: `seg-${city.id}-4`,
        mode: 'walking',
        originName: `${dest} Concourse`,
        originCoord: destCoord,
        destinationName: dest,
        destinationCoord: [destCoord[0] + 0.002, destCoord[1] + 0.002],
        boardingPoint: `Platform exit`,
        dropoffPoint: `Final destination`,
        estimatedMinutes: 4,
        minFare: 0,
        maxFare: 0,
        averageFare: 0,
        humanInstruction: `Walk 160m along the sidewalk into your final destination in ${dest}.`,
        localTips: 'Safe, busy pedestrian area.',
        confidenceScore: 'High',
        safetyScore: 92,
        frequencyMin: 0,
        pathPolyline: [destCoord, [destCoord[0] + 0.002, destCoord[1] + 0.002]]
      }
    ]
  };

  // Option 2: Cheapest (Direct Local Minibus / Shared Transit)
  const opt2: RouteOption = {
    id: `route-${city.id}-${Date.now()}-2`,
    title: `Option 2: Cheapest (Standard ${minibusName} Local)`,
    priorityType: 'cheapest',
    origin: orig,
    destination: dest,
    totalMinutes: 52,
    minFare: 450,
    maxFare: 600,
    averageFare: 500,
    currency,
    transferCount: 1,
    walkingDistanceMeters: 480,
    safetyScore: 78,
    riskLevel: 'LOW',
    riskReason: `Standard daytime ${city.name} municipal transit route.`,
    recommendedTag: 'CHEAPEST',
    modes: ['walking', 'minibus', 'walking'],
    activeDisruptions: [],
    segments: [
      {
        id: `seg2-${city.id}-1`,
        mode: 'walking',
        originName: `${orig} Concourse`,
        originCoord,
        destinationName: `${orig} Informal Park`,
        destinationCoord: [originCoord[0] - 0.004, originCoord[1] + 0.001],
        boardingPoint: `Street corner loading stand`,
        dropoffPoint: `Minibus bay`,
        estimatedMinutes: 6,
        minFare: 0,
        maxFare: 0,
        averageFare: 0,
        humanInstruction: `Walk 250m to the active street-side ${minibusName} park.`,
        localTips: 'Listen for the conductor calling your route.',
        confidenceScore: 'High',
        safetyScore: 80,
        frequencyMin: 0,
        pathPolyline: [originCoord, [originCoord[0] - 0.004, originCoord[1] + 0.001]]
      },
      {
        id: `seg2-${city.id}-2`,
        mode: 'minibus',
        originName: `${orig} Informal Park`,
        originCoord: [originCoord[0] - 0.004, originCoord[1] + 0.001],
        destinationName: `${dest} Junction`,
        destinationCoord: destCoord,
        boardingPoint: `Main line`,
        dropoffPoint: `Junction drop zone`,
        estimatedMinutes: 40,
        minFare: 450,
        maxFare: 600,
        averageFare: 500,
        humanInstruction: `Board the ${minibusName} straight to ${dest}.`,
        localTips: 'Confirm fare before boarding.',
        confidenceScore: 'Medium',
        safetyScore: 78,
        frequencyMin: 3,
        pathPolyline: [[originCoord[0] - 0.004, originCoord[1] + 0.001], midCoord1, destCoord]
      },
      {
        id: `seg2-${city.id}-3`,
        mode: 'walking',
        originName: `${dest} Junction`,
        originCoord: destCoord,
        destinationName: dest,
        destinationCoord: [destCoord[0] + 0.003, destCoord[1] + 0.001],
        boardingPoint: `Junction`,
        dropoffPoint: `Destination`,
        estimatedMinutes: 6,
        minFare: 0,
        maxFare: 0,
        averageFare: 0,
        humanInstruction: `Walk 230m to your destination in ${dest}.`,
        localTips: 'Keep to the pedestrian lane.',
        confidenceScore: 'High',
        safetyScore: 84,
        frequencyMin: 0,
        pathPolyline: [destCoord, [destCoord[0] + 0.003, destCoord[1] + 0.001]]
      }
    ]
  };

  // Option 3: Fastest (Express Corridor)
  const opt3: RouteOption = {
    id: `route-${city.id}-${Date.now()}-3`,
    title: `Option 3: Fastest (Express Highway Shuttle / Cab)`,
    priorityType: 'fastest',
    origin: orig,
    destination: dest,
    totalMinutes: 28,
    minFare: 1000,
    maxFare: 1400,
    averageFare: 1200,
    currency,
    transferCount: 0,
    walkingDistanceMeters: 180,
    safetyScore: 92,
    riskLevel: 'LOW',
    riskReason: `Nonstop express arterial corridor with verified union operators.`,
    recommendedTag: 'FASTEST',
    modes: ['walking', 'taxi', 'walking'],
    activeDisruptions: [],
    segments: [
      {
        id: `seg3-${city.id}-1`,
        mode: 'walking',
        originName: `${orig} Concourse`,
        originCoord,
        destinationName: `${orig} Express Stand`,
        destinationCoord: [originCoord[0] - 0.001, originCoord[1] + 0.001],
        boardingPoint: `Express taxi stand`,
        dropoffPoint: `Vehicle door`,
        estimatedMinutes: 2,
        minFare: 0,
        maxFare: 0,
        averageFare: 0,
        humanInstruction: `Walk 80m directly to the registered express taxi stand.`,
        localTips: 'Official numbered cabs only.',
        confidenceScore: 'High',
        safetyScore: 94,
        frequencyMin: 0,
        pathPolyline: [originCoord, [originCoord[0] - 0.001, originCoord[1] + 0.001]]
      },
      {
        id: `seg3-${city.id}-2`,
        mode: 'taxi',
        originName: `${orig} Express Stand`,
        originCoord: [originCoord[0] - 0.001, originCoord[1] + 0.001],
        destinationName: `${dest} Concourse`,
        destinationCoord: destCoord,
        boardingPoint: `Express bay 1`,
        dropoffPoint: `Main gate`,
        estimatedMinutes: 24,
        minFare: 1000,
        maxFare: 1400,
        averageFare: 1200,
        humanInstruction: `Ride express shuttle / shared cab nonstop via expressway straight to ${dest}.`,
        localTips: 'Air-conditioned and quickest option during peak hours.',
        confidenceScore: 'High',
        safetyScore: 92,
        frequencyMin: 2,
        pathPolyline: [[originCoord[0] - 0.001, originCoord[1] + 0.001], midCoord1, midCoord2, destCoord]
      },
      {
        id: `seg3-${city.id}-3`,
        mode: 'walking',
        originName: `${dest} Concourse`,
        originCoord: destCoord,
        destinationName: dest,
        destinationCoord: [destCoord[0] + 0.001, destCoord[1] + 0.001],
        boardingPoint: `Drop area`,
        dropoffPoint: `Destination`,
        estimatedMinutes: 2,
        minFare: 0,
        maxFare: 0,
        averageFare: 0,
        humanInstruction: `Walk 100m to your doorstep.`,
        localTips: 'Immediate arrival.',
        confidenceScore: 'High',
        safetyScore: 95,
        frequencyMin: 0,
        pathPolyline: [destCoord, [destCoord[0] + 0.001, destCoord[1] + 0.001]]
      }
    ]
  };

  let allRoutes = [opt1, opt2, opt3];
  if (pref === 'cheapest') {
    allRoutes.sort((a, b) => a.averageFare - b.averageFare);
  } else if (pref === 'fastest') {
    allRoutes.sort((a, b) => a.totalMinutes - b.totalMinutes);
  } else if (pref === 'safer') {
    allRoutes.sort((a, b) => b.safetyScore - a.safetyScore);
  } else if (pref === 'fewer_transfers') {
    allRoutes.sort((a, b) => a.transferCount - b.transferCount);
  } else if (pref === 'less_walking') {
    allRoutes.sort((a, b) => a.walkingDistanceMeters - b.walkingDistanceMeters);
  }

  return allRoutes;
}
