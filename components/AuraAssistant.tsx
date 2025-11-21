import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, Bot, Loader2 } from 'lucide-react';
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
      text: "Olá. Eu sou a Aura. Como posso ajudar você a planejar o seu dia com base nos elementos?",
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
      const responseText = await generateAuraResponse(input, weatherData);
      
      const auraMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: responseText,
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
        <div className="p-2 bg-white/10 rounded-full">
           <Sparkles className="w-5 h-5 text-yellow-200" />
        </div>
        <div>
            <h3 className="font-bold text-white text-lg">Aura</h3>
            <p className="text-xs text-blue-100/70">AI Planejador de Estilo de Vida</p>
        </div>
      </div>

      {/* Chat Area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-4 pr-2 mb-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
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
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white/10 p-3 rounded-2xl rounded-bl-none flex items-center gap-2">
               <Loader2 className="w-4 h-4 text-white animate-spin" />
               <span className="text-xs text-white/70">Consultando sensores...</span>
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
          placeholder="Pergunte à Aura..."
          className="glass-input w-full rounded-full py-3 pl-4 pr-12 text-white placeholder-white/40 outline-none focus:border-blue-400/50 transition-colors"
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