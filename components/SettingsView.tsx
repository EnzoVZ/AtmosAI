
import React, { useState, useRef } from 'react';
import { Camera, Bell, Shield, User, Check, X, Loader2, Sparkles, Scan } from 'lucide-react';
import { UserSettings, FitzpatrickType } from '../types';
import { analyzeSkinTone } from '../services/geminiService';

interface SettingsViewProps {
  settings: UserSettings;
  onUpdate: (newSettings: UserSettings) => void;
}

const FITZPATRICK_INFO = {
  1: { label: "Tipo I", desc: "Pele muito clara. Queima sempre, nunca bronzeia." },
  2: { label: "Tipo II", desc: "Pele clara. Queima facilmente, bronzeia muito pouco." },
  3: { label: "Tipo III", desc: "Morena clara. Queima moderadamente, bronzeia gradual." },
  4: { label: "Tipo IV", desc: "Morena moderada. Queima pouco, bronzeia fácil." },
  5: { label: "Tipo V", desc: "Morena escura. Raramente queima, bronzeia muito." },
  6: { label: "Tipo VI", desc: "Pele negra. Nunca queima, profundamente pigmentada." },
};

export const SettingsView: React.FC<SettingsViewProps> = ({ settings, onUpdate }) => {
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const toggleNotification = (key: keyof UserSettings['notifications']) => {
    onUpdate({
      ...settings,
      notifications: {
        ...settings.notifications,
        [key]: !settings.notifications[key]
      }
    });
  };

  const setSkinType = (type: FitzpatrickType) => {
    onUpdate({ ...settings, skinType: type });
  };

  const startCamera = async () => {
    setIsCameraOpen(true);
    try {
      // Request back camera (environment) by default for wrist scanning, but allow fallback
      const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { facingMode: "environment" } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Camera access denied", err);
      setIsCameraOpen(false);
      alert("Permissão de câmera necessária para análise.");
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
    }
    setIsCameraOpen(false);
  };

  const captureAndAnalyze = async () => {
    if (!videoRef.current || !canvasRef.current) return;

    setIsAnalyzing(true);
    
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const imageBase64 = canvas.toDataURL('image/jpeg');
      
      const result = await analyzeSkinTone(imageBase64);
      
      if (result) {
        setSkinType(result as FitzpatrickType);
        stopCamera();
      } else {
        alert("Não foi possível identificar o tom de pele. Certifique-se de que seu pulso esteja bem iluminado.");
      }
    }
    setIsAnalyzing(false);
  };

  return (
    <div className="w-full max-w-md mx-auto pb-8 animate-[fadeIn_0.5s_ease-out]">
      
      <div className="mb-6 text-center">
        <h2 className="text-2xl font-bold text-white mb-1">Configurações</h2>
        <p className="text-white/60 text-sm">Personalize sua experiência AtmosAI.</p>
      </div>

      {/* Skin Type Section */}
      <section className="mb-8">
        <div className="flex items-center gap-2 mb-4 px-2">
           <User className="w-5 h-5 text-blue-300" />
           <h3 className="text-white font-semibold">Perfil Bio-Meteo</h3>
        </div>
        
        <div className="glass-panel rounded-3xl p-5">
          <div className="flex justify-between items-center mb-4">
            <p className="text-sm text-white/80">Escala Fitzpatrick</p>
            <button 
              onClick={startCamera}
              className="flex items-center gap-2 text-xs bg-blue-600 hover:bg-blue-500 text-white px-3 py-1.5 rounded-full transition-colors"
            >
              <Scan className="w-3 h-3" />
              <span className="font-medium">Escanear Pulso</span>
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {([1, 2, 3, 4, 5, 6] as const).map((type) => (
              <button
                key={type}
                onClick={() => setSkinType(type)}
                className={`relative p-2 rounded-xl border transition-all flex flex-col items-center gap-1 ${
                  settings.skinType === type 
                    ? 'bg-white/20 border-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.3)]' 
                    : 'bg-white/5 border-transparent hover:bg-white/10'
                }`}
              >
                <div className={`w-6 h-6 rounded-full border border-white/20 shadow-inner`} style={{
                    backgroundColor: type === 1 ? '#fdecda' : 
                                     type === 2 ? '#fbd8b6' : 
                                     type === 3 ? '#dcb896' : 
                                     type === 4 ? '#b88d67' : 
                                     type === 5 ? '#8b5e3c' : '#523626'
                }} />
                <span className="text-[10px] text-white font-medium">{FITZPATRICK_INFO[type].label}</span>
                {settings.skinType === type && (
                    <div className="absolute -top-1 -right-1 bg-blue-500 rounded-full p-0.5">
                        <Check className="w-2 h-2 text-white" />
                    </div>
                )}
              </button>
            ))}
          </div>
          
          {settings.skinType && (
            <div className="mt-4 p-3 bg-white/5 rounded-xl border border-white/10">
                <p className="text-xs text-white/90 font-medium">{FITZPATRICK_INFO[settings.skinType].label}</p>
                <p className="text-[10px] text-white/50 mt-1">{FITZPATRICK_INFO[settings.skinType].desc}</p>
            </div>
          )}
        </div>
      </section>

      {/* Notifications Section */}
      <section className="mb-8">
        <div className="flex items-center gap-2 mb-4 px-2">
           <Bell className="w-5 h-5 text-blue-300" />
           <h3 className="text-white font-semibold">Notificações Inteligentes</h3>
        </div>

        <div className="glass-panel rounded-3xl overflow-hidden">
           <div className="p-4 border-b border-white/5 flex items-center justify-between">
               <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-500/20 rounded-full"><Sparkles className="w-4 h-4 text-blue-200" /></div>
                  <div>
                    <p className="text-sm text-white">Resumo Diário da Aura</p>
                    <p className="text-[10px] text-white/50">Dicas de estilo e clima às 07:00</p>
                  </div>
               </div>
               <button onClick={() => toggleNotification('daily')} className={`w-10 h-6 rounded-full transition-colors relative ${settings.notifications.daily ? 'bg-green-500' : 'bg-white/20'}`}>
                  <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${settings.notifications.daily ? 'left-5' : 'left-1'}`} />
               </button>
           </div>

           <div className="p-4 border-b border-white/5 flex items-center justify-between">
               <div className="flex items-center gap-3">
                  <div className="p-2 bg-red-500/20 rounded-full"><Shield className="w-4 h-4 text-red-200" /></div>
                  <div>
                    <p className="text-sm text-white">Alertas Severos</p>
                    <p className="text-[10px] text-white/50">Tempestades, furacões e riscos</p>
                  </div>
               </div>
               <button onClick={() => toggleNotification('severe')} className={`w-10 h-6 rounded-full transition-colors relative ${settings.notifications.severe ? 'bg-green-500' : 'bg-white/20'}`}>
                  <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${settings.notifications.severe ? 'left-5' : 'left-1'}`} />
               </button>
           </div>

           <div className="p-4 flex items-center justify-between">
               <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-500/20 rounded-full"><User className="w-4 h-4 text-blue-200" /></div>
                  <div>
                    <p className="text-sm text-white">Saúde & Bem-estar</p>
                    <p className="text-[10px] text-white/50">UV alto, risco de enxaqueca</p>
                  </div>
               </div>
               <button onClick={() => toggleNotification('health')} className={`w-10 h-6 rounded-full transition-colors relative ${settings.notifications.health ? 'bg-green-500' : 'bg-white/20'}`}>
                  <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${settings.notifications.health ? 'left-5' : 'left-1'}`} />
               </button>
           </div>
        </div>
      </section>

      <div className="text-center">
         <p className="text-xs text-white/30">Versão 2.0.5 (Beta)</p>
      </div>

      {/* Full Screen Camera Interface */}
      {isCameraOpen && (
        <div className="fixed inset-0 z-50 bg-black animate-[fadeIn_0.3s_ease-out]">
            {/* Video Feed */}
            <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                className="absolute inset-0 w-full h-full object-cover" 
            />
            <canvas ref={canvasRef} className="hidden" />
            
            {/* Camera UI Overlay */}
            <div className="absolute inset-0 flex flex-col justify-between p-6 z-10 bg-gradient-to-b from-black/40 via-transparent to-black/60">
                
                {/* Top Bar */}
                <div className="flex justify-between items-center">
                    <div className="bg-black/30 backdrop-blur-md px-3 py-1 rounded-full border border-white/10">
                        <span className="text-xs text-white font-medium flex items-center gap-1">
                            <Shield className="w-3 h-3" /> Modo Privacidade
                        </span>
                    </div>
                    <button onClick={stopCamera} className="p-3 bg-white/10 backdrop-blur-md rounded-full text-white hover:bg-white/20 transition-colors">
                        <X className="w-6 h-6" />
                    </button>
                </div>
                
                {/* Center Guide */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-4 w-full">
                    <div className="w-64 h-64 rounded-full border-2 border-white/30 relative shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden">
                        <div className="absolute inset-0 border-[4px] border-t-white/80 border-r-transparent border-b-white/80 border-l-transparent rounded-full animate-pulse-slow opacity-50"></div>
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-60 h-60 rounded-full border border-white/10"></div>
                    </div>
                    <div className="bg-black/40 backdrop-blur-xl px-6 py-3 rounded-2xl border border-white/10 text-center max-w-xs">
                        <p className="text-white font-bold text-sm mb-1">Posicione seu Pulso</p>
                        <p className="text-white/70 text-xs">
                            Para sua privacidade, não escaneie seu rosto. A parte interna do pulso oferece a leitura mais precisa.
                        </p>
                    </div>
                </div>
                
                {/* Bottom Controls */}
                <div className="flex justify-center pb-8">
                    <button 
                        onClick={captureAndAnalyze} 
                        disabled={isAnalyzing}
                        className="group relative"
                    >
                        <div className="w-20 h-20 rounded-full border-4 border-white/30 flex items-center justify-center transition-all group-active:scale-90">
                            <div className="w-16 h-16 bg-white rounded-full shadow-[0_0_20px_rgba(255,255,255,0.4)] flex items-center justify-center">
                                {isAnalyzing ? (
                                    <Loader2 className="w-8 h-8 text-slate-900 animate-spin" />
                                ) : (
                                    <div className="w-4 h-4 bg-slate-300 rounded-sm opacity-0 group-hover:opacity-100 transition-opacity" />
                                )}
                            </div>
                        </div>
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};
