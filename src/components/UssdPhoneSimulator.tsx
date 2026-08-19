import React, { useState } from 'react';
import { 
  Phone, 
  PhoneOff, 
  Send, 
  RotateCcw, 
  Signal, 
  Battery, 
  Radio, 
  ShieldAlert, 
  Coins, 
  MapPin,
  Sparkles,
  ArrowLeft,
  X
} from 'lucide-react';

interface UssdPhoneSimulatorProps {
  onTriggerSosDirect: () => void;
  onBack?: () => void;
}

export const UssdPhoneSimulator: React.FC<UssdPhoneSimulatorProps> = ({
  onTriggerSosDirect,
  onBack,
}) => {
  const [phoneNumber, setPhoneNumber] = useState('+234 802 345 6789');
  const [dialedCode, setDialedCode] = useState('*384*768#');
  const [sessionActive, setSessionActive] = useState(false);
  const [screenText, setScreenText] = useState('');
  const [userInput, setUserInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionStep, setSessionStep] = useState('INIT');

  const startSession = async () => {
    setLoading(true);
    setSessionActive(true);
    try {
      const res = await fetch('/api/ussd/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phoneNumber,
          text: '',
        }),
      });
      const data = await res.json();
      setScreenText(data.message);
      setSessionStep(data.step || 'MAIN_MENU');
    } catch (e) {
      setScreenText('RouteWise USSD:\n1. Plan Journey\n2. Check Fare Index\n3. Report Incident\n4. Emergency SOS\n\nReply with number:');
    } finally {
      setLoading(false);
    }
  };

  const handleSendInput = async () => {
    if (!userInput.trim()) return;
    setLoading(true);
    const textToSend = userInput;
    setUserInput('');

    try {
      const res = await fetch('/api/ussd/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phoneNumber,
          text: textToSend,
        }),
      });
      const data = await res.json();
      setScreenText(data.message);
      setSessionStep(data.step || 'NEXT');

      if (data.isEnd) {
        // Session ends
      }
    } catch (e) {
      setScreenText(`Option ${textToSend} received.\n\nOjota to Yaba: Danfo ~₦400, Keke ~₦300.\n0. Back\n00. Exit`);
    } finally {
      setLoading(false);
    }
  };

  const endSession = () => {
    setSessionActive(false);
    setScreenText('');
    setUserInput('');
    setSessionStep('INIT');
  };

  const handleKeypadPress = (digit: string) => {
    if (!sessionActive) {
      setDialedCode((prev) => prev + digit);
    } else {
      setUserInput((prev) => prev + digit);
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
              <span>VOL. 01 // TELECOM INTERACTION SIMULATOR</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-black uppercase tracking-tight text-white">
              GSM Feature Phone USSD Terminal (*384*768#)
            </h1>
            <p className="font-editorial-serif italic text-xs sm:text-sm text-white/80 mt-1 max-w-xl">
              Zero-data 2G GSM cellular accessibility designed for Nokia / feature-phone commuters across Africa without smartphones.
            </p>
          </div>
        </div>
      </div>

      {/* Simulator Device Center */}
      <div className="flex flex-col lg:flex-row gap-8 items-start justify-center">
        {/* The Feature Phone Brutalist Frame */}
        <div className="w-full max-w-xs bg-[#111111] p-5 border-4 border-black shadow-[8px_8px_0px_#000000] text-white flex flex-col mx-auto lg:mx-0">
          {/* Phone Speaker & Brand */}
          <div className="flex flex-col items-center mb-3">
            <div className="w-12 h-1.5 bg-zinc-700 mb-2"></div>
            <span className="font-mono text-[9px] uppercase tracking-[0.3em] font-black text-zinc-400">
              NOKIA 3310 • GSM 2G
            </span>
          </div>

          {/* LCD Monochromatic Screen */}
          <div className="bg-[#8CA276] text-[#0F2207] p-3 font-mono text-xs border-2 border-[#546840] shadow-inner min-h-[190px] flex flex-col justify-between select-none">
            {/* Screen Top Status Bar */}
            <div className="flex items-center justify-between text-[10px] pb-1 border-b border-[#546840]/30">
              <span className="flex items-center gap-1 font-bold">
                <Signal className="w-3 h-3" /> MTN-NG
              </span>
              <span className="flex items-center gap-1 font-bold">
                <Battery className="w-3 h-3" /> 98%
              </span>
            </div>

            {/* Screen Display Text */}
            <div className="my-2 flex-1 whitespace-pre-line leading-relaxed text-[11px] font-bold">
              {loading ? (
                <div className="animate-pulse py-8 text-center">
                  Transmitting over GSM...
                </div>
              ) : sessionActive ? (
                screenText
              ) : (
                <div className="py-6 text-center space-y-2">
                  <div className="text-sm font-black">{dialedCode}</div>
                  <div className="text-[10px] opacity-70">Press CALL to dial RouteWise USSD</div>
                </div>
              )}
            </div>

            {/* In-Session Input Feedback */}
            {sessionActive && (
              <div className="border-t border-[#546840]/30 pt-1 flex items-center gap-1">
                <span className="text-[10px] font-black">&gt;</span>
                <input
                  type="text"
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendInput()}
                  placeholder="Type reply..."
                  className="w-full bg-transparent outline-hidden text-[11px] font-bold text-[#0F2207]"
                  autoFocus
                />
              </div>
            )}
          </div>

          {/* Action Call & Hangup Bar */}
          <div className="grid grid-cols-2 gap-2 my-3">
            {!sessionActive ? (
              <button
                onClick={startSession}
                className="py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-mono font-bold text-xs uppercase flex items-center justify-center gap-1 border border-black shadow-[2px_2px_0px_#000] cursor-pointer"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Call USSD</span>
              </button>
            ) : (
              <button
                onClick={handleSendInput}
                disabled={loading || !userInput.trim()}
                className="py-2.5 bg-black hover:bg-zinc-800 text-white font-mono font-bold text-xs uppercase flex items-center justify-center gap-1 border border-white/20 cursor-pointer disabled:opacity-50"
              >
                <Send className="w-3 h-3" />
                <span>Send</span>
              </button>
            )}

            <button
              onClick={endSession}
              disabled={!sessionActive}
              className="py-2.5 bg-red-600 hover:bg-red-500 text-white font-mono font-bold text-xs uppercase flex items-center justify-center gap-1 border border-black shadow-[2px_2px_0px_#000] cursor-pointer disabled:opacity-30"
            >
              <PhoneOff className="w-3.5 h-3.5" />
              <span>End</span>
            </button>
          </div>

          {/* Hardware Keypad Grid */}
          <div className="grid grid-cols-3 gap-1.5 p-2 bg-[#1A1A1A] border border-white/10">
            {[
              { num: '1', sub: '' },
              { num: '2', sub: 'ABC' },
              { num: '3', sub: 'DEF' },
              { num: '4', sub: 'GHI' },
              { num: '5', sub: 'JKL' },
              { num: '6', sub: 'MNO' },
              { num: '7', sub: 'PQRS' },
              { num: '8', sub: 'TUV' },
              { num: '9', sub: 'WXYZ' },
              { num: '*', sub: '' },
              { num: '0', sub: '+' },
              { num: '#', sub: '' },
            ].map((k) => (
              <button
                key={k.num}
                onClick={() => handleKeypadPress(k.num)}
                className="p-2 bg-[#262626] hover:bg-[#333] active:bg-orange-600 text-white border border-black text-center transition cursor-pointer shadow-[1px_1px_0px_#000]"
              >
                <div className="font-mono text-sm font-black">{k.num}</div>
                {k.sub && <div className="text-[7px] text-zinc-400 font-mono">{k.sub}</div>}
              </button>
            ))}
          </div>
        </div>

        {/* Technical Explanatory Panel */}
        <div className="flex-1 space-y-4 bg-white border-2 border-black p-6 shadow-[5px_5px_0px_#000]">
          <div className="border-b-2 border-black pb-3">
            <span className="font-mono text-[9px] uppercase tracking-widest text-black/50 font-bold block">
              INFRASTRUCTURE ARCHITECTURE
            </span>
            <h3 className="font-display text-xl font-black uppercase text-black">
              Zero-Data USSD Gateway Protocol
            </h3>
          </div>

          <div className="space-y-3 text-xs font-mono text-black/80 leading-relaxed">
            <p>
              In many African metropolises, more than 45% of daily informal transit riders use basic 2G feature phones or preserve cellular data bundles. 
            </p>
            <div className="p-3 bg-[#F4F4F4] border border-black space-y-2">
              <strong className="text-black uppercase block text-[10px]">Supported USSD Workflows:</strong>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                <div>• <strong>1. Plan Journey:</strong> Multimodal text directions</div>
                <div>• <strong>2. Fare Index:</strong> Live corridor tariff benchmark</div>
                <div>• <strong>3. Report Hazard:</strong> 10-second numeric extortion report</div>
                <div>• <strong>4. Emergency SOS:</strong> Offline tower distress beacon</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
