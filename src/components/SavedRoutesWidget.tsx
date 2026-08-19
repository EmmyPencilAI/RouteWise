import React, { useState, useEffect } from 'react';
import { 
  X, 
  Bookmark, 
  Plus, 
  Trash2, 
  MapPin, 
  Navigation, 
  DollarSign, 
  Clock, 
  Check, 
  AlertTriangle,
  ArrowLeft
} from 'lucide-react';
import { SavedRoute, CityConfig } from '../types';
import { transitApi } from '../services/transitApi';

interface SavedRoutesWidgetProps {
  isOpen: boolean;
  onClose: () => void;
  currentCity: CityConfig;
  onSelectRoute: (origin: string, destination: string) => void;
}

export const SavedRoutesWidget: React.FC<SavedRoutesWidgetProps> = ({
  isOpen,
  onClose,
  currentCity,
  onSelectRoute
}) => {
  const [routes, setRoutes] = useState<SavedRoute[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [newLabel, setNewLabel] = useState('');
  const [newOrigin, setNewOrigin] = useState('');
  const [newDestination, setNewDestination] = useState('');
  const [newFare, setNewFare] = useState('');
  const [newMinutes, setNewMinutes] = useState('');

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

  const fetchRoutes = async () => {
    setLoading(true);
    try {
      const data = await transitApi.getSavedRoutes();
      setRoutes(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) fetchRoutes();
  }, [isOpen]);

  if (!isOpen) return null;

  const handleAddRoute = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOrigin || !newDestination) return;

    const created = await transitApi.addSavedRoute({
      label: newLabel.trim() || `${newOrigin} → ${newDestination}`,
      origin: newOrigin.trim(),
      destination: newDestination.trim(),
      cityName: currentCity.name,
      typicalFare: Number(newFare) || 500,
      typicalMinutes: Number(newMinutes) || 45
    });

    if (created) {
      setRoutes(prev => [created, ...prev]);
      setIsAdding(false);
      setNewLabel('');
      setNewOrigin('');
      setNewDestination('');
      setNewFare('');
      setNewMinutes('');
    }
  };

  const handleDelete = async (id: string) => {
    setRoutes(prev => prev.filter(r => r.id !== id));
    await transitApi.deleteSavedRoute(id);
  };

  return (
    <div 
      onClick={onClose}
      className="fixed inset-0 bg-stone-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto cursor-pointer animate-in fade-in duration-150"
    >
      <div 
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-stone-200 relative my-8 space-y-4 cursor-default animate-in zoom-in-95 duration-150"
      >
        {/* Top Header Controls */}
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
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
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-orange-600 bg-orange-50 px-2.5 py-1 rounded-full border border-orange-200">
              Personalized Transit
            </span>
          </div>
          <h2 className="text-xl font-black text-stone-900">Saved Routes & Daily Corridors</h2>
          <p className="text-xs text-stone-500">
            Bookmark frequent journeys to receive one-click routing, traffic alerts, and fare shift notifications.
          </p>
        </div>

        {/* Action: Add new route */}
        {!isAdding ? (
          <button
            onClick={() => setIsAdding(true)}
            className="w-full py-2.5 border-2 border-dashed border-orange-300 hover:border-orange-500 hover:bg-orange-50/50 rounded-2xl text-xs font-bold text-orange-700 flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Bookmark a New Route</span>
          </button>
        ) : (
          <form onSubmit={handleAddRoute} className="bg-stone-50 border border-stone-200 rounded-2xl p-4 space-y-3">
            <h4 className="text-xs font-bold text-stone-800">Add New Route Bookmark</h4>
            <div>
              <label className="block text-[11px] font-bold text-stone-600 mb-1">Route Label / Nickname</label>
              <input
                type="text"
                placeholder="e.g. Home to Sabo Tech Hub"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                className="w-full text-xs p-2 bg-white border border-stone-300 rounded-lg focus:ring-1 focus:ring-orange-500"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-bold text-stone-600 mb-1">Origin</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ojota"
                  value={newOrigin}
                  onChange={(e) => setNewOrigin(e.target.value)}
                  className="w-full text-xs p-2 bg-white border border-stone-300 rounded-lg focus:ring-1 focus:ring-orange-500"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-stone-600 mb-1">Destination</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Yaba"
                  value={newDestination}
                  onChange={(e) => setNewDestination(e.target.value)}
                  className="w-full text-xs p-2 bg-white border border-stone-300 rounded-lg focus:ring-1 focus:ring-orange-500"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-bold text-stone-600 mb-1">Typical Fare (₦)</label>
                <input
                  type="number"
                  placeholder="e.g. 500"
                  value={newFare}
                  onChange={(e) => setNewFare(e.target.value)}
                  className="w-full text-xs p-2 bg-white border border-stone-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-stone-600 mb-1">Typical Duration (min)</label>
                <input
                  type="number"
                  placeholder="e.g. 45"
                  value={newMinutes}
                  onChange={(e) => setNewMinutes(e.target.value)}
                  className="w-full text-xs p-2 bg-white border border-stone-300 rounded-lg"
                />
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="px-3 py-1.5 rounded-lg border border-stone-300 text-stone-600 text-xs font-semibold hover:bg-stone-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-orange-600 hover:bg-orange-700 text-white font-bold px-4 py-1.5 rounded-lg text-xs cursor-pointer"
              >
                Save Route
              </button>
            </div>
          </form>
        )}

        {/* List of Saved Routes */}
        <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
          {routes.map(r => (
            <div 
              key={r.id}
              className="bg-white border border-stone-200 hover:border-orange-300 rounded-2xl p-3.5 shadow-xs transition space-y-2"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-black text-stone-900">{r.label}</h4>
                  <span className="text-[11px] text-stone-500">{r.cityName}</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    r.currentTrafficStatus === 'heavy' ? 'bg-rose-50 text-rose-700 border border-rose-200' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  }`}>
                    {r.currentTrafficStatus === 'heavy' ? '🟠 Congested' : '🟢 Flowing'}
                  </span>
                  <button
                    onClick={() => handleDelete(r.id)}
                    className="p-1 text-stone-400 hover:text-rose-600 transition cursor-pointer"
                    title="Remove bookmark"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-stone-600 bg-stone-50 p-2 rounded-xl">
                <div className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-orange-600 shrink-0" />
                  <span className="font-medium">{r.origin} → {r.destination}</span>
                </div>
                <div className="flex items-center gap-3 font-semibold text-stone-700">
                  <span>~₦{r.typicalFare}</span>
                  <span>~{r.typicalMinutes}m</span>
                </div>
              </div>

              <button
                onClick={() => {
                  onSelectRoute(r.origin, r.destination);
                  onClose();
                }}
                className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-2 rounded-xl text-xs flex items-center justify-center gap-1.5 transition shadow-xs cursor-pointer"
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>Calculate Best Route Now</span>
              </button>
            </div>
          ))}
        </div>

        <div className="pt-2 flex justify-start border-t border-stone-100">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-stone-300 text-stone-700 text-xs font-semibold hover:bg-stone-100 transition cursor-pointer flex items-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Planner</span>
          </button>
        </div>
      </div>
    </div>
  );
};
