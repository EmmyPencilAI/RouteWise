import React, { useState, useEffect } from 'react';
import { 
  X, 
  CheckCircle2, 
  AlertCircle, 
  HelpCircle, 
  DollarSign, 
  Star, 
  Sparkles, 
  ThumbsUp, 
  ThumbsDown,
  Check,
  ArrowLeft
} from 'lucide-react';
import { transitApi } from '../services/transitApi';

interface PostTripFeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  tripDetails?: {
    origin: string;
    destination: string;
    predictedFare?: number;
  };
}

export const PostTripFeedbackModal: React.FC<PostTripFeedbackModalProps> = ({
  isOpen,
  onClose,
  tripDetails = { origin: 'Ojota Underbridge', destination: 'Yaba Commercial Concourse', predictedFare: 850 }
}) => {
  const [instructionsAccurate, setInstructionsAccurate] = useState<'yes' | 'partially' | 'no'>('yes');
  const [fareAccurate, setFareAccurate] = useState<'exact' | 'close' | 'wrong'>('exact');
  const [actualPaid, setActualPaid] = useState<string>(tripDetails.predictedFare?.toString() || '850');
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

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

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    await transitApi.submitTripFeedback({
      tripId: `trip-${Date.now()}`,
      routeId: 'route-active',
      origin: tripDetails.origin,
      destination: tripDetails.destination,
      instructionsAccurate,
      fareAccurate,
      actualFarePaid: actualPaid ? Number(actualPaid) : undefined,
      notes: notes.trim() || undefined,
      timestamp: new Date().toISOString()
    });

    setSubmitting(false);
    setSubmitted(true);

    setTimeout(() => {
      onClose();
      setSubmitted(false);
    }, 1500);
  };

  return (
    <div 
      onClick={onClose}
      className="fixed inset-0 bg-stone-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto cursor-pointer animate-in fade-in duration-150"
    >
      <div 
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-stone-200 relative my-8 space-y-4 cursor-default animate-in zoom-in-95 duration-150"
      >
        {/* Top Controls */}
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
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 inline-flex items-center gap-1">
            <Sparkles className="w-3 h-3" /> Trip Complete Feedback
          </span>
          <h2 className="text-xl font-black text-stone-900">How was your journey?</h2>
          <p className="text-xs text-stone-500">
            {tripDetails.origin} → {tripDetails.destination}
          </p>
        </div>

        {submitted ? (
          <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-6 text-center space-y-2 text-emerald-900">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
              <Check className="w-6 h-6 stroke-[3]" />
            </div>
            <h3 className="font-black text-base">Thank you for traveling smarter!</h3>
            <p className="text-xs text-emerald-700">
              Your feedback trains our multimodal routing algorithms and awards you <span className="font-bold">+2 Useful Contribution Stars</span>.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* 1. Instruction Accuracy */}
            <div>
              <label className="block text-xs font-bold text-stone-800 mb-1.5">
                Were the route instructions accurate?
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'yes', label: '✓ Yes, Exact', icon: ThumbsUp },
                  { id: 'partially', label: '~ Partially', icon: HelpCircle },
                  { id: 'no', label: '✕ No, Off', icon: ThumbsDown }
                ].map(opt => (
                  <button
                    type="button"
                    key={opt.id}
                    onClick={() => setInstructionsAccurate(opt.id as any)}
                    className={`py-2 px-1 rounded-xl text-xs font-semibold border transition text-center cursor-pointer ${
                      instructionsAccurate === opt.id 
                        ? 'bg-orange-600 text-white border-orange-600 shadow-xs' 
                        : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Fare Accuracy */}
            <div>
              <label className="block text-xs font-bold text-stone-800 mb-1.5">
                How accurate was the fare estimate (~₦{tripDetails.predictedFare || 850})?
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'exact', label: 'Exact Match' },
                  { id: 'close', label: 'Close (±₦100)' },
                  { id: 'wrong', label: 'Significant Diff' }
                ].map(opt => (
                  <button
                    type="button"
                    key={opt.id}
                    onClick={() => setFareAccurate(opt.id as any)}
                    className={`py-2 px-1 rounded-xl text-xs font-semibold border transition text-center cursor-pointer ${
                      fareAccurate === opt.id 
                        ? 'bg-orange-600 text-white border-orange-600 shadow-xs' 
                        : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 3. Actual Fare Paid */}
            <div>
              <label className="block text-xs font-bold text-stone-800 mb-1">
                What did you actually pay total (₦)?
              </label>
              <div className="relative">
                <DollarSign className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
                <input
                  type="number"
                  required
                  value={actualPaid}
                  onChange={(e) => setActualPaid(e.target.value)}
                  className="w-full text-xs pl-9 pr-3 py-2.5 bg-stone-50 border border-stone-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500 font-bold"
                />
              </div>
            </div>

            {/* 4. Optional Notes */}
            <div>
              <label className="block text-xs font-bold text-stone-800 mb-1">
                Any quick tip or observation? (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. 'Drivers were accepting transfer instead of cash'"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full text-xs p-2.5 bg-stone-50 border border-stone-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>

            {/* Submit & Cancel Buttons */}
            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-stone-300 text-stone-700 text-xs font-semibold hover:bg-stone-100 transition cursor-pointer"
              >
                Skip / Back
              </button>

              <button
                type="submit"
                disabled={submitting}
                className="bg-orange-600 hover:bg-orange-700 text-white font-bold px-5 py-2.5 rounded-xl text-xs shadow-md transition cursor-pointer"
              >
                {submitting ? 'Submitting...' : 'Submit & Claim Stars ⭐'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
