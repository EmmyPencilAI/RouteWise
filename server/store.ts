import { 
  Landmark, 
  TransitStop, 
  IncidentReport, 
  DemandCell, 
  FareObservation, 
  SosEvent, 
  AuditLog, 
  TransportEvent,
  UserRole,
  CommunityPost,
  CommunityComment,
  UserReputation,
  Badge,
  SavedRoute,
  DailyBriefing,
  PostTripFeedback,
  ModeAvailability
} from '../src/types';
import { 
  INITIAL_LANDMARKS, 
  INITIAL_TRANSIT_STOPS, 
  INITIAL_INCIDENTS, 
  INITIAL_DEMAND_CELLS, 
  INITIAL_FARE_OBSERVATIONS, 
  INITIAL_SOS_EVENTS, 
  INITIAL_AUDIT_LOGS,
} from '../src/data/seedData';

export const INITIAL_COMMUNITY_POSTS: CommunityPost[] = [
  {
    id: 'post-101',
    category: 'fare',
    title: 'Anthony → Oshodi Danfo Fare',
    text: 'I paid ₦500 for Danfo today from Anthony interchange to Oshodi Terminal 3. Morning rush drivers were asking for ₦600 earlier.',
    origin: 'Anthony',
    destination: 'Oshodi',
    locationName: 'Anthony Interchange',
    cityId: 'lagos',
    cityName: 'Lagos',
    transportMode: 'danfo',
    reportedFare: 500,
    currencySymbol: '₦',
    authorName: 'Emeka O.',
    authorRole: 'Transit Scout',
    authorBadge: '💰 Fare Watcher',
    authorReputationScore: 94,
    timestamp: '8 minutes ago',
    createdAtMs: Date.now() - 8 * 60 * 1000,
    freshness: 'LIVE',
    status: 'CORROBORATED',
    usefulStars: 28,
    confirmationsCount: 14,
    disputesCount: 1,
    commentsCount: 4,
    isAnonymous: false,
    confidenceScore: 0.92,
    source: 'COMMUNITY',
    coordinates: [6.5645, 3.3705],
    comments: [
      {
        id: 'c-1',
        postId: 'post-101',
        authorName: 'Tunde A.',
        authorBadge: '🚌 Transit Insider',
        text: 'I paid ₦450 at 7:00 AM sharp before the heavy rain started.',
        timestamp: '5 min ago',
        isAnonymous: false,
        usefulStars: 6,
        extractedFare: 450,
        extractedTime: '7:00 AM'
      },
      {
        id: 'c-2',
        postId: 'post-101',
        authorName: 'Zainab B.',
        text: 'Can confirm ₦500 is the prevailing afternoon tariff right now.',
        timestamp: '3 min ago',
        isAnonymous: false,
        usefulStars: 4,
        extractedFare: 500
      }
    ]
  },
  {
    id: 'post-102',
    category: 'traffic',
    title: 'Oshodi Flyover Slowdown',
    text: 'Heavy traffic around Oshodi interchange due to a broken-down container truck near Terminal 2. Take the upper link road to avoid the 25-minute bottleneck.',
    locationName: 'Oshodi Interchange',
    cityId: 'lagos',
    cityName: 'Lagos',
    transportMode: 'bus',
    authorName: 'Folake K.',
    authorBadge: '🧭 Route Scout',
    authorReputationScore: 89,
    timestamp: '14 minutes ago',
    createdAtMs: Date.now() - 14 * 60 * 1000,
    freshness: 'LIVE',
    status: 'VERIFIED',
    usefulStars: 52,
    confirmationsCount: 26,
    disputesCount: 0,
    commentsCount: 7,
    isAnonymous: false,
    confidenceScore: 0.98,
    source: 'COMMUNITY',
    coordinates: [6.5492, 3.3536],
    comments: [
      {
        id: 'c-3',
        postId: 'post-102',
        authorName: 'Chidi M.',
        text: 'LASTMA officers are now on site towing the truck, traffic is starting to ease.',
        timestamp: '4 min ago',
        isAnonymous: false,
        usefulStars: 11
      }
    ]
  },
  {
    id: 'post-103',
    category: 'transport',
    title: 'Yaba BRT Long Queue Advisory',
    text: 'BRT queue towards CMS / TBS is currently very long at Yaba concourse. Over 40 commuters waiting; 3 buses just pulled into the loading bay.',
    locationName: 'Yaba Concourse',
    cityId: 'lagos',
    cityName: 'Lagos',
    transportMode: 'brt',
    authorName: 'Babajide R.',
    authorBadge: '🏆 Trusted Contributor',
    authorReputationScore: 96,
    timestamp: '22 minutes ago',
    createdAtMs: Date.now() - 22 * 60 * 1000,
    freshness: 'RECENT',
    status: 'CORROBORATED',
    usefulStars: 34,
    confirmationsCount: 18,
    disputesCount: 2,
    commentsCount: 3,
    isAnonymous: false,
    confidenceScore: 0.88,
    source: 'COMMUNITY',
    coordinates: [6.5095, 3.3791],
    comments: []
  },
  {
    id: 'post-104',
    category: 'safety',
    title: 'Unlit Pedestrian Span Advisory',
    text: 'Lighting under the pedestrian bridge towards Ojota fast-lane is currently out. Commuters advised to cross using the main illuminated span.',
    locationName: 'Ojota Footbridge',
    cityId: 'lagos',
    cityName: 'Lagos',
    authorName: 'Anonymous Commuter',
    authorRole: 'Safety Reporter',
    timestamp: '45 minutes ago',
    createdAtMs: Date.now() - 45 * 60 * 1000,
    freshness: 'RECENT',
    status: 'CORROBORATED',
    usefulStars: 68,
    confirmationsCount: 21,
    disputesCount: 0,
    commentsCount: 5,
    isAnonymous: true,
    confidenceScore: 0.85,
    source: 'COMMUNITY',
    coordinates: [6.5823, 3.3855],
    comments: []
  },
  {
    id: 'post-105',
    category: 'fare',
    title: 'Abuja Berger → Area 1 Shared Green Cab',
    text: 'Green shared cabs charging standard ₦350 from Berger Roundabout to Area 1 Secretariat. Plenty of cabs loading smoothly.',
    origin: 'Berger Roundabout',
    destination: 'Area 1 Secretariat',
    locationName: 'Berger Roundabout',
    cityId: 'abuja',
    cityName: 'Abuja',
    transportMode: 'taxi',
    reportedFare: 350,
    currencySymbol: '₦',
    authorName: 'Aliyu M.',
    authorBadge: '💰 Fare Watcher',
    authorReputationScore: 91,
    timestamp: '32 minutes ago',
    createdAtMs: Date.now() - 32 * 60 * 1000,
    freshness: 'RECENT',
    status: 'CORROBORATED',
    usefulStars: 19,
    confirmationsCount: 9,
    disputesCount: 0,
    commentsCount: 2,
    isAnonymous: false,
    confidenceScore: 0.90,
    source: 'COMMUNITY',
    coordinates: [9.0620, 7.4580]
  },
  {
    id: 'post-106',
    category: 'disruption',
    title: 'Port Harcourt Mile 1 Flyover Road Works',
    text: 'Ongoing drainage maintenance near Mile 1 Flyover. Minibuses diverting through Lumumba street. Expect 8-minute detour.',
    locationName: 'Mile 1 Diobu',
    cityId: 'port_harcourt',
    cityName: 'Port Harcourt',
    transportMode: 'minibus',
    authorName: 'Tamuno D.',
    authorBadge: '🧭 Route Scout',
    authorReputationScore: 88,
    timestamp: '1 hour ago',
    createdAtMs: Date.now() - 60 * 60 * 1000,
    freshness: 'AGING',
    status: 'VERIFIED',
    usefulStars: 31,
    confirmationsCount: 12,
    disputesCount: 1,
    commentsCount: 3,
    isAnonymous: false,
    confidenceScore: 0.94,
    source: 'COMMUNITY',
    coordinates: [4.7920, 7.0010]
  },
  {
    id: 'post-107',
    category: 'route_tip',
    title: 'Ibadan UI Gate Shortcut Tip',
    text: 'If entering UI from Iwo Road by Micra, alight at Bodija junction and take a ₦150 Keke to avoid the Agbowo traffic light jam.',
    origin: 'Iwo Road',
    destination: 'UI Gate',
    locationName: 'Bodija Junction',
    cityId: 'ibadan',
    cityName: 'Ibadan',
    transportMode: 'minibus',
    reportedFare: 300,
    currencySymbol: '₦',
    authorName: 'Yemi S.',
    authorBadge: '🌟 Community Champion',
    authorReputationScore: 97,
    timestamp: '2 hours ago',
    createdAtMs: Date.now() - 120 * 60 * 1000,
    freshness: 'AGING',
    status: 'CORROBORATED',
    usefulStars: 44,
    confirmationsCount: 19,
    disputesCount: 0,
    commentsCount: 6,
    isAnonymous: false,
    confidenceScore: 0.95,
    source: 'COMMUNITY',
    coordinates: [7.4200, 3.9100]
  }
];

export const INITIAL_USER_REPUTATION: UserReputation = {
  userId: 'usr-current',
  displayName: 'Emmanuel O.',
  title: 'Transit Insider',
  level: 3,
  usefulStarsReceived: 1284,
  confirmedReportsCount: 86,
  accuracyRate: 94,
  totalContributions: 127,
  activeStreakDays: 7,
  badges: [
    {
      id: 'b-scout',
      name: 'Route Scout',
      icon: '🧭',
      description: 'Discovered and logged 15 verified corridor transfer pathways.',
      currentProgress: 15,
      targetProgress: 15,
      isUnlocked: true,
      category: 'scout'
    },
    {
      id: 'b-fare',
      name: 'Fare Watcher',
      icon: '💰',
      description: 'Submitted 34 verified multimodal fare observations.',
      currentProgress: 34,
      targetProgress: 50,
      isUnlocked: false,
      category: 'fare'
    },
    {
      id: 'b-insider',
      name: 'Transit Insider',
      icon: '🚌',
      description: 'Maintained >90% report accuracy across peak rush hours.',
      currentProgress: 94,
      targetProgress: 90,
      isUnlocked: true,
      category: 'champion'
    },
    {
      id: 'b-safety',
      name: 'Safety Reporter',
      icon: '🚨',
      description: 'Logged 10 hazard or disruption alerts that helped other commuters.',
      currentProgress: 10,
      targetProgress: 10,
      isUnlocked: true,
      category: 'safety'
    },
    {
      id: 'b-responder',
      name: 'First Responder',
      icon: '🔥',
      description: 'First to corroborate an emerging transport disruption within 5 minutes.',
      currentProgress: 6,
      targetProgress: 10,
      isUnlocked: false,
      category: 'champion'
    },
    {
      id: 'b-explorer',
      name: 'City Explorer',
      icon: '🗺️',
      description: 'Contributed transit observations in 3 or more distinct cities.',
      currentProgress: 4,
      targetProgress: 3,
      isUnlocked: true,
      category: 'explorer'
    }
  ]
};

export const INITIAL_SAVED_ROUTES: SavedRoute[] = [
  {
    id: 'sr-1',
    label: 'Home → Work (Morning Commute)',
    origin: 'Ojota Underbridge',
    destination: 'Yaba Commercial Concourse',
    cityName: 'Lagos',
    preferredMode: 'Keke + Danfo + BRT',
    typicalFare: 850,
    typicalMinutes: 52,
    currentTrafficStatus: 'moderate',
    activeDisruptionsCount: 1,
    fareTrend: 4.2,
    lastUpdated: '10 min ago'
  },
  {
    id: 'sr-2',
    label: 'Office → Island Tech Hub',
    origin: 'Yaba Sabo',
    destination: 'Victoria Island / Admiralty',
    cityName: 'Lagos',
    preferredMode: 'BRT / Danfo',
    typicalFare: 600,
    typicalMinutes: 38,
    currentTrafficStatus: 'smooth',
    activeDisruptionsCount: 0,
    fareTrend: 0,
    lastUpdated: '15 min ago'
  },
  {
    id: 'sr-3',
    label: 'Abuja Corridor Link',
    origin: 'Berger Roundabout',
    destination: 'Federal Secretariat CBD',
    cityName: 'Abuja',
    preferredMode: 'Shared Green Cab',
    typicalFare: 400,
    typicalMinutes: 24,
    currentTrafficStatus: 'smooth',
    activeDisruptionsCount: 0,
    fareTrend: 0,
    lastUpdated: '25 min ago'
  }
];

class TransitStore {
  landmarks: Landmark[] = [...INITIAL_LANDMARKS];
  stops: TransitStop[] = [...INITIAL_TRANSIT_STOPS];
  incidents: IncidentReport[] = [...INITIAL_INCIDENTS];
  demandCells: DemandCell[] = [...INITIAL_DEMAND_CELLS];
  fareObservations: FareObservation[] = [...INITIAL_FARE_OBSERVATIONS];
  sosEvents: SosEvent[] = [...INITIAL_SOS_EVENTS];
  auditLogs: AuditLog[] = [...INITIAL_AUDIT_LOGS];
  communityPosts: CommunityPost[] = [...INITIAL_COMMUNITY_POSTS];
  userReputation: UserReputation = { ...INITIAL_USER_REPUTATION };
  savedRoutes: SavedRoute[] = [...INITIAL_SAVED_ROUTES];
  feedbacks: PostTripFeedback[] = [];

  // Redis-like Cache Map
  cache: Map<string, { value: any; expiresAt: number }> = new Map();

  // Event Stream (Simulated Apache Kafka event log)
  eventStream: TransportEvent[] = [
    {
      id: 'evt-1',
      eventType: 'community_post_created',
      timestamp: new Date(Date.now() - 1000 * 60 * 8).toISOString(),
      payload: { postId: 'post-101', category: 'fare', origin: 'Anthony', destination: 'Oshodi', fare: 500 },
      source: 'community-feed-engine'
    },
    {
      id: 'evt-2',
      eventType: 'community_post_confirmed',
      timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
      payload: { postId: 'post-101', confirmations: 14, status: 'CORROBORATED' },
      source: 'community-verification-service'
    },
    {
      id: 'evt-3',
      eventType: 'fare_reported',
      timestamp: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
      payload: { origin: 'Anthony', destination: 'Oshodi', mode: 'danfo', amount: 350 },
      source: 'commuter-web-app'
    },
    {
      id: 'evt-4',
      eventType: 'sos_triggered',
      timestamp: new Date(Date.now() - 1000 * 60 * 4).toISOString(),
      payload: { emergencyId: 'sos-1042', location: 'Oshodi Overhead Bridge' },
      source: 'sos-quick-trigger'
    },
    {
      id: 'evt-5',
      eventType: 'demand_observed',
      timestamp: new Date(Date.now() - 1000 * 60 * 1).toISOString(),
      payload: { cellId: 'cell-cms', ratio: 2.1, waitingMin: 15 },
      source: 'h3-stream-aggregator'
    }
  ];

  constructor() {
    this.initCache();
  }

  initCache() {
    this.setCache('city:lagos:active_alerts', {
      count: this.incidents.length,
      criticalCount: this.incidents.filter(i => i.severity === 'high' || i.severity === 'critical').length
    }, 600000);
  }

  // Cache operations
  getCache(key: string) {
    const item = this.cache.get(key);
    if (!item) return null;
    if (Date.now() > item.expiresAt) {
      this.cache.delete(key);
      return null;
    }
    return item.value;
  }

  setCache(key: string, value: any, ttlMs: number = 300000) {
    this.cache.set(key, { value, expiresAt: Date.now() + ttlMs });
  }

  // Kafka Event Stream Dispatcher
  publishEvent(eventType: TransportEvent['eventType'], payload: Record<string, any>, source: string = 'api-gateway') {
    const event: TransportEvent = {
      id: `evt-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      eventType,
      timestamp: new Date().toISOString(),
      payload,
      source
    };
    this.eventStream.unshift(event);
    if (this.eventStream.length > 100) {
      this.eventStream.pop();
    }
    return event;
  }

  // Audit Logging
  addAuditLog(actor: string, role: UserRole, action: string, resource: string, reason: string, agency?: string, ipAddress?: string) {
    const log: AuditLog = {
      id: `audit-${Date.now()}`,
      timestamp: new Date().toISOString(),
      actor,
      role,
      agency,
      action,
      resource,
      reason,
      ipAddress: ipAddress || '127.0.0.1'
    };
    this.auditLogs.unshift(log);
    return log;
  }

  // COMMUNITY POSTS OPERATIONS
  getCommunityPosts(filter?: { category?: string; cityId?: string; verifiedOnly?: boolean }) {
    let posts = [...this.communityPosts];

    if (filter?.cityId && filter.cityId !== 'all') {
      posts = posts.filter(p => p.cityId.toLowerCase() === filter.cityId?.toLowerCase());
    }
    if (filter?.category && filter.category !== 'all' && filter.category !== 'for_you') {
      posts = posts.filter(p => p.category === filter.category);
    }
    if (filter?.verifiedOnly) {
      posts = posts.filter(p => p.status === 'VERIFIED' || p.status === 'CORROBORATED');
    }

    // Refresh freshness timestamps dynamically
    const now = Date.now();
    return posts.map(p => {
      const ageMin = Math.round((now - p.createdAtMs) / (60 * 1000));
      let freshness: CommunityPost['freshness'] = 'STALE';
      if (ageMin <= 15) freshness = 'LIVE';
      else if (ageMin <= 60) freshness = 'RECENT';
      else if (ageMin <= 180) freshness = 'AGING';

      return {
        ...p,
        freshness,
        timestamp: ageMin < 1 ? 'Just now' : `${ageMin} minutes ago`
      };
    });
  }

  addCommunityPost(postData: {
    category: CommunityPost['category'];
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
  }) {
    const isFare = postData.category === 'fare' && postData.reportedFare;
    const isAnomaly = isFare && postData.reportedFare! > 800;

    const newPost: CommunityPost = {
      id: `post-${Date.now()}`,
      category: postData.category,
      text: postData.text,
      origin: postData.origin,
      destination: postData.destination,
      locationName: postData.locationName || `${postData.cityName} Concourse`,
      cityId: postData.cityId || 'lagos',
      cityName: postData.cityName || 'Lagos',
      transportMode: postData.transportMode || 'danfo',
      reportedFare: postData.reportedFare,
      currencySymbol: postData.currencySymbol || '₦',
      authorName: postData.isAnonymous ? 'Anonymous Commuter' : 'Emmanuel O.',
      authorRole: postData.isAnonymous ? undefined : 'Transit Insider',
      authorBadge: postData.isAnonymous ? undefined : '💰 Fare Watcher',
      authorReputationScore: 94,
      timestamp: 'Just now',
      createdAtMs: Date.now(),
      freshness: 'LIVE',
      status: 'UNVERIFIED',
      usefulStars: 1,
      hasStarred: false,
      confirmationsCount: 1,
      hasConfirmed: true,
      disputesCount: 0,
      commentsCount: 0,
      comments: [],
      isAnonymous: postData.isAnonymous ?? false,
      evidencePhotoUrl: postData.evidencePhotoUrl,
      confidenceScore: 0.65,
      source: 'COMMUNITY',
      isAnomaly,
      anomalyDetails: isAnomaly ? 'Reported fare is +45% higher than prevailing 7-day median.' : undefined,
    };

    this.communityPosts.unshift(newPost);

    // If fare reported, also inject into fare observations store
    if (newPost.reportedFare && newPost.origin && newPost.destination) {
      this.addFareObservation({
        origin: newPost.origin,
        destination: newPost.destination,
        mode: newPost.transportMode || 'danfo',
        amountPaid: newPost.reportedFare,
        timeOfDay: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        notes: newPost.text,
        isPeak: true,
        reporterAnonymous: newPost.isAnonymous
      });
    }

    // Award reputation points to user
    this.userReputation.totalContributions += 1;
    this.userReputation.usefulStarsReceived += 1;

    this.publishEvent('community_post_created', {
      postId: newPost.id,
      category: newPost.category,
      city: newPost.cityName,
      location: newPost.locationName
    }, 'community-engine');

    return newPost;
  }

  starPost(postId: string) {
    const post = this.communityPosts.find(p => p.id === postId);
    if (!post) return null;

    if (post.hasStarred) {
      post.usefulStars = Math.max(0, post.usefulStars - 1);
      post.hasStarred = false;
    } else {
      post.usefulStars += 1;
      post.hasStarred = true;
    }

    this.publishEvent('community_post_starred', { postId, stars: post.usefulStars });
    return post;
  }

  confirmPost(postId: string) {
    const post = this.communityPosts.find(p => p.id === postId);
    if (!post) return null;

    if (!post.hasConfirmed) {
      post.confirmationsCount += 1;
      post.hasConfirmed = true;
      if (post.hasDisputed) {
        post.disputesCount = Math.max(0, post.disputesCount - 1);
        post.hasDisputed = false;
      }

      // Confidence & Status upgrade logic
      if (post.confirmationsCount >= 3 && post.status === 'UNVERIFIED') {
        post.status = 'CORROBORATED';
        post.confidenceScore = 0.88;
      }
      if (post.confirmationsCount >= 10) {
        post.status = 'VERIFIED';
        post.confidenceScore = 0.96;
      }
    }

    this.publishEvent('community_post_confirmed', { postId, confirmations: post.confirmationsCount, status: post.status });
    return post;
  }

  disputePost(postId: string) {
    const post = this.communityPosts.find(p => p.id === postId);
    if (!post) return null;

    if (!post.hasDisputed) {
      post.disputesCount += 1;
      post.hasDisputed = true;
      if (post.hasConfirmed) {
        post.confirmationsCount = Math.max(0, post.confirmationsCount - 1);
        post.hasConfirmed = false;
      }
      post.confidenceScore = Math.max(0.2, post.confidenceScore - 0.15);
    }

    return post;
  }

  addComment(postId: string, text: string, isAnonymous: boolean = false) {
    const post = this.communityPosts.find(p => p.id === postId);
    if (!post) return null;

    // AI fare extraction from comment text (e.g., "I paid ₦450")
    let extractedFare: number | undefined;
    const match = text.match(/₦\s?(\d+)|(\d+)\s?(naira|k)/i);
    if (match) {
      extractedFare = parseInt(match[1] || match[2], 10);
      if (match[3] && match[3].toLowerCase() === 'k') extractedFare *= 1000;
    }

    const comment: CommunityComment = {
      id: `c-${Date.now()}`,
      postId,
      authorName: isAnonymous ? 'Anonymous Commuter' : 'Emmanuel O.',
      authorBadge: isAnonymous ? undefined : '🚌 Transit Insider',
      text,
      timestamp: 'Just now',
      isAnonymous,
      usefulStars: 0,
      extractedFare
    };

    if (!post.comments) post.comments = [];
    post.comments.push(comment);
    post.commentsCount = post.comments.length;

    this.publishEvent('community_post_created', { commentId: comment.id, postId, textSnippet: text.slice(0, 40) }, 'comment-service');
    return comment;
  }

  // SAVED ROUTES OPERATIONS
  getSavedRoutes() {
    return this.savedRoutes;
  }

  addSavedRoute(route: Omit<SavedRoute, 'id' | 'lastUpdated'>) {
    const newSaved: SavedRoute = {
      ...route,
      id: `sr-${Date.now()}`,
      lastUpdated: 'Just now'
    };
    this.savedRoutes.unshift(newSaved);
    return newSaved;
  }

  deleteSavedRoute(id: string) {
    this.savedRoutes = this.savedRoutes.filter(r => r.id !== id);
    return true;
  }

  // DAILY BRIEFING GENERATOR
  getDailyBriefing(cityName: string = 'Lagos'): DailyBriefing {
    const hour = new Date().getHours();
    let greeting = 'Good Morning 👋';
    if (hour >= 12 && hour < 17) greeting = 'Good Afternoon ☀️';
    else if (hour >= 17) greeting = 'Good Evening 🌙';

    return {
      cityName,
      greeting,
      savedRoutesSummary: this.savedRoutes.map(r => ({
        routeLabel: r.label,
        status: r.currentTrafficStatus === 'heavy' ? 'heavy_traffic' : r.activeDisruptionsCount > 0 ? 'disrupted' : 'normal',
        note: r.currentTrafficStatus === 'heavy' 
          ? 'Heavy congestion reported along main expressway span.' 
          : r.activeDisruptionsCount > 0 
          ? '1 active community hazard reported near underbridge.' 
          : 'Transit running on optimal schedule.'
      })),
      cityWideFareTrend: '+4% due to peak period demand',
      activeDisruptionsCount: this.incidents.filter(i => i.status !== 'RESOLVED').length,
      communityHighlightsCount: this.communityPosts.length
    };
  }

  // POST TRIP FEEDBACK
  submitTripFeedback(feedback: PostTripFeedback) {
    this.feedbacks.unshift(feedback);
    this.userReputation.totalContributions += 1;
    this.userReputation.usefulStarsReceived += 2;
    this.publishEvent('prediction_feedback_received', {
      origin: feedback.origin,
      destination: feedback.destination,
      instructionsAccurate: feedback.instructionsAccurate,
      fareAccurate: feedback.fareAccurate,
      actualFarePaid: feedback.actualFarePaid
    }, 'trip-feedback-loop');
    return feedback;
  }

  // MODE AVAILABILITY
  getModeAvailability(cityId: string = 'lagos'): ModeAvailability[] {
    return [
      {
        mode: 'danfo',
        label: 'Danfo Minibus',
        level: 'HIGH',
        queueStatus: 'Short',
        recentReportsCount: 42
      },
      {
        mode: 'keke',
        label: 'Keke Tricycle',
        level: 'HIGH',
        queueStatus: 'Moderate',
        recentReportsCount: 29
      },
      {
        mode: 'brt',
        label: 'BRT Dedicated Bus',
        level: 'MEDIUM',
        queueStatus: 'Very Long',
        recentReportsCount: 38
      },
      {
        mode: 'taxi',
        label: 'Shared Cab / Along',
        level: 'HIGH',
        queueStatus: 'Short',
        recentReportsCount: 17
      },
      {
        mode: 'ferry',
        label: 'Lagferry / Waterways',
        level: 'MEDIUM',
        queueStatus: 'Short',
        recentReportsCount: 8
      },
      {
        mode: 'motorcycle',
        label: 'Okada / Feeder Bikes',
        level: 'LOW',
        queueStatus: 'Moderate',
        recentReportsCount: 14
      }
    ];
  }

  // Incident Operations
  addIncident(incidentData: Omit<IncidentReport, 'id' | 'timeReported' | 'upvotes' | 'corroborationsCount' | 'status'>) {
    const newIncident: IncidentReport = {
      ...incidentData,
      id: `inc-${Date.now()}`,
      timeReported: 'Just now',
      status: 'UNVERIFIED',
      upvotes: 1,
      corroborationsCount: 1,
    };
    this.incidents.unshift(newIncident);

    // Publish event
    this.publishEvent('incident_reported', {
      incidentId: newIncident.id,
      category: newIncident.category,
      type: newIncident.incidentType,
      location: newIncident.locationName
    }, 'incident-service');

    // Update risk in nearest demand cell
    this.recalculateCellRisks();

    return newIncident;
  }

  corroborateIncident(id: string) {
    const inc = this.incidents.find(i => i.id === id);
    if (!inc) return null;
    inc.upvotes += 1;
    inc.corroborationsCount += 1;
    if (inc.corroborationsCount >= 3 && inc.status === 'UNVERIFIED') {
      inc.status = 'CORROBORATED';
    }
    this.publishEvent('incident_reported', { incidentId: id, action: 'corroborated', count: inc.corroborationsCount });
    return inc;
  }

  verifyIncident(id: string, verifierName: string, role: UserRole) {
    const inc = this.incidents.find(i => i.id === id);
    if (!inc) return null;
    inc.status = 'VERIFIED';
    this.addAuditLog(verifierName, role, 'VERIFY_INCIDENT', `Incident ${id} (${inc.incidentType})`, 'Verified via official review / safety operator checks');
    this.publishEvent('route_disruption_reported', { incidentId: id, status: 'VERIFIED', location: inc.locationName });
    return inc;
  }

  resolveIncident(id: string, actorName: string, role: UserRole) {
    const inc = this.incidents.find(i => i.id === id);
    if (!inc) return null;
    inc.status = 'RESOLVED';
    this.addAuditLog(actorName, role, 'RESOLVE_INCIDENT', `Incident ${id}`, 'Incident cleared / conditions returned to normal');
    this.publishEvent('route_status_changed', { incidentId: id, status: 'RESOLVED' });
    this.recalculateCellRisks();
    return inc;
  }

  // Fare Operations
  addFareObservation(obs: Omit<FareObservation, 'id' | 'timestamp'>) {
    const newObs: FareObservation = {
      ...obs,
      id: `fare-obs-${Date.now()}`,
      timestamp: new Date().toISOString()
    };
    this.fareObservations.unshift(newObs);
    this.publishEvent('fare_reported', {
      origin: obs.origin,
      destination: obs.destination,
      mode: obs.mode,
      amountPaid: obs.amountPaid
    }, 'fare-community-engine');
    return newObs;
  }

  getFareAnalytics(origin: string, destination: string, mode?: string) {
    const matching = this.fareObservations.filter(f => 
      f.origin.toLowerCase().includes(origin.toLowerCase()) || 
      f.destination.toLowerCase().includes(destination.toLowerCase())
    );

    const amounts = matching.length > 0 ? matching.map(f => f.amountPaid) : [300, 350, 400, 450];
    const avg = Math.round(amounts.reduce((a, b) => a + b, 0) / amounts.length);
    const min = Math.min(...amounts);
    const max = Math.max(...amounts);

    return {
      origin,
      destination,
      mode: mode || 'Danfo / Multimodal',
      currentEstimate: `₦${min}–₦${max}`,
      averageFare: avg,
      sevenDayAverage: Math.round(avg * 0.96),
      thirtyDayAverage: Math.round(avg * 0.92),
      trendPercentage: 5.4,
      trendDirection: 'up' as const,
      confidence: amounts.length >= 3 ? 'High' : 'Medium',
      recentObservationsCount: matching.length || 4,
      isPeakAdjusted: true,
      lastUpdated: '12 minutes ago'
    };
  }

  // SOS Management
  createSos(userIdentifier: string, latitude: number, longitude: number, locationName: string, routeContext?: string, incidentCategory?: string) {
    const codeNum = Math.floor(1000 + Math.random() * 9000);
    const newSos: SosEvent = {
      id: `sos-${Date.now()}`,
      emergencyCode: `SOS-NG-${codeNum}`,
      status: 'ACTIVE',
      time: 'Just now',
      latitude: latitude || 6.5492,
      longitude: longitude || 3.3536,
      locationName: locationName || 'Oshodi Transport Terminal Concourse',
      routeContext: routeContext || 'Active commute',
      incidentCategory: incidentCategory || 'Immediate Threat / Security Risk',
      userIdentifier,
      trustedContactsAlerted: 2,
      agencyNotified: 'State Emergency Management Agency & Rapid Response Squad (RRS)',
      notes: [
        `Emergency triggered at ${new Date().toLocaleTimeString()}`,
        'Automated dispatch SMS transmitted to 2 emergency contacts',
        'Secure token payload sent to RRS Command Dispatch'
      ]
    };
    this.sosEvents.unshift(newSos);
    this.addAuditLog('System Auto-Dispatcher', 'commuter', 'TRIGGER_SOS', newSos.emergencyCode, 'Commuter triggered SOS button', 'LASEMA/RRS');
    this.publishEvent('sos_triggered', { emergencyId: newSos.id, code: newSos.emergencyCode, location: newSos.locationName }, 'sos-engine');
    return newSos;
  }

  updateSosStatus(id: string, status: SosEvent['status'], actor: string, role: UserRole, responderNotes?: string, agency?: string) {
    const sos = this.sosEvents.find(s => s.id === id);
    if (!sos) return null;
    sos.status = status;
    if (responderNotes) {
      sos.responderNotes = responderNotes;
      sos.notes?.push(`[${status}] by ${actor}: ${responderNotes}`);
    }
    this.addAuditLog(actor, role, `SOS_${status}`, sos.emergencyCode, responderNotes || `Updated SOS status to ${status}`, agency || 'Emergency Agency');
    this.publishEvent('sos_triggered', { emergencyId: id, status, updatedBy: actor });
    return sos;
  }

  recalculateCellRisks() {
    this.demandCells = this.demandCells.map(cell => {
      const activeInCell = this.incidents.filter(i => 
        i.status !== 'RESOLVED' && 
        i.neighborhood.toLowerCase().includes(cell.name.split(' ')[0].toLowerCase())
      );
      let riskLevel: DemandCell['riskLevel'] = 'LOW';
      if (activeInCell.some(i => i.severity === 'critical')) riskLevel = 'CRITICAL';
      else if (activeInCell.some(i => i.severity === 'high')) riskLevel = 'ELEVATED';
      else if (activeInCell.length >= 2) riskLevel = 'MODERATE';

      return {
        ...cell,
        reportedIncidentsCount: activeInCell.length,
        riskLevel
      };
    });
  }
}

export const store = new TransitStore();
