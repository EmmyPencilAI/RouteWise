import React, { useState } from 'react';
import { 
  Coins, 
  TrendingUp, 
  Clock, 
  ShieldCheck, 
  Plus, 
  MapPin, 
  Bus, 
  Calendar, 
  UserCheck, 
  EyeOff, 
  Info,
  CheckCircle2
} from 'lucide-react';
import { FareObservation, TransportMode } from '../types';

interface FareIntelligenceViewProps {
  observations: FareObservation[];
  onAddObservation: (obs: Omit<FareObservation, 'id' | 'timestamp'>) => void;
  currency: string;
}

export const FareIntelligenceView: React.FC<FareIntelligenceViewProps> = ({
  observations,
  onAddObservation,
  currency,
}) => {
  const [showLogForm, setShowLogForm] = useState(false);
  const [origin, setOrigin] = useState('Ojota');
  const [destination, setDestination] = useState('Yaba');
  const [mode, setMode] = useState<TransportMode>('danfo');
  const [amountPaid, setAmountPaid] = useState('350');
  const [timeOfDay, setTimeOfDay] = useState('08:30 AM (Morning Peak)');
  const [notes, setNotes] = useState('');
  const [isPeak, setIsPeak] = useState(true);
  const [reporterAnonymous, setReporterAnonymous] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!origin || !destination || !amountPaid) return;

    onAddObservation({
      origin,
      destination,
      mode,
      amountPaid: Number(amountPaid),
      timeOfDay,
      notes,
      isPeak,
      reporterAnonymous,
    });

    setSubmittedSuccess(true);
    setTimeout(() => {
      setSubmittedSuccess(false);
      setShowLogForm(false);
      setNotes('');
    }, 1500);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-black text-white border-2 border-black p-6 shadow-[5px_5px_0px_#ea580c] relative">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-2 py-0.5 border border-white/30 text-white font-mono text-[9px] uppercase tracking-[0.25em] mb-2 font-bold">
              <span>VOL. 01 // INDEX: FARE-INTELLIGENCE</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-black uppercase tracking-tight">
              Informal Fare Index & Tariff Ledger
            </h1>
            <p className="font-editorial-serif italic text-xs sm:text-sm text-white/80 mt-1 max-w-xl">
              Crowdsourced fare dynamics, rush-hour peak volatility, and corridor benchmarks across African metropolises.
            </p>
          </div>

          <button
            onClick={() => setShowLogForm(!showLogForm)}
            className="px-4 py-2.5 bg-white hover:bg-orange-400 text-black font-display font-black text-xs uppercase tracking-widest border-2 border-black shadow-[3px_3px_0px_#ea580c] transition cursor-pointer self-start sm:self-auto shrink-0"
          >
            {showLogForm ? '✕ Close Form' : '+ Log Actual Fare Paid'}
          </button>
        </div>
      </div>

      {/* Log Form Box */}
      {showLogForm && (
        <div className="bg-white border-2 border-black p-5 shadow-[4px_4px_0px_#000] animate-in fade-in duration-150">
          <div className="flex items-center justify-between border-b-2 border-black pb-3 mb-4">
            <h3 className="font-display text-sm font-black uppercase tracking-wider text-black">
              Contribute Real Fare Observation
            </h3>
            <span className="font-mono text-[9px] text-black/50 uppercase">[ DATA HARVESTING PROTOCOL ]</span>
          </div>

          {submittedSuccess ? (
            <div className="p-4 bg-[#ECFDF5] border-2 border-emerald-600 text-emerald-950 font-mono text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700" />
              <span>Fare observation successfully recorded and indexed into RouteWise ledger!</span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label className="text-[9px] font-mono uppercase font-bold tracking-wider text-black/60 block mb-1">Departure Concourse</label>
                  <input
                    type="text"
                    value={origin}
                    onChange={(e) => setOrigin(e.target.value)}
                    className="w-full px-3 py-2 bg-[#FBFBFB] border-2 border-black font-sans text-xs font-bold text-black"
                  />
                </div>

                <div>
                  <label className="text-[9px] font-mono uppercase font-bold tracking-wider text-black/60 block mb-1">Destination Landmark</label>
                  <input
                    type="text"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    className="w-full px-3 py-2 bg-[#FBFBFB] border-2 border-black font-sans text-xs font-bold text-black"
                  />
                </div>

                <div>
                  <label className="text-[9px] font-mono uppercase font-bold tracking-wider text-black/60 block mb-1">Mode of Transit</label>
                  <select
                    value={mode}
                    onChange={(e) => setMode(e.target.value as TransportMode)}
                    className="w-full px-3 py-2 bg-[#FBFBFB] border-2 border-black font-sans text-xs font-bold text-black"
                  >
                    <option value="danfo">Danfo Minibus</option>
                    <option value="keke">Keke NAPEP (Tricycle)</option>
                    <option value="brt">BRT Bus (Cowry)</option>
                    <option value="ferry">LASWA Water Ferry</option>
                    <option value="taxi">Shared Taxi / Cab</option>
                  </select>
                </div>

                <div>
                  <label className="text-[9px] font-mono uppercase font-bold tracking-wider text-black/60 block mb-1">Amount Paid ({currency})</label>
                  <input
                    type="number"
                    value={amountPaid}
                    onChange={(e) => setAmountPaid(e.target.value)}
                    className="w-full px-3 py-2 bg-[#FBFBFB] border-2 border-black font-sans text-xs font-bold text-orange-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[9px] font-mono uppercase font-bold tracking-wider text-black/60 block mb-1">Time & Surge Context</label>
                  <input
                    type="text"
                    value={timeOfDay}
                    onChange={(e) => setTimeOfDay(e.target.value)}
                    placeholder="e.g. 08:30 AM (Heavy Rain Surge)"
                    className="w-full px-3 py-2 bg-[#FBFBFB] border-2 border-black font-sans text-xs font-semibold text-black"
                  />
                </div>

                <div>
                  <label className="text-[9px] font-mono uppercase font-bold tracking-wider text-black/60 block mb-1">Concourse Notes / Conductor Conditions</label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. Exact change demanded at gate, heavy queue at underbridge..."
                    className="w-full px-3 py-2 bg-[#FBFBFB] border-2 border-black font-sans text-xs font-semibold text-black"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-black/10">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-mono">
                  <input
                    type="checkbox"
                    checked={reporterAnonymous}
                    onChange={(e) => setReporterAnonymous(e.target.checked)}
                    className="w-4 h-4 accent-black"
                  />
                  <span>Submit anonymously</span>
                </label>

                <button
                  type="submit"
                  className="px-6 py-2 bg-black hover:bg-orange-600 text-white font-display font-black text-xs uppercase tracking-wider border-2 border-black shadow-[2px_2px_0px_#ea580c] transition cursor-pointer"
                >
                  Record Observation
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Corridor Benchmark Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border-2 border-black p-4 shadow-[3px_3px_0px_#000]">
          <div className="text-[9px] font-mono font-bold uppercase tracking-widest text-black/50 mb-1">
            Corridor 01 // Mainland Spine
          </div>
          <h3 className="font-display text-base font-black text-black uppercase">Ojota ⇄ Yaba</h3>
          <div className="my-2 p-2 bg-[#F4F4F4] border border-black font-mono text-xs flex justify-between">
            <span>Current Benchmark:</span>
            <strong className="text-orange-600 font-bold">{currency}350 – {currency}450</strong>
          </div>
          <div className="text-[10px] font-mono text-black/60 flex items-center justify-between">
            <span>7-Day Trend:</span>
            <span className="font-bold text-red-600">+8.5% (Fuel adjustment)</span>
          </div>
        </div>

        <div className="bg-white border-2 border-black p-4 shadow-[3px_3px_0px_#000]">
          <div className="text-[9px] font-mono font-bold uppercase tracking-widest text-black/50 mb-1">
            Corridor 02 // Island Connector
          </div>
          <h3 className="font-display text-base font-black text-black uppercase">Oshodi ⇄ CMS Island</h3>
          <div className="my-2 p-2 bg-[#F4F4F4] border border-black font-mono text-xs flex justify-between">
            <span>Current Benchmark:</span>
            <strong className="text-orange-600 font-bold">{currency}700 – {currency}1,000</strong>
          </div>
          <div className="text-[10px] font-mono text-black/60 flex items-center justify-between">
            <span>7-Day Trend:</span>
            <span className="font-bold text-emerald-700">Stable (0.0%)</span>
          </div>
        </div>

        <div className="bg-white border-2 border-black p-4 shadow-[3px_3px_0px_#000]">
          <div className="text-[9px] font-mono font-bold uppercase tracking-widest text-black/50 mb-1">
            Corridor 03 // Northern Gateway
          </div>
          <h3 className="font-display text-base font-black text-black uppercase">Ikorodu ⇄ CMS (BRT)</h3>
          <div className="my-2 p-2 bg-[#F4F4F4] border border-black font-mono text-xs flex justify-between">
            <span>Current Benchmark:</span>
            <strong className="text-blue-600 font-bold">{currency}600 (Cowry Flat)</strong>
          </div>
          <div className="text-[10px] font-mono text-black/60 flex items-center justify-between">
            <span>7-Day Trend:</span>
            <span className="font-bold text-black">Regulated Tariff</span>
          </div>
        </div>
      </div>

      {/* Observations Ledger Table */}
      <div className="bg-white border-2 border-black p-5 shadow-[4px_4px_0px_#000]">
        <div className="flex items-center justify-between border-b-2 border-black pb-3 mb-4">
          <div>
            <h3 className="font-display text-sm font-black uppercase tracking-wider text-black">
              Verified Commuter Fare Feed ({observations.length} logs)
            </h3>
            <p className="text-[10px] font-mono text-black/50">Immutable decentralized crowd-surveyed tariff records</p>
          </div>
        </div>

        <div className="space-y-3">
          {observations.map((obs) => (
            <div
              key={obs.id}
              className="p-3.5 bg-[#FAFAFA] border border-black hover:border-2 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-display font-black text-sm uppercase text-black">
                    {obs.origin} → {obs.destination}
                  </span>
                  <span className="text-[9px] font-mono font-bold uppercase bg-black text-white px-1.5 py-0.2">
                    {obs.mode}
                  </span>
                </div>
                <div className="text-xs font-mono text-black/60 flex items-center gap-3">
                  <span>{obs.timeOfDay}</span>
                  {obs.notes && <span>• Note: {obs.notes}</span>}
                </div>
              </div>

              <div className="text-right sm:self-center shrink-0">
                <div className="font-display text-lg font-black text-orange-600">
                  {currency}{obs.amountPaid}
                </div>
                <span className="text-[9px] font-mono text-black/40">
                  {obs.reporterAnonymous ? 'Anonymous' : 'Verified Commuter'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
