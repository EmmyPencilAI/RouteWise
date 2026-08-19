import React, { useState, useEffect } from 'react';
import { RouteOption, RouteSegment } from '../types';
import { 
  Navigation, 
  MapPin, 
  Clock, 
  Coins, 
  ShieldAlert, 
  CheckCircle2, 
  AlertTriangle, 
  ArrowRight, 
  RotateCcw,
  Volume2,
  VolumeX,
  Sparkles,
  Share2,
  ArrowLeft,
  X
} from 'lucide-react';

interface LiveTripModeProps {
  route: RouteOption;
  onExit: () => void;
  onOpenSos: () => void;
  onOpenFareReport: (segment: RouteSegment) => void;
  onSwitchAlternative?: () => void;
}

export const LiveTripMode: React.FC<LiveTripModeProps> = ({
  route,
  onExit,
  onOpenSos,
  onOpenFareReport,
  onSwitchAlternative,
}) => {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [audioAnnouncements, setAudioAnnouncements] = useState(true);
  const [hasDetourTriggered, setHasDetourTriggered] = useState(false);

  const activeSegment = route.segments[currentStepIndex] || route.segments[0];

  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatElapsed = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const s = sec % 60;
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleNextStep = () => {
    if (currentStepIndex < route.segments.length - 1) {
      setCurrentStepIndex((prev) => prev + 1);
    }
  };

  const handlePrevStep = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex((prev) => prev - 1);
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Exit Navigation Bar */}
      <div className="flex items-center justify-between bg-white border-2 border-black p-3 shadow-[3px_3px_0px_#000]">
        <button
          onClick={onExit}
          className="inline-flex items-center gap-2 text-black hover:text-orange-600 font-mono font-bold text-xs uppercase transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>← Exit Live Mode / Back to Planner</span>
        </button>
        <button
          onClick={onExit}
          className="w-7 h-7 bg-neutral-100 hover:bg-neutral-200 text-black border border-black flex items-center justify-center transition cursor-pointer"
          title="Exit Live Navigation"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Live Trip Active HUD */}
      <div className="bg-black text-white border-2 border-black p-5 shadow-[5px_5px_0px_#ea580c] relative">
        <div className="flex items-center justify-between border-b border-white/20 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-emerald-400 animate-ping"></span>
            <span className="font-mono text-[9px] uppercase tracking-[0.25em] text-emerald-400 font-black">
              LIVE NAVIGATION ACTIVE
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setAudioAnnouncements(!audioAnnouncements)}
              className="p-1.5 border border-white/30 hover:border-white text-white text-xs transition cursor-pointer"
              title="Voice Guidance"
            >
              {audioAnnouncements ? <Volume2 className="w-3.5 h-3.5 text-orange-400" /> : <VolumeX className="w-3.5 h-3.5 opacity-40" />}
            </button>

            <button
              onClick={onExit}
              className="px-2.5 py-1 bg-white text-black text-[10px] font-mono font-black uppercase tracking-wider hover:bg-orange-500 hover:text-white transition cursor-pointer"
            >
              End Trip
            </button>
          </div>
        </div>

        {/* Dynamic Timing Stats */}
        <div className="grid grid-cols-3 gap-0 border border-white/20 divide-x divide-white/20 bg-[#191919] mb-4">
          <div className="p-2.5 text-center">
            <span className="text-[9px] font-mono uppercase text-white/50 block">Elapsed</span>
            <strong className="font-mono text-base font-bold text-white">{formatElapsed(elapsedSeconds)}</strong>
          </div>
          <div className="p-2.5 text-center">
            <span className="text-[9px] font-mono uppercase text-white/50 block">Leg</span>
            <strong className="font-mono text-base font-bold text-orange-400">
              0{currentStepIndex + 1} / 0{route.segments.length}
            </strong>
          </div>
          <div className="p-2.5 text-center">
            <span className="text-[9px] font-mono uppercase text-white/50 block">Est Remaining</span>
            <strong className="font-mono text-base font-bold text-white">
              ~{Math.max(5, route.totalMinutes - Math.floor(elapsedSeconds / 60))}m
            </strong>
          </div>
        </div>

        {/* Current Turn-by-Turn Instruction */}
        <div className="bg-white text-black p-4 border-2 border-black shadow-[3px_3px_0px_#000]">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="font-mono text-[9px] uppercase font-black tracking-widest text-black/50">
              CURRENT WAYPOINT TARGET:
            </span>
            <span className="font-mono text-[10px] font-bold bg-[#FACC15] text-black px-2 py-0.5 border border-black uppercase">
              {activeSegment.mode}
            </span>
          </div>

          <h3 className="font-display text-lg font-black text-black leading-tight uppercase mb-2">
            {activeSegment.destinationName}
          </h3>

          <p className="text-xs font-semibold text-black/80 leading-relaxed">
            {activeSegment.humanInstruction}
          </p>

          {activeSegment.localTips && (
            <div className="mt-3 p-2 bg-[#f4f4f4] border border-black/20 text-[11px] font-mono text-black/70">
              💡 {activeSegment.localTips}
            </div>
          )}
        </div>

        {/* Navigation Step Controls */}
        <div className="flex items-center justify-between gap-2 mt-4 pt-3 border-t border-white/20">
          <button
            onClick={handlePrevStep}
            disabled={currentStepIndex === 0}
            className="px-3 py-1.5 border border-white/40 text-xs font-mono uppercase font-bold text-white disabled:opacity-30 hover:border-white transition cursor-pointer"
          >
            ← Prev Leg
          </button>

          {currentStepIndex < route.segments.length - 1 ? (
            <button
              onClick={handleNextStep}
              className="px-4 py-1.5 bg-orange-600 hover:bg-orange-500 text-white font-mono text-xs uppercase font-bold tracking-wider transition cursor-pointer flex items-center gap-1 shadow-[2px_2px_0px_#ffffff]"
            >
              <span>Next Leg →</span>
            </button>
          ) : (
            <button
              onClick={onExit}
              className="px-4 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-black font-mono text-xs uppercase font-black tracking-wider transition cursor-pointer shadow-[2px_2px_0px_#ffffff]"
            >
              <span>Complete Journey 🎉</span>
            </button>
          )}
        </div>
      </div>

      {/* Safety & Fare Quick Actions in Live Trip */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => onOpenFareReport(activeSegment)}
          className="p-3 bg-white hover:bg-[#F4F4F4] border-2 border-black shadow-[3px_3px_0px_#000] text-left transition cursor-pointer flex flex-col justify-between"
        >
          <div className="text-xs font-display font-black uppercase text-black">Log Fare Paid</div>
          <span className="text-[10px] font-mono text-black/60 mt-1">Report ₦{activeSegment.averageFare} to ledger</span>
        </button>

        <button
          onClick={onOpenSos}
          className="p-3 bg-black hover:bg-red-600 text-white border-2 border-black shadow-[3px_3px_0px_#dc2626] text-left transition cursor-pointer flex flex-col justify-between"
        >
          <div className="text-xs font-display font-black uppercase text-white flex items-center gap-1">
            <ShieldAlert className="w-3.5 h-3.5 text-red-400" />
            <span>Distress SOS</span>
          </div>
          <span className="text-[10px] font-mono text-white/70 mt-1">Alert LASEMA & contacts</span>
        </button>
      </div>
    </div>
  );
};
