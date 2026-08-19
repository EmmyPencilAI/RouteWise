import React, { useState, useEffect } from 'react';
import { 
  X, 
  Sparkles, 
  Sun, 
  TrendingUp, 
  ShieldAlert, 
  Compass, 
  CheckCircle2, 
  AlertTriangle, 
  Bookmark, 
  ArrowRight,
  Clock,
  Zap
} from 'lucide-react';
import { DailyBriefing, CityConfig } from '../types';
import { transitApi } from '../services/transitApi';

interface DailyBriefingModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentCity: CityConfig;
  onSelectRoute: (origin: string, destination: string) => void;
}

export const DailyBriefingModal: React.FC<DailyBriefingModalProps> = ({
  isOpen,
  onClose,
  currentCity,
  onSelectRoute
}) => {
  const [briefing, setBriefing] = useState<DailyBriefing | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isOpen) return;
    const fetchBriefing = async () => {
      setLoading(true);
      try {
        const data = await transitApi.getDailyBriefing(currentCity.name);
        setBriefing(data);
      } finally {
        setLoading(false);
      }
    };
    fetchBriefing();
  }, [isOpen, currentCity.name]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-stone-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-stone-200 relative my-8 space-y-5">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 w-8 h-8 rounded-full bg-stone-100 text-stone-500 hover:bg-stone-200 hover:text-stone-800 flex items-center justify-center transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-orange-600 bg-orange-50 px-2.5 py-1 rounded-full border border-orange-200 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" /> {briefing?.greeting || 'Daily Briefing'}
            </span>
            <span className="text-stone-400 text-xs">{new Date().toLocaleDateString('en-NG', { weekday: 'long', month: 'short', day: 'numeric' })}</span>
          </div>
          <h2 className="text-2xl font-black text-stone-900">
            {currentCity.name} Commute Outlook
          </h2>
          <p className="text-xs text-stone-500">
            Your personalized transportation briefing synthesized from real-time corridor reports and network intelligence.
          </p>
        </div>

        {loading || !briefing ? (
          <div className="py-12 text-center text-stone-400 text-xs animate-pulse">
            Synthesizing daily corridor conditions...
          </div>
        ) : (
          <div className="space-y-4">
            {/* Quick Metrics Bar */}
            <div className="grid grid-cols-3 gap-2 bg-stone-50 p-3 rounded-2xl border border-stone-200 text-center">
              <div>
                <span className="text-[10px] text-stone-400 font-bold uppercase block">Fare Trend</span>
                <span className="text-xs font-black text-emerald-700">{briefing.cityWideFareTrend.split(' ')[0]}</span>
              </div>
              <div className="border-x border-stone-200">
                <span className="text-[10px] text-stone-400 font-bold uppercase block">Active Disruptions</span>
                <span className="text-xs font-black text-amber-700">{briefing.activeDisruptionsCount} Reported</span>
              </div>
              <div>
                <span className="text-[10px] text-stone-400 font-bold uppercase block">Community Intel</span>
                <span className="text-xs font-black text-orange-700">{briefing.communityHighlightsCount} Posts</span>
              </div>
            </div>

            {/* Saved Routes Status */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-stone-700 uppercase tracking-wider flex items-center gap-1.5">
                <Bookmark className="w-3.5 h-3.5 text-orange-600" />
                <span>Your Monitored Corridors</span>
              </h4>

              <div className="space-y-2">
                {briefing.savedRoutesSummary.map((item, idx) => (
                  <div 
                    key={idx}
                    className="bg-white border border-stone-200 rounded-xl p-3 text-xs space-y-1 hover:border-orange-200 transition"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-stone-800">{item.routeLabel}</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        item.status === 'normal' 
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}>
                        {item.status === 'normal' ? '🟢 Smooth Transit' : '🟠 Heavy / Disrupted'}
                      </span>
                    </div>
                    <p className="text-stone-600 text-[11px]">{item.note}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Actionable Commuter Advice */}
            <div className="bg-amber-50/80 border border-amber-200 rounded-2xl p-3.5 space-y-1.5">
              <div className="flex items-center gap-1.5 text-amber-900 font-bold text-xs">
                <Zap className="w-3.5 h-3.5 text-amber-600" />
                <span>RouteWise Pro-Tip for Today</span>
              </div>
              <p className="text-xs text-amber-800 leading-relaxed">
                Inter-terminal queues for BRT and Keke around major interchanges peak between 7:45 AM and 8:45 AM. Choosing a multimodal Danfo feeder connection saves approximately 18 minutes.
              </p>
            </div>
          </div>
        )}

        <div className="pt-2 flex justify-end">
          <button
            onClick={onClose}
            className="bg-stone-900 hover:bg-stone-800 text-white font-bold px-6 py-2.5 rounded-xl text-xs transition cursor-pointer"
          >
            Got it, Let's Move
          </button>
        </div>
      </div>
    </div>
  );
};
