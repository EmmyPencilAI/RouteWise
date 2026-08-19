import React, { useState } from 'react';
import { 
  Sparkles, 
  Send, 
  X, 
  Bot, 
  User, 
  MapPin, 
  Coins, 
  ShieldCheck, 
  RefreshCw,
  Zap,
  MessageSquare
} from 'lucide-react';

interface AiAssistantDrawerProps {
  isOpen: boolean;
  onClose: () => void;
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
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      sender: 'ai',
      text: `Hello. I am **RouteWise AI**, your multimodal African transit intelligence guide.\n\nAsk me about Danfo/Keke loading parks, Cowry card BRT routes, realistic corridor fare ranges, safe underbridge walkways, or alternative detours.`,
      timestamp: 'Just now',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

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
        body: JSON.stringify({ query: textToSend }),
      });
      const data = await res.json();

      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: data.answer || 'I could not process that query. Please try searching on the main map.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: 'ai',
          text: 'Unable to reach RouteWise intelligence servers. Please check your internet connection.',
          timestamp: 'Now',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const samplePrompts = [
    'How do I travel from Ojota to Yaba on a ₦1,000 budget?',
    'What are the safest BRT corridors to travel at night in Lagos?',
    'Where do I board Keke from Anthony Bus Stop to Oshodi?',
    'How do Cowry cards work on the Lagos BRT and LASWA Ferries?',
  ];

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white w-full max-w-md h-full shadow-[8px_0px_0px_#000] border-l-2 border-black flex flex-col animate-in slide-in-from-right duration-200">
        {/* Top Header */}
        <div className="bg-black text-white p-5 border-b-2 border-black flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-white text-black font-display font-black text-xs flex items-center justify-center border border-white">
              AI
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display text-sm font-black uppercase tracking-wider text-white">RouteWise AI</h3>
                <span className="text-[9px] font-mono font-bold bg-orange-500 text-white px-1.5 py-0.2">Gemini 3.7</span>
              </div>
              <p className="text-[10px] text-white/60 font-mono">Transit Grounded Reasoning</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 bg-white hover:bg-orange-500 text-black flex items-center justify-center border border-white transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 p-5 overflow-y-auto space-y-4 bg-[#FAFAFA]">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex gap-2.5 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {m.sender === 'ai' && (
                <div className="w-7 h-7 bg-black text-white font-mono text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5 border border-black">
                  RW
                </div>
              )}

              <div
                className={`max-w-[85%] p-3.5 text-xs font-sans leading-relaxed border-2 ${
                  m.sender === 'user'
                    ? 'bg-black text-white border-black shadow-[2px_2px_0px_#ea580c] font-medium'
                    : 'bg-white text-black border-black shadow-[3px_3px_0px_#000]'
                }`}
              >
                <div className="whitespace-pre-wrap">{m.text}</div>
                <div
                  className={`text-[9px] font-mono mt-1 text-right ${
                    m.sender === 'user' ? 'text-white/60' : 'text-black/40'
                  }`}
                >
                  {m.timestamp}
                </div>
              </div>

              {m.sender === 'user' && (
                <div className="w-7 h-7 bg-[#F4F4F4] text-black font-mono text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5 border border-black">
                  ME
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex gap-2 items-center text-xs font-mono text-black bg-white p-3 border-2 border-black shadow-[2px_2px_0px_#000] w-fit">
              <Sparkles className="w-3.5 h-3.5 text-orange-600 animate-spin" />
              <span>RouteWise AI is calculating multimodal reasoning...</span>
            </div>
          )}
        </div>

        {/* Suggested Quick Prompts */}
        <div className="p-3 border-t-2 border-black bg-white">
          <div className="text-[9px] font-mono font-black uppercase tracking-widest text-black/50 mb-1.5 flex items-center gap-1">
            <Zap className="w-3 h-3 text-orange-600" />
            <span>Suggested Inquiries:</span>
          </div>
          <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {samplePrompts.map((p, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(p)}
                className="px-2.5 py-1 bg-[#F4F4F4] hover:bg-black hover:text-white text-black text-[10px] font-mono font-bold uppercase whitespace-nowrap border border-black transition cursor-pointer"
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {/* Input Bar */}
        <div className="p-3 bg-white border-t-2 border-black flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask about fares, bus stops, routes..."
            className="flex-1 px-3 py-2.5 bg-[#FBFBFB] border-2 border-black font-sans text-xs font-bold text-black focus:bg-white transition"
          />
          <button
            onClick={() => handleSend()}
            disabled={loading || !input.trim()}
            className="w-10 h-10 bg-black hover:bg-orange-600 disabled:opacity-30 text-white flex items-center justify-center border-2 border-black shadow-[2px_2px_0px_#ea580c] transition cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
