import React, { useState, useEffect } from 'react';
import { 
  Star, 
  CheckCircle2, 
  XCircle, 
  MessageSquare, 
  Clock, 
  MapPin, 
  ShieldAlert, 
  DollarSign, 
  Bus, 
  TrendingUp, 
  AlertTriangle, 
  Send, 
  Share2, 
  Plus, 
  Filter, 
  Sparkles,
  Zap,
  Flame,
  Award,
  ChevronRight,
  Info,
  ArrowLeft,
  X
} from 'lucide-react';
import { CommunityPost, CommunityCategory, CityConfig } from '../types';
import { transitApi } from '../services/transitApi';

interface CommunityFeedProps {
  currentCity: CityConfig;
  onOpenCreateModal: (defaultCategory?: CommunityCategory) => void;
  onOpenReputationModal?: () => void;
  onSelectLocationOnMap?: (coords: [number, number], title: string) => void;
  onBack?: () => void;
}

export const CommunityFeed: React.FC<CommunityFeedProps> = ({
  currentCity,
  onOpenCreateModal,
  onOpenReputationModal,
  onSelectLocationOnMap,
  onBack
}) => {
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [expandedPostId, setExpandedPostId] = useState<string | null>(null);
  const [commentText, setCommentText] = useState<{ [postId: string]: string }>({});
  const [submittingComment, setSubmittingComment] = useState<{ [postId: string]: boolean }>({});

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const data = await transitApi.getCommunityPosts({
        category: activeCategory === 'all' ? undefined : activeCategory,
        cityId: currentCity.id,
        verifiedOnly
      });
      setPosts(data);
    } catch (err) {
      console.error('Failed to load posts', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [currentCity.id, activeCategory, verifiedOnly]);

  const handleStar = async (postId: string) => {
    // Optimistic update
    setPosts(prev => prev.map(p => {
      if (p.id === postId) {
        const nextStarred = !p.hasStarred;
        return {
          ...p,
          hasStarred: nextStarred,
          usefulStars: nextStarred ? p.usefulStars + 1 : Math.max(0, p.usefulStars - 1)
        };
      }
      return p;
    }));
    await transitApi.starCommunityPost(postId);
  };

  const handleConfirm = async (postId: string) => {
    setPosts(prev => prev.map(p => {
      if (p.id === postId && !p.hasConfirmed) {
        const nextCount = p.confirmationsCount + 1;
        const nextStatus = nextCount >= 10 ? 'VERIFIED' : nextCount >= 3 ? 'CORROBORATED' : p.status;
        return {
          ...p,
          hasConfirmed: true,
          hasDisputed: false,
          confirmationsCount: nextCount,
          status: nextStatus
        };
      }
      return p;
    }));
    await transitApi.confirmCommunityPost(postId);
  };

  const handleDispute = async (postId: string) => {
    setPosts(prev => prev.map(p => {
      if (p.id === postId && !p.hasDisputed) {
        return {
          ...p,
          hasDisputed: true,
          hasConfirmed: false,
          disputesCount: p.disputesCount + 1
        };
      }
      return p;
    }));
    await transitApi.disputeCommunityPost(postId);
  };

  const handleAddComment = async (postId: string) => {
    const text = commentText[postId]?.trim();
    if (!text) return;

    setSubmittingComment(prev => ({ ...prev, [postId]: true }));
    try {
      const newComment = await transitApi.addCommunityComment(postId, text);
      if (newComment) {
        setPosts(prev => prev.map(p => {
          if (p.id === postId) {
            const comments = p.comments ? [...p.comments, newComment] : [newComment];
            return {
              ...p,
              comments,
              commentsCount: comments.length
            };
          }
          return p;
        }));
        setCommentText(prev => ({ ...prev, [postId]: '' }));
      }
    } finally {
      setSubmittingComment(prev => ({ ...prev, [postId]: false }));
    }
  };

  const categories = [
    { id: 'all', label: 'All Reports', icon: Zap },
    { id: 'fare', label: 'Fare Intel', icon: DollarSign },
    { id: 'traffic', label: 'Traffic & Delays', icon: TrendingUp },
    { id: 'transport', label: 'Transport Queues', icon: Bus },
    { id: 'safety', label: 'Safety Signals', icon: ShieldAlert },
    { id: 'road', label: 'Road & Flooding', icon: AlertTriangle },
    { id: 'route_tip', label: 'Route Hacks', icon: Sparkles }
  ];

  const getCategoryBadge = (category: string) => {
    switch (category) {
      case 'fare':
        return <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">💰 Fare Update</span>;
      case 'traffic':
        return <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">🚦 Traffic Alert</span>;
      case 'transport':
        return <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">🚌 Transport Queue</span>;
      case 'safety':
        return <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">🚨 Safety Advisory</span>;
      case 'road':
        return <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-orange-50 text-orange-700 border border-orange-200">🚧 Road Hazard</span>;
      case 'disruption':
        return <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200">⛔ Disruption</span>;
      default:
        return <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-stone-100 text-stone-700 border border-stone-200">💡 Route Tip</span>;
    }
  };

  const getFreshnessBadge = (freshness: string) => {
    switch (freshness) {
      case 'LIVE':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-100/80 px-2.5 py-0.5 rounded-full border border-emerald-300">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
            LIVE
          </span>
        );
      case 'RECENT':
        return (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200">
            Recent (&lt;1h)
          </span>
        );
      case 'AGING':
        return (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-stone-600 bg-stone-100 px-2 py-0.5 rounded-full border border-stone-200">
            Aging (1-3h)
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-stone-400 bg-stone-50 px-2 py-0.5 rounded-full border border-stone-200">
            Archive (3h+)
          </span>
        );
    }
  };

  const getTrustBadge = (status: string, confidence: number) => {
    if (status === 'VERIFIED') {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-white bg-emerald-600 px-2 py-0.5 rounded shadow-xs" title="Verified by safety moderators and corridor operators">
          ✓ VERIFIED
        </span>
      );
    }
    if (status === 'CORROBORATED') {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded border border-emerald-300" title="Corroborated by 3+ independent commuters">
          ✓ CORROBORATED
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-stone-600 bg-stone-100 px-2 py-0.5 rounded border border-stone-300" title="Community reported, pending corroboration">
        COMMUNITY REPORTED
      </span>
    );
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6" id="community-feed-root">
      {/* Top Breadcrumb & Return Action */}
      {onBack && (
        <div className="flex items-center justify-between bg-white border border-stone-200 rounded-2xl px-4 py-2.5 shadow-xs">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-2 text-stone-700 hover:text-orange-600 font-bold text-xs transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>← Back to Route Planner & Map</span>
          </button>
          <button
            onClick={onBack}
            className="w-7 h-7 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 flex items-center justify-center transition cursor-pointer"
            title="Close Wire"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Feed Header Banner */}
      <div className="bg-gradient-to-r from-orange-600 to-amber-600 rounded-2xl p-6 text-white shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="bg-white/20 text-white text-xs font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
              {currentCity.name} Live Pulse
            </span>
            <span className="text-white/80 text-xs flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> Updated continuously
            </span>
          </div>
          <h2 className="text-2xl font-black tracking-tight">Community Transit Wire</h2>
          <p className="text-orange-100 text-sm mt-1 max-w-xl">
            Real-time fares, corridor congestion, transit queues, and route tips verified by everyday commuters.
          </p>
        </div>

        <button
          onClick={() => onOpenCreateModal()}
          className="inline-flex items-center justify-center gap-2 bg-white text-orange-700 hover:bg-orange-50 font-bold px-5 py-3 rounded-xl shadow-md transition-all active:scale-95 whitespace-nowrap self-start md:self-auto cursor-pointer"
        >
          <Plus className="w-5 h-5 stroke-[2.5]" />
          <span>Post Live Update</span>
        </button>
      </div>

      {/* Category Pills & Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-200 pb-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {categories.map(cat => {
            const Icon = cat.icon;
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  isActive 
                    ? 'bg-orange-600 text-white shadow-xs' 
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200 border border-stone-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {cat.label}
              </button>
            );
          })}
        </div>

        <label className="flex items-center gap-2 text-xs font-medium text-stone-600 self-end sm:self-auto cursor-pointer select-none">
          <input
            type="checkbox"
            checked={verifiedOnly}
            onChange={(e) => setVerifiedOnly(e.target.checked)}
            className="rounded text-orange-600 focus:ring-orange-500 w-4 h-4"
          />
          <span>Verified & Corroborated Only</span>
        </label>
      </div>

      {/* Post List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="bg-white border border-stone-200 rounded-2xl p-5 animate-pulse space-y-3">
              <div className="h-4 bg-stone-200 rounded w-1/3"></div>
              <div className="h-3 bg-stone-200 rounded w-full"></div>
              <div className="h-3 bg-stone-200 rounded w-2/3"></div>
            </div>
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="bg-stone-50 border border-dashed border-stone-300 rounded-2xl p-10 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center mx-auto">
            <MessageSquare className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-stone-800 text-lg">No updates yet in this category for {currentCity.name}</h3>
          <p className="text-stone-500 text-sm max-w-md mx-auto">
            Be the first commuter to share fare intel, traffic status, or a route hack. Your contributions earn reputation stars!
          </p>
          <button
            onClick={() => onOpenCreateModal(activeCategory !== 'all' ? (activeCategory as CommunityCategory) : undefined)}
            className="inline-flex items-center gap-2 bg-orange-600 text-white font-bold px-4 py-2 rounded-xl text-sm hover:bg-orange-700 transition shadow-xs cursor-pointer mt-2"
          >
            <Plus className="w-4 h-4" />
            Share First Report
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map(post => {
            const isExpanded = expandedPostId === post.id;

            return (
              <article 
                key={post.id}
                id={`post-card-${post.id}`}
                className="bg-white border border-stone-200 hover:border-orange-200 rounded-2xl p-5 shadow-xs transition-all space-y-4"
              >
                {/* Header Meta */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-3">
                  <div className="flex items-center gap-2">
                    {getCategoryBadge(post.category)}
                    {getFreshnessBadge(post.freshness)}
                    {getTrustBadge(post.status, post.confidenceScore)}
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-stone-500">
                    <Clock className="w-3.5 h-3.5 text-stone-400" />
                    <span>{post.timestamp}</span>
                  </div>
                </div>

                {/* Location & Corridors */}
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-1.5 text-stone-900 font-bold text-base">
                    <MapPin className="w-4 h-4 text-orange-600 shrink-0" />
                    {post.origin && post.destination ? (
                      <span>{post.origin} → {post.destination}</span>
                    ) : (
                      <span>{post.locationName}</span>
                    )}
                    {post.transportMode && (
                      <span className="text-xs font-normal text-stone-500 bg-stone-100 px-2 py-0.5 rounded capitalize">
                        {post.transportMode}
                      </span>
                    )}
                  </div>

                  {/* Reported Fare Highlight if applicable */}
                  {post.reportedFare && (
                    <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-3 py-1 rounded-xl text-sm font-black flex items-center gap-1">
                      <span>Paid: {post.currencySymbol || '₦'}{post.reportedFare.toLocaleString()}</span>
                    </div>
                  )}
                </div>

                {/* Main Content Body */}
                <p className="text-stone-800 text-sm leading-relaxed whitespace-pre-line">
                  {post.text}
                </p>

                {/* Anomaly Callout Banner */}
                {post.isAnomaly && (
                  <div className="bg-amber-50 border border-amber-300 rounded-xl p-3 flex items-start gap-2.5 text-xs text-amber-900">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold">Fare Surge Anomaly Detected: </span>
                      {post.anomalyDetails || 'This fare is significantly higher than the typical 7-day average for this route segment.'}
                    </div>
                  </div>
                )}

                {/* Author Info */}
                <div className="flex items-center justify-between text-xs text-stone-500 pt-1">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-orange-100 text-orange-700 flex items-center justify-center font-bold text-[10px]">
                      {post.authorName[0]}
                    </div>
                    <div>
                      <span className="font-medium text-stone-700">{post.authorName}</span>
                      {post.authorBadge && (
                        <span className="ml-1.5 text-orange-700 font-semibold bg-orange-50 border border-orange-100 px-1.5 py-0.2 rounded text-[10px]">
                          {post.authorBadge}
                        </span>
                      )}
                    </div>
                  </div>

                  {post.coordinates && onSelectLocationOnMap && (
                    <button
                      onClick={() => onSelectLocationOnMap(post.coordinates!, post.locationName)}
                      className="text-orange-600 hover:text-orange-700 font-medium flex items-center gap-1 cursor-pointer"
                    >
                      <span>Show on Map</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Community Interaction Row */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-stone-100">
                  {/* Left: Star & Confirm / Dispute Actions */}
                  <div className="flex items-center gap-2">
                    {/* Star button ("This was useful") */}
                    <button
                      id={`btn-star-${post.id}`}
                      onClick={() => handleStar(post.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                        post.hasStarred 
                          ? 'bg-amber-100 text-amber-800 border border-amber-300' 
                          : 'bg-stone-50 text-stone-600 hover:bg-stone-100 border border-stone-200'
                      }`}
                      title="Mark this information as useful to you"
                    >
                      <Star className={`w-4 h-4 ${post.hasStarred ? 'fill-amber-500 text-amber-500' : 'text-stone-400'}`} />
                      <span>{post.usefulStars} Useful</span>
                    </button>

                    {/* Confirm button */}
                    <button
                      id={`btn-confirm-${post.id}`}
                      onClick={() => handleConfirm(post.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                        post.hasConfirmed 
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' 
                          : 'bg-stone-50 text-stone-600 hover:bg-emerald-50 hover:text-emerald-700 border border-stone-200'
                      }`}
                      title="I can confirm this information is accurate"
                    >
                      <CheckCircle2 className={`w-4 h-4 ${post.hasConfirmed ? 'text-emerald-600' : 'text-stone-400'}`} />
                      <span>{post.confirmationsCount} Confirm</span>
                    </button>

                    {/* Dispute button */}
                    <button
                      id={`btn-dispute-${post.id}`}
                      onClick={() => handleDispute(post.id)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                        post.hasDisputed 
                          ? 'bg-rose-100 text-rose-800 border border-rose-300' 
                          : 'bg-stone-50 text-stone-400 hover:bg-rose-50 hover:text-rose-700 border border-stone-200'
                      }`}
                      title="This information appears inaccurate or outdated"
                    >
                      <XCircle className={`w-4 h-4 ${post.hasDisputed ? 'text-rose-600' : 'text-stone-400'}`} />
                      {post.disputesCount > 0 && <span>{post.disputesCount}</span>}
                    </button>
                  </div>

                  {/* Right: Comments Toggle */}
                  <button
                    onClick={() => setExpandedPostId(isExpanded ? null : post.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-600 hover:text-stone-900 bg-stone-50 hover:bg-stone-100 px-3 py-1.5 rounded-lg border border-stone-200 transition cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-stone-500" />
                    <span>{post.commentsCount || 0} Discussions</span>
                  </button>
                </div>

                {/* Threaded Comments Section */}
                {isExpanded && (
                  <div className="bg-stone-50/80 rounded-xl p-4 border border-stone-200/80 space-y-3 animate-in fade-in duration-200">
                    <h4 className="text-xs font-bold text-stone-700 uppercase tracking-wider flex items-center justify-between">
                      <span>Live Commuter Thread</span>
                      <span className="text-[10px] text-stone-400 font-normal">Fares mentioned are extracted automatically</span>
                    </h4>

                    {/* Comment list */}
                    {post.comments && post.comments.length > 0 ? (
                      <div className="space-y-2.5">
                        {post.comments.map(c => (
                          <div key={c.id} className="bg-white p-3 rounded-lg border border-stone-200 text-xs space-y-1">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-1.5">
                                <span className="font-bold text-stone-800">{c.authorName}</span>
                                {c.authorBadge && (
                                  <span className="text-[10px] bg-orange-50 text-orange-700 px-1.5 py-0.2 rounded font-medium">
                                    {c.authorBadge}
                                  </span>
                                )}
                              </div>
                              <span className="text-stone-400 text-[11px]">{c.timestamp}</span>
                            </div>

                            <p className="text-stone-700 leading-relaxed">{c.text}</p>

                            {c.extractedFare && (
                              <div className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 font-semibold px-2 py-0.5 rounded text-[10px] border border-emerald-200">
                                <span>Extracted Fare: ₦{c.extractedFare.toLocaleString()}</span>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-stone-400 italic py-1">No comments yet. Have more recent details on this route?</p>
                    )}

                    {/* New Comment Input */}
                    <div className="flex items-center gap-2 pt-1">
                      <input
                        type="text"
                        placeholder="Add your observation (e.g., 'I paid ₦400 at 8am')..."
                        value={commentText[post.id] || ''}
                        onChange={(e) => setCommentText(prev => ({ ...prev, [post.id]: e.target.value }))}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleAddComment(post.id);
                        }}
                        className="flex-1 text-xs bg-white border border-stone-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
                      />
                      <button
                        onClick={() => handleAddComment(post.id)}
                        disabled={submittingComment[post.id] || !commentText[post.id]?.trim()}
                        className="bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white font-bold px-3 py-2 rounded-lg text-xs flex items-center gap-1 cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Reply</span>
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
