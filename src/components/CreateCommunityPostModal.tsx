import React, { useState, useEffect } from 'react';
import { 
  X, 
  Sparkles, 
  MapPin, 
  DollarSign, 
  Bus, 
  Send, 
  ShieldCheck, 
  EyeOff, 
  AlertTriangle, 
  Check, 
  TrendingUp, 
  Camera,
  Layers,
  ArrowLeft
} from 'lucide-react';
import { CommunityCategory, TransportMode, CityConfig } from '../types';
import { transitApi } from '../services/transitApi';

interface CreateCommunityPostModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentCity: CityConfig;
  defaultCategory?: CommunityCategory;
  onPostCreated: () => void;
}

export const CreateCommunityPostModal: React.FC<CreateCommunityPostModalProps> = ({
  isOpen,
  onClose,
  currentCity,
  defaultCategory = 'fare',
  onPostCreated
}) => {
  const [category, setCategory] = useState<CommunityCategory>(defaultCategory);
  const [rawText, setRawText] = useState('');
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [locationName, setLocationName] = useState('');
  const [transportMode, setTransportMode] = useState<TransportMode>('danfo');
  const [reportedFare, setReportedFare] = useState<string>('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractedDetails, setExtractedDetails] = useState<any | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (defaultCategory) setCategory(defaultCategory);
  }, [defaultCategory, isOpen]);

  // AI Unstructured Text Extractor on blur or typing pause
  useEffect(() => {
    if (rawText.length < 10) {
      setExtractedDetails(null);
      return;
    }

    const timer = setTimeout(async () => {
      setIsExtracting(true);
      const result = await transitApi.extractPostDetails(rawText, currentCity.name);
      setIsExtracting(false);
      if (result) {
        setExtractedDetails(result);
        if (result.category) setCategory(result.category as CommunityCategory);
        if (result.transport_mode) setTransportMode(result.transport_mode as TransportMode);
        if (result.origin && !origin) setOrigin(result.origin);
        if (result.destination && !destination) setDestination(result.destination);
        if (result.fare && !reportedFare) setReportedFare(result.fare.toString());
        if (result.origin && !locationName) setLocationName(result.origin);
      }
    }, 600);

    return () => clearTimeout(timer);
  }, [rawText, currentCity.name]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rawText.trim()) return;

    setSubmitting(true);
    setFeedbackMessage(null);

    const post = await transitApi.createCommunityPost({
      category,
      text: rawText.trim(),
      origin: origin.trim() || undefined,
      destination: destination.trim() || undefined,
      locationName: locationName.trim() || (origin ? `${origin}` : `${currentCity.name} Concourse`),
      cityId: currentCity.id,
      cityName: currentCity.name,
      transportMode,
      reportedFare: reportedFare ? Number(reportedFare) : undefined,
      currencySymbol: currentCity.currencySymbol || '₦',
      isAnonymous
    });

    setSubmitting(false);

    if (post) {
      setFeedbackMessage('Post published successfully! +1 Reputation Star earned.');
      setTimeout(() => {
        onPostCreated();
        onClose();
        setRawText('');
        setReportedFare('');
        setOrigin('');
        setDestination('');
        setFeedbackMessage(null);
      }, 1000);
    }
  };

  const categories: { id: CommunityCategory; label: string; icon: string }[] = [
    { id: 'fare', label: 'Fare Report', icon: '💰' },
    { id: 'traffic', label: 'Traffic & Delay', icon: '🚦' },
    { id: 'transport', label: 'Transport Queue', icon: '🚌' },
    { id: 'safety', label: 'Safety Signal', icon: '🚨' },
    { id: 'road', label: 'Road Problem', icon: '🚧' },
    { id: 'disruption', label: 'Route Disruption', icon: '⛔' },
    { id: 'route_tip', label: 'Route Hack', icon: '💡' }
  ];

  return (
    <div 
      onClick={onClose}
      className="fixed inset-0 bg-stone-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto cursor-pointer animate-in fade-in duration-150"
    >
      <div 
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-stone-200 relative my-8 cursor-default animate-in zoom-in-95 duration-150"
      >
        {/* Top Header Controls: Back & Close */}
        <div className="flex items-center justify-between mb-3 border-b border-stone-100 pb-3">
          <button
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold transition cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back</span>
          </button>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-stone-100 text-stone-500 hover:bg-stone-200 hover:text-stone-800 flex items-center justify-center transition cursor-pointer"
            title="Close (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Title */}
        <div className="mb-4">
          <span className="text-xs font-bold uppercase tracking-wider text-orange-600 bg-orange-50 px-2.5 py-1 rounded-full border border-orange-200">
            {currentCity.name} Commuter Dispatch
          </span>
          <h2 className="text-xl font-black text-stone-900 mt-1">Post Live Transit Intelligence</h2>
          <p className="text-xs text-stone-500">
            Type naturally. Our AI engine extracts corridors, transport modes, and fares automatically.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Category Select */}
          <div>
            <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
              Select Category
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5">
              {categories.map(c => (
                <button
                  type="button"
                  key={c.id}
                  onClick={() => setCategory(c.id)}
                  className={`flex flex-col items-center justify-center py-2 px-1 rounded-xl text-xs font-semibold transition border cursor-pointer ${
                    category === c.id 
                      ? 'bg-orange-600 text-white border-orange-600 shadow-xs' 
                      : 'bg-stone-50 text-stone-700 hover:bg-stone-100 border-stone-200'
                  }`}
                >
                  <span className="text-base mb-0.5">{c.icon}</span>
                  <span className="text-[10px] text-center leading-tight">{c.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Unstructured Text Input */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider">
                What's happening? (Speak or Type in plain English / Pidgin)
              </label>
              {isExtracting && (
                <span className="text-[11px] text-orange-600 flex items-center gap-1 font-medium animate-pulse">
                  <Sparkles className="w-3 h-3" /> Extracting details...
                </span>
              )}
            </div>
            <textarea
              required
              rows={3}
              placeholder="e.g. 'I just boarded a Keke from Berger to Arepo and paid ₦700, traffic is moving slowly around the bridge...'"
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              className="w-full text-xs bg-stone-50 border border-stone-300 rounded-xl p-3 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500 text-stone-800 placeholder-stone-400"
            />
          </div>

          {/* AI Extracted Entity Confirmation Card */}
          {extractedDetails && (
            <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-3 text-xs space-y-1.5 animate-in fade-in duration-200">
              <div className="flex items-center justify-between text-emerald-900 font-bold">
                <span className="flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                  AI Structured Extraction
                </span>
                <span className="text-[10px] bg-emerald-200/80 text-emerald-800 px-1.5 py-0.2 rounded font-semibold">
                  {Math.round(extractedDetails.confidence * 100)}% Confidence
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-stone-700">
                <div>
                  <span className="text-stone-400 text-[10px] uppercase font-bold block">Mode & Route</span>
                  <span className="font-semibold capitalize">{extractedDetails.transport_mode}</span> ({extractedDetails.origin || 'Any'} → {extractedDetails.destination || 'Any'})
                </div>
                <div>
                  <span className="text-stone-400 text-[10px] uppercase font-bold block">Detected Fare</span>
                  <span className="font-semibold text-emerald-800">{extractedDetails.fare ? `₦${extractedDetails.fare.toLocaleString()}` : 'Not mentioned'}</span>
                </div>
              </div>
            </div>
          )}

          {/* Optional Form Overrides */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div>
              <label className="block text-[11px] font-bold text-stone-600 mb-1">Origin / Boarding Hub</label>
              <div className="relative">
                <MapPin className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-2.5" />
                <input
                  type="text"
                  placeholder="e.g. Berger Roundabout"
                  value={origin}
                  onChange={(e) => setOrigin(e.target.value)}
                  className="w-full text-xs pl-8 pr-2.5 py-2 bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-orange-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-stone-600 mb-1">Destination / Dropoff</label>
              <div className="relative">
                <MapPin className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-2.5" />
                <input
                  type="text"
                  placeholder="e.g. Arepo Junction"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className="w-full text-xs pl-8 pr-2.5 py-2 bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-orange-500"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-stone-600 mb-1">Transport Mode</label>
              <select
                value={transportMode}
                onChange={(e) => setTransportMode(e.target.value as TransportMode)}
                className="w-full text-xs py-2 px-2.5 bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-orange-500 capitalize"
              >
                <option value="danfo">Danfo / Minibus</option>
                <option value="keke">Keke / Tricycle</option>
                <option value="brt">BRT Bus</option>
                <option value="taxi">Shared Taxi / Cab</option>
                <option value="motorcycle">Okada / Bike</option>
                <option value="ferry">Ferry / Waterway</option>
                <option value="train">Train / Rail</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-stone-600 mb-1">Amount Paid ({currentCity.currencySymbol || '₦'})</label>
              <div className="relative">
                <DollarSign className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-2.5" />
                <input
                  type="number"
                  placeholder="e.g. 500"
                  value={reportedFare}
                  onChange={(e) => setReportedFare(e.target.value)}
                  className="w-full text-xs pl-8 pr-2.5 py-2 bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-orange-500"
                />
              </div>
            </div>
          </div>

          {/* Anonymity Option */}
          <div className="flex items-center justify-between bg-stone-50 p-3 rounded-xl border border-stone-200">
            <div className="flex items-center gap-2">
              <EyeOff className="w-4 h-4 text-stone-500" />
              <div>
                <span className="text-xs font-bold text-stone-800 block">Post Anonymously</span>
                <span className="text-[10px] text-stone-500">Hide your user handle & badge from this public post</span>
              </div>
            </div>
            <input
              type="checkbox"
              checked={isAnonymous}
              onChange={(e) => setIsAnonymous(e.target.checked)}
              className="rounded text-orange-600 focus:ring-orange-500 w-4 h-4"
            />
          </div>

          {feedbackMessage && (
            <div className="bg-emerald-100 border border-emerald-300 text-emerald-800 p-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5">
              <Check className="w-4 h-4" />
              {feedbackMessage}
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-between pt-2 border-t border-stone-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-stone-300 text-stone-700 text-xs font-semibold hover:bg-stone-100 transition cursor-pointer flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Cancel & Go Back</span>
            </button>

            <button
              type="submit"
              disabled={submitting || !rawText.trim()}
              className="bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white font-bold px-6 py-2.5 rounded-xl text-xs flex items-center gap-2 shadow-md transition cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{submitting ? 'Publishing...' : 'Publish Update'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
