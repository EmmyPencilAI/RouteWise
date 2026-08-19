import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Send, 
  X, 
  Zap,
  ArrowLeft
} from 'lucide-react';
import { CityConfig } from '../types';

interface AiAssistantDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  currentCity?: CityConfig;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

export const AiAssistantDrawer: React.FC<AiAssistantDrawerProps> = ({
  isOpen,
  onClose,
  currentCity,
}) => {
  const cityName = currentCity?.name || 'Nigeria';
  const currencySymbol = currentCity?.currencySymbol || '₦';

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      sender: 'ai',
      text: `Hello. I am **RouteWise AI**, your multimodal transit intelligence guide for **${cityName}**.\n\nAsk me about local loading parks, minibus/keke routes, realistic corridor fare ranges, safe walkways, or alternative bypasses.`,
      timestamp: 'Just now',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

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

  const handleSend = async (queryText?: string) => {
    const textToSend = queryText || input;
    if (!textToSend.trim()) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!queryText) setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/ai/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          query: textToSend,
          city: cityName,
          currency: currencySymbol
        }),
      });
      const data = await res.json();

      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: data.answer || 'I could not process that query. Please try searching on the main map.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch {
      // Fallback local intelligence response
      let fallbackText = `Here is the RouteWise intelligence for ${cityName}:\n\n`;
      if (textToSend.toLowerCase().includes('fare') || textToSend.toLowerCase().includes('cost') || textToSend.toLowerCase().includes('budget')) {
        fallbackText += `• **Tariff Estimate**: Standard transit in ${cityName} typically ranges between ${currencySymbol}300 to ${currencySymbol}800 depending on distance and peak congestion. Always carry smaller denominations.`;
      } else if (textToSend.toLowerCase().includes('safe') || textToSend.toLowerCase().includes('night')) {
        fallbackText += `• **Safety Intelligence**: Prefer well-illuminated major parks, formal transit terminals, and verified transit cooperatives. Check the RouteWise Safety Radar before departure.`;
      } else {
        fallbackText += `• **Routing Recommendation**: For ${textToSend}, take the main arterial corridor from the nearest concourse. Minibuses and tricycles operate regular departures from central motor parks.`;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `fallback-${Date.now()}`,
          sender: 'ai',
          text: fallbackText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const samplePrompts = currentCity?.sampleCorridors?.length
    ? [
        `How do I travel from ${currentCity.sampleCorridors[0].origin} to ${currentCity.sampleCorridors[0].destination}?`,
        `What is the typical fare on the ${currentCity.sampleCorridors[0].origin} corridor?`,
        `What are the safest transit terminals in ${cityName} at night?`,
        `Which transport modes are available in ${cityName}?`
      ]
    : [
        `How do I travel from Ojota to Yaba on a ₦1,000 budget?`,
        `What are the safest transit corridors to travel at night?`,
        `Where do I board Keke or Minibuses in ${cityName}?`,
        `How do regulated bus passes work across the city?`,
      ];

  return (
    <div 
      onClick={onClose}
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs animate-in fade-in duration-150 cursor-pointer"
    >
      <div 
        onClick={(e) => e.stopPropagation()}
        className="bg-white w-full max-w-md h-full shadow-[8px_0px_0px_#000] border-l-2 border-black flex flex-col animate-in slide-in-from-right duration-200 cursor-default"
      >
        {/* Top Header with Back / Close Button */}
        <div className="bg-black text-white p-4 border-b-2 border-black flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="inline-flex items-center gap-1 bg-stone-800 hover:bg-stone-700 text-stone-200 px-2.5 py-1 text-xs font-bold border border-stone-600 transition cursor-pointer"
              title="Go Back"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>

            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display text-sm font-black uppercase tracking-wider text-white">RouteWise AI</h3>
                <span className="text-[9px] font-mono font-bold bg-orange-600 text-white px-1.5 py-0.2">
                  {cityName}
                </span>
              </div>
              <p className="text-[10px] text-white/60 font-mono">Transit Grounded Reasoning</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 bg-white hover:bg-orange-500 text-black flex items-center justify-center border border-white transition cursor-pointer"
            title="Close Drawer (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Chat History */}
        <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-[#FBFBFB]">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[85%] p-3 text-xs leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-black text-white font-medium border border-black shadow-[2px_2px_0px_#ea580c]'
                    : 'bg-white text-black border border-black shadow-[2px_2px_0px_#000]'
                }`}
              >
                <div className="whitespace-pre-line">{msg.text}</div>
                <div
                  className={`text-[9px] mt-1 text-right font-mono ${
                    msg.sender === 'user' ? 'text-white/60' : 'text-black/50'
                  }`}
                >
                  {msg.timestamp}
                </div>
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 text-xs font-mono text-black/60 p-2">
              <span className="w-2 h-2 bg-orange-600 animate-ping"></span>
              Querying {cityName} transportation network...
            </div>
          )}
        </div>

        {/* Quick Query Prompts */}
        <div className="p-3 border-t border-black/10 bg-white">
          <span className="text-[9px] font-mono uppercase text-black/50 block mb-1.5 font-bold">
            Suggested Local Queries:
          </span>
          <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {samplePrompts.map((p, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(p)}
                className="whitespace-nowrap text-[10px] font-mono px-2 py-1 bg-neutral-100 hover:bg-orange-50 text-black border border-black/20 hover:border-black transition cursor-pointer"
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {/* Input Bar */}
        <div className="p-3 border-t-2 border-black bg-white flex items-center gap-2">
          <input
            type="text"
            placeholder={`Ask about ${cityName} transit, fares, corridors...`}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            className="flex-1 border-2 border-black p-2.5 text-xs font-mono focus:bg-orange-50 focus:outline-none"
          />
          <button
            onClick={() => handleSend()}
            disabled={loading || !input.trim()}
            className="w-10 h-10 bg-orange-600 hover:bg-black text-white flex items-center justify-center border-2 border-black transition cursor-pointer disabled:opacity-50"
            title="Send Message"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
