
import React, { useEffect, useState } from 'react';
import { MapPin, Wind, Droplets, Navigation, Zap, ThermometerSun, CloudRain, Waves, CloudFog, Sun, Moon, Cloud, CloudLightning, CloudSnow, Sparkles } from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer, XAxis } from 'recharts';
import { WeatherData, WeatherType } from '../types';
import { getConditionText, WEATHER_CODES } from '../constants';
import { generateSmartSummary } from '../services/geminiService';

interface WeatherCardProps {
  data: WeatherData;
}

export const WeatherCard: React.FC<WeatherCardProps> = ({ data }) => {
  const conditionText = getConditionText(data.current.conditionCode);
  const dateStr = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
  const [smartSummary, setSmartSummary] = useState("Analisando atmosfera...");
  
  // Micro-Widgets Logic
  const showFrizzAlert = data.current.humidity > 70;
  const showMosquitoAlert = data.current.temperature > 26 && data.current.humidity > 60;
  const showUVAlert = data.daily.uvIndex > 5;
  
  // Fog Logic
  const isFoggy = [45, 48].includes(data.current.conditionCode);

  // AI Smart Summary Effect
  useEffect(() => {
    let isMounted = true;
    const fetchSummary = async () => {
        const summary = await generateSmartSummary(data);
        if (isMounted) setSmartSummary(summary);
    };
    fetchSummary();
    return () => { isMounted = false; };
  }, [data]);

  // Waveform Data with visual noise and Time Labels
  const chartData = data.minutely.map((m, i) => ({ 
      val: m.precipitation + (Math.random() * 0.05), // Minimal visual noise
      label: i === 0 ? 'Agora' : `${i * 15}m`
  }));

  const getWeatherIcon = (code: number, isDay: boolean) => {
    const type = WEATHER_CODES[code] || WeatherType.CLEAR;
    const iconProps = { className: "w-4 h-4 inline-block mr-1" };
    
    switch (type) {
        case WeatherType.CLEAR: 
            return isDay ? <Sun {...iconProps} /> : <Moon {...iconProps} />;
        case WeatherType.CLOUDY: 
            return <Cloud {...iconProps} />;
        case WeatherType.RAIN: 
            return <CloudRain {...iconProps} />;
        case WeatherType.STORM: 
            return <CloudLightning {...iconProps} />;
        case WeatherType.SNOW: 
            return <CloudSnow {...iconProps} />;
        case WeatherType.FOG: 
            return <CloudFog {...iconProps} />;
        default: 
            return <Sun {...iconProps} />;
    }
  };

  return (
    <div className="w-full max-w-md mx-auto text-white mb-4 pt-8 px-2 relative z-20">
      
      {/* Date & Location */}
      <div className="text-center mb-6">
          <div className="inline-flex items-center gap-1.5 bg-white/10 backdrop-blur-md px-3 py-1 rounded-full border border-white/5 shadow-lg">
             <MapPin className="w-3 h-3 text-white/80" />
             <span className="text-xs font-medium tracking-wide text-white/90">{data.location}</span>
          </div>
          <div className="text-white/40 text-[10px] uppercase tracking-widest mt-2 font-medium">{dateStr}</div>
      </div>

      {/* Main Temperature Section */}
      <div className="flex flex-col items-center justify-center relative">
        
        {/* Chips / Micro-Widgets floating */}
        <div className="absolute -right-2 top-4 flex flex-col gap-2 animate-[fadeIn_1s_ease-out]">
            {showFrizzAlert && (
                <div className="bg-orange-500/20 backdrop-blur-md p-2 rounded-full border border-orange-500/30 shadow-lg shadow-orange-900/20" title="Alerta de Frizz">
                    <Waves className="w-4 h-4 text-orange-200" />
                </div>
            )}
            {showUVAlert && (
                <div className="bg-purple-500/20 backdrop-blur-md p-2 rounded-full border border-purple-500/30 shadow-lg shadow-purple-900/20 animate-pulse-slow" title="UV Alto">
                    <ThermometerSun className="w-4 h-4 text-purple-200" />
                </div>
            )}
            {showMosquitoAlert && (
                <div className="bg-red-500/20 backdrop-blur-md p-2 rounded-full border border-red-500/30 shadow-lg shadow-red-900/20" title="Atividade de Mosquitos">
                    <div className="w-4 h-4 text-red-200 text-[10px] font-bold flex items-center justify-center">🦟</div>
                </div>
            )}
        </div>

        {/* Big Number */}
        <div className="text-[7.5rem] font-light leading-none tracking-tighter text-white drop-shadow-2xl relative z-10">
          {data.current.temperature}°
        </div>
        
        {/* Real Feel, Condition & UV */}
        <div className="text-sm font-medium text-white/90 mt-[-0.5rem] mb-2 bg-black/20 px-4 py-1.5 rounded-full backdrop-blur-sm flex items-center gap-2 border border-white/5">
            <span>Sensação {data.current.apparentTemperature}°</span>
            <span className="text-white/20">|</span>
            <span className="flex items-center">
                {getWeatherIcon(data.current.conditionCode, data.current.isDay)}
                {conditionText}
            </span>
            <span className="text-white/20">|</span>
            <span className="text-blue-200">UV {data.daily.uvIndex.toFixed(0)}</span>
        </div>
        
        {/* Fog Alert Banner */}
        {isFoggy && (
            <div className="w-full max-w-[280px] bg-gray-400/20 backdrop-blur-md border border-white/10 p-2 rounded-xl flex items-center gap-3 justify-center mb-1 animate-pulse-slow">
                <CloudFog className="w-5 h-5 text-gray-200" />
                <span className="text-xs font-semibold text-gray-100">Visibilidade Reduzida. Cuidado.</span>
            </div>
        )}

        {/* Smart Summary Pill - AI Powered */}
        {!isFoggy && (
            <div className="px-4 py-2 rounded-xl mt-1 flex items-center gap-2 bg-blue-100/10 border border-blue-200/20 backdrop-blur-md shadow-lg transition-all duration-500">
                <Sparkles className="w-3 h-3 text-blue-200 animate-pulse" />
                <span className="text-xs text-blue-50 font-semibold tracking-wide">{smartSummary}</span>
            </div>
        )}
      </div>

      {/* Minutely Waveform Graph */}
      <div className="h-24 w-full mt-6 opacity-90 relative">
         <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="precipGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#fff" stopOpacity={0.6}/>
                  <stop offset="95%" stopColor="#fff" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis 
                dataKey="label" 
                interval={0} 
                tick={{fontSize: 10, fill: 'rgba(255,255,255,0.5)'}} 
                axisLine={false} 
                tickLine={false} 
                dy={5}
              />
              <Area 
                type="monotone" 
                dataKey="val" 
                stroke="#fff" 
                strokeWidth={2}
                fill="url(#precipGradient)"
                isAnimationActive={true}
                animationDuration={1500}
              />
            </AreaChart>
         </ResponsiveContainer>
      </div>

      {/* Glass Stats Card with Swipe Handle */}
      <div className="mt-2 glass-panel rounded-3xl p-0 bg-white/5 border-white/10 backdrop-blur-xl shadow-2xl relative overflow-hidden">
        {/* Swipe Handle */}
        <div className="absolute top-3 left-1/2 -translate-x-1/2 w-12 h-1 bg-white/20 rounded-full" />
        
        <div className="flex justify-between items-center p-6 pt-8">
            <div className="flex flex-col items-center gap-1">
            <Wind className="w-5 h-5 text-white/70 mb-1" />
            <span className="font-semibold text-lg">{data.current.windSpeed}</span>
            <span className="text-[9px] text-white/40 uppercase tracking-wider">km/h Vento</span>
            </div>
            
            <div className="w-px h-12 bg-gradient-to-b from-transparent via-white/10 to-transparent" />
            
            <div className="flex flex-col items-center gap-1">
            <Droplets className="w-5 h-5 text-white/70 mb-1" />
            <span className="font-semibold text-lg">{data.current.humidity}%</span>
            <span className="text-[9px] text-white/40 uppercase tracking-wider">Umidade</span>
            </div>
            
            <div className="w-px h-12 bg-gradient-to-b from-transparent via-white/10 to-transparent" />
            
            <div className="flex flex-col items-center gap-1">
            <Navigation className="w-5 h-5 text-white/70 mb-1 rotate-45" />
            <span className="font-semibold text-lg">{data.current.pressure}</span>
            <span className="text-[9px] text-white/40 uppercase tracking-wider">hPa Pressão</span>
            </div>
        </div>
      </div>
    </div>
  );
};
