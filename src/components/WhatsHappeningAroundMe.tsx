import React, { useState, useEffect } from 'react';
import { 
  Compass, 
  TrendingUp, 
  AlertCircle, 
  Bus, 
  Sparkles, 
  Bookmark, 
  Sun, 
  ChevronRight, 
  Zap, 
  ShieldCheck,
  Flame,
  Clock
} from 'lucide-react';
import { CityConfig, ModeAvailability, SavedRoute } from '../types';
import { transitApi } from '../services/transitApi';

interface WhatsHappeningAroundMeProps {
  currentCity: CityConfig;
  onOpenDailyBriefing: () => void;
  onOpenSavedRoutes: () => void;
  onOpenCommunityFeed: () => void;
  onSelectSavedRoute: (origin: string, destination: string) => void;
}

export const WhatsHappeningAroundMe: React.FC<WhatsHappeningAroundMeProps> = ({
  currentCity,
  onOpenDailyBriefing,
  onOpenSavedRoutes,
  onOpenCommunityFeed,
  onSelectSavedRoute
}) => {
  const [availabilities, setAvailabilities] = useState<ModeAvailability[]>([]);
  const [savedRoutes, setSavedRoutes] = useState<SavedRoute[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [modes, routes] = await Promise.all([
          transitApi.getModeAvailability(currentCity.id),
          transitApi.getSavedRoutes()
        ]);
        setAvailabilities(modes);
        setSavedRoutes(routes);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [currentCity.id]);

  const getAvailabilityColor = (level: string) => {
    switch (level) {
      case 'HIGH':
        return 'text-emerald-700 bg-emerald-50 border-emerald-200';
      case 'MEDIUM':
        return 'text-amber-700 bg-amber-50 border-amber-200';
      default:
        return 'text-rose-700 bg-rose-50 border-rose-200';
    }
  };

  return (
    <div className="w-full space-y-4" id="whats-happening-around-me">
      {/* Top Banner & Daily Briefing Trigger */}
      <div className="bg-gradient-to-r from-stone-900 via-stone-800 to-stone-900 border border-stone-800 rounded-3xl p-5 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="bg-orange-600 text-white text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider">
              {currentCity.name} Live Intel
            </span>
            <span className="text-stone-300 text-xs flex items-center gap-1">
              <Clock className="w-3 h-3" /> Real-time feed active
            </span>
          </div>
          <h3 className="text-xl font-black tracking-tight">What's Happening Around You</h3>
          <p className="text-stone-300 text-xs max-w-xl">
            Live transit availability, corridor fare fluctuations, and route conditions reported by fellow commuters.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onOpenDailyBriefing}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-md transition active:scale-95 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>Daily Briefing</span>
          </button>

          <button
            onClick={onOpenCommunityFeed}
            className="inline-flex items-center gap-2 bg-stone-800 hover:bg-stone-700 text-stone-200 font-bold text-xs px-4 py-2.5 rounded-xl border border-stone-700 transition cursor-pointer"
          >
            <span>Live Wire</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Grid: Mode Availabilities & Saved Routes Quick Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Card 1: Mode Availability Pulse */}
        <div className="md:col-span-2 bg-white border border-stone-200 rounded-2xl p-4 shadow-xs space-y-3">
          <div className="flex items-center justify-between border-b border-stone-100 pb-2">
            <div className="flex items-center gap-2">
              <Bus className="w-4 h-4 text-orange-600" />
              <h4 className="text-xs font-bold uppercase tracking-wider text-stone-800">Transport Availability in {currentCity.name}</h4>
            </div>
            <span className="text-[11px] text-stone-400">Based on recent commuter logs</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {availabilities.slice(0, 6).map(m => (
              <div 
                key={m.mode}
                className="bg-stone-50 border border-stone-200 rounded-xl p-2.5 flex flex-col justify-between space-y-1 hover:border-stone-300 transition"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-stone-800 capitalize">{m.label}</span>
                  <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded border ${getAvailabilityColor(m.level)}`}>
                    {m.level}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[10px] text-stone-500 pt-1">
                  <span>Queue: {m.queueStatus}</span>
                  <span className="text-orange-600 font-medium">{m.recentReportsCount} logs</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Card 2: Saved Routes Quick Status */}
        <div className="bg-white border border-stone-200 rounded-2xl p-4 shadow-xs space-y-3 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-stone-100 pb-2">
              <div className="flex items-center gap-1.5">
                <Bookmark className="w-4 h-4 text-orange-600" />
                <h4 className="text-xs font-bold uppercase tracking-wider text-stone-800">Saved Routes</h4>
              </div>
              <button
                onClick={onOpenSavedRoutes}
                className="text-[11px] text-orange-600 font-bold hover:underline cursor-pointer"
              >
                Manage
              </button>
            </div>

            <div className="space-y-2 mt-2">
              {savedRoutes.slice(0, 2).map(sr => (
                <button
                  key={sr.id}
                  onClick={() => onSelectSavedRoute(sr.origin, sr.destination)}
                  className="w-full text-left bg-stone-50 hover:bg-orange-50/60 border border-stone-200 hover:border-orange-200 p-2.5 rounded-xl transition cursor-pointer space-y-1 group"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-stone-800 group-hover:text-orange-700 truncate">{sr.label}</span>
                    <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded ${
                      sr.currentTrafficStatus === 'heavy' ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'
                    }`}>
                      {sr.currentTrafficStatus}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-stone-500">
                    <span>{sr.origin} → {sr.destination}</span>
                    <span className="font-semibold text-stone-700">~₦{sr.typicalFare}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-orange-50 border border-orange-200 rounded-xl p-2.5 text-[11px] text-orange-900 flex items-center justify-between">
            <span className="font-semibold">💡 Tip: Avoid rush hour spikes</span>
            <span className="text-orange-700 font-bold">7:30–9:00 AM</span>
          </div>
        </div>
      </div>
    </div>
  );
};
