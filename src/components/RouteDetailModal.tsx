import React from 'react';
import { RouteOption, RouteSegment, TransportMode } from '../types';
import { 
  X, 
  Clock, 
  Coins, 
  Bus, 
  MapPin, 
  AlertTriangle, 
  ShieldCheck, 
  Navigation, 
  Info,
  Footprints,
  FileText,
  DollarSign
} from 'lucide-react';

interface RouteDetailModalProps {
  route: RouteOption;
  onClose: () => void;
  onStartLiveTrip: (route: RouteOption) => void;
  onReportFare: (segment: RouteSegment) => void;
}

export const RouteDetailModal: React.FC<RouteDetailModalProps> = ({
  route,
  onClose,
  onStartLiveTrip,
  onReportFare,
}) => {
  const getModeIcon = (mode: TransportMode) => {
    switch (mode) {
      case 'danfo':
        return <span className="px-2 py-0.5 text-xs font-mono font-bold bg-[#FACC15] text-black border border-black">DANFO 🚐</span>;
      case 'keke':
        return <span className="px-2 py-0.5 text-xs font-mono font-bold bg-white text-black border border-black">KEKE 🛺</span>;
      case 'brt':
        return <span className="px-2 py-0.5 text-xs font-mono font-bold bg-[#2563EB] text-white border border-black">BRT BUS 🚍</span>;
      case 'ferry':
        return <span className="px-2 py-0.5 text-xs font-mono font-bold bg-[#06B6D4] text-black border border-black">FERRY ⛴️</span>;
      case 'taxi':
        return <span className="px-2 py-0.5 text-xs font-mono font-bold bg-[#A855F7] text-white border border-black">CAB 🚕</span>;
      case 'walking':
        return <span className="px-2 py-0.5 text-xs font-mono font-bold bg-[#E5E5E5] text-black border border-black">WALK 🚶</span>;
      default:
        return <span className="px-2 py-0.5 text-xs font-mono font-bold bg-black text-white">{mode}</span>;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white border-2 border-black w-full max-w-2xl max-h-[90vh] flex flex-col shadow-[8px_8px_0px_#000000] animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-5 border-b-2 border-black flex items-start justify-between bg-black text-white">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-[9px] uppercase tracking-[0.25em] bg-white text-black px-1.5 py-0.5 font-bold">
                TRANSIT BLUEPRINT
              </span>
              <span className="text-[10px] font-mono text-white/60">ID: {route.id}</span>
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-black tracking-tight text-white uppercase mt-1">
              {route.title}
            </h2>
            <p className="text-xs text-white/80 font-mono mt-0.5">
              {route.origin} → {route.destination}
            </p>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 bg-white hover:bg-orange-500 text-black flex items-center justify-center border border-white transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Route Metric Summary Grid */}
        <div className="grid grid-cols-4 gap-0 border-b-2 border-black divide-x-2 divide-black bg-[#F8F8F8]">
          <div className="p-3 text-center">
            <span className="text-[9px] font-mono uppercase tracking-widest text-black/50 block font-bold">Total Time</span>
            <strong className="font-display text-base sm:text-lg font-black text-black">{route.totalMinutes}m</strong>
          </div>
          <div className="p-3 text-center bg-white">
            <span className="text-[9px] font-mono uppercase tracking-widest text-black/50 block font-bold">Fare Range</span>
            <strong className="font-display text-base sm:text-lg font-black text-orange-600">
              {route.currency}{route.minFare}–{route.maxFare}
            </strong>
          </div>
          <div className="p-3 text-center">
            <span className="text-[9px] font-mono uppercase tracking-widest text-black/50 block font-bold">Transfers</span>
            <strong className="font-display text-base sm:text-lg font-black text-black">{route.transferCount}</strong>
          </div>
          <div className="p-3 text-center bg-white">
            <span className="text-[9px] font-mono uppercase tracking-widest text-black/50 block font-bold">Safety Index</span>
            <strong className="font-display text-base sm:text-lg font-black text-emerald-700">{route.safetyScore}/100</strong>
          </div>
        </div>

        {/* Scrollable Waypoints & Segments */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1 bg-[#FAFAFA]">
          <div className="font-mono text-xs font-black uppercase tracking-widest text-black/60 flex items-center gap-2">
            <span className="w-2 h-2 bg-black"></span>
            <span>Step-by-Step Waypoint Guidance</span>
          </div>

          <div className="space-y-4">
            {route.segments.map((seg, idx) => (
              <div
                key={seg.id || idx}
                className="bg-white border-2 border-black p-4 shadow-[3px_3px_0px_#000000] relative"
              >
                {/* Step Number & Mode */}
                <div className="flex items-center justify-between gap-2 mb-3 pb-2 border-b border-black/10">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 bg-black text-white font-mono font-bold text-xs flex items-center justify-center">
                      0{idx + 1}
                    </span>
                    {getModeIcon(seg.mode)}
                  </div>

                  <div className="text-right">
                    <span className="font-display font-black text-sm text-black">
                      {route.currency}{seg.minFare}–{seg.maxFare}
                    </span>
                    <span className="text-[10px] font-mono text-black/50 block">
                      ~{seg.estimatedMinutes} min travel
                    </span>
                  </div>
                </div>

                {/* Locations */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 my-2 text-xs">
                  <div className="bg-[#F4F4F4] p-2.5 border border-black/20">
                    <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-black/50 block">
                      Boarding Point:
                    </span>
                    <strong className="text-black">{seg.boardingPoint}</strong>
                  </div>

                  <div className="bg-[#F4F4F4] p-2.5 border border-black/20">
                    <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-black/50 block">
                      Dropoff Destination:
                    </span>
                    <strong className="text-black">{seg.dropoffPoint}</strong>
                  </div>
                </div>

                {/* Human Navigation Instruction */}
                <div className="mt-3 p-3 bg-[#FFFBEB] border border-amber-300 text-xs text-amber-950 font-medium">
                  <div className="font-mono text-[9px] uppercase font-bold text-amber-800 tracking-wider mb-0.5">
                    // Concourse Instruction:
                  </div>
                  {seg.humanInstruction}
                </div>

                {/* Local African Transit Insider Tip */}
                {seg.localTips && (
                  <div className="mt-2 text-xs text-black/80 font-mono bg-white p-2.5 border border-dashed border-black">
                    <span className="font-bold text-orange-600 uppercase">💡 Concourse Tip: </span>
                    {seg.localTips}
                  </div>
                )}

                {/* Report Fare Button for this Segment */}
                <div className="mt-3 pt-2 border-t border-black/10 flex justify-end">
                  <button
                    onClick={() => onReportFare(seg)}
                    className="text-[11px] font-mono font-bold uppercase tracking-wider text-black hover:text-orange-600 flex items-center gap-1 transition cursor-pointer"
                  >
                    <DollarSign className="w-3 h-3" />
                    <span>Report Actual Fare Paid</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t-2 border-black bg-white flex items-center justify-between gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2.5 border-2 border-black font-mono font-bold text-xs uppercase tracking-wider hover:bg-[#F4F4F4] transition cursor-pointer"
          >
            Close Blueprint
          </button>

          <button
            onClick={() => onStartLiveTrip(route)}
            className="px-6 py-2.5 bg-black hover:bg-orange-600 text-white font-display font-black text-xs uppercase tracking-widest border-2 border-black shadow-[3px_3px_0px_#ea580c] transition cursor-pointer flex items-center gap-2"
          >
            <Navigation className="w-4 h-4" />
            <span>Launch Live Navigation</span>
          </button>
        </div>
      </div>
    </div>
  );
};
