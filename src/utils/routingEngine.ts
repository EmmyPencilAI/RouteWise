import { RouteOption, TravelPreference, TransportMode, RouteSegment } from '../types';
import { DEMO_OJOTA_TO_YABA_ROUTES, DISRUPTION_ALTERNATIVE_ROUTE, INITIAL_INCIDENTS } from '../data/seedData';

interface SearchParams {
  origin: string;
  destination: string;
  preference?: TravelPreference;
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
  const originQuery = (params.origin || 'Ojota').trim().toLowerCase();
  const destQuery = (params.destination || 'Yaba').trim().toLowerCase();
  const pref = params.preference || 'balanced';

  // Check active incidents along corridors
  const activeCorridorIncidents = activeIncidents.filter(i => 
    i.status !== 'RESOLVED' && 
    (i.locationName.toLowerCase().includes('oshodi') || 
     i.locationName.toLowerCase().includes('anthony') || 
     i.locationName.toLowerCase().includes('ojota'))
  );

  let activeDisruptionMessages: string[] = [];
  if (activeCorridorIncidents.length > 0) {
    activeDisruptionMessages = activeCorridorIncidents.map(i => 
      `${i.incidentType} reported near ${i.locationName} (${i.status})`
    );
  }

  // If search is Ojota -> Yaba or contains key transit nodes
  if (
    (originQuery.includes('ojota') || originQuery.includes('maryland') || originQuery.includes('berger')) &&
    (destQuery.includes('yaba') || destQuery.includes('sabo') || destQuery.includes('tejuosho'))
  ) {
    let routes = [...DEMO_OJOTA_TO_YABA_ROUTES];

    // Filter or sort according to preference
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

  // Dynamically generate intelligent multimodal journey for other African urban pairs
  const dynamicRoutes = generateDynamicAfricanRoutes(params.origin, params.destination, pref);
  
  return {
    routes: dynamicRoutes,
    activeDisruptions: activeDisruptionMessages,
    hasAlternative: false
  };
}

function generateDynamicAfricanRoutes(origin: string, destination: string, pref: TravelPreference): RouteOption[] {
  const orig = origin || 'Ikeja';
  const dest = destination || 'CMS Marina';

  // Option 1: BRT / Direct Transit
  const opt1: RouteOption = {
    id: `route-${Date.now()}-1`,
    title: 'Option 1: Balanced (Express BRT + Local Transit)',
    priorityType: 'balanced',
    origin: orig,
    destination: dest,
    totalMinutes: 48,
    minFare: 750,
    maxFare: 1000,
    averageFare: 850,
    currency: '₦',
    transferCount: 1,
    walkingDistanceMeters: 320,
    safetyScore: 88,
    riskLevel: 'LOW',
    riskReason: 'Dedicated express transit lane with official Cowry electronic ticketing.',
    recommendedTag: 'RECOMMENDED',
    modes: ['walking', 'keke', 'brt', 'walking'],
    activeDisruptions: [],
    segments: [
      {
        id: 'dyn-seg-1',
        mode: 'walking',
        originName: `${orig} Concourse`,
        originCoord: [6.5980, 3.3440],
        destinationName: `${orig} BRT Feeder Bay`,
        destinationCoord: [6.5960, 3.3460],
        boardingPoint: 'Main sidewalk ramp by marked bus pole',
        dropoffPoint: 'BRT boarding gate',
        estimatedMinutes: 4,
        minFare: 0,
        maxFare: 0,
        averageFare: 0,
        humanInstruction: `Walk from ${orig} toward the main transit concourse on the right side of the footbridge.`,
        localTips: 'Keep valuables secure in crowded pedestrian pathways.',
        confidenceScore: 'High',
        safetyScore: 90,
        frequencyMin: 0,
        pathPolyline: [[6.5980, 3.3440], [6.5960, 3.3460]]
      },
      {
        id: 'dyn-seg-2',
        mode: 'keke',
        originName: `${orig} BRT Feeder Bay`,
        originCoord: [6.5960, 3.3460],
        destinationName: 'Main Arterial Interchange',
        destinationCoord: [6.5492, 3.3536],
        boardingPoint: 'Feeder tricycle lane',
        dropoffPoint: 'Interchange main passenger terminal',
        estimatedMinutes: 14,
        minFare: 250,
        maxFare: 350,
        averageFare: 300,
        humanInstruction: `Take Keke towards the main arterial interchange. Tell the driver you are dropping at the terminal.`,
        localTips: 'Have exact change ready.',
        confidenceScore: 'High',
        safetyScore: 84,
        frequencyMin: 2,
        pathPolyline: [[6.5960, 3.3460], [6.5700, 3.3500], [6.5492, 3.3536]]
      },
      {
        id: 'dyn-seg-3',
        mode: 'brt',
        originName: 'Main Arterial Interchange',
        originCoord: [6.5492, 3.3536],
        destinationName: `${dest} Terminal`,
        destinationCoord: [6.4528, 3.3892],
        boardingPoint: 'Terminal Gate A dedicated coach line',
        dropoffPoint: `${dest} main exit gate`,
        estimatedMinutes: 26,
        minFare: 500,
        maxFare: 650,
        averageFare: 550,
        humanInstruction: `Board the direct high-capacity BRT coach straight to ${dest}.`,
        localTips: 'Tap Cowry card at turnstile. Buses are air-conditioned.',
        confidenceScore: 'High',
        safetyScore: 92,
        frequencyMin: 5,
        pathPolyline: [[6.5492, 3.3536], [6.5000, 3.3700], [6.4528, 3.3892]]
      },
      {
        id: 'dyn-seg-4',
        mode: 'walking',
        originName: `${dest} Terminal`,
        originCoord: [6.4528, 3.3892],
        destinationName: dest,
        destinationCoord: [6.4540, 3.3910],
        boardingPoint: 'Platform exit',
        dropoffPoint: 'Destination entry',
        estimatedMinutes: 4,
        minFare: 0,
        maxFare: 0,
        averageFare: 0,
        humanInstruction: `Exit the terminal and walk 200m to your destination in ${dest}.`,
        localTips: 'Use the signalized pedestrian crossing.',
        confidenceScore: 'High',
        safetyScore: 88,
        frequencyMin: 0,
        pathPolyline: [[6.4528, 3.3892], [6.4540, 3.3910]]
      }
    ]
  };

  // Option 2: Cheapest (Yellow Danfo Bus Chain)
  const opt2: RouteOption = {
    id: `route-${Date.now()}-2`,
    title: 'Option 2: Cheapest (Danfo Local Route)',
    priorityType: 'cheapest',
    origin: orig,
    destination: dest,
    totalMinutes: 65,
    minFare: 550,
    maxFare: 750,
    averageFare: 600,
    currency: '₦',
    transferCount: 2,
    walkingDistanceMeters: 620,
    safetyScore: 74,
    riskLevel: 'MODERATE',
    riskReason: 'Conductor cash negotiations and crowded loading bay.',
    recommendedTag: 'CHEAPEST',
    modes: ['walking', 'danfo', 'danfo', 'walking'],
    activeDisruptions: [],
    segments: [
      {
        id: 'dyn2-seg-1',
        mode: 'walking',
        originName: `${orig} Concourse`,
        originCoord: [6.5980, 3.3440],
        destinationName: `${orig} Danfo Park Underbridge`,
        destinationCoord: [6.5950, 3.3420],
        boardingPoint: 'Underbridge informal park',
        dropoffPoint: 'Bus boarding queue',
        estimatedMinutes: 6,
        minFare: 0,
        maxFare: 0,
        averageFare: 0,
        humanInstruction: `Walk under the flyover to the active informal Danfo loading park.`,
        localTips: 'Listen for agbero conductor calling your direction.',
        confidenceScore: 'High',
        safetyScore: 78,
        frequencyMin: 0,
        pathPolyline: [[6.5980, 3.3440], [6.5950, 3.3420]]
      },
      {
        id: 'dyn2-seg-2',
        mode: 'danfo',
        originName: `${orig} Danfo Park Underbridge`,
        originCoord: [6.5950, 3.3420],
        destinationName: 'Middle Transfer Junction',
        destinationCoord: [6.5200, 3.3600],
        boardingPoint: 'Bay 2 front seats',
        dropoffPoint: 'Roundabout bus stop',
        estimatedMinutes: 32,
        minFare: 300,
        maxFare: 400,
        averageFare: 350,
        humanInstruction: `Board yellow Danfo. Tell conductor you have exact cash.`,
        localTips: 'Enter with ₦100/₦200 notes to avoid change disputes.',
        confidenceScore: 'Medium',
        safetyScore: 75,
        frequencyMin: 2,
        pathPolyline: [[6.5950, 3.3420], [6.5500, 3.3550], [6.5200, 3.3600]]
      },
      {
        id: 'dyn2-seg-3',
        mode: 'danfo',
        originName: 'Middle Transfer Junction',
        originCoord: [6.5200, 3.3600],
        destinationName: `${dest} Concourse`,
        destinationCoord: [6.4528, 3.3892],
        boardingPoint: 'Lay-by bus stop',
        dropoffPoint: 'Commercial drop point',
        estimatedMinutes: 22,
        minFare: 250,
        maxFare: 350,
        averageFare: 250,
        humanInstruction: `Transfer into a connecting Danfo towards ${dest}.`,
        localTips: 'Confirm price with conductor before putting your foot inside.',
        confidenceScore: 'Medium',
        safetyScore: 72,
        frequencyMin: 3,
        pathPolyline: [[6.5200, 3.3600], [6.4800, 3.3750], [6.4528, 3.3892]]
      },
      {
        id: 'dyn2-seg-4',
        mode: 'walking',
        originName: `${dest} Concourse`,
        originCoord: [6.4528, 3.3892],
        destinationName: dest,
        destinationCoord: [6.4540, 3.3910],
        boardingPoint: 'Main street',
        dropoffPoint: 'Final point',
        estimatedMinutes: 5,
        minFare: 0,
        maxFare: 0,
        averageFare: 0,
        humanInstruction: `Walk to final destination.`,
        localTips: 'Watch for motorcycles on sidewalks.',
        confidenceScore: 'High',
        safetyScore: 82,
        frequencyMin: 0,
        pathPolyline: [[6.4528, 3.3892], [6.4540, 3.3910]]
      }
    ]
  };

  // Option 3: Fastest
  const opt3: RouteOption = {
    id: `route-${Date.now()}-3`,
    title: 'Option 3: Fastest (Express Highway / Corridor)',
    priorityType: 'fastest',
    origin: orig,
    destination: dest,
    totalMinutes: 38,
    minFare: 1100,
    maxFare: 1500,
    averageFare: 1300,
    currency: '₦',
    transferCount: 1,
    walkingDistanceMeters: 210,
    safetyScore: 86,
    riskLevel: 'LOW',
    riskReason: 'Direct arterial highway transit with minimal transfer dwell time.',
    recommendedTag: 'FASTEST',
    modes: ['walking', 'brt', 'keke'],
    activeDisruptions: [],
    segments: [
      {
        id: 'dyn3-seg-1',
        mode: 'walking',
        originName: `${orig} Concourse`,
        originCoord: [6.5980, 3.3440],
        destinationName: `${orig} Highway Express Terminal`,
        destinationCoord: [6.5970, 3.3450],
        boardingPoint: 'Gate 1',
        dropoffPoint: 'Express boarding platform',
        estimatedMinutes: 3,
        minFare: 0,
        maxFare: 0,
        averageFare: 0,
        humanInstruction: `Walk 120m to the Highway Express terminal platform.`,
        localTips: 'Express buses depart as soon as all seats are filled.',
        confidenceScore: 'High',
        safetyScore: 90,
        frequencyMin: 0,
        pathPolyline: [[6.5980, 3.3440], [6.5970, 3.3450]]
      },
      {
        id: 'dyn3-seg-2',
        mode: 'brt',
        originName: `${orig} Highway Express Terminal`,
        originCoord: [6.5970, 3.3450],
        destinationName: `${dest} Expressway Junction`,
        destinationCoord: [6.4560, 3.3880],
        boardingPoint: 'Bay 1 Express Coach',
        dropoffPoint: 'Expressway Flyover drop',
        estimatedMinutes: 25,
        minFare: 800,
        maxFare: 1000,
        averageFare: 900,
        humanInstruction: `Board nonstop express coach via the dedicated corridor straight to ${dest}.`,
        localTips: 'Avoids all intermediate local park stops.',
        confidenceScore: 'High',
        safetyScore: 92,
        frequencyMin: 5,
        pathPolyline: [[6.5970, 3.3450], [6.5200, 3.3650], [6.4560, 3.3880]]
      },
      {
        id: 'dyn3-seg-3',
        mode: 'keke',
        originName: `${dest} Expressway Junction`,
        originCoord: [6.4560, 3.3880],
        destinationName: dest,
        destinationCoord: [6.4540, 3.3910],
        boardingPoint: 'Last-mile tricycle stand',
        dropoffPoint: 'Destination doorstep',
        estimatedMinutes: 10,
        minFare: 300,
        maxFare: 500,
        averageFare: 400,
        humanInstruction: `Take quick last-mile Keke straight to your destination.`,
        localTips: 'Direct door-to-door drop.',
        confidenceScore: 'High',
        safetyScore: 84,
        frequencyMin: 1,
        pathPolyline: [[6.4560, 3.3880], [6.4540, 3.3910]]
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
  }

  return allRoutes;
}
