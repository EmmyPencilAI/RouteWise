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
  Volume2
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white border-2 border-black w-full max-w-lg shadow-[8px_8px_0px_#dc2626] flex flex-col animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-5 border-b-2 border-black flex items-center justify-between bg-black text-white">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 bg-red-500 animate-ping"></span>
            <div>
              <span className="font-mono text-[9px] uppercase tracking-[0.25em] text-red-400 block font-bold">
                DISTRESS PROTOCOL
              </span>
              <h2 className="font-display text-lg font-black tracking-tight uppercase text-white">
                Emergency Agency SOS Dispatch
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 bg-white hover:bg-red-600 text-black hover:text-white flex items-center justify-center border border-white transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-5">
          {isDispatched && activeSos ? (
            <div className="space-y-4">
              <div className="p-4 bg-black text-white border-2 border-red-600 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-mono uppercase tracking-[0.2em] text-red-400 font-bold">
                    DISTRESS SIGNAL BROADCAST
                  </span>
                  <span className="font-mono text-xs text-white/60">CODE: {activeSos.emergencyCode}</span>
                </div>
                <h3 className="font-display text-xl font-black uppercase text-white">
                  Agency Responders Notified
                </h3>
                <p className="text-xs text-white/80 font-mono">
                  Coordinates shared with LASEMA Command & Lagos RRS Patrol units.
                </p>
              </div>

              <div className="bg-[#F8F8F8] border-2 border-black p-4 space-y-2 text-xs font-mono">
                <div className="flex justify-between border-b border-black/10 pb-1">
                  <span className="text-black/50 uppercase">Location:</span>
                  <strong className="text-black">{activeSos.locationName}</strong>
                </div>
                <div className="flex justify-between border-b border-black/10 pb-1">
                  <span className="text-black/50 uppercase">Trusted SMS:</span>
                  <strong className="text-emerald-700 font-bold">{activeSos.trustedContactsAlerted} Contacts Dispatched</strong>
                </div>
                <div className="flex justify-between border-b border-black/10 pb-1">
                  <span className="text-black/50 uppercase">Agency Status:</span>
                  <strong className="text-red-600 font-bold">{activeSos.status}</strong>
                </div>
              </div>

              <button
                onClick={onClose}
                className="w-full py-3 bg-black hover:bg-zinc-800 text-white font-display font-black text-xs uppercase tracking-widest border-2 border-black shadow-[3px_3px_0px_#000] transition cursor-pointer"
              >
                Close Emergency HUD
              </button>
            </div>
          ) : countdown !== null ? (
            <div className="text-center py-6 space-y-4">
              <div className="text-6xl font-display font-black text-red-600 animate-pulse">
                0{countdown}
              </div>
              <p className="font-display text-sm font-black uppercase text-black">
                Triggering Emergency SOS Broadcast in {countdown}s...
              </p>
              <button
                onClick={handleCancelCountdown}
                className="px-6 py-2.5 bg-black text-white font-mono text-xs uppercase font-bold tracking-wider hover:bg-zinc-800 transition cursor-pointer border border-black shadow-[2px_2px_0px_#000]"
              >
                Cancel Immediate Dispatch
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="text-[9px] font-mono font-black uppercase tracking-widest text-black/60 block mb-1">
                  Threat Classification:
                </label>
                <div className="space-y-1.5">
                  {[
                    'Immediate Danger / One-Chance Alert',
                    'Physical Assault / Mob Aggression',
                    'Robbery / Extortion at Gunpoint',
                    'Medical Transit Emergency'
                  ].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedThreatCategory(cat)}
                      className={`w-full p-2.5 border-2 text-left text-xs font-mono font-bold uppercase transition cursor-pointer flex items-center justify-between ${
                        selectedThreatCategory === cat
                          ? 'border-black bg-black text-white shadow-[2px_2px_0px_#ea580c]'
                          : 'border-black/30 bg-white text-black hover:border-black'
                      }`}
                    >
                      <span>{cat}</span>
                      {selectedThreatCategory === cat && <span className="w-2 h-2 bg-red-500"></span>}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-[#FFF1F2] border-2 border-red-600 p-3 text-xs text-red-950 font-mono space-y-1">
                <span className="font-bold block uppercase text-[10px]">What happens when triggered:</span>
                <p>• Live GPS coordinates dispatched to LASEMA Emergency Operations</p>
                <p>• Automated SMS alert with route context sent to your 3 trusted contacts</p>
              </div>

              <button
                onClick={handleStartCountdown}
                className="w-full py-4 bg-red-600 hover:bg-red-700 text-white font-display font-black text-sm uppercase tracking-widest border-2 border-black shadow-[4px_4px_0px_#000000] transition cursor-pointer active:translate-x-0.5 active:translate-y-0.5 flex items-center justify-center gap-2"
              >
                <ShieldAlert className="w-5 h-5" />
                <span>CONFIRM & TRANSMIT DISTRESS SOS</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
