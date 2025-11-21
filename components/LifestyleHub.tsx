
import React, { useState, useRef } from 'react';
import { PawPrint, Star, Volume2, VolumeX, ThumbsUp, ThumbsDown, Droplets, Navigation, Smile, Footprints, Sun } from 'lucide-react';
import { WeatherData } from '../types';
import { calculateLifestyleMetrics } from '../services/weatherService';

interface LifestyleHubProps {
  data: WeatherData;
}

export const LifestyleHub: React.FC<LifestyleHubProps> = ({ data }) => {
  const metrics = calculateLifestyleMetrics(data);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioContext, setAudioContext] = useState<AudioContext | null>(null);
  const oscillatorRef = useRef<any>(null);
  
  // Crowdsourcing State
  const [vote, setVote] = useState<'yes' | 'no' | null>(null);
  const [communityAgrees, setCommunityAgrees] = useState(88); // Fake starting data

  // Determine time for Smart Route visualization
  const hour = new Date().getHours();
  const isMorning = hour < 12; // Morning: Sun East, Shade West. Afternoon: Sun West, Shade East.

  // Soundscape Logic (Web Audio API)
  const toggleSoundscape = () => {
    if (isPlaying) {
        if (audioContext) audioContext.close();
        setIsPlaying(false);
        setAudioContext(null);
    } else {
        const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
        
        // Create noise buffer (Brown Noise for Rain/Focus)
        const bufferSize = ctx.sampleRate * 2; // 2 seconds buffer
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const output = buffer.getChannelData(0);
        let lastOut = 0;
        for (let i = 0; i < bufferSize; i++) {
            const white = Math.random() * 2 - 1;
            output[i] = (lastOut + (0.02 * white)) / 1.02;
            lastOut = output[i];
            output[i] *= 3.5; // Compensate for gain
        }

        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        noise.loop = true;
        
        // Lowpass filter to make it "Lo-Fi" or "Rainy"
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 400; // Deep rumble

        const gain = ctx.createGain();
        gain.gain.value = 0.15;

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        
        noise.start();
        oscillatorRef.current = noise;
        setAudioContext(ctx);
        setIsPlaying(true);
    }
  };

  const handleVote = (v: 'yes' | 'no') => {
      setVote(v);
      // Simulate community update
      setTimeout(() => {
          if (v === 'yes') setCommunityAgrees(prev => Math.min(100, prev + 1));
          else setCommunityAgrees(prev => Math.max(0, prev - 5));
      }, 500);
  };

  return (
    <div className="w-full max-w-md mx-auto space-y-4 pb-8 animate-[fadeIn_0.5s_ease-out]">
        
        {/* Petrichor Alert */}
        {metrics.petrichor && (
            <div className="glass-panel p-4 rounded-2xl bg-emerald-900/30 border-emerald-500/30 flex items-center gap-3 animate-pulse-slow">
                <Droplets className="w-6 h-6 text-emerald-300" />
                <div>
                    <h3 className="text-white font-bold text-sm">Alerta de Petrichor</h3>
                    <p className="text-emerald-100/70 text-xs">Aquele cheiro de terra molhada está no ar.</p>
                </div>
            </div>
        )}

        {/* Soundscape Generator */}
        <div className="glass-panel p-5 rounded-3xl relative overflow-hidden group">
             <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 group-hover:opacity-100 transition-opacity" />
             <div className="relative z-10 flex justify-between items-center">
                <div>
                    <h3 className="text-white font-bold flex items-center gap-2">
                        <Volume2 className="w-4 h-4" /> Soundscape Gerativo
                    </h3>
                    <p className="text-white/50 text-xs mt-1">Ruído Marrom • Foco & Sono</p>
                </div>
                <button 
                    onClick={toggleSoundscape}
                    className={`p-3 rounded-full transition-all ${isPlaying ? 'bg-blue-500 animate-pulse text-white' : 'bg-white/10 text-white hover:bg-white/20'}`}
                >
                    {isPlaying ? <Volume2 className="w-6 h-6" /> : <VolumeX className="w-6 h-6" />}
                </button>
             </div>
             {isPlaying && (
                 <div className="flex items-end justify-center gap-1 h-8 mt-4">
                     {[...Array(8)].map((_, i) => (
                         <div key={i} className="w-1 bg-blue-400 rounded-full animate-[bounce_1s_infinite]" style={{ height: `${Math.random() * 100}%`, animationDelay: `${i * 0.1}s` }} />
                     ))}
                 </div>
             )}
        </div>

        <div className="grid grid-cols-2 gap-3">
            {/* Pet Friendly / Paw Test */}
            <div className={`glass-panel p-4 rounded-3xl border-b-4 ${metrics.pawScore.status === 'danger' ? 'border-red-500' : metrics.pawScore.status === 'caution' ? 'border-yellow-500' : 'border-green-500'}`}>
                <div className="flex items-center justify-between mb-2">
                    <PawPrint className={`w-6 h-6 ${metrics.pawScore.status === 'danger' ? 'text-red-300' : 'text-white'}`} />
                    <span className="text-[10px] uppercase font-bold text-white/50">Teste da Pata</span>
                </div>
                <h4 className="text-white font-bold text-lg">{metrics.pawScore.asphaltTemp.toFixed(0)}°C <span className="text-xs font-normal opacity-60">Asfalto</span></h4>
                <p className={`text-xs mt-1 leading-tight ${metrics.pawScore.status === 'danger' ? 'text-red-200 font-bold' : 'text-white/70'}`}>
                    {metrics.pawScore.message}
                </p>
            </div>

            {/* Golden Hour */}
            <div className="glass-panel p-4 rounded-3xl bg-gradient-to-br from-orange-500/20 to-yellow-500/5">
                <div className="flex items-center justify-between mb-2">
                    <Sun className="w-6 h-6 text-orange-200" />
                    <span className="text-[10px] uppercase font-bold text-orange-100/50">Golden Hour</span>
                </div>
                <h4 className="text-white font-bold text-lg">{metrics.goldenHour.time}</h4>
                <div className="flex items-center gap-1 mt-1">
                    <span className="text-xs text-white/70">Qualidade:</span>
                    <div className="flex">
                        {[...Array(5)].map((_, i) => (
                            <div key={i} className={`w-1.5 h-1.5 rounded-full mx-[1px] ${i < (metrics.goldenHour.qualityScore / 2) ? 'bg-orange-400' : 'bg-white/10'}`} />
                        ))}
                    </div>
                </div>
            </div>
        </div>

        {/* Stargazing & Moon */}
        {!data.current.isDay && (
             <div className="glass-panel p-4 rounded-3xl flex items-center justify-between bg-slate-900/40">
                 <div className="flex items-center gap-3">
                     <div className="p-2 bg-indigo-500/20 rounded-full">
                         <Star className="w-5 h-5 text-indigo-300" />
                     </div>
                     <div>
                         <h4 className="text-white font-bold text-sm">Observação Estelar</h4>
                         <p className="text-white/50 text-xs">{metrics.stargazing.message}</p>
                     </div>
                 </div>
                 <div className="text-right">
                    <span className={`text-xs px-2 py-1 rounded-md ${metrics.stargazing.visibility === 'excellent' ? 'bg-green-500/20 text-green-300' : 'bg-white/10 text-white/50'}`}>
                        {metrics.stargazing.visibility === 'excellent' ? 'Excelente' : metrics.stargazing.visibility === 'good' ? 'Boa' : 'Ruim'}
                    </span>
                 </div>
             </div>
        )}

        {/* Smart Commute (Shadow Side) - Visual Enhanced */}
        {data.current.isDay && (
            <div className="glass-panel p-5 rounded-3xl relative overflow-hidden">
                <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-yellow-500/20 rounded-full">
                        <Navigation className="w-5 h-5 text-yellow-200" />
                    </div>
                    <div>
                        <h4 className="text-white font-bold text-sm">Rota Inteligente</h4>
                        <p className="text-white/50 text-xs">Planejamento de Sombra</p>
                    </div>
                </div>

                <div className="flex items-center justify-between bg-black/20 rounded-xl p-4 relative border border-white/5">
                     {/* Visual Representation */}
                     <div className="absolute inset-x-0 bottom-0 h-1/2 bg-white/5 rounded-b-xl pointer-events-none" /> {/* Road Surface */}
                     <div className="absolute inset-x-1/2 w-[2px] top-2 bottom-2 bg-white/10 border-l border-dashed border-white/20" /> {/* Road Divider */}

                     {/* Left Side (West) */}
                     <div className={`flex flex-col items-center gap-2 z-10 w-1/2 transition-all duration-500 ${isMorning ? 'opacity-100 scale-105' : 'opacity-40 grayscale blur-[1px]'}`}>
                         {isMorning ? (
                             <>
                                <span className="text-[10px] text-emerald-300 font-bold bg-emerald-900/50 px-2 py-0.5 rounded-full shadow-lg">Lado da Sombra</span>
                                <Footprints className="w-6 h-6 text-emerald-200 animate-pulse" />
                             </>
                         ) : (
                             <>
                                <Sun className="w-8 h-8 text-yellow-400 animate-spin-slow" />
                                <span className="text-[10px] text-yellow-200/50 font-medium">Sol Direto</span>
                             </>
                         )}
                         <span className="text-[10px] text-white/30 font-bold uppercase tracking-widest">Oeste</span>
                     </div>

                     {/* Right Side (East) */}
                     <div className={`flex flex-col items-center gap-2 z-10 w-1/2 transition-all duration-500 ${!isMorning ? 'opacity-100 scale-105' : 'opacity-40 grayscale blur-[1px]'}`}>
                         {!isMorning ? (
                             <>
                                <span className="text-[10px] text-emerald-300 font-bold bg-emerald-900/50 px-2 py-0.5 rounded-full shadow-lg">Lado da Sombra</span>
                                <Footprints className="w-6 h-6 text-emerald-200 animate-pulse" />
                             </>
                         ) : (
                             <>
                                <Sun className="w-8 h-8 text-yellow-400 animate-spin-slow" />
                                <span className="text-[10px] text-yellow-200/50 font-medium">Sol Direto</span>
                             </>
                         )}
                         <span className="text-[10px] text-white/30 font-bold uppercase tracking-widest">Leste</span>
                     </div>
                </div>
                
                <p className="text-center text-xs text-white/70 mt-3 font-medium">
                    {metrics.shadowSide}
                </p>
            </div>
        )}

        {/* Mood Tracker (SAD) */}
        {data.current.cloudCover !== undefined && data.current.cloudCover > 80 && (
             <div className="glass-panel p-4 rounded-3xl flex items-center gap-3 border border-blue-400/20">
                 <Smile className="w-8 h-8 text-blue-200 opacity-80" />
                 <div>
                     <h4 className="text-white font-bold text-sm">Dica de Humor</h4>
                     <p className="text-white/60 text-xs leading-relaxed">
                         Céu cinza há muito tempo? Tente usar lâmpadas de luz quente ou faça uma pausa para café em local iluminado.
                     </p>
                 </div>
             </div>
        )}

        {/* Crowdsourcing */}
        <div className="glass-panel p-5 rounded-3xl text-center">
            <h3 className="text-white font-bold text-sm mb-1">É verdade mesmo?</h3>
            <p className="text-white/50 text-xs mb-4">O radar diz: <span className="text-white">{data.current.conditionCode === 0 ? 'Céu Limpo' : 'Chuva/Nublado'}</span>. Confere?</p>
            
            <div className="flex justify-center gap-4">
                <button 
                    onClick={() => handleVote('yes')}
                    className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all ${vote === 'yes' ? 'bg-green-500 text-white' : 'bg-white/10 text-white hover:bg-white/20'}`}
                >
                    <ThumbsUp className="w-4 h-4" /> Sim
                </button>
                <button 
                    onClick={() => handleVote('no')}
                     className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all ${vote === 'no' ? 'bg-red-500 text-white' : 'bg-white/10 text-white hover:bg-white/20'}`}
                >
                    <ThumbsDown className="w-4 h-4" /> Não
                </button>
            </div>
            <p className="text-[10px] text-white/30 mt-3">{communityAgrees}% da comunidade concorda com o radar.</p>
        </div>

    </div>
  );
};
