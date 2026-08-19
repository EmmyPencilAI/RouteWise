import { LanguageCode } from '../types';

export interface TranslationDictionary {
  tagline: string;
  searchTitle: string;
  fromPlaceholder: string;
  toPlaceholder: string;
  useMyLocation: string;
  planJourneyBtn: string;
  preferencesTitle: string;
  prefBalanced: string;
  prefFastest: string;
  prefCheapest: string;
  prefSafer: string;
  prefFewerTransfers: string;
  prefLessWalking: string;
  estimatedFare: string;
  transfers: string;
  walking: string;
  safetyScore: string;
  reportThreatBtn: string;
  sosBtn: string;
  liveTripBtn: string;
  ussdBtn: string;
  aiAssistantBtn: string;
  alternativeRouteBanner: string;
  stepByStepDirections: string;
  boardAt: string;
  dropOffAt: string;
  localTips: string;
  disruptionAlert: string;
  activeEmergencies: string;
  activeIncidents: string;
  fareIntelligenceTitle: string;
  roleCommuter: string;
  roleOperator: string;
  roleModerator: string;
  roleAgency: string;
  roleAdmin: string;
  selectCity: string;
  selectCountry: string;
}

export const TRANSLATIONS: Record<LanguageCode, TranslationDictionary> = {
  en: {
    tagline: 'Know Your Route. Know Your Fare. Travel Smarter.',
    searchTitle: 'Where are you travelling to?',
    fromPlaceholder: 'Starting point / Bus Stop / Landmark',
    toPlaceholder: 'Destination / Junction / Terminal',
    useMyLocation: 'Use my current location',
    planJourneyBtn: 'Calculate Smart Routes',
    preferencesTitle: 'Journey Preference',
    prefBalanced: 'Balanced',
    prefFastest: 'Fastest',
    prefCheapest: 'Cheapest',
    prefSafer: 'Safer',
    prefFewerTransfers: 'Fewest Transfers',
    prefLessWalking: 'Less Walking',
    estimatedFare: 'Estimated Fare',
    transfers: 'Transfers',
    walking: 'Walk',
    safetyScore: 'Safety Score',
    reportThreatBtn: 'Report Incident',
    sosBtn: 'EMERGENCY SOS',
    liveTripBtn: 'Start Live Trip',
    ussdBtn: 'USSD *384*768#',
    aiAssistantBtn: 'AI Route Assistant',
    alternativeRouteBanner: 'Recommended Disruption Detour Available',
    stepByStepDirections: 'Human-Readable Local Directions',
    boardAt: 'Board at',
    dropOffAt: 'Drop off at',
    localTips: 'Local Transit Tip',
    disruptionAlert: 'Active Route Disruption',
    activeEmergencies: 'Active Emergencies',
    activeIncidents: 'Reported Hazards',
    fareIntelligenceTitle: 'Fare Intelligence & Price Ticker',
    roleCommuter: 'Commuter Mode',
    roleOperator: 'Motor Park Operator',
    roleModerator: 'Safety Moderator',
    roleAgency: 'Emergency Dispatch (LASEMA/RRS)',
    roleAdmin: 'System Admin',
    selectCity: 'Select City',
    selectCountry: 'Select Country',
  },
  pcm: {
    tagline: 'Sabi Your Route. Sabi Your Fare. Waka With Sense.',
    searchTitle: 'Where you dey go today?',
    fromPlaceholder: 'Where you dey start / Bus stop / Landmark',
    toPlaceholder: 'Where you dey go / Junction / Park',
    useMyLocation: 'Pick where I dey stand now',
    planJourneyBtn: 'Check Best Road & Price',
    preferencesTitle: 'How You Wan Waka?',
    prefBalanced: 'Normal Level (Balanced)',
    prefFastest: 'Sharp-Sharp (Fastest)',
    prefCheapest: 'Low Budget (Cheapest)',
    prefSafer: 'Safe Waka (Safer)',
    prefFewerTransfers: 'No Too Change Motor',
    prefLessWalking: 'I No Wan Waka Plenty',
    estimatedFare: 'Money Wey You Go Pay',
    transfers: 'Change Motor',
    walking: 'Leg-work',
    safetyScore: 'Safety Level',
    reportThreatBtn: 'Gbege / Incident Report',
    sosBtn: 'EMERGENCY SOS (Eleyi)',
    liveTripBtn: 'Follow Me Dey Go',
    ussdBtn: 'USSD *384*768#',
    aiAssistantBtn: 'RouteWise AI Padi',
    alternativeRouteBanner: 'Better Road Wey Pass Go Traffic Dey',
    stepByStepDirections: 'How You Go Take Waka Step-by-Step',
    boardAt: 'Enter motor for',
    dropOffAt: 'Highlight / Drop for',
    localTips: 'Street Sabi Tip',
    disruptionAlert: 'Gbege / Go-slow Notice',
    activeEmergencies: 'Urgent Wahala',
    activeIncidents: 'Road Hazard Reports',
    fareIntelligenceTitle: 'T-Fare Price Watch & Meter',
    roleCommuter: 'Passenger Mode',
    roleOperator: 'Motor Park Chairman',
    roleModerator: 'Security Volunteer',
    roleAgency: 'Emergency Dispatch (LASEMA/RRS)',
    roleAdmin: 'Oga Admin',
    selectCity: 'Pick City',
    selectCountry: 'Pick Country',
  },
  yo: {
    tagline: 'Mọ Ọna Rẹ. Mọ Owo Ọkọ Rẹ. Rin Irin-ajo Pẹlu Ọgbọn.',
    searchTitle: 'Nibo ni o n lọ loni?',
    fromPlaceholder: 'Ibi ti o wa / Ebute Ọkọ / Aami Ilẹ',
    toPlaceholder: 'Ibi ti o n lọ / Ikọja Ọna / Gareeji',
    useMyLocation: 'Lo ibi ti mo wa gangan',
    planJourneyBtn: 'Wa Ọna Ti O Dara Julọ',
    preferencesTitle: 'Iru Irin-ajo Wo Lo Fẹ?',
    prefBalanced: 'Iwontunwonsi (Balanced)',
    prefFastest: 'Ti O Yara Julọ',
    prefCheapest: 'Ti O Dinwo Julọ',
    prefSafer: 'Ti O Ni Aabo Julọ',
    prefFewerTransfers: 'Kere ninu Yiyipada Ọkọ',
    prefLessWalking: 'Kere ninu Rin Ẹsẹ',
    estimatedFare: 'Owo Ọkọ Ti A Foju Sun',
    transfers: 'Iyipada Ọkọ',
    walking: 'Irin Ẹsẹ',
    safetyScore: 'Iwọn Aabo',
    reportThreatBtn: 'Fun Wa Ni Ijabọ Ijamba',
    sosBtn: 'IGBE SOS PAJAAWIRI',
    liveTripBtn: 'Bẹrẹ Irin-Ajo Lọwọlọwọ',
    ussdBtn: 'USSD *384*768#',
    aiAssistantBtn: 'Oluranlowo AI RouteWise',
    alternativeRouteBanner: 'Ọna Miiran Ti O Yẹra Fun Idilọwọ Wa',
    stepByStepDirections: 'Awọn Itọsọna Igbese-nipasẹ-Igbese',
    boardAt: 'Wọ ọkọ ni',
    dropOffAt: 'Sọkalẹ ni',
    localTips: 'Imọran Agbegbe',
    disruptionAlert: 'Ikilọ Idilọwọ Ọna',
    activeEmergencies: 'Pajawiri Ti O N Lọ',
    activeIncidents: 'Awọn Ijabọ Ewu',
    fareIntelligenceTitle: 'Oye Owo Ọkọ & Oṣuwọn',
    roleCommuter: 'Arinrin-ajo',
    roleOperator: 'Alaga Gareeji Ọkọ',
    roleModerator: 'Alabojuto Aabo',
    roleAgency: 'Agbofinro Pajawiri (LASEMA/RRS)',
    roleAdmin: 'Alakoso Eto',
    selectCity: 'Yan Ilu',
    selectCountry: 'Yan Orilẹ-ede',
  },
  ig: {
    tagline: 'Mara Ụzọ Gị. Mara Ego Ugwọ Gị. Mee Njem N’uche.',
    searchTitle: 'Ebee ka ị na-aga taa?',
    fromPlaceholder: 'Ebe ị nọ / Ebe a na-akwụsị ụgbọ / Akara ala',
    toPlaceholder: 'Ebe ị na-aga / Nkwụsị / Ogige ụgbọ',
    useMyLocation: 'Jiri ebe m nọ ugbu a',
    planJourneyBtn: 'Chọpụta Ụzọ Kachasị Mma',
    preferencesTitle: 'Ụdị Njem Ị Chọrọ',
    prefBalanced: 'Nha Anya (Balanced)',
    prefFastest: 'Kachasị Ọsọ',
    prefCheapest: 'Kachasị Ọnụ Ala',
    prefSafer: 'Kachasị Nchebe',
    prefFewerTransfers: 'Mbelata Mgbanwe Ụgbọ',
    prefLessWalking: 'Mbelata Ije Ụkwụ',
    estimatedFare: 'Ego Ugwọ A Kpọrọ',
    transfers: 'Mgbanwe Ụgbọ',
    walking: 'Ije Ụkwụ',
    safetyScore: 'Ọkwa Nchebe',
    reportThreatBtn: 'Kọọrọ Ihe Mberede',
    sosBtn: 'MGBEREDE SOS',
    liveTripBtn: 'Bido Njem Ugbu A',
    ussdBtn: 'USSD *384*768#',
    aiAssistantBtn: 'Onye Enyemaka AI',
    alternativeRouteBanner: 'Ụzọ Ọzọ Dị Maka Izere Mgbochi',
    stepByStepDirections: 'Ntụziaka Nzọụkwụ site na Nzọụkwụ',
    boardAt: 'Banye na',
    dropOffAt: 'Ridata na',
    localTips: 'Ndụmọdụ Ebe Ahụ',
    disruptionAlert: 'Ịdọ Aka Ná Ntị Mgbochi Ụzọ',
    activeEmergencies: 'Ọnọdụ Mberede Na-aga n’ihu',
    activeIncidents: 'Akụkọ Ihe Egwu',
    fareIntelligenceTitle: 'Nchịkọta Ego Ugwọ',
    roleCommuter: 'Onye Njem',
    roleOperator: 'Onye Nlekọta Ogige Ụgbọ',
    roleModerator: 'Onye Nchebe Obodo',
    roleAgency: 'Ndị Ọrụ Mberede (LASEMA/RRS)',
    roleAdmin: 'Onye Nchịkwa',
    selectCity: 'Họrọ Obodo',
    selectCountry: 'Họrọ Mba',
  },
  ha: {
    tagline: 'San Hanyarka. San Kudin Motarka. Yi Tafiya Cikin Hikima.',
    searchTitle: 'Ina zaka nufa a yau?',
    fromPlaceholder: 'Inda kake / Tashar Mota / Alamar Gari',
    toPlaceholder: 'Inda zaka je / Mararraba / Tasha',
    useMyLocation: 'Yi amfani da inda nake yanzu',
    planJourneyBtn: 'Nemo Mafi Kyawun Hanya',
    preferencesTitle: 'Zabin Yanayin Tafiya',
    prefBalanced: 'Daidaitacce (Balanced)',
    prefFastest: 'Mafi Sauri',
    prefCheapest: 'Mafi Saukin Kudi',
    prefSafer: 'Mafi Tsaro',
    prefFewerTransfers: 'Karancin Canza Mota',
    prefLessWalking: 'Karancin Tafiyar Kafa',
    estimatedFare: 'Kimanin Kudin Mota',
    transfers: 'Sauye-sauyen Mota',
    walking: 'Tafiyar Kafa',
    safetyScore: 'Makin Tsaro',
    reportThreatBtn: 'Ba da Rahoton Hatsari',
    sosBtn: 'GUDUMMAWAR GAGGAWA (SOS)',
    liveTripBtn: 'Fara Tafiya Yanzu',
    ussdBtn: 'USSD *384*768#',
    aiAssistantBtn: 'Mataimakin AI na RouteWise',
    alternativeRouteBanner: 'Akwai Wata Hanyar Daban Dan Guje wa Cunkoso',
    stepByStepDirections: 'Cikakken Jagoran Tafiya',
    boardAt: 'Shiga a',
    dropOffAt: 'Sauka a',
    localTips: 'Shawarar Masana Wuri',
    disruptionAlert: 'Sanarwar Cunkoso ko Matsalar Hanya',
    activeEmergencies: 'Gaggawar da ake ciki',
    activeIncidents: 'Rahotannin Hatsari',
    fareIntelligenceTitle: 'Kula da Farashin Kudin Mota',
    roleCommuter: 'Fasinja',
    roleOperator: 'Shugaban Tashar Mota',
    roleModerator: 'Mai Kula da Tsaro',
    roleAgency: 'Hukumar Ba da Agaji (LASEMA/RRS)',
    roleAdmin: 'Babban Manaja',
    selectCity: 'Zabi Birni',
    selectCountry: 'Zabi Kasa',
  },
};
