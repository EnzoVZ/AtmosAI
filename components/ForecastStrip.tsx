
import React from 'react';
import { AreaChart, Area, Tooltip, ResponsiveContainer, XAxis } from 'recharts';
import { WeatherData } from '../types';

interface ForecastStripProps {
  data: WeatherData;
}

export const ForecastStrip: React.FC<ForecastStripProps> = ({ data }) => {
  const chartData = data.hourly.slice(0, 12).map(h => ({
    time: new Date(h.time).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    temp: Math.round(h.temp),
    precip: h.precipProb
  }));

  return (
    <div className="w-full max-w-md mx-auto mt-8">
      <div className="flex justify-between items-end mb-4 px-2">
        <h3 className="text-white font-semibold text-lg">Linha do Tempo Hiperlocal</h3>
        <span className="text-xs text-white/50">Próx. 12 Horas</span>
      </div>

      <div className="glass-panel rounded-3xl p-4 h-48 relative">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#fff" stopOpacity={0.4}/>
                <stop offset="95%" stopColor="#fff" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <XAxis 
                dataKey="time" 
                stroke="rgba(255,255,255,0.3)" 
                tick={{fill: 'rgba(255,255,255,0.6)', fontSize: 10}}
                tickLine={false}
                axisLine={false}
            />
            <Tooltip 
                contentStyle={{ backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', border: 'none', borderRadius: '12px', color: '#fff' }}
                itemStyle={{ color: '#fff' }}
                formatter={(value: number) => [`${value}°C`, 'Temperatura']}
            />
            <Area 
                type="monotone" 
                dataKey="temp" 
                stroke="#fff" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorTemp)" 
            />
          </AreaChart>
        </ResponsiveContainer>
        
        <div className="absolute top-4 right-4 px-3 py-1 bg-white/10 rounded-full text-xs text-white border border-white/10">
            Monitor de Precipitação
        </div>
      </div>
    </div>
  );
};
