import { RouteOption, TravelPreference, TransportMode, RouteSegment } from '../src/types';
import { DEMO_OJOTA_TO_YABA_ROUTES, DISRUPTION_ALTERNATIVE_ROUTE } from '../src/data/seedData';
import { store } from './store';

interface SearchParams {
  origin: string;
  destination: string;
  preference?: TravelPreference;
  maxWalkingMeters?: number;
  accessibleOnly?: boolean;
}

export function searchRoutes(params: SearchParams): { 
  routes: RouteOption[]; 
  activeDisruptions: string[]; 
  hasAlternative: boolean;
  alternativeRoute?: RouteOption;
} {
  const originQuery = (params.origin || 'Ojota').trim().toLowerCase();
  const destQuery = (params.destination || 'Yaba').trim().toLowerCase();
  const pref = params.preference || 'balanced';

  // Check active incidents along Oshodi / Anthony / Ojota corridor
  const activeCorridorIncidents = store.incidents.filter(i => 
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

  // If search is Ojota -> Yaba or generic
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

    // Check if disruption makes alternative route relevant
    const hasDisruption = activeCorridorIncidents.some(i => i.severity === 'high' || i.category === 'road' || i.incidentType.includes('blockage'));
    
    return {
      routes,
      activeDisruptions: activeDisruptionMessages,
      hasAlternative: true,
      alternativeRoute: DISRUPTION_ALTERNATIVE_ROUTE
    };
  }

  // Dynamically generate intelligent multimodal journey for other African urban pairs (e.g., Ikeja -> CMS Marina, Oshodi -> Lekki, Berger -> VI, Mile 2 -> CMS)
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
    safetyScore: 76,
    riskLevel: 'MODERATE',
    riskReason: 'Multiple informal bus transfers; confirm fare with conductor before entering.',
    recommendedTag: 'BUDGET CHOICE',
    modes: ['walking', 'danfo', 'danfo', 'walking'],
    activeDisruptions: [],
    segments: [
      {
        id: 'dyn-seg-c1',
        mode: 'danfo',
        originName: `${orig} Motor Park`,
        originCoord: [6.5980, 3.3440],
        destinationName: 'Midway Concourse',
        destinationCoord: [6.5492, 3.3536],
        boardingPoint: 'Underbridge Danfo queue',
        dropoffPoint: 'Main bus stop',
        estimatedMinutes: 28,
        minFare: 300,
        maxFare: 400,
        averageFare: 350,
        humanInstruction: `Take yellow Danfo toward midway stop. Inform conductor before boarding.`,
        localTips: 'Avoid sitting right next to the sliding door.',
        confidenceScore: 'Medium',
        safetyScore: 75,
        frequencyMin: 2,
        pathPolyline: [[6.5980, 3.3440], [6.5492, 3.3536]]
      },
      {
        id: 'dyn-seg-c2',
        mode: 'danfo',
        originName: 'Midway Concourse',
        originCoord: [6.5492, 3.3536],
        destinationName: dest,
        destinationCoord: [6.4528, 3.3892],
        boardingPoint: 'Island-bound Danfo apron',
        dropoffPoint: `${dest} bus stop`,
        estimatedMinutes: 32,
        minFare: 250,
        maxFare: 350,
        averageFare: 250,
        humanInstruction: `Transfer into a direct Danfo going into ${dest}.`,
        localTips: 'Pay exact fare when conductor requests.',
        confidenceScore: 'Medium',
        safetyScore: 78,
        frequencyMin: 3,
        pathPolyline: [[6.5492, 3.3536], [6.4528, 3.3892]]
      }
    ]
  };

  // Option 3: Fastest (Express Taxi / Water Ferry if Island route)
  const isIslandOrWater = dest.toLowerCase().includes('cms') || dest.toLowerCase().includes('marina') || dest.toLowerCase().includes('victoria') || dest.toLowerCase().includes('lekki');
  
  const opt3: RouteOption = {
    id: `route-${Date.now()}-3`,
    title: isIslandOrWater ? 'Option 3: Fastest (Intermodal Ferry & Expressway)' : 'Option 3: Fastest (Express Highway Transit)',
    priorityType: 'fastest',
    origin: orig,
    destination: dest,
    totalMinutes: 34,
    minFare: 1100,
    maxFare: 1500,
    averageFare: 1300,
    currency: '₦',
    transferCount: 1,
    walkingDistanceMeters: 180,
    safetyScore: 92,
    riskLevel: 'LOW',
    riskReason: 'Bypasses arterial bottlenecks via expressway priority / water transit corridor.',
    recommendedTag: 'FASTEST ROUTE',
    modes: isIslandOrWater ? ['walking', 'taxi', 'ferry', 'walking'] : ['walking', 'taxi', 'brt'],
    activeDisruptions: [],
    segments: [
      {
        id: 'dyn-seg-f1',
        mode: 'taxi',
        originName: orig,
        originCoord: [6.5980, 3.3440],
        destinationName: isIslandOrWater ? 'Waterfront Ferry Terminal' : `${dest} Express Link`,
        destinationCoord: [6.4528, 3.3892],
        boardingPoint: 'Regulated taxi staging line',
        dropoffPoint: 'Terminal drop-off bay',
        estimatedMinutes: 20,
        minFare: 600,
        maxFare: 800,
        averageFare: 700,
        humanInstruction: `Take express shared cab directly to the express concourse.`,
        localTips: 'Departs with 4 passengers.',
        confidenceScore: 'High',
        safetyScore: 90,
        frequencyMin: 2,
        pathPolyline: [[6.5980, 3.3440], [6.5000, 3.3700]]
      },
      {
        id: 'dyn-seg-f2',
        mode: isIslandOrWater ? 'ferry' : 'brt',
        originName: isIslandOrWater ? 'Waterfront Ferry Terminal' : `${dest} Express Link`,
        originCoord: [6.4528, 3.3892],
        destinationName: dest,
        destinationCoord: [6.4528, 3.3892],
        boardingPoint: 'Jetty pier 2 / BRT express gate',
        dropoffPoint: `${dest} arrival pontoon`,
        estimatedMinutes: 12,
        minFare: 500,
        maxFare: 700,
        averageFare: 600,
        humanInstruction: isIslandOrWater 
          ? `Board LASWA high-speed ferry across the lagoon straight into ${dest}. Lifejacket provided.` 
          : `Take non-stop express BRT coach into ${dest}.`,
        localTips: 'Lagoon route has zero traffic congestion.',
        confidenceScore: 'High',
        safetyScore: 94,
        frequencyMin: 15,
        pathPolyline: [[6.5000, 3.3700], [6.4528, 3.3892]]
      }
    ]
  };

  return [opt1, opt2, opt3];
}
