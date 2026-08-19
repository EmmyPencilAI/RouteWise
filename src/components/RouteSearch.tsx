import React from 'react';
import { 
  Search, 
  MapPin, 
  ArrowUpDown, 
  Sliders, 
  ShieldAlert, 
  Zap, 
  Coins, 
  ShieldCheck, 
  Footprints, 
  Accessibility, 
  AlertOctagon,
  Sparkles
} from 'lucide-react';
import { TravelPreference, RouteOption } from '../types';
import { RouteCard } from './RouteCard';

interface RouteSearchProps {
  origin: string;
  setOrigin: (val: string) => void;
  destination: string;
  setDestination: (val: string) => void;
  preference: TravelPreference;
  setPreference: (val: TravelPreference) => void;
  onSearch: () => void;
  routes: RouteOption[];
  selectedRoute: RouteOption | null;
  onSelectRoute: (r: RouteOption) => void;
  onViewDetails: (r: RouteOption) => void;
  onStartLiveTrip: (r: RouteOption) => void;
  activeDisruptions: string[];
  hasAlternative: boolean;
  alternativeRoute?: RouteOption;
  isSearching: boolean;
}

export const RouteSearch: React.FC<RouteSearchProps> = ({
  origin,
  setOrigin,
  destination,
  setDestination,
  preference,
  setPreference,
  onSearch,
  routes,
  selectedRoute,
  onSelectRoute,
  onViewDetails,
  onStartLiveTrip,
  activeDisruptions,
  hasAlternative,
  alternativeRoute,
  isSearching,
}) => {
  const preferences: { id: TravelPreference; label: string; icon: any; code: string }[] = [
    { id: 'balanced', label: 'Balanced', icon: Zap, code: '01' },
    { id: 'fastest', label: 'Fastest', icon: Sparkles, code: '02' },
    { id: 'cheapest', label: 'Economical', icon: Coins, code: '03' },
    { id: 'safer', label: 'Night Safe', icon: ShieldCheck, code: '04' },
    { id: 'fewer_transfers', label: 'Direct', icon: Sliders, code: '05' },
    { id: 'less_walking', label: 'Less Walk', icon: Footprints, code: '06' },
  ];

  const handleSwap = () => {
    const temp = origin;
    setOrigin(destination);
    setDestination(temp);
  };

  const handleQuickSelect = (from: string, to: string) => {
    setOrigin(from);
    setDestination(to);
  };

  return (
    <div className="space-y-5">
      {/* Search Input Box */}
      <div className="bg-white border-2 border-black p-5 shadow-[4px_4px_0px_#000000] relative">
        <div className="flex items-center justify-between border-b-2 border-black pb-3 mb-4">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-black"></span>
            <h2 className="font-display text-sm font-black uppercase tracking-widest text-black">
              Corridor Routing Engine
            </h2>
          </div>
          <span className="font-mono text-[9px] uppercase tracking-[0.25em] font-bold text-black/40">
            [ MULTI-LEG V3 ]
          </span>
        </div>

        {/* Input Fields */}
        <div className="space-y-3 relative">
          {/* Origin */}
          <div className="relative">
            <label className="text-[9px] font-mono font-black uppercase tracking-[0.25em] text-black/60 block mb-1">
              Departure Point / Concourse:
            </label>
            <div className="relative flex items-center">
              <div className="absolute left-3 w-3 h-3 bg-black flex items-center justify-center">
                <span className="w-1 h-1 bg-white"></span>
              </div>
              <input
                type="text"
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                placeholder="e.g. Ojota Concourse, Oshodi Underbridge..."
                className="w-full pl-9 pr-3 py-2.5 bg-[#fbfbfb] border-2 border-black font-sans text-xs font-bold text-black focus:outline-hidden focus:bg-white transition"
              />
            </div>
          </div>

          {/* Swap Button in Middle */}
          <div className="flex justify-end -my-1.5 pr-3 relative z-10">
            <button
              onClick={handleSwap}
              type="button"
              className="p-1.5 bg-white hover:bg-black hover:text-white border-2 border-black text-black shadow-[2px_2px_0px_#000] transition cursor-pointer"
              title="Reverse direction"
            >
              <ArrowUpDown className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Destination */}
          <div className="relative">
            <label className="text-[9px] font-mono font-black uppercase tracking-[0.25em] text-black/60 block mb-1">
              Arrival Destination / Landmark:
            </label>
            <div className="relative flex items-center">
              <div className="absolute left-3 w-3 h-3 bg-orange-600 flex items-center justify-center">
                <span className="w-1 h-1 bg-white"></span>
              </div>
              <input
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="e.g. Yaba Tech, CMS Marina, Ikeja Along..."
                className="w-full pl-9 pr-3 py-2.5 bg-[#fbfbfb] border-2 border-black font-sans text-xs font-bold text-black focus:outline-hidden focus:bg-white transition"
              />
            </div>
          </div>
        </div>

        {/* Quick Corridor Presets */}
        <div className="mt-4 pt-3 border-t border-black/10">
          <div className="text-[9px] font-mono font-bold uppercase tracking-widest text-black/40 mb-1.5">
            Key Corridors:
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => handleQuickSelect('Ojota', 'Yaba')}
              className="px-2 py-0.5 text-[10px] font-mono font-semibold bg-[#f4f4f4] hover:bg-black hover:text-white border border-black transition cursor-pointer"
            >
              Ojota ⇄ Yaba
            </button>
            <button
              onClick={() => handleQuickSelect('Ikeja Along', 'Oshodi')}
              className="px-2 py-0.5 text-[10px] font-mono font-semibold bg-[#f4f4f4] hover:bg-black hover:text-white border border-black transition cursor-pointer"
            >
              Ikeja ⇄ Oshodi
            </button>
            <button
              onClick={() => handleQuickSelect('Ikorodu Garage', 'CMS Marina')}
              className="px-2 py-0.5 text-[10px] font-mono font-semibold bg-[#f4f4f4] hover:bg-black hover:text-white border border-black transition cursor-pointer"
            >
              Ikorodu ⇄ CMS
            </button>
            <button
              onClick={() => handleQuickSelect('Mile 2', 'Marina Jetty')}
              className="px-2 py-0.5 text-[10px] font-mono font-semibold bg-[#f4f4f4] hover:bg-black hover:text-white border border-black transition cursor-pointer"
            >
              Mile 2 ⇄ Ferry
            </button>
          </div>
        </div>

        {/* Travel Preference Filter Buttons */}
        <div className="mt-4 pt-3 border-t border-black/15">
          <label className="text-[9px] font-mono font-black uppercase tracking-[0.25em] text-black/60 block mb-2">
            Optimization Priority Matrix:
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            {preferences.map((p) => {
              const Icon = p.icon;
              const isSelected = preference === p.id;
              return (
                <button
                  key={p.id}
                  onClick={() => setPreference(p.id)}
                  type="button"
                  className={`p-2 border-2 text-left transition cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? 'border-black bg-black text-white shadow-[2px_2px_0px_#ea580c]'
                      : 'border-black/30 bg-white hover:border-black text-black'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <Icon className={`w-3 h-3 ${isSelected ? 'text-orange-400' : 'text-black'}`} />
                    <span className="text-[8px] font-mono opacity-50">{p.code}</span>
                  </div>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider block truncate">
                    {p.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Search Action */}
        <div className="mt-5">
          <button
            onClick={onSearch}
            disabled={isSearching}
            className="w-full py-3.5 bg-black hover:bg-orange-600 text-white font-display font-black text-xs uppercase tracking-[0.2em] border-2 border-black shadow-[4px_4px_0px_#ea580c] transition cursor-pointer flex items-center justify-center gap-2 active:translate-x-0.5 active:translate-y-0.5 disabled:opacity-50"
          >
            {isSearching ? (
              <span className="animate-pulse">Computing Spatial Corridors...</span>
            ) : (
              <>
                <Search className="w-4 h-4" />
                <span>Calculate Multimodal Routes</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Active Corridor Disruptions Alert Banner */}
      {activeDisruptions.length > 0 && (
        <div className="bg-[#fff1f2] border-2 border-red-600 p-4 shadow-[3px_3px_0px_#dc2626]">
          <div className="flex items-start gap-2.5">
            <AlertOctagon className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-mono text-[9px] uppercase font-black tracking-widest text-red-700 block">
                [ ACTIVE CORRIDOR THREAT DETECTED ]
              </span>
              <p className="text-xs font-bold text-black mt-0.5">
                {activeDisruptions[0]}
              </p>
              {hasAlternative && alternativeRoute && (
                <div className="mt-2 text-xs font-mono font-bold text-red-900 bg-white border border-red-400 p-2">
                  ⚡ Auto-Detour Enabled: Alternative bypass available ({alternativeRoute.title})
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Route Results Header */}
      <div className="flex items-center justify-between border-b-2 border-black pb-2">
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs font-black uppercase text-black">
            Found Options ({routes.length})
          </span>
          <span className="text-[10px] font-mono text-black/50">
            // {origin} → {destination}
          </span>
        </div>
        <span className="text-[9px] font-mono font-bold uppercase text-black/40">
          Ranked by {preference}
        </span>
      </div>

      {/* Route Cards List */}
      <div className="space-y-4">
        {routes.map((route) => (
          <RouteCard
            key={route.id}
            route={route}
            isSelected={selectedRoute?.id === route.id}
            onSelect={onSelectRoute}
            onViewDetails={onViewDetails}
            onStartLiveTrip={onStartLiveTrip}
          />
        ))}

        {routes.length === 0 && !isSearching && (
          <div className="p-8 text-center bg-white border-2 border-black shadow-[3px_3px_0px_#000]">
            <p className="font-display text-sm font-bold uppercase tracking-wider text-black">
              No Transit Options Found
            </p>
            <p className="text-xs text-black/60 mt-1 font-mono">
              Try searching broader bus stops or concourse hubs (e.g. Ojota, Oshodi, Ikeja).
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
