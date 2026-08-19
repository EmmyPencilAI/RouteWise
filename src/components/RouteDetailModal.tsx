import React, { useEffect } from 'react';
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
  DollarSign,
  ArrowLeft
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
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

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
    <div 
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150 cursor-pointer"
    >
      <div 
        onClick={(e) => e.stopPropagation()}
        className="bg-white border-2 border-black w-full max-w-2xl max-h-[90vh] flex flex-col shadow-[8px_8px_0px_#000000] animate-in zoom-in-95 duration-200 cursor-default"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b-2 border-black flex items-center justify-between bg-black text-white">
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-bold border border-stone-600 transition cursor-pointer"
              title="Go Back"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>

            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[9px] uppercase tracking-[0.25em] bg-white text-black px-1.5 py-0.5 font-bold">
                  TRANSIT BLUEPRINT
                </span>
                <span className="text-[10px] font-mono text-white/60">ID: {route.id}</span>
              </div>
              <h2 className="font-display text-base sm:text-lg font-black uppercase text-white tracking-tight mt-0.5">
                {route.title}
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 bg-white hover:bg-orange-500 text-black flex items-center justify-center border border-white transition cursor-pointer"
            title="Close (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5 bg-[#FBFBFB]">
          {/* Key Metrics Banner */}
          <div className="grid grid-cols-3 gap-0 border-2 border-black divide-x-2 divide-black bg-white shadow-[3px_3px_0px_#000]">
            <div className="p-3 text-center">
              <span className="text-[10px] font-mono uppercase text-black/60 block">Travel Time</span>
              <strong className="font-display text-lg font-black text-black">~{route.totalMinutes} min</strong>
            </div>
            <div className="p-3 text-center bg-[#FACC15]">
              <span className="text-[10px] font-mono uppercase text-black/70 font-bold block">Fare Estimate</span>
              <strong className="font-display text-lg font-black text-black">
                {route.currencySymbol}{route.totalFareMin} - {route.currencySymbol}{route.totalFareMax}
              </strong>
            </div>
            <div className="p-3 text-center">
              <span className="text-[10px] font-mono uppercase text-black/60 block">Safety Score</span>
              <strong className="font-display text-lg font-black text-emerald-700">{route.safetyRating}% Confirmed</strong>
            </div>
          </div>

          {/* Description / Summary */}
          <div className="p-3.5 bg-white border-2 border-black">
            <p className="text-xs text-black/80 font-medium leading-relaxed">
              {route.summary}
            </p>
          </div>

          {/* Step-by-Step Multimodal Segments */}
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-black pb-1.5">
              <span className="font-mono text-[10px] uppercase font-bold tracking-widest text-black/70">
                TURN-BY-TURN TRANSIT LEGS ({route.segments.length} STAGES)
              </span>
              <span className="text-[10px] font-mono text-black/50">Follow Conductor Guidance</span>
            </div>

            <div className="space-y-3">
              {route.segments.map((seg, idx) => (
                <div 
                  key={seg.id}
                  className="bg-white border-2 border-black p-4 shadow-[3px_3px_0px_#000] relative"
                >
                  {/* Leg Index Pill */}
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 bg-black text-white font-mono text-[10px] font-bold flex items-center justify-center">
                        {idx + 1}
                      </span>
                      {getModeIcon(seg.mode)}
                      <span className="text-xs font-display font-black uppercase text-black">
                        {seg.destinationName}
                      </span>
                    </div>

                    <span className="text-xs font-mono font-bold text-black">
                      {seg.currencySymbol || '₦'}{seg.fareMin} - {seg.currencySymbol || '₦'}{seg.fareMax}
                    </span>
                  </div>

                  {/* Instruction text */}
                  <p className="text-xs text-black/90 font-semibold mb-2 leading-relaxed">
                    {seg.humanInstruction}
                  </p>

                  {/* Conductor Call / Loading Park Tips */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3 pt-2 border-t border-dashed border-black/30 text-[11px] font-mono">
                    {seg.conductorCall && (
                      <div className="bg-[#FEF08A] p-2 border border-black">
                        <span className="font-bold block text-[9px] uppercase text-black/60">Conductor Shouting Cue:</span>
                        <span className="font-bold text-black">"{seg.conductorCall}"</span>
                      </div>
                    )}

                    {seg.localTips && (
                      <div className="bg-neutral-100 p-2 border border-black">
                        <span className="font-bold block text-[9px] uppercase text-black/60">Local Loading Intelligence:</span>
                        <span className="text-black/80">{seg.localTips}</span>
                      </div>
                    )}
                  </div>

                  {/* Quick Action: Log Verified Fare */}
                  <div className="mt-2 text-right">
                    <button
                      onClick={() => onReportFare(seg)}
                      className="text-[10px] font-mono font-bold text-orange-600 hover:text-black transition inline-flex items-center gap-1 cursor-pointer"
                    >
                      <DollarSign className="w-3 h-3" />
                      Report actual fare paid on this leg
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t-2 border-black bg-white flex items-center justify-between gap-3">
          <button
            onClick={onClose}
            className="px-4 py-3 border-2 border-black font-display font-black text-xs uppercase hover:bg-neutral-100 transition cursor-pointer flex items-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Planner</span>
          </button>

          <button
            onClick={() => onStartLiveTrip(route)}
            className="flex-1 py-3 bg-orange-600 hover:bg-black text-white font-display font-black text-xs uppercase tracking-wider border-2 border-black shadow-[4px_4px_0px_#000] flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <Navigation className="w-4 h-4" />
            <span>Start Live Commuter Guidance</span>
          </button>
        </div>
      </div>
    </div>
  );
};
