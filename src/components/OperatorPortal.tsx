import React, { useState } from 'react';
import { 
  Bus, 
  Coins, 
  Send, 
  CheckCircle2, 
  MapPin, 
  Radio,
  Clock,
  ArrowLeft,
  X
} from 'lucide-react';
import { TransportMode } from '../types';

interface OperatorPortalProps {
  onBroadcastAlert: (alertText: string) => void;
  onUpdateOperatorFare: (route: string, minFare: number, maxFare: number) => void;
  onBack?: () => void;
}

export const OperatorPortal: React.FC<OperatorPortalProps> = ({
  onBroadcastAlert,
  onUpdateOperatorFare,
  onBack,
}) => {
  const [routeCorridor, setRouteCorridor] = useState('Ojota - Anthony - Oshodi');
  const [mode, setMode] = useState<TransportMode>('danfo');
  const [minFare, setMinFare] = useState('300');
  const [maxFare, setMaxFare] = useState('450');
  const [broadcastMsg, setBroadcastMsg] = useState('');
  const [broadcastSuccess, setBroadcastSuccess] = useState(false);
  const [fareSuccess, setFareSuccess] = useState(false);

  const handleFareSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateOperatorFare(routeCorridor, Number(minFare), Number(maxFare));
    setFareSuccess(true);
    setTimeout(() => setFareSuccess(false), 2000);
  };

  const handleBroadcastSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastMsg.trim()) return;
    onBroadcastAlert(broadcastMsg);
    setBroadcastSuccess(true);
    setBroadcastMsg('');
    setTimeout(() => setBroadcastSuccess(false), 2500);
  };

  return (
    <div className="space-y-6">
      {/* Top Return Action */}
      {onBack && (
        <div className="flex items-center justify-between bg-white border-2 border-black p-3 shadow-[3px_3px_0px_#000]">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-2 text-black hover:text-orange-600 font-mono font-bold text-xs uppercase transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>← Back to Route Planner & Map</span>
          </button>
          <button
            onClick={onBack}
            className="w-7 h-7 bg-neutral-100 hover:bg-neutral-200 text-black border border-black flex items-center justify-center transition cursor-pointer"
            title="Close View"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-black text-white border-2 border-black p-6 shadow-[5px_5px_0px_#ea580c] relative">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-2 py-0.5 border border-white/30 text-white font-mono text-[9px] uppercase tracking-[0.25em] mb-2 font-bold">
              <span>VOL. 01 // OPERATOR CONCOURSE PORTAL</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-black uppercase tracking-tight text-white">
              Fleet & Park Operational Terminal
            </h1>
            <p className="font-editorial-serif italic text-xs sm:text-sm text-white/80 mt-1 max-w-xl">
              Official park tariff configuration, loading bay capacity broadcasts, and union advisory distribution.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Set Official Park Tariff Range */}
        <div className="bg-white border-2 border-black p-5 shadow-[4px_4px_0px_#000] space-y-4">
          <div className="flex items-center justify-between border-b-2 border-black pb-3">
            <h3 className="font-display text-sm font-black uppercase tracking-wider text-black flex items-center gap-1.5">
              <Coins className="w-3.5 h-3.5 text-orange-600" />
              <span>Official Tariff Registration</span>
            </h3>
            <span className="font-mono text-[9px] text-black/50">[ PARK UNION TARIFF ]</span>
          </div>

          {fareSuccess ? (
            <div className="p-4 bg-emerald-50 border border-emerald-600 text-emerald-950 font-mono text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Official park tariff range broadcast to passenger map!</span>
            </div>
          ) : (
            <form onSubmit={handleFareSubmit} className="space-y-3">
              <div>
                <label className="text-[9px] font-mono font-bold uppercase tracking-wider text-black/60 block mb-1">
                  Corridor / Concourse Line:
                </label>
                <input
                  type="text"
                  value={routeCorridor}
                  onChange={(e) => setRouteCorridor(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FBFBFB] border-2 border-black font-sans text-xs font-bold text-black"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[9px] font-mono font-bold uppercase tracking-wider text-black/60 block mb-1">
                    Floor Tariff (₦)
                  </label>
                  <input
                    type="number"
                    value={minFare}
                    onChange={(e) => setMinFare(e.target.value)}
                    className="w-full px-3 py-2 bg-[#FBFBFB] border-2 border-black font-sans text-xs font-bold text-orange-600"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-mono font-bold uppercase tracking-wider text-black/60 block mb-1">
                    Ceiling Tariff (₦)
                  </label>
                  <input
                    type="number"
                    value={maxFare}
                    onChange={(e) => setMaxFare(e.target.value)}
                    className="w-full px-3 py-2 bg-[#FBFBFB] border-2 border-black font-sans text-xs font-bold text-orange-600"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-black hover:bg-orange-600 text-white font-display font-black text-xs uppercase tracking-widest border-2 border-black shadow-[3px_3px_0px_#ea580c] transition cursor-pointer"
              >
                Publish Tariff Benchmark
              </button>
            </form>
          )}
        </div>

        {/* Broadcast Terminal Advisory */}
        <div className="bg-white border-2 border-black p-5 shadow-[4px_4px_0px_#000] space-y-4">
          <div className="flex items-center justify-between border-b-2 border-black pb-3">
            <h3 className="font-display text-sm font-black uppercase tracking-wider text-black flex items-center gap-1.5">
              <Radio className="w-3.5 h-3.5 text-orange-600" />
              <span>Concourse Broadcast</span>
            </h3>
            <span className="font-mono text-[9px] text-black/50">[ NETWORK ADVISORY ]</span>
          </div>

          {broadcastSuccess ? (
            <div className="p-4 bg-emerald-50 border border-emerald-600 text-emerald-950 font-mono text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Advisory broadcast transmitted to all passengers!</span>
            </div>
          ) : (
            <form onSubmit={handleBroadcastSubmit} className="space-y-3">
              <div>
                <label className="text-[9px] font-mono font-bold uppercase tracking-wider text-black/60 block mb-1">
                  Terminal Advisory Text:
                </label>
                <textarea
                  rows={3}
                  value={broadcastMsg}
                  onChange={(e) => setBroadcastMsg(e.target.value)}
                  placeholder="e.g. Oshodi Terminal 3: High passenger surge. Extra 10 buses dispatched to Yaba corridor."
                  className="w-full px-3 py-2 bg-[#FBFBFB] border-2 border-black font-sans text-xs text-black"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-black hover:bg-zinc-800 text-white font-display font-black text-xs uppercase tracking-widest border-2 border-black shadow-[3px_3px_0px_#000] transition cursor-pointer flex items-center justify-center gap-2"
              >
                <Send className="w-3.5 h-3.5 text-orange-400" />
                <span>Transmit Broadcast</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
