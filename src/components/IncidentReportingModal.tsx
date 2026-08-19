import React, { useState, useEffect } from 'react';
import { 
  X, 
  CheckCircle2, 
  ArrowLeft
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

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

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
    <div 
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-150 cursor-pointer"
    >
      <div 
        onClick={(e) => e.stopPropagation()}
        className="bg-white border-2 border-black w-full max-w-xl shadow-[8px_8px_0px_#000000] flex flex-col animate-in zoom-in-95 duration-200 cursor-default"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b-2 border-black flex items-center justify-between bg-black text-white">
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
              <span className="font-mono text-[9px] uppercase tracking-[0.25em] text-white/50 block font-bold">
                INCIDENT SUBMISSION DISPATCH // {cityName.toUpperCase()}
              </span>
              <h2 className="font-display text-base sm:text-lg font-black tracking-tight uppercase">
                Rapid Hazard & Threat Log
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 bg-white hover:bg-orange-500 text-black flex items-center justify-center border border-white transition cursor-pointer"
            title="Close (Esc)"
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
              <label className="block text-xs font-mono uppercase font-bold text-black/70 mb-1.5">
                1. Select Category:
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setCategory(cat.id);
                      setIncidentType(cat.examples[0]);
                    }}
                    className={`p-2 text-left border-2 text-[11px] font-bold uppercase transition cursor-pointer ${
                      category === cat.id
                        ? 'bg-black text-white border-black shadow-[2px_2px_0px_#ea580c]'
                        : 'bg-white text-black border-neutral-300 hover:border-black'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Type Selection */}
            <div>
              <label className="block text-xs font-mono uppercase font-bold text-black/70 mb-1.5">
                2. Specific Occurrence:
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {currentCategoryObj.examples.map((ex) => (
                  <button
                    key={ex}
                    type="button"
                    onClick={() => setIncidentType(ex)}
                    className={`p-2 text-left border text-xs font-mono transition cursor-pointer ${
                      incidentType === ex
                        ? 'bg-orange-600 text-white border-black font-bold'
                        : 'bg-neutral-50 text-black border-neutral-200 hover:border-black'
                    }`}
                  >
                    {ex}
                  </button>
                ))}
              </div>
            </div>

            {/* Location Name */}
            <div>
              <label className="block text-xs font-mono uppercase font-bold text-black/70 mb-1.5">
                3. Exact Location / Junction / Landmark:
              </label>
              <input
                type="text"
                required
                placeholder={placeholderExample}
                value={locationName}
                onChange={(e) => setLocationName(e.target.value)}
                className="w-full border-2 border-black p-2.5 text-xs font-mono focus:bg-orange-50 focus:outline-none"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-mono uppercase font-bold text-black/70 mb-1.5">
                4. Key Context / Observation:
              </label>
              <textarea
                required
                rows={2}
                placeholder="Describe what commuters should watch out for or which bypass to take..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full border-2 border-black p-2.5 text-xs font-mono focus:bg-orange-50 focus:outline-none"
              />
            </div>

            {/* Severity & Anonymity */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block text-[10px] font-mono uppercase font-bold text-black/60 mb-1">
                  Severity Level:
                </label>
                <select
                  value={severity}
                  onChange={(e) => setSeverity(e.target.value as any)}
                  className="w-full border-2 border-black p-2 text-xs font-mono font-bold bg-white"
                >
                  <option value="low">Low - Minor Delay</option>
                  <option value="medium">Medium - Active Caution</option>
                  <option value="high">High - Serious Disruption</option>
                  <option value="critical">Critical - Active Hazard</option>
                </select>
              </div>

              <div className="flex items-center gap-2 pt-5">
                <input
                  type="checkbox"
                  id="anon_box"
                  checked={isAnonymous}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                  className="w-4 h-4 text-orange-600 border-2 border-black rounded-none focus:ring-0 cursor-pointer"
                />
                <label htmlFor="anon_box" className="text-xs font-mono text-black font-semibold cursor-pointer">
                  Post anonymously
                </label>
              </div>
            </div>

            {/* Submit & Cancel Actions */}
            <div className="flex items-center justify-between pt-3 border-t border-black/10">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 border-2 border-black text-black font-mono font-bold text-xs uppercase hover:bg-neutral-100 transition cursor-pointer flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Cancel & Back</span>
              </button>

              <button
                type="submit"
                className="px-6 py-2.5 bg-black hover:bg-orange-600 text-white font-display font-black text-xs uppercase tracking-wider border-2 border-black shadow-[3px_3px_0px_#ea580c] transition cursor-pointer"
              >
                Broadcast Hazard Signal
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
