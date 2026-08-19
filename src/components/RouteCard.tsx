import React from 'react';
import { RouteOption, TransportMode } from '../types';
import { 
  Clock, 
  Coins, 
  ArrowRight, 
  ShieldCheck, 
  AlertTriangle, 
  ChevronRight, 
  Navigation, 
  Bus
} from 'lucide-react';

interface RouteCardProps {
  route: RouteOption;
  isSelected: boolean;
  onSelect: (route: RouteOption) => void;
  onViewDetails: (route: RouteOption) => void;
  onStartLiveTrip: (route: RouteOption) => void;
}

export const RouteCard: React.FC<RouteCardProps> = ({
  route,
  isSelected,
  onSelect,
  onViewDetails,
  onStartLiveTrip,
}) => {
  const getModeBadge = (mode: TransportMode) => {
    switch (mode) {
      case 'keke':
        return <span key={mode} className="px-2 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider bg-white text-black border border-black">🛺 KEKE</span>;
      case 'danfo':
        return <span key={mode} className="px-2 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider bg-[#FACC15] text-black border border-black">🚐 DANFO</span>;
      case 'brt':
        return <span key={mode} className="px-2 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider bg-[#2563EB] text-white border border-black">🚍 BRT</span>;
      case 'walking':
        return <span key={mode} className="px-2 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider bg-[#E5E5E5] text-black border border-black">🚶 WALK</span>;
      case 'taxi':
        return <span key={mode} className="px-2 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider bg-[#A855F7] text-white border border-black">🚕 CAB</span>;
      case 'ferry':
        return <span key={mode} className="px-2 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider bg-[#06B6D4] text-black border border-black">⛴️ FERRY</span>;
      case 'bus':
        return <span key={mode} className="px-2 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider bg-[#EA580C] text-white border border-black">🚌 BUS</span>;
      default:
        return <span key={mode} className="px-2 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider bg-black text-white">{mode}</span>;
    }
  };

  const getSafetyBadge = () => {
    if (route.riskLevel === 'LOW') {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold uppercase tracking-wider text-black bg-[#D1FAE5] border border-black px-2 py-0.5">
          <ShieldCheck className="w-3 h-3 text-emerald-800" />
          <span>LOWER RISK</span>
        </span>
      );
    }
    if (route.riskLevel === 'MODERATE') {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold uppercase tracking-wider text-black bg-[#FEF3C7] border border-black px-2 py-0.5">
          <AlertTriangle className="w-3 h-3 text-amber-800" />
          <span>MODERATE CONGESTION</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold uppercase tracking-wider text-white bg-black border border-black px-2 py-0.5">
        <AlertTriangle className="w-3 h-3 text-red-400" />
        <span>ELEVATED THREAT</span>
      </span>
    );
  };

  return (
    <div 
      onClick={() => onSelect(route)}
      className={`relative p-5 transition cursor-pointer select-none bg-white border-2 border-black ${
        isSelected 
          ? 'shadow-[6px_6px_0px_#ea580c] -translate-x-0.5 -translate-y-0.5 ring-2 ring-black' 
          : 'shadow-[3px_3px_0px_#000000] hover:shadow-[5px_5px_0px_#000000] hover:-translate-x-0.5 hover:-translate-y-0.5'
      }`}
    >
      {/* Header Tag & Title */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          {route.recommendedTag && (
            <span className="inline-block text-[9px] font-mono font-black uppercase tracking-[0.2em] bg-black text-white px-2 py-0.5 border border-black mb-2 shadow-[2px_2px_0px_#ea580c]">
              [{route.recommendedTag}]
            </span>
          )}
          <h3 className="font-display text-base sm:text-lg font-black text-black leading-tight uppercase tracking-tight">
            {route.title}
          </h3>
        </div>

        {getSafetyBadge()}
      </div>

      {/* Primary Metrics: Architectural Grid Format */}
      <div className="grid grid-cols-3 gap-0 my-3 border-2 border-black bg-[#F9F9F9] divide-x-2 divide-black">
        <div className="p-3">
          <div className="text-[9px] font-mono uppercase tracking-widest text-black/60 font-bold flex items-center gap-1">
            <Clock className="w-2.5 h-2.5" />
            <span>Duration</span>
          </div>
          <div className="font-display text-lg sm:text-xl font-black text-black mt-0.5">
            {route.totalMinutes}<span className="text-xs font-mono font-normal">MIN</span>
          </div>
        </div>

        <div className="p-3 bg-white">
          <div className="text-[9px] font-mono uppercase tracking-widest text-black/60 font-bold flex items-center gap-1">
            <Coins className="w-2.5 h-2.5 text-orange-600" />
            <span>Tariff</span>
          </div>
          <div className="font-display text-lg sm:text-xl font-black text-orange-600 mt-0.5">
            {route.currency}{route.minFare}–{route.maxFare}
          </div>
        </div>

        <div className="p-3">
          <div className="text-[9px] font-mono uppercase tracking-widest text-black/60 font-bold flex items-center gap-1">
            <Bus className="w-2.5 h-2.5" />
            <span>Transfers</span>
          </div>
          <div className="font-display text-lg sm:text-xl font-black text-black mt-0.5">
            {route.transferCount} <span className="text-xs font-mono font-normal">LEG{route.transferCount !== 1 ? 'S' : ''}</span>
          </div>
        </div>
      </div>

      {/* Multimodal Transport Flow Chain */}
      <div className="my-3">
        <div className="text-[9px] font-mono font-black uppercase tracking-[0.25em] text-black/50 mb-1.5">
          // Multimodal Transfer Chain:
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {route.segments.map((seg, idx) => (
            <React.Fragment key={seg.id || idx}>
              {getModeBadge(seg.mode)}
              {idx < route.segments.length - 1 && (
                <ArrowRight className="w-3 h-3 text-black/40" />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Human Step Direction */}
      <div className="text-xs text-black bg-[#F4F4F4] border border-black p-3 mb-4 leading-relaxed font-medium">
        <span className="font-mono font-bold uppercase text-[10px] tracking-wider text-black block mb-0.5">
          Transit Waypoint Direction:
        </span>
        {route.segments[0]?.humanInstruction}
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-between gap-3 pt-3 border-t border-black/15">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onViewDetails(route);
          }}
          className="text-xs font-mono font-black uppercase tracking-wider text-black hover:text-orange-600 transition flex items-center gap-1 py-1 cursor-pointer"
        >
          <span>Examine Blueprint</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onStartLiveTrip(route);
          }}
          className="inline-flex items-center gap-1.5 bg-black hover:bg-orange-600 text-white font-mono font-bold text-xs uppercase tracking-widest px-4 py-2 border border-black shadow-[2px_2px_0px_#ea580c] transition cursor-pointer active:translate-x-0.5 active:translate-y-0.5"
        >
          <Navigation className="w-3 h-3" />
          <span>Launch Trip</span>
        </button>
      </div>
    </div>
  );
};
