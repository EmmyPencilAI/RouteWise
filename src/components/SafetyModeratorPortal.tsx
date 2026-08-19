import React from 'react';
import { 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  MapPin, 
  Clock, 
  ThumbsUp, 
  ShieldAlert,
  UserCheck,
  ArrowLeft,
  X
} from 'lucide-react';
import { IncidentReport } from '../types';

interface SafetyModeratorPortalProps {
  incidents: IncidentReport[];
  onVerify: (id: string) => void;
  onResolve: (id: string) => void;
  onBack?: () => void;
}

export const SafetyModeratorPortal: React.FC<SafetyModeratorPortalProps> = ({
  incidents,
  onVerify,
  onResolve,
  onBack,
}) => {
  const pendingIncidents = incidents.filter(i => i.status !== 'RESOLVED');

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
      <div className="bg-black text-white border-2 border-black p-6 shadow-[5px_5px_0px_#000] relative">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-2 py-0.5 border border-white/30 text-white font-mono text-[9px] uppercase tracking-[0.25em] mb-2 font-bold">
              <span>VOL. 01 // TRIAGE: TRUST & SAFETY</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-black uppercase tracking-tight text-white">
              Incident Verification & Moderation Triage
            </h1>
            <p className="font-editorial-serif italic text-xs sm:text-sm text-white/80 mt-1 max-w-xl">
              Audit crowdsourced threat signals, verify corroboration velocity, and issue verified concourse broadcasts.
            </p>
          </div>

          <div className="bg-white text-black border-2 border-black px-4 py-2 text-center shrink-0 shadow-[3px_3px_0px_#ea580c]">
            <span className="text-[9px] font-mono uppercase tracking-widest text-black/60 block font-bold">PENDING TRIAGE</span>
            <span className="font-display text-2xl font-black text-black">
              {pendingIncidents.length}
            </span>
          </div>
        </div>
      </div>

      {/* Triage Queue */}
      <div className="bg-white border-2 border-black p-5 shadow-[4px_4px_0px_#000] space-y-4">
        <div className="flex items-center justify-between border-b-2 border-black pb-3">
          <h3 className="font-display text-sm font-black uppercase tracking-wider text-black">
            Active Community Triage Stream ({pendingIncidents.length})
          </h3>
          <span className="text-[9px] font-mono text-black/50 uppercase">[ LEVEL 2 CLEARANCE ]</span>
        </div>

        <div className="space-y-4">
          {pendingIncidents.map((inc) => (
            <div
              key={inc.id}
              className="p-4 border-2 border-black bg-[#FAFAFA] hover:shadow-[4px_4px_0px_#000] transition space-y-3"
            >
              <div className="flex items-start justify-between gap-3 border-b border-black/10 pb-2">
                <div className="flex items-center gap-2">
                  <span className="text-[9px] font-mono font-black uppercase px-2 py-0.5 bg-black text-white">
                    {inc.category}
                  </span>
                  <h4 className="font-display text-sm font-black text-black uppercase">{inc.incidentType}</h4>
                </div>

                <span className={`text-[9px] font-mono font-bold uppercase px-2 py-0.5 border border-black ${
                  inc.status === 'CORROBORATED' ? 'bg-amber-200 text-black' :
                  inc.status === 'VERIFIED' ? 'bg-emerald-200 text-black' : 'bg-white text-black'
                }`}>
                  {inc.status}
                </span>
              </div>

              <div className="flex items-center gap-3 text-xs font-mono text-black/70">
                <span className="flex items-center gap-1 font-bold text-black">
                  <MapPin className="w-3.5 h-3.5 text-orange-600" />
                  <span>{inc.locationName}</span>
                </span>
                <span>•</span>
                <span>{inc.timeReported}</span>
                <span>•</span>
                <span className="text-orange-700 font-bold">👍 {inc.corroborationsCount} corroborations</span>
              </div>

              <p className="text-xs text-black font-sans bg-white p-3 border border-black/20 leading-relaxed font-medium">
                {inc.description}
              </p>

              <div className="flex items-center justify-between pt-2 border-t border-black/10 text-xs">
                <span className="text-[10px] font-mono text-black/50">
                  Reporter: {inc.isAnonymous ? 'Anonymous Commuter' : 'Registered User'}
                </span>

                <div className="flex items-center gap-2">
                  {inc.status !== 'VERIFIED' && (
                    <button
                      onClick={() => onVerify(inc.id)}
                      className="px-3 py-1.5 bg-black text-white hover:bg-emerald-600 font-mono text-xs uppercase font-bold tracking-wider transition cursor-pointer border border-black shadow-[2px_2px_0px_#000]"
                    >
                      ✓ Verify & Broadcast
                    </button>
                  )}

                  <button
                    onClick={() => onResolve(inc.id)}
                    className="px-3 py-1.5 bg-white hover:bg-black hover:text-white font-mono text-xs uppercase font-bold tracking-wider transition cursor-pointer border border-black"
                  >
                    Mark Cleared
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
