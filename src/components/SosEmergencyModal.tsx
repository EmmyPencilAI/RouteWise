import React, { useState, useEffect } from 'react';
import { 
  X, 
  ShieldAlert, 
  AlertTriangle, 
  PhoneCall, 
  MapPin, 
  Radio, 
  CheckCircle2, 
  Lock,
  Building,
  Volume2,
  ArrowLeft
} from 'lucide-react';
import { SosEvent } from '../types';

interface SosEmergencyModalProps {
  onClose: () => void;
  onTriggerSos: (data: { locationName: string; category: string }) => Promise<SosEvent | null>;
  currentLocationName?: string;
}

export const SosEmergencyModal: React.FC<SosEmergencyModalProps> = ({
  onClose,
  onTriggerSos,
  currentLocationName = 'Oshodi Transport Interchange',
}) => {
  const [countdown, setCountdown] = useState<number | null>(null);
  const [isDispatched, setIsDispatched] = useState(false);
  const [activeSos, setActiveSos] = useState<SosEvent | null>(null);
  const [selectedThreatCategory, setSelectedThreatCategory] = useState('Immediate Danger / One-Chance Alert');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (countdown !== null && countdown > 0) {
      timer = setTimeout(() => {
        setCountdown(countdown - 1);
      }, 1000);
    } else if (countdown === 0) {
      executeSos();
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  const handleStartCountdown = () => {
    setCountdown(3);
  };

  const handleCancelCountdown = () => {
    setCountdown(null);
  };

  const executeSos = async () => {
    setCountdown(null);
    const event = await onTriggerSos({
      locationName: currentLocationName,
      category: selectedThreatCategory,
    });
    if (event) {
      setActiveSos(event);
      setIsDispatched(true);
    }
  };

  return (
    <div 
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs animate-in fade-in duration-150 cursor-pointer"
    >
      <div 
        onClick={(e) => e.stopPropagation()}
        className="bg-white border-2 border-black w-full max-w-lg shadow-[8px_8px_0px_#dc2626] flex flex-col animate-in zoom-in-95 duration-200 cursor-default"
      >
        {/* Header */}
        <div className="p-4 border-b-2 border-black flex items-center justify-between bg-black text-white">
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
              <span className="font-mono text-[9px] uppercase tracking-[0.25em] text-red-400 block font-bold">
                DISTRESS PROTOCOL
              </span>
              <h2 className="font-display text-base sm:text-lg font-black tracking-tight uppercase text-white">
                Emergency Agency SOS Dispatch
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 bg-white hover:bg-red-500 text-black flex items-center justify-center border border-white transition cursor-pointer"
            title="Close (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          {!isDispatched ? (
            <>
              <div className="p-3 bg-red-50 border-2 border-red-600 text-black space-y-1">
                <div className="flex items-center gap-2 font-display text-xs font-black uppercase text-red-600">
                  <AlertTriangle className="w-4 h-4" />
                  <span>Immediate State Emergency Relay</span>
                </div>
                <p className="text-xs text-black/80 font-medium">
                  Triggering SOS automatically transmits your live coordinates and distress signal to 
                  <strong> LASEMA, NPF Rapid Response Squad, and nearby verified transit operators</strong>.
                </p>
              </div>

              {/* Threat Selector */}
              <div>
                <label className="block text-[10px] font-mono uppercase font-bold text-black/60 mb-1.5">
                  Select Threat Context:
                </label>
                <select
                  value={selectedThreatCategory}
                  onChange={(e) => setSelectedThreatCategory(e.target.value)}
                  className="w-full border-2 border-black p-2 text-xs font-mono font-bold bg-neutral-100"
                >
                  <option value="Immediate Danger / One-Chance Alert">🚨 Immediate Danger / One-Chance Trap</option>
                  <option value="Physical Assault / Armed Harassment">⚠️ Physical Assault / Harassment</option>
                  <option value="Severe Road Accident / Casualties">🚑 Severe Accident / Collision</option>
                  <option value="Kidnapping / Route Diversion">🔒 Route Diversion / Abduction Risk</option>
                </select>
              </div>

              <div className="p-2.5 border border-black/20 bg-neutral-50 flex items-center justify-between text-xs font-mono">
                <span className="text-black/60">Estimated Broadcast Location:</span>
                <span className="font-bold text-black flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-red-600" />
                  {currentLocationName}
                </span>
              </div>

              {/* Countdown or Trigger Button */}
              {countdown !== null ? (
                <div className="text-center py-4 space-y-3 bg-red-600 text-white p-4">
                  <span className="font-mono text-[10px] uppercase tracking-widest font-bold block">
                    Distress Signal Dispatching In:
                  </span>
                  <div className="font-display text-6xl font-black animate-pulse">
                    {countdown}
                  </div>
                  <p className="text-xs font-mono">Press cancel if pressed accidentally.</p>
                  <button
                    onClick={handleCancelCountdown}
                    className="w-full py-2.5 bg-white text-black font-display font-black text-xs uppercase border-2 border-black shadow-[3px_3px_0px_#000] hover:bg-neutral-100 transition cursor-pointer"
                  >
                    Cancel Emergency Broadcast
                  </button>
                </div>
              ) : (
                <button
                  onClick={handleStartCountdown}
                  className="w-full py-4 bg-red-600 hover:bg-red-700 text-white font-display font-black text-sm uppercase tracking-wider border-2 border-black shadow-[4px_4px_0px_#000] transition active:translate-x-0.5 active:translate-y-0.5 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <AlertTriangle className="w-5 h-5 animate-bounce" />
                  <span>Trigger SOS Distress Broadcast (3s)</span>
                </button>
              )}
            </>
          ) : (
            <div className="space-y-4 text-center py-2">
              <div className="w-14 h-14 bg-red-600 text-white mx-auto flex items-center justify-center border-2 border-black shadow-[3px_3px_0px_#000]">
                <Radio className="w-8 h-8 animate-pulse" />
              </div>

              <div>
                <span className="font-mono text-[10px] uppercase font-bold text-red-600 tracking-widest">
                  BROADCAST CODE: {activeSos?.id || 'SOS-ACTIVE'}
                </span>
                <h3 className="font-display text-xl font-black uppercase text-black">
                  Distress Broadcast Active
                </h3>
                <p className="text-xs font-mono text-black/70 mt-1 max-w-sm mx-auto">
                  Your coordinates at <strong>{currentLocationName}</strong> are visible to Emergency Dispatch & Nearby Response Teams.
                </p>
              </div>

              {/* Emergency Call Shortcode */}
              <div className="p-4 bg-neutral-900 text-white border-2 border-black text-left space-y-2 font-mono text-xs">
                <div className="flex items-center justify-between text-[10px] text-white/60">
                  <span>STATE EMERGENCY HOTLINE</span>
                  <PhoneCall className="w-3.5 h-3.5 text-red-400" />
                </div>
                <div className="font-bold text-base text-red-400">
                  Call 112 / 767 directly
                </div>
                <div className="text-[10px] text-white/70">
                  Toll-free emergency lines for Police, LASEMA, and Ambulance Services.
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  onClick={onClose}
                  className="px-4 py-2 border-2 border-black text-black font-bold text-xs hover:bg-neutral-100 transition cursor-pointer flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Map</span>
                </button>

                <button
                  onClick={onClose}
                  className="bg-black hover:bg-neutral-800 text-white font-bold px-6 py-2 text-xs transition cursor-pointer"
                >
                  Keep Active in Background
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
