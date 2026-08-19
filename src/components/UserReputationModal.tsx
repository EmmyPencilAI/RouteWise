import React, { useState, useEffect } from 'react';
import { 
  X, 
  Award, 
  Star, 
  Flame, 
  CheckCircle2, 
  TrendingUp, 
  ShieldCheck, 
  Compass, 
  DollarSign, 
  Lock, 
  Info,
  Sparkles,
  ArrowLeft
} from 'lucide-react';
import { UserReputation } from '../types';
import { transitApi } from '../services/transitApi';

interface UserReputationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const UserReputationModal: React.FC<UserReputationModalProps> = ({
  isOpen,
  onClose
}) => {
  const [reputation, setReputation] = useState<UserReputation | null>(null);
  const [loading, setLoading] = useState(true);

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
    if (!isOpen) return;
    const fetchReputation = async () => {
      setLoading(true);
      try {
        const data = await transitApi.getUserReputation();
        setReputation(data);
      } finally {
        setLoading(false);
      }
    };
    fetchReputation();
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div 
      onClick={onClose}
      className="fixed inset-0 bg-stone-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto cursor-pointer animate-in fade-in duration-150"
    >
      <div 
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-stone-200 relative my-8 space-y-5 cursor-default animate-in zoom-in-95 duration-150"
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

        {/* Header / Profile Identity */}
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 text-white flex items-center justify-center font-black text-2xl shadow-md">
            EO
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h2 className="text-lg font-black text-stone-900">{reputation?.displayName || 'Emmanuel O.'}</h2>
              <span className="text-xs bg-orange-100 text-orange-800 font-bold px-2 py-0.5 rounded-full border border-orange-300">
                Level {reputation?.level || 3}
              </span>
            </div>
            <p className="text-xs text-stone-500 font-medium">{reputation?.title || 'Transit Insider'}</p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-4 gap-2 bg-stone-50 border border-stone-200 rounded-2xl p-3 text-center">
          <div>
            <span className="text-[10px] text-stone-400 font-bold uppercase block">Useful Stars</span>
            <span className="text-xs font-black text-amber-700 flex items-center justify-center gap-0.5 mt-0.5">
              <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
              {reputation?.usefulStarsReceived || 1284}
            </span>
          </div>
          <div>
            <span className="text-[10px] text-stone-400 font-bold uppercase block">Verified Logs</span>
            <span className="text-xs font-black text-emerald-700 flex items-center justify-center gap-0.5 mt-0.5">
              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
              {reputation?.confirmedReportsCount || 86}
            </span>
          </div>
          <div>
            <span className="text-[10px] text-stone-400 font-bold uppercase block">Accuracy</span>
            <span className="text-xs font-black text-stone-800 block mt-0.5">
              {reputation?.accuracyRate || 94}%
            </span>
          </div>
          <div>
            <span className="text-[10px] text-stone-400 font-bold uppercase block">Streak</span>
            <span className="text-xs font-black text-orange-600 flex items-center justify-center gap-0.5 mt-0.5">
              <Flame className="w-3 h-3 fill-orange-500 text-orange-500" />
              {reputation?.activeStreakDays || 7}d
            </span>
          </div>
        </div>

        {/* Badges & Achievements */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-stone-800 uppercase tracking-wider flex items-center gap-1.5">
              <Award className="w-4 h-4 text-orange-600" />
              <span>Earned Badges & Milestones</span>
            </h3>
            <span className="text-[11px] text-stone-400">
              {reputation?.badges.filter(b => b.isUnlocked).length || 4} of {reputation?.badges.length || 6} Unlocked
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-64 overflow-y-auto pr-1">
            {reputation?.badges.map(badge => (
              <div
                key={badge.id}
                className={`p-3 rounded-2xl border transition text-xs space-y-1.5 ${
                  badge.isUnlocked 
                    ? 'bg-orange-50/50 border-orange-200' 
                    : 'bg-stone-50 border-stone-200 opacity-75'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 font-bold text-stone-900">
                    <span className="text-base">{badge.icon}</span>
                    <span>{badge.name}</span>
                  </div>
                  {badge.isUnlocked ? (
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.2 rounded">
                      Unlocked
                    </span>
                  ) : (
                    <span className="text-[10px] bg-stone-200 text-stone-600 font-medium px-1.5 py-0.2 rounded flex items-center gap-0.5">
                      <Lock className="w-2.5 h-2.5" /> Locked
                    </span>
                  )}
                </div>

                <p className="text-[11px] text-stone-600 leading-tight">{badge.description}</p>

                {/* Progress Bar */}
                <div className="space-y-0.5 pt-0.5">
                  <div className="flex justify-between text-[10px] text-stone-400 font-semibold">
                    <span>Progress</span>
                    <span>{badge.currentProgress} / {badge.targetProgress}</span>
                  </div>
                  <div className="w-full bg-stone-200 rounded-full h-1.5 overflow-hidden">
                    <div 
                      className={`h-full rounded-full ${badge.isUnlocked ? 'bg-orange-600' : 'bg-stone-400'}`}
                      style={{ width: `${Math.min(100, (badge.currentProgress / badge.targetProgress) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* How to Earn Explanation */}
        <div className="bg-stone-100 p-3 rounded-xl text-stone-600 text-[11px] flex items-start gap-2">
          <Info className="w-4 h-4 text-stone-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-stone-700">How to level up: </span>
            Submit fare observations, confirm corridor conditions, and post timely safety updates. Verified logs earn +10 reputation and advance your badge meters.
          </div>
        </div>

        <div className="pt-2 flex justify-start border-t border-stone-100">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-stone-300 text-stone-700 text-xs font-semibold hover:bg-stone-100 transition cursor-pointer flex items-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back</span>
          </button>
        </div>
      </div>
    </div>
  );
};
