import React, { useState } from 'react';
import { 
  Building, 
  ShieldAlert, 
  MapPin, 
  Clock, 
  CheckCircle, 
  Send, 
  PhoneCall,
  Radio,
  FileText,
  AlertOctagon,
  UserCheck,
  ArrowLeft,
  X
} from 'lucide-react';
import { SosEvent, SosStatus } from '../types';

interface AgencyEmergencyDashboardProps {
  sosEvents: SosEvent[];
  onUpdateStatus: (id: string, status: SosStatus, responderNotes?: string) => void;
  onBack?: () => void;
}

export const AgencyEmergencyDashboard: React.FC<AgencyEmergencyDashboardProps> = ({
  sosEvents,
  onUpdateStatus,
  onBack,
}) => {
  const [selectedSos, setSelectedSos] = useState<SosEvent | null>(sosEvents[0] || null);
  const [responderNotes, setResponderNotes] = useState('');
  const [activeTabFilter, setActiveTabFilter] = useState<'all' | 'ACTIVE' | 'DISPATCHED' | 'RESOLVED'>('all');

  const filteredEvents = activeTabFilter === 'all' 
    ? sosEvents 
    : sosEvents.filter(s => s.status === activeTabFilter);

  const handleUpdate = (status: SosStatus) => {
    if (!selectedSos) return;
    onUpdateStatus(selectedSos.id, status, responderNotes);
    setResponderNotes('');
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

      {/* Top Banner */}
      <div className="bg-black text-white border-2 border-black p-6 shadow-[5px_5px_0px_#dc2626] relative">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-2 py-0.5 border border-red-500/50 text-red-400 font-mono text-[9px] uppercase tracking-[0.25em] mb-2 font-bold">
              <span>AGENCY DISPATCH // LASEMA & RRS RADAR</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-black uppercase tracking-tight text-white">
              Emergency Response Concourse Dispatch
            </h1>
            <p className="font-editorial-serif italic text-xs sm:text-sm text-white/80 mt-1 max-w-xl">
              Restricted tactical portal for rapid incident geolocation, patrol unit assignment, and victim resolution tracking.
            </p>
          </div>

          <div className="bg-[#1c1c1c] border-2 border-red-600 px-4 py-2 text-center shrink-0">
            <span className="text-[9px] font-mono uppercase tracking-widest text-red-400 block font-bold">ACTIVE ALERTS</span>
            <span className="font-display text-2xl font-black text-white">
              {sosEvents.filter(s => s.status === 'ACTIVE').length}
            </span>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2">
        {['all', 'ACTIVE', 'DISPATCHED', 'RESOLVED'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTabFilter(tab as any)}
            className={`px-3 py-1.5 border-2 text-xs font-mono font-bold uppercase tracking-wider transition cursor-pointer ${
              activeTabFilter === tab
                ? 'bg-black text-white border-black shadow-[2px_2px_0px_#dc2626]'
                : 'bg-white text-black border-black/30 hover:border-black'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Main Agency Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left List of Alerts */}
        <div className="lg:col-span-5 space-y-3">
          {filteredEvents.map((sos) => {
            const isSelected = selectedSos?.id === sos.id;
            const isActive = sos.status === 'ACTIVE';
            return (
              <div
                key={sos.id}
                onClick={() => setSelectedSos(sos)}
                className={`p-4 border-2 transition cursor-pointer select-none bg-white ${
                  isSelected
                    ? 'border-black shadow-[4px_4px_0px_#dc2626]'
                    : 'border-black/30 hover:border-black shadow-[2px_2px_0px_#000]'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-1.5">
                  <span className="font-mono text-[9px] font-bold uppercase tracking-wider bg-black text-white px-2 py-0.5">
                    {sos.emergencyCode}
                  </span>
                  <span className={`text-[9px] font-mono font-black px-2 py-0.5 border border-black uppercase ${
                    isActive ? 'bg-red-600 text-white animate-pulse' : 'bg-zinc-200 text-black'
                  }`}>
                    {sos.status}
                  </span>
                </div>

                <h4 className="font-display font-black text-sm text-black uppercase">{sos.incidentCategory}</h4>
                <div className="text-xs font-mono text-black/70 flex items-center gap-1 mt-1">
                  <MapPin className="w-3 h-3 text-red-600" />
                  <span>{sos.locationName}</span>
                </div>
                <div className="text-[10px] font-mono text-black/50 mt-1">
                  Alerted {sos.trustedContactsAlerted} contacts • {sos.time}
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Detail Pane */}
        <div className="lg:col-span-7 bg-white border-2 border-black p-5 shadow-[4px_4px_0px_#000]">
          {selectedSos ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b-2 border-black pb-3">
                <div>
                  <span className="font-mono text-[9px] uppercase tracking-widest text-black/50 font-bold block">
                    TACTICAL INCIDENT RECORD
                  </span>
                  <h3 className="font-display text-lg font-black uppercase text-black">
                    {selectedSos.incidentCategory}
                  </h3>
                </div>
                <span className="font-mono text-xs bg-black text-white px-2 py-1 font-bold">
                  CODE: {selectedSos.emergencyCode}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 p-3 bg-[#FBFBFB] border border-black text-xs font-mono">
                <div>
                  <span className="text-[9px] text-black/50 uppercase block">Coordinates</span>
                  <strong className="text-black">{selectedSos.latitude}, {selectedSos.longitude}</strong>
                </div>
                <div>
                  <span className="text-[9px] text-black/50 uppercase block">Location Marker</span>
                  <strong className="text-black">{selectedSos.locationName}</strong>
                </div>
                <div>
                  <span className="text-[9px] text-black/50 uppercase block">Route Context</span>
                  <strong className="text-black">{selectedSos.routeContext || 'Transit Corridor'}</strong>
                </div>
                <div>
                  <span className="text-[9px] text-black/50 uppercase block">Timestamp</span>
                  <strong className="text-black">{selectedSos.time}</strong>
                </div>
              </div>

              {selectedSos.responderNotes && (
                <div className="p-3 bg-[#FEF3C7] border border-amber-400 text-xs font-mono text-amber-950">
                  <span className="font-bold uppercase text-[9px] block">Dispatcher Log:</span>
                  {selectedSos.responderNotes}
                </div>
              )}

              {/* Status Update Control */}
              <div className="space-y-2 pt-2 border-t-2 border-black/10">
                <label className="text-[9px] font-mono font-black uppercase tracking-widest text-black/60 block">
                  Add Tactical Patrol Dispatch Log:
                </label>
                <input
                  type="text"
                  value={responderNotes}
                  onChange={(e) => setResponderNotes(e.target.value)}
                  placeholder="e.g. Unit RRS-04 dispatched to Oshodi Underbridge..."
                  className="w-full px-3 py-2 bg-[#FBFBFB] border-2 border-black font-sans text-xs text-black"
                />

                <div className="flex flex-wrap gap-2 pt-2">
                  <button
                    onClick={() => handleUpdate('ACKNOWLEDGED')}
                    className="px-3 py-1.5 bg-[#F4F4F4] hover:bg-black hover:text-white border border-black text-xs font-mono font-bold uppercase transition cursor-pointer"
                  >
                    Acknowledge Alert
                  </button>
                  <button
                    onClick={() => handleUpdate('DISPATCHED')}
                    className="px-3 py-1.5 bg-orange-600 hover:bg-orange-700 text-white border border-black text-xs font-mono font-bold uppercase transition cursor-pointer shadow-[2px_2px_0px_#000]"
                  >
                    Dispatch Unit
                  </button>
                  <button
                    onClick={() => handleUpdate('RESOLVED')}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white border border-black text-xs font-mono font-bold uppercase transition cursor-pointer shadow-[2px_2px_0px_#000]"
                  >
                    Mark Resolved
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-8 text-center text-xs font-mono text-black/50">
              Select an active emergency alert from the queue to coordinate response.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
