import React, { useState, useEffect } from 'react';
import { 
  Radio, 
  Layers, 
  Activity, 
  ShieldCheck, 
  Database, 
  TrendingUp, 
  Zap, 
  RefreshCw,
  Search,
  CheckCircle2,
  AlertTriangle,
  Lock,
  ArrowLeft,
  X
} from 'lucide-react';
import { DemandCell, KafkaEvent, AuditLog } from '../types';

interface AnalyticsAndEventsDashboardProps {
  onBack?: () => void;
}

export const AnalyticsAndEventsDashboard: React.FC<AnalyticsAndEventsDashboardProps> = ({
  onBack,
}) => {
  const [demandCells, setDemandCells] = useState<DemandCell[]>([]);
  const [events, setEvents] = useState<KafkaEvent[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [activeSubTab, setActiveSubTab] = useState<'grids' | 'kafka' | 'audit'>('grids');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [gridRes, eventsRes, auditRes] = await Promise.all([
        fetch('/api/analytics/grid'),
        fetch('/api/events'),
        fetch('/api/audit-logs'),
      ]);

      const gridData = await gridRes.json();
      const eventsData = await eventsRes.json();
      const auditData = await auditRes.json();

      setDemandCells(gridData.demandCells || []);
      setEvents(eventsData.events || []);
      setAuditLogs(auditData.auditLogs || []);
    } catch (e) {
      console.error(e);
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

      {/* Top Banner */}
      <div className="bg-black text-white border-2 border-black p-6 shadow-[5px_5px_0px_#ea580c] relative">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-2 py-0.5 border border-white/30 text-white font-mono text-[9px] uppercase tracking-[0.25em] mb-2 font-bold">
              <span>VOL. 01 // GEOSPATIAL & EVENT ENGINE</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-black uppercase tracking-tight text-white">
              H3 Spatial Grids & Event Streaming Broker
            </h1>
            <p className="font-editorial-serif italic text-xs sm:text-sm text-white/80 mt-1 max-w-xl">
              Uber H3 spatial supply/demand hex cells, real-time message bus event logs, and immutable cryptographic audit trails.
            </p>
          </div>

          <button
            onClick={fetchData}
            className="px-4 py-2 bg-white hover:bg-orange-400 text-black font-display font-black text-xs uppercase tracking-wider border-2 border-black shadow-[2px_2px_0px_#ea580c] transition cursor-pointer flex items-center gap-1.5 self-start sm:self-auto shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Poll Telemetry</span>
          </button>
        </div>
      </div>

      {/* Sub Navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setActiveSubTab('grids')}
          className={`px-4 py-2 border-2 text-xs font-mono font-bold uppercase tracking-wider transition cursor-pointer flex items-center gap-2 ${
            activeSubTab === 'grids'
              ? 'bg-black text-white border-black shadow-[2px_2px_0px_#ea580c]'
              : 'bg-white text-black border-black/30 hover:border-black'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>H3 Spatial Grids ({demandCells.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('kafka')}
          className={`px-4 py-2 border-2 text-xs font-mono font-bold uppercase tracking-wider transition cursor-pointer flex items-center gap-2 ${
            activeSubTab === 'kafka'
              ? 'bg-black text-white border-black shadow-[2px_2px_0px_#ea580c]'
              : 'bg-white text-black border-black/30 hover:border-black'
          }`}
        >
          <Zap className="w-3.5 h-3.5" />
          <span>Kafka Event Stream ({events.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('audit')}
          className={`px-4 py-2 border-2 text-xs font-mono font-bold uppercase tracking-wider transition cursor-pointer flex items-center gap-2 ${
            activeSubTab === 'audit'
              ? 'bg-black text-white border-black shadow-[2px_2px_0px_#ea580c]'
              : 'bg-white text-black border-black/30 hover:border-black'
          }`}
        >
          <Lock className="w-3.5 h-3.5" />
          <span>Security Audit Trail ({auditLogs.length})</span>
        </button>
      </div>

      {/* View 1: H3 Demand & Supply Spatial Grid Cells */}
      {activeSubTab === 'grids' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {demandCells.map((cell) => {
              const isSurge = cell.demandLevel === 'Surge';
              const isHigh = cell.demandLevel === 'High';
              return (
                <div
                  key={cell.id}
                  className={`bg-white p-4 border-2 border-black shadow-[3px_3px_0px_#000] space-y-3 transition hover:shadow-[5px_5px_0px_#000]`}
                >
                  <div className="flex items-start justify-between gap-1 border-b border-black/10 pb-2">
                    <div>
                      <span className="text-[9px] font-mono text-black/50 block font-bold">{cell.id}</span>
                      <h3 className="font-display text-sm font-black text-black uppercase">{cell.name}</h3>
                    </div>

                    <span className={`text-[9px] font-mono uppercase font-black px-1.5 py-0.5 border border-black ${
                      isSurge ? 'bg-red-600 text-white animate-pulse' :
                      isHigh ? 'bg-orange-400 text-black' :
                      cell.demandLevel === 'Medium' ? 'bg-blue-200 text-black' : 'bg-emerald-200 text-black'
                    }`}>
                      {cell.demandLevel}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 p-2.5 bg-[#F9F9F9] border border-black text-xs font-mono">
                    <div>
                      <span className="text-[8px] text-black/50 font-bold uppercase block">Supply</span>
                      <strong className="text-black">{cell.supplyLevel}</strong>
                    </div>
                    <div>
                      <span className="text-[8px] text-black/50 font-bold uppercase block">D/S Ratio</span>
                      <strong className="text-orange-600 font-bold">{cell.ratio}x</strong>
                    </div>
                    <div>
                      <span className="text-[8px] text-black/50 font-bold uppercase block">Est Wait</span>
                      <strong className="text-black">~{cell.expectedWaitMin} min</strong>
                    </div>
                    <div>
                      <span className="text-[8px] text-black/50 font-bold uppercase block">Active Units</span>
                      <strong className="text-black">{cell.activeVehicles}</strong>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] font-mono pt-1">
                    <span className="text-black/60">Fare Pressure:</span>
                    <strong className={cell.fareTrendPercentage > 0 ? 'text-red-600 font-bold' : 'text-emerald-700 font-bold'}>
                      {cell.fareTrendPercentage > 0 ? '+' : ''}{cell.fareTrendPercentage}%
                    </strong>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* View 2: Kafka / Simulated Event Stream */}
      {activeSubTab === 'kafka' && (
        <div className="bg-white border-2 border-black p-5 shadow-[4px_4px_0px_#000]">
          <div className="flex items-center justify-between border-b-2 border-black pb-3 mb-4">
            <div>
              <h3 className="font-display text-sm font-black uppercase tracking-wider text-black">
                Transit Kafka Event Topic (routewise.transit.events)
              </h3>
              <p className="text-[10px] font-mono text-black/50">Live message pipeline capturing multimodal navigation, GSM USSD, and safety alarms</p>
            </div>
            <span className="text-xs font-mono font-bold bg-black text-white px-2 py-0.5 border border-black">
              CONNECTED • 0ms LAG
            </span>
          </div>

          <div className="space-y-3 max-h-[500px] overflow-y-auto">
            {events.map((evt) => (
              <div
                key={evt.eventId}
                className="bg-[#111111] text-white p-3.5 border-2 border-black font-mono text-xs space-y-1.5 shadow-[2px_2px_0px_#000]"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-orange-400 font-bold">[{evt.topic}]</span>
                    <span className="text-emerald-400 font-bold">{evt.eventType}</span>
                  </div>
                  <span className="text-white/40 text-[10px]">{evt.timestamp}</span>
                </div>

                <div className="text-white/70 text-[11px] bg-black p-2.5 border border-white/10 overflow-x-auto">
                  {JSON.stringify(evt.payload, null, 2)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* View 3: Security & Access Audit Log Table */}
      {activeSubTab === 'audit' && (
        <div className="bg-white border-2 border-black p-5 shadow-[4px_4px_0px_#000]">
          <div className="border-b-2 border-black pb-3 mb-4">
            <h3 className="font-display text-sm font-black uppercase tracking-wider text-black">
              Cryptographic Access & Moderation Ledger
            </h3>
            <p className="text-[10px] font-mono text-black/50">Tamper-evident record of all dispatch operations, agency escalations, and incident clearances.</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="bg-black text-white uppercase text-[9px] font-black">
                  <th className="py-2.5 px-3">Actor / User</th>
                  <th className="py-2.5 px-3">Role</th>
                  <th className="py-2.5 px-3">Action</th>
                  <th className="py-2.5 px-3">Target Entity</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/10">
                {auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-[#F9F9F9] transition">
                    <td className="py-2.5 px-3 font-bold text-black">{log.actor}</td>
                    <td className="py-2.5 px-3">
                      <span className="text-[9px] font-bold uppercase bg-[#F4F4F4] text-black border border-black px-1.5 py-0.5">
                        {log.role}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-bold text-orange-600">{log.action}</td>
                    <td className="py-2.5 px-3 text-black/60 text-[11px]">{log.target}</td>
                    <td className="py-2.5 px-3">
                      <span className="text-[9px] font-bold text-black bg-emerald-100 border border-emerald-600 px-1.5 py-0.2">
                        {log.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-black/40 text-[11px]">{log.timestamp}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
