import React, { useState } from 'react';
import { 
  X, 
  CheckCircle2, 
} from 'lucide-react';
import { IncidentCategory, CityConfig } from '../types';

interface IncidentReportingModalProps {
  currentCity?: CityConfig;
  onClose: () => void;
  onSubmit: (incident: any) => void;
}

export const IncidentReportingModal: React.FC<IncidentReportingModalProps> = ({
  currentCity,
  onClose,
  onSubmit,
}) => {
  const [category, setCategory] = useState<IncidentCategory>('transportation');
  const [incidentType, setIncidentType] = useState('Extortion / Aggressive Conductor');
  const [locationName, setLocationName] = useState('');
  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState<'low' | 'medium' | 'high' | 'critical'>('medium');
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [submitted, setSubmitted] = useState(false);

  const cityName = currentCity?.name || 'Lagos';
  const centerLat = currentCity?.center[0] || 6.5492;
  const centerLng = currentCity?.center[1] || 3.3536;

  const categories: { id: IncidentCategory; label: string; examples: string[] }[] = [
    { 
      id: 'transportation', 
      label: 'Transport Conduct / Extortion', 
      examples: ['Agbero Extortion Point', 'Fare Surge Doubling', 'Conductor Assault', 'Driver Reckless Speeding'] 
    },
    { 
      id: 'security', 
      label: 'Security & Safety Activity', 
      examples: ['Pickpocketing Syndicate', 'One-Chance Trap Activity', 'Physical Harassment', 'Unlit Alley Hazard'] 
    },
    { 
      id: 'road', 
      label: 'Road Hazard & Flooding', 
      examples: ['Deep Crater / Broken Axle Trap', 'Severe Flash Flooding', 'Fallen Electric Pole', 'Fuel Tanker Spill'] 
    },
    { 
      id: 'disruption', 
      label: 'Operational Disruption', 
      examples: ['Park Union Strike / No Vehicles', 'Automated Card Machine Down', 'Ferry Jetty Closed', 'Security Checkpoint Gridlock'] 
    }
  ];

  const currentCategoryObj = categories.find(c => c.id === category) || categories[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!locationName || !description) return;

    onSubmit({
      category,
      incidentType,
      locationName,
      description,
      severity,
      isAnonymous,
      latitude: centerLat,
      longitude: centerLng,
      neighborhood: `${cityName} Corridor`,
    });

    setSubmitted(true);
    setTimeout(() => {
      onClose();
    }, 1500);
  };

  const placeholderExample = currentCity?.sampleCorridors?.[0]
    ? `e.g. ${currentCity.sampleCorridors[0].origin} Concourse, ${currentCity.sampleCorridors[0].destination} Gate...`
    : `e.g. Ojota Pedestrian Bridge, Oshodi Terminal...`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white border-2 border-black w-full max-w-xl shadow-[8px_8px_0px_#000000] flex flex-col animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-5 border-b-2 border-black flex items-center justify-between bg-black text-white">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 bg-red-500"></span>
            <div>
              <span className="font-mono text-[9px] uppercase tracking-[0.25em] text-white/50 block font-bold">
                INCIDENT SUBMISSION DISPATCH // {cityName.toUpperCase()}
              </span>
              <h2 className="font-display text-lg font-black tracking-tight uppercase">
                Rapid 20-Second Hazard & Threat Log
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 bg-white hover:bg-orange-500 text-black flex items-center justify-center border border-white transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {submitted ? (
          <div className="p-8 text-center space-y-3 bg-[#FBFBFB]">
            <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto animate-bounce" />
            <h3 className="font-display text-xl font-black uppercase text-black">
              Report Broadcast to {cityName} Commuters
            </h3>
            <p className="text-xs font-mono text-black/70">
              Your report has been broadcast to nearby passengers and registered for safety moderation.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 space-y-4">
            {/* Category Select */}
            <div>
              <label className="text-[9px] font-mono font-black uppercase tracking-widest text-black/60 block mb-1.5">
                01 // Select Incident Category:
              </label>
              <div className="grid grid-cols-2 gap-2">
                {categories.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setCategory(c.id);
                      setIncidentType(c.examples[0]);
                    }}
                    className={`p-2.5 border-2 text-left text-xs font-mono font-bold uppercase transition cursor-pointer ${
                      category === c.id
                        ? 'border-black bg-orange-600 text-white shadow-[2px_2px_0px_#000000]'
                        : 'border-black/30 bg-white text-black hover:border-black'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Type Selection Pills */}
            <div>
              <label className="text-[9px] font-mono font-black uppercase tracking-widest text-black/60 block mb-1">
                02 // Specific Issue Descriptor:
              </label>
              <div className="flex flex-wrap gap-1.5">
                {currentCategoryObj.examples.map((ex) => (
                  <button
                    key={ex}
                    type="button"
                    onClick={() => setIncidentType(ex)}
                    className={`px-2.5 py-1 text-[11px] font-mono font-semibold uppercase border transition cursor-pointer ${
                      incidentType === ex
                        ? 'bg-black text-white border-black font-bold'
                        : 'bg-[#F4F4F4] text-black border-black/40 hover:border-black'
                    }`}
                  >
                    {ex}
                  </button>
                ))}
              </div>
            </div>

            {/* Location */}
            <div>
              <label className="text-[9px] font-mono font-black uppercase tracking-widest text-black/60 block mb-1">
                03 // Exact Location / Concourse in {cityName}:
              </label>
              <input
                type="text"
                value={locationName}
                onChange={(e) => setLocationName(e.target.value)}
                placeholder={placeholderExample}
                required
                className="w-full px-3 py-2 bg-[#FBFBFB] border-2 border-black font-sans text-xs font-bold text-black focus:bg-white focus:border-orange-600 focus:outline-hidden transition"
              />
            </div>

            {/* Detailed Description */}
            <div>
              <label className="text-[9px] font-mono font-black uppercase tracking-widest text-black/60 block mb-1">
                04 // Brief Description for Passengers:
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. Conductors refusing to give change, holding passengers at gate..."
                required
                className="w-full px-3 py-2 bg-[#FBFBFB] border-2 border-black font-sans text-xs text-black focus:bg-white focus:border-orange-600 focus:outline-hidden transition"
              />
            </div>

            {/* Anonymous Toggle & Submit */}
            <div className="flex items-center justify-between pt-3 border-t-2 border-black/10">
              <label className="flex items-center gap-2 cursor-pointer text-xs font-mono">
                <input
                  type="checkbox"
                  checked={isAnonymous}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                  className="w-4 h-4 accent-orange-600"
                />
                <span>Submit anonymously</span>
              </label>

              <button
                type="submit"
                className="px-6 py-2.5 bg-orange-600 hover:bg-black text-white font-display font-black text-xs uppercase tracking-widest border-2 border-black shadow-[3px_3px_0px_#000000] transition cursor-pointer"
              >
                Broadcast Report
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
