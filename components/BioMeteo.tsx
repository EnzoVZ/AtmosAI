
import React, { useMemo } from 'react';
import { Activity, Sun, Droplets, Brain, AlertCircle, CheckCircle2 } from 'lucide-react';
import { WeatherData, BioMetric, UserSettings } from '../types';
import { BIO_METEO_THRESHOLDS } from '../constants';

interface BioMeteoProps {
  data: WeatherData;
  settings?: UserSettings;
}

export const BioMeteo: React.FC<BioMeteoProps> = ({ data, settings }) => {
  
  const getSkinAdvice = (uv: number, skinType: number | null | undefined) => {
      if (!skinType) return "Configure tom de pele";
      
      if (uv <= 2) return "FPS Opcional";
      
      if (skinType <= 2) {
          if (uv >= 6) return "FPS 50+ Essencial";
          return "FPS 30+ Recomendado";
      } else if (skinType <= 4) {
           if (uv >= 6) return "FPS 30+ Essencial";
           return "FPS 15+ Recomendado";
      } else {
           if (uv >= 8) return "FPS 15+ Recomendado";
           return "Proteção Alta";
      }
  };

  const metrics: BioMetric[] = useMemo(() => {
    const pressure = data.current.pressure;
    const migraineStatus = Math.abs(1013 - pressure) > 8 ? 'bad' : Math.abs(1013 - pressure) > 4 ? 'moderate' : 'good';
    
    const uv = data.daily.uvIndex;
    const uvStatus = uv > BIO_METEO_THRESHOLDS.uv.high ? 'bad' : uv > BIO_METEO_THRESHOLDS.uv.moderate ? 'moderate' : 'good';

    const humidity = data.current.humidity;
    const skinStatus = humidity < 30 ? 'bad' : humidity > 70 ? 'moderate' : 'good'; 
    const jointStatus = humidity > 80 || (humidity > 70 && data.current.temperature < 20) ? 'moderate' : 'good';

    const skinAdvice = getSkinAdvice(uv, settings?.skinType);

    const rawMetrics: BioMetric[] = [
      {
        label: "Risco Enxaqueca",
        value: migraineStatus === 'good' ? 'Baixo' : 'Elevado',
        status: migraineStatus,
        description: `${pressure} hPa`,
        iconName: 'Brain'
      },
      {
        label: "Saúde da Pele",
        value: `UV ${uv.toFixed(0)}`,
        status: uvStatus,
        description: skinAdvice,
        iconName: 'Sun'
      },
      {
        label: "Articulações",
        value: jointStatus === 'moderate' ? 'Atenção' : 'Bem-estar',
        status: jointStatus,
        description: `${humidity}% Hum`,
        iconName: 'Activity'
      },
      {
        label: "Hidratação",
        value: data.current.temperature > 25 ? 'Beber Mais' : 'Normal',
        status: data.current.temperature > 25 ? 'moderate' : 'good',
        description: `${data.current.temperature}°C`,
        iconName: 'Droplets'
      }
    ];

    // Dynamic Sorting: Riskier items ('bad' > 'moderate' > 'good') appear first
    return rawMetrics.sort((a, b) => {
        const priority = { 'bad': 3, 'moderate': 2, 'good': 1 };
        return priority[b.status] - priority[a.status];
    });

  }, [data, settings]);

  const getIcon = (name: string) => {
    switch(name) {
      case 'Brain': return <Brain className="w-5 h-5" />;
      case 'Sun': return <Sun className="w-5 h-5" />;
      case 'Activity': return <Activity className="w-5 h-5" />;
      case 'Droplets': return <Droplets className="w-5 h-5" />;
      default: return <Activity className="w-5 h-5" />;
    }
  };

  const getStatusColor = (status: 'good' | 'moderate' | 'bad', type: 'bg' | 'text' | 'border' | 'ring') => {
      if (status === 'bad') {
          if (type === 'bg') return 'bg-red-500/20';
          if (type === 'text') return 'text-red-200';
          if (type === 'border') return 'border-red-500/30';
          if (type === 'ring') return 'ring-red-500/40';
      } else if (status === 'moderate') {
          if (type === 'bg') return 'bg-yellow-500/20';
          if (type === 'text') return 'text-yellow-200';
          if (type === 'border') return 'border-yellow-500/30';
          if (type === 'ring') return 'ring-yellow-500/40';
      } else {
          if (type === 'bg') return 'bg-emerald-500/20';
          if (type === 'text') return 'text-emerald-200';
          if (type === 'border') return 'border-emerald-500/30';
          if (type === 'ring') return 'ring-emerald-500/40';
      }
      return '';
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="flex items-center justify-between px-2 mb-2">
         <h3 className="text-white font-semibold text-sm">Bio-Monitor</h3>
         <span className="text-xs text-white/40">Deslize &rarr;</span>
      </div>
      
      {/* Horizontal Carousel Container */}
      <div className="flex gap-3 overflow-x-auto pb-4 snap-x px-2 hide-scrollbar">
        {metrics.map((metric, idx) => (
          <div 
            key={idx} 
            className={`glass-panel min-w-[150px] snap-center p-4 rounded-2xl flex flex-col justify-between relative overflow-hidden group transition-all border ${getStatusColor(metric.status, 'border')}`}
          >
            {/* Status Glow Background */}
            <div className={`absolute top-0 right-0 w-20 h-20 bg-gradient-to-br rounded-full blur-2xl -mr-10 -mt-10 transition-all duration-700 opacity-40 group-hover:scale-150
              ${metric.status === 'bad' ? 'from-red-500 to-pink-600' : 
                metric.status === 'moderate' ? 'from-yellow-400 to-orange-500' : 'from-emerald-400 to-green-500'}`} 
            />
            
            <div className="flex justify-between items-start mb-3 z-10">
               <div className={`p-2 rounded-full backdrop-blur-sm ${getStatusColor(metric.status, 'bg')} ${getStatusColor(metric.status, 'text')}`}>
                  {getIcon(metric.iconName)}
               </div>
               
               {metric.status === 'bad' && (
                   <AlertCircle className="w-4 h-4 text-red-300 animate-pulse" />
               )}
               {metric.status === 'good' && (
                   <CheckCircle2 className="w-4 h-4 text-emerald-300/50" />
               )}
            </div>
            
            <div className="z-10">
              <span className="text-white/60 text-[10px] font-bold uppercase tracking-wider block mb-0.5">{metric.label}</span>
              <div className={`font-bold text-lg leading-tight mb-1 ${getStatusColor(metric.status, 'text')}`}>
                  {metric.value}
              </div>
              <div className={`text-[11px] font-medium truncate ${metric.label === 'Saúde da Pele' && !settings?.skinType ? 'text-blue-300 underline decoration-dotted cursor-pointer' : 'text-white/50'}`}>
                  {metric.description}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
