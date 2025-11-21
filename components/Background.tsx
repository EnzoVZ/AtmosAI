
import React, { useEffect, useState } from 'react';
import { WeatherType } from '../types';
import { WEATHER_CODES } from '../constants';

interface BackgroundProps {
  weatherCode: number;
  isDay: boolean;
  children: React.ReactNode;
}

export const Background: React.FC<BackgroundProps> = ({ weatherCode, isDay, children }) => {
  const type = WEATHER_CODES[weatherCode] || WeatherType.CLEAR;

  let bgClass = '';

  if (!isDay) {
    bgClass = 'bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-900';
  } else {
    switch (type) {
      case WeatherType.CLEAR:
        bgClass = 'bg-gradient-to-br from-blue-500 via-sky-400 to-blue-200';
        break;
      case WeatherType.CLOUDY:
        bgClass = 'bg-gradient-to-br from-slate-300 via-slate-400 to-slate-500';
        break;
      case WeatherType.RAIN:
      case WeatherType.STORM:
        bgClass = 'bg-gradient-to-br from-slate-700 via-slate-600 to-slate-800';
        break;
      case WeatherType.SNOW:
        bgClass = 'bg-gradient-to-br from-slate-100 via-sky-100 to-white';
        break;
      case WeatherType.FOG:
        bgClass = 'bg-gradient-to-br from-slate-400 via-slate-300 to-gray-400';
        break;
      default:
        bgClass = 'bg-gradient-to-br from-blue-400 via-sky-300 to-blue-200';
    }
  }

  // Generate rain drops
  const renderRain = () => (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      {[...Array(20)].map((_, i) => (
        <div
          key={i}
          className="absolute w-[1px] bg-gradient-to-b from-transparent to-white/40 animate-rain"
          style={{
            height: `${Math.random() * 10 + 10}%`,
            left: `${Math.random() * 100}%`,
            animationDuration: `${Math.random() * 0.5 + 0.5}s`,
            animationDelay: `${Math.random() * 2}s`
          }}
        />
      ))}
    </div>
  );

  // Generate snow flakes
  const renderSnow = () => (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      {[...Array(15)].map((_, i) => (
        <div
          key={i}
          className="absolute w-2 h-2 bg-white rounded-full blur-[1px] animate-snow opacity-60"
          style={{
            left: `${Math.random() * 100}%`,
            animationDuration: `${Math.random() * 3 + 4}s`,
            animationDelay: `${Math.random() * 5}s`
          }}
        />
      ))}
    </div>
  );

  // Generate sun rays
  const renderSun = () => (
    <div className="absolute top-[-20%] right-[-20%] w-[120vw] h-[120vw] pointer-events-none z-0 opacity-30 overflow-hidden">
        <div className="w-full h-full relative animate-spin-slow">
            {[...Array(8)].map((_, i) => (
                 <div 
                    key={i}
                    className="absolute top-1/2 left-1/2 w-[200%] h-[10%] bg-gradient-to-r from-yellow-100/10 to-transparent -translate-x-1/2 -translate-y-1/2"
                    style={{ transform: `translate(-50%, -50%) rotate(${i * 45}deg)` }}
                 />
            ))}
        </div>
    </div>
  );

  const renderClouds = () => (
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
           <div className="absolute top-[10%] -left-[10%] w-[40vw] h-[20vh] bg-white/10 blur-[60px] rounded-full animate-cloud-drift" />
           <div className="absolute top-[20%] -right-[10%] w-[50vw] h-[25vh] bg-white/10 blur-[80px] rounded-full animate-cloud-drift" style={{ animationDelay: '-10s'}} />
      </div>
  );

  return (
    <div className={`relative min-h-screen w-full transition-all duration-1000 ease-in-out ${bgClass} overflow-x-hidden`}>
      
      {/* Effects Layer */}
      {isDay && type === WeatherType.CLEAR && renderSun()}
      {(type === WeatherType.RAIN || type === WeatherType.STORM) && renderRain()}
      {type === WeatherType.SNOW && renderSnow()}
      {type === WeatherType.CLOUDY && renderClouds()}

      {/* Fog Overlay */}
      {type === WeatherType.FOG && (
        <div className="absolute inset-0 bg-white/20 pointer-events-none z-0" />
      )}

      {/* Atmospheric Glows (Generic) */}
      {isDay && type === WeatherType.CLEAR && (
        <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-yellow-300/20 rounded-full blur-[100px] animate-pulse-slow pointer-events-none" />
      )}
      {!isDay && (
         <div className="absolute top-[10%] left-[10%] w-[300px] h-[300px] bg-purple-500/20 rounded-full blur-[80px] pointer-events-none" />
      )}

      <div className="relative z-10 w-full h-full flex flex-col min-h-screen">
        {children}
      </div>
    </div>
  );
};
