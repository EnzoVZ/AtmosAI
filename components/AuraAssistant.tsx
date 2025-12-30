
import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, Bot, Loader2, Link as LinkIcon } from 'lucide-react';
import { ChatMessage, WeatherData } from '../types';
import { generateAuraResponse } from '../services/geminiService';

interface AuraAssistantProps {
  weatherData: WeatherData | null;
}

export const AuraAssistant: React.FC<AuraAssistantProps> = ({ weatherData }) => {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: "Olá. Eu sou a Aura. Estou conectada com inteligência avançada para planejar seu dia.",
      timestamp: new Date(),
    }
  ]);
  
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await generateAuraResponse(input, weatherData);
      
      const auraMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: response.text,
        sources: response.sources,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, auraMsg]);
    } catch (err) {
        // Fail silently in UI, error logged in service
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="glass-panel rounded-3xl p-4 h-[500px] flex flex-col w-full max-w-md mx-auto relative overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-2 mb-4 pb-4 border-b border-white/10">
        <div className="p-2 bg-white/10 rounded-full animate-pulse-slow">
           <Sparkles className="w-5 h-5 text-purple-200" />
        </div>
        <div>
            <h3 className="font-bold text-white text-lg">Aura Pro</h3>
            <p className="text-xs text-blue-100/70">Powered by Gemini 3.0</p>
        </div>
      </div>

      {/* Chat Area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-4 pr-2 mb-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[85%] p-3 rounded-2xl text-sm leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-blue-600/80 text-white rounded-br-none'
                  : 'bg-white/10 text-blue-50 rounded-bl-none border border-white/5'
              }`}
            >
              {msg.text}
            </div>
            
            {/* Sources Display */}
            {msg.sources && msg.sources.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2 max-w-[85%]">
                    {msg.sources.slice(0, 3).map((src, idx) => (
                        <a 
                            key={idx} 
                            href={src.uri} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 text-[10px] bg-white/5 hover:bg-white/10 px-2 py-1 rounded-md text-blue-200 transition-colors border border-white/5"
                        >
                            <LinkIcon className="w-3 h-3" />
                            <span className="truncate max-w-[100px]">{src.title}</span>
                        </a>
                    ))}
                </div>
            )}
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white/10 p-3 rounded-2xl rounded-bl-none flex items-center gap-2">
               <Loader2 className="w-4 h-4 text-purple-200 animate-spin" />
               <span className="text-xs text-purple-100/70">Pensando profundamente...</span>
            </div>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="relative">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Pergunte sobre clima, eventos ou locais..."
          className="glass-input w-full rounded-full py-3 pl-4 pr-12 text-white placeholder-white/40 outline-none focus:border-purple-400/50 transition-colors"
        />
        <button
          onClick={handleSend}
          disabled={isLoading}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-white/20 hover:bg-white/30 rounded-full transition-colors disabled:opacity-50"
        >
          <Send className="w-4 h-4 text-white" />
        </button>
      </div>
    </div>
  );
};
