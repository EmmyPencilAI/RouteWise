import React, { useState } from 'react';
import { 
  ShieldAlert, 
  AlertTriangle, 
  CheckCircle, 
  ThumbsUp, 
  MapPin, 
  Clock, 
  Plus, 
  Eye, 
  Filter, 
  Flame, 
  ShieldCheck, 
  Building,
  ArrowLeft,
  X
} from 'lucide-react';
import { IncidentReport, IncidentCategory, UserRole } from '../types';

interface IncidentListViewProps {
  incidents: IncidentReport[];
  onOpenReportModal: () => void;
  onCorroborate: (id: string) => void;
  onVerify: (id: string) => void;
  onResolve: (id: string) => void;
  userRole: UserRole;
  onBack?: () => void;
}

export const IncidentListView: React.FC<IncidentListViewProps> = ({
  incidents,
  onOpenReportModal,
  onCorroborate,
  onVerify,
  onResolve,
  userRole,
  onBack,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<IncidentCategory | 'all'>('all');

  const categories: { id: IncidentCategory | 'all'; label: string; code: string }[] = [
    { id: 'all', label: 'All Incidents', code: '00' },
    { id: 'security', label: 'Security Threats', code: '01' },
    { id: 'transportation', label: 'Extortion / Conduct', code: '02' },
    { id: 'road', label: 'Hazard / Flooding', code: '03' },
    { id: 'disruption', label: 'Disruptions', code: '04' },
  ];

  const filteredIncidents = selectedCategory === 'all' 
    ? incidents 
    : incidents.filter(i => i.category === selectedCategory);

  const getStatusBadge = (status: IncidentReport['status']) => {
    switch (status) {
      case 'VERIFIED':
        return <span className="px-2 py-0.5 text-[9px] font-mono font-bold uppercase bg-emerald-100 text-emerald-950 border border-black">VERIFIED</span>;
      case 'CORROBORATED':
        return <span className="px-2 py-0.5 text-[9px] font-mono font-bold uppercase bg-amber-100 text-amber-950 border border-black">CORROBORATED</span>;
      case 'RESOLVED':
        return <span className="px-2 py-0.5 text-[9px] font-mono font-bold uppercase bg-slate-200 text-slate-800 border border-black">RESOLVED</span>;
      default:
        return <span className="px-2 py-0.5 text-[9px] font-mono font-bold uppercase bg-white text-black border border-black">UNVERIFIED</span>;
    }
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
              <span>VOL. 01 // RADAR: PUBLIC-SAFETY</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-black uppercase tracking-tight">
              Safety Threat Radar & Incident Ledger
            </h1>
            <p className="font-editorial-serif italic text-xs sm:text-sm text-white/80 mt-1 max-w-xl">
              Real-time community-corroborated reports of harassment, extortion checkpoints, and infrastructure blockades.
            </p>
          </div>

          <button
            onClick={onOpenReportModal}
            className="px-4 py-2.5 bg-white hover:bg-orange-400 text-black font-display font-black text-xs uppercase tracking-widest border-2 border-black shadow-[3px_3px_0px_#ea580c] transition cursor-pointer self-start sm:self-auto shrink-0 flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Report 20s Incident</span>
          </button>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {categories.map((c) => (
          <button
            key={c.id}
            onClick={() => setSelectedCategory(c.id)}
            className={`px-3 py-1.5 border-2 text-xs font-mono font-bold uppercase tracking-wider transition cursor-pointer flex items-center gap-2 ${
              selectedCategory === c.id
                ? 'bg-black text-white border-black shadow-[2px_2px_0px_#ea580c]'
                : 'bg-white text-black border-black/30 hover:border-black'
            }`}
          >
            <span className="text-[9px] opacity-40">{c.code}</span>
            <span>{c.label}</span>
          </button>
        ))}
      </div>

      {/* Incident List Cards */}
      <div className="space-y-4">
        {filteredIncidents.map((inc) => (
          <div
            key={inc.id}
            className="bg-white border-2 border-black p-5 shadow-[4px_4px_0px_#000] transition hover:shadow-[6px_6px_0px_#000] space-y-3"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b-2 border-black/10 pb-3">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 bg-red-600"></span>
                <h3 className="font-display text-base font-black text-black uppercase tracking-tight">
                  {inc.incidentType}
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[9px] font-mono font-black uppercase tracking-wider bg-black text-white px-2 py-0.5">
                  [{inc.category}]
                </span>
                {getStatusBadge(inc.status)}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-black/70">
              <div className="flex items-center gap-1 font-bold text-black">
                <MapPin className="w-3.5 h-3.5 text-orange-600" />
                <span>{inc.locationName}</span>
              </div>
              <span>•</span>
              <div className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                <span>{inc.timeReported}</span>
              </div>
              <span>•</span>
              <div className="text-orange-700 font-bold">
                👍 {inc.corroborationsCount} Commuters Corroborated
              </div>
            </div>

            <p className="text-xs text-black font-sans bg-[#FBFBFB] border border-black p-3 leading-relaxed font-medium">
              {inc.description}
            </p>

            {/* Interaction Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-black/10">
              <div className="text-[10px] font-mono text-black/50">
                Reporter: {inc.isAnonymous ? 'Anonymous Commuter' : 'Verified Transit Member'}
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => onCorroborate(inc.id)}
                  className="px-3 py-1.5 bg-[#F4F4F4] hover:bg-black hover:text-white border border-black text-xs font-mono font-bold uppercase tracking-wider transition cursor-pointer flex items-center gap-1"
                >
                  <ThumbsUp className="w-3 h-3" />
                  <span>I See This Too (+1)</span>
                </button>

                {(userRole === 'safety_moderator' || userRole === 'agency' || userRole === 'admin') && (
                  <>
                    {inc.status !== 'VERIFIED' && (
                      <button
                        onClick={() => onVerify(inc.id)}
                        className="px-3 py-1.5 bg-black text-white hover:bg-emerald-600 border border-black text-xs font-mono font-bold uppercase tracking-wider transition cursor-pointer"
                      >
                        ✓ Verify Incident
                      </button>
                    )}

                    <button
                      onClick={() => onResolve(inc.id)}
                      className="px-3 py-1.5 bg-white hover:bg-black hover:text-white border border-black text-xs font-mono font-bold uppercase tracking-wider transition cursor-pointer"
                    >
                      Clear Threat
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
