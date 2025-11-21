
import React, { useEffect, useState } from 'react';
import { Search, Map as MapIcon, ArrowLeft, LocateFixed, CloudRain, Info, MapPin, Navigation, AlertTriangle, ChevronDown, ChevronUp, Settings as SettingsIcon, Sparkles, Eye, EyeOff, Loader2, Grid, Home, User } from 'lucide-react';
import { BarChart, Bar, XAxis, Cell, ResponsiveContainer, Tooltip, ReferenceLine } from 'recharts';
import { Background } from './components/Background';
import { WeatherCard } from './components/WeatherCard';
import { AuraAssistant } from './components/AuraAssistant';
import { BioMeteo } from './components/BioMeteo';
import { ForecastStrip } from './components/ForecastStrip';
import { SettingsView } from './components/SettingsView';
import { LifestyleHub } from './components/LifestyleHub';
import { fetchWeatherData, searchLocations, SearchResult } from './services/weatherService';
import { WeatherData, WeatherType, WeatherAlert, UserSettings } from './types';
import { WEATHER_CODES } from './constants';

const App: React.FC = () => {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'aura' | 'map' | 'lifestyle' | 'settings'>('dashboard');
  const [showMapOverlays, setShowMapOverlays] = useState(true);
  
  // Settings State
  const [userSettings, setUserSettings] = useState<UserSettings>({
      skinType: null,
      notifications: { rain: true, severe: true, daily: true, health: true },
      userName: ''
  });

  // Search State
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);

  // Alert Expansion State
  const [expandedAlert, setExpandedAlert] = useState<string | null>(null);

  // Load Settings from LocalStorage
  useEffect(() => {
      const saved = localStorage.getItem('atmos_settings');
      if (saved) {
          try {
              setUserSettings(JSON.parse(saved));
          } catch (e) {
              console.error("Failed to parse settings");
          }
      }
  }, []);

  // Save Settings to LocalStorage
  const updateSettings = (newSettings: UserSettings) => {
      setUserSettings(newSettings);
      localStorage.setItem('atmos_settings', JSON.stringify(newSettings));
  };

  const loadWeather = async (lat: number | null, lon: number | null, name?: string) => {
    setLoading(true);
    
    try {
        const data = await fetchWeatherData(lat, lon, name);
        setWeather(data);
    } catch (e) {
        console.error(e);
    } finally {
        setLoading(false);
    }
  };

  // Initial load: Try geolocation, fallback to default
  useEffect(() => {
    handleCurrentLocation();
  }, []);

  const handleCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          loadWeather(position.coords.latitude, position.coords.longitude);
        },
        (error) => {
          console.warn("Geolocation denied or failed", error);
          loadWeather(null, null);
        },
        { enableHighAccuracy: true, timeout: 5000 }
      );
    } else {
      loadWeather(null, null);
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery) return;
    setSearching(true);
    const results = await searchLocations(searchQuery);
    setSearchResults(results);
    setSearching(false);
  };

  const selectLocation = (result: SearchResult) => {
    loadWeather(result.latitude, result.longitude, result.name);
    setIsSearchOpen(false);
    setSearchQuery('');
    setSearchResults([]);
    setActiveTab('dashboard');
  };

  const getWeatherOverlayStyle = (code: number) => {
      const type = WEATHER_CODES[code] || WeatherType.CLEAR;
      switch(type) {
          case WeatherType.RAIN:
          case WeatherType.STORM:
              return "bg-blue-900/30 mix-blend-hard-light backdrop-grayscale-[0.5]";
          case WeatherType.CLOUDY:
              return "bg-slate-900/20 backdrop-grayscale-[0.3]";
          case WeatherType.FOG:
              return "bg-white/30 backdrop-blur-[2px]";
          case WeatherType.SNOW:
              return "bg-white/20 backdrop-brightness-110";
          default:
              return "";
      }
  };

  const getRadarData = () => {
      if (!weather || !weather.minutely) return [];
      return weather.minutely.map(m => ({
          time: new Date(m.time).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
          precipitation: m.precipitation
      }));
  };
  
  const radarData = getRadarData();
  const totalRainNextHour = radarData.reduce((acc, curr) => acc + curr.precipitation, 0);
  const weatherType = weather ? (WEATHER_CODES[weather.current.conditionCode] || WeatherType.CLEAR) : WeatherType.CLEAR;
  const isRaining = weatherType === WeatherType.RAIN || weatherType === WeatherType.STORM;

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center relative overflow-hidden">
        <Background weatherCode={0} isDay={true}>
             <div className="absolute inset-0 flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                     <Loader2 className="w-10 h-10 text-white animate-spin" />
                     <p className="text-white/70 text-sm font-medium tracking-wide">Carregando...</p>
                </div>
             </div>
        </Background>
      </div>
    );
  }

  return (
    <Background weatherCode={weather?.current.conditionCode || 0} isDay={weather?.current.isDay ?? true}>
      
      {/* Search Modal Overlay */}
      {isSearchOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-start justify-center pt-20 px-4">
            <div className="w-full max-w-md glass-panel rounded-3xl p-4 animate-[slideUp_0.3s_ease-out]">
                <div className="flex items-center gap-2 mb-4">
                    <button onClick={() => setIsSearchOpen(false)}><ArrowLeft className="text-white w-5 h-5" /></button>
                    <form onSubmit={handleSearch} className="flex-1 relative">
                        <input 
                            autoFocus
                            type="text" 
                            placeholder="Buscar cidade..." 
                            className="glass-input w-full rounded-full py-2 px-4 text-white outline-none"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                        <button type="submit" className="absolute right-2 top-2 text-white/60"><Search className="w-4 h-4"/></button>
                    </form>
                </div>
                
                <div className="space-y-2 max-h-[60vh] overflow-y-auto">
                    {searching ? (
                        <div className="text-center text-white/50 py-4">Buscando satélites...</div>
                    ) : searchResults.map(res => (
                        <button 
                            key={res.id}
                            onClick={() => selectLocation(res)}
                            className="w-full text-left p-3 hover:bg-white/10 rounded-xl text-white flex justify-between items-center transition-colors"
                        >
                            <span>{res.name}, {res.admin1}</span>
                            <span className="text-xs text-white/40">{res.country}</span>
                        </button>
                    ))}
                    {searchResults.length === 0 && !searching && searchQuery && (
                        <div className="text-center text-white/50 py-4">Nenhum local encontrado.</div>
                    )}
                </div>
            </div>
        </div>
      )}

      {/* Top Header - Simplified */}
      <header className="flex justify-between items-center px-4 pt-4 pb-2 mx-auto max-w-md w-full transition-all z-30">
        <div className="text-white font-bold text-2xl tracking-tight leading-none flex items-center gap-2">
            Atmos<span className="font-light opacity-80">AI</span>
        </div>
        
        <div className="flex items-center gap-3">
             <button 
                  onClick={() => setIsSearchOpen(true)} 
                  className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-white transition-colors border border-white/5"
                  title="Buscar"
              >
                  <Search className="w-5 h-5" />
              </button>
              <button 
                  onClick={() => setActiveTab('settings')}
                  className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-white transition-colors border border-white/5"
              >
                  <SettingsIcon className="w-5 h-5" />
              </button>
        </div>
      </header>

      {/* Severe Weather Alert Banner */}
      {weather && weather.alerts && weather.alerts.length > 0 && activeTab === 'dashboard' && (
          <div className="w-full max-w-md mx-auto px-4 mb-2 animate-[slideUp_0.5s_ease-out]">
              {weather.alerts.map((alert, idx) => (
                  <div 
                    key={idx} 
                    onClick={() => setExpandedAlert(expandedAlert === idx.toString() ? null : idx.toString())}
                    className={`bg-gradient-to-r from-red-900/90 to-orange-900/90 backdrop-blur-md border border-red-500/50 rounded-2xl p-4 shadow-lg shadow-red-900/20 transition-all duration-300 overflow-hidden cursor-pointer mb-2`}
                  >
                      <div className="flex items-start gap-3">
                          <div className="p-2 bg-red-500/20 rounded-full animate-pulse-slow shrink-0">
                              <AlertTriangle className="w-6 h-6 text-red-200" />
                          </div>
                          <div className="flex-1">
                              <div className="flex justify-between items-start">
                                <h3 className="font-bold text-white text-sm uppercase tracking-wider leading-tight">{alert.event}</h3>
                                {expandedAlert === idx.toString() ? <ChevronUp className="w-4 h-4 text-white/50"/> : <ChevronDown className="w-4 h-4 text-white/50"/>}
                              </div>
                              
                              <div className={`mt-3 text-xs text-white/90 leading-relaxed transition-all duration-300 ${expandedAlert === idx.toString() ? 'opacity-100 max-h-96' : 'opacity-0 max-h-0'}`}>
                                  {alert.description}
                                  <div className="mt-2 pt-2 border-t border-white/10 flex gap-4 text-white/50">
                                      <span>Início: {new Date(alert.start).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                                      <span>Fim: {new Date(alert.end).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                                  </div>
                              </div>
                          </div>
                      </div>
                  </div>
              ))}
          </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 pb-32 w-full max-w-md mx-auto px-2 overflow-y-auto hide-scrollbar">
        {weather && activeTab === 'dashboard' && (
          <div className="space-y-4 animate-[fadeIn_0.5s_ease-out]">
            <WeatherCard data={weather} />
            <BioMeteo data={weather} settings={userSettings} />
            <ForecastStrip data={weather} />
          </div>
        )}
        
        {weather && activeTab === 'lifestyle' && (
            <div className="mb-8 pt-4 px-2">
                <div className="mb-4">
                    <h2 className="text-2xl font-bold text-white">Hub Lifestyle</h2>
                    <p className="text-white/50 text-xs">Ferramentas para viver em sintonia com o clima.</p>
                </div>
                <LifestyleHub data={weather} />
            </div>
        )}

        {weather && activeTab === 'map' && weather.current.coordinates && (
             <div className="animate-[fadeIn_0.5s_ease-out] flex flex-col gap-4 h-full pt-4 px-2">
                
                {/* Location Info */}
                <div className="glass-panel rounded-2xl p-3 flex items-center gap-3">
                    <div className="p-2 bg-blue-500/20 rounded-full">
                        <MapPin className="w-5 h-5 text-blue-200" />
                    </div>
                    <div className="flex-1">
                        <h2 className="text-white text-sm font-bold">{weather.location}</h2>
                        <div className="flex items-center gap-2 text-xs text-white/60">
                            <span>{weather.current.coordinates.lat.toFixed(4)}, {weather.current.coordinates.lon.toFixed(4)}</span>
                        </div>
                    </div>
                </div>

                {/* Map with Overlay */}
                <div className="w-full glass-panel rounded-3xl p-1 overflow-hidden h-80 relative shadow-2xl border border-white/20">
                    <iframe 
                        width="100%" 
                        height="100%" 
                        frameBorder="0" 
                        scrolling="no" 
                        className="rounded-2xl opacity-80 grayscale-[0.3] contrast-125"
                        src={`https://www.openstreetmap.org/export/embed.html?bbox=${weather.current.coordinates.lon - 0.01}%2C${weather.current.coordinates.lat - 0.01}%2C${weather.current.coordinates.lon + 0.01}%2C${weather.current.coordinates.lat + 0.01}&layer=mapnik&marker=${weather.current.coordinates.lat}%2C${weather.current.coordinates.lon}`}
                    >
                    </iframe>
                    
                    {showMapOverlays && (
                        <>
                            <div className={`absolute inset-0 rounded-2xl pointer-events-none transition-colors duration-700 ${getWeatherOverlayStyle(weather.current.conditionCode)}`}></div>
                            {isRaining && (
                               <div className="absolute inset-0 rounded-2xl pointer-events-none overflow-hidden opacity-50">
                                  {[...Array(10)].map((_, i) => (
                                    <div
                                      key={i}
                                      className="absolute w-[1px] bg-blue-400 animate-rain"
                                      style={{
                                        height: `${Math.random() * 20 + 10}%`,
                                        left: `${Math.random() * 100}%`,
                                        animationDuration: `0.5s`,
                                        animationDelay: `${Math.random()}s`
                                      }}
                                    />
                                  ))}
                               </div>
                            )}
                        </>
                    )}

                     <div className="absolute top-3 right-3 pointer-events-auto">
                        <button 
                            onClick={() => setShowMapOverlays(!showMapOverlays)}
                            className="bg-black/70 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10 shadow-lg flex items-center gap-2 text-xs text-white font-medium"
                        >
                            {showMapOverlays ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                            {showMapOverlays ? 'Efeitos' : 'Mapa Real'}
                        </button>
                     </div>
                </div>

                {/* Precip Radar */}
                <div className="w-full glass-panel rounded-3xl p-5 relative overflow-hidden min-h-[240px]">
                    <div className="flex items-center justify-between mb-4 z-10 relative">
                         <div className="flex items-center gap-2">
                             <div className="p-2 bg-blue-500/20 rounded-full">
                                 <CloudRain className="w-5 h-5 text-blue-300" />
                             </div>
                             <div>
                                 <h3 className="text-white font-bold text-sm">Radar de Precipitação</h3>
                                 <p className="text-white/50 text-[10px] uppercase tracking-wide">Próxima Hora</p>
                             </div>
                         </div>
                         {totalRainNextHour > 0 ? (
                             <span className="text-xs bg-blue-600 text-white px-3 py-1 rounded-full animate-pulse font-medium">Chuva</span>
                         ) : (
                             <span className="text-xs bg-white/10 text-white/60 px-3 py-1 rounded-full">Seco</span>
                         )}
                    </div>

                    <div className="h-32 w-full z-10 relative -ml-2">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={radarData} barGap={2}>
                                <XAxis dataKey="time" stroke="rgba(255,255,255,0.3)" tick={{fill: 'rgba(255,255,255,0.5)', fontSize: 10}} tickLine={false} axisLine={false} interval={1} />
                                <Tooltip cursor={{fill: 'rgba(255,255,255,0.05)'}} contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '12px' }} />
                                <Bar dataKey="precipitation" radius={[4, 4, 0, 0]}>
                                    {radarData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.precipitation > 2 ? '#3b82f6' : entry.precipitation > 0.2 ? '#93c5fd' : 'rgba(255,255,255,0.1)'} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
             </div>
        )}

        {weather && activeTab === 'aura' && (
          <div className="h-full flex items-center justify-center pt-10 animate-[slideUp_0.4s_ease-out]">
             <AuraAssistant weatherData={weather} />
          </div>
        )}

        {activeTab === 'settings' && (
            <div className="pt-4">
                <SettingsView settings={userSettings} onUpdate={updateSettings} />
            </div>
        )}
      </main>

      {/* Bottom Floating Dock Navigation - Corrected Layout */}
      <div className="fixed bottom-6 left-0 right-0 flex justify-center z-40 px-4 pointer-events-none">
         <div className="relative glass-panel rounded-2xl px-4 py-2 flex items-center justify-between gap-6 shadow-2xl bg-black/40 border border-white/10 backdrop-blur-xl pointer-events-auto w-full max-w-xs">
              
              {/* Left Group */}
              <div className="flex items-center gap-2">
                  <button 
                    onClick={() => setActiveTab('dashboard')}
                    className={`p-3 rounded-xl transition-all dock-icon ${activeTab === 'dashboard' ? 'bg-white text-slate-900' : 'text-white/70 hover:bg-white/10 hover:text-white'}`}
                  >
                    <Home className="w-5 h-5" />
                  </button>

                  <button 
                    onClick={() => setActiveTab('map')}
                    className={`p-3 rounded-xl transition-all dock-icon ${activeTab === 'map' ? 'bg-white text-slate-900' : 'text-white/70 hover:bg-white/10 hover:text-white'}`}
                  >
                    <MapIcon className="w-5 h-5" />
                  </button>
              </div>

              {/* Spacer for Aura */}
              <div className="w-12"></div>

              {/* Right Group */}
              <div className="flex items-center gap-2">
                  <button 
                    onClick={() => setActiveTab('lifestyle')}
                    className={`p-3 rounded-xl transition-all dock-icon ${activeTab === 'lifestyle' ? 'bg-white text-slate-900' : 'text-white/70 hover:bg-white/10 hover:text-white'}`}
                  >
                    <Grid className="w-5 h-5" />
                  </button>

                  <button 
                    onClick={() => setActiveTab('settings')}
                    className={`p-3 rounded-xl transition-all dock-icon ${activeTab === 'settings' ? 'bg-white text-slate-900' : 'text-white/70 hover:bg-white/10 hover:text-white'}`}
                  >
                    <SettingsIcon className="w-5 h-5" />
                  </button>
              </div>

              {/* Aura Orb Button - Absolute Centered */}
              <button 
                onClick={() => setActiveTab('aura')}
                className={`absolute left-1/2 -top-6 -translate-x-1/2 w-16 h-16 rounded-full flex items-center justify-center transition-all shadow-2xl border border-white/20 backdrop-blur-md group ${activeTab === 'aura' ? 'bg-gradient-to-br from-blue-500 to-indigo-600 shadow-[0_0_30px_rgba(59,130,246,0.6)] scale-110' : 'bg-black/50 hover:scale-105'}`}
              >
                 <div className={`absolute inset-0 rounded-full bg-blue-400 opacity-0 group-hover:opacity-30 blur-md transition-opacity ${activeTab === 'aura' ? 'opacity-50 animate-pulse' : ''}`} />
                 <Sparkles className={`w-7 h-7 z-10 ${activeTab === 'aura' ? 'text-white' : 'text-blue-200'}`} />
              </button>

         </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .hide-scrollbar::-webkit-scrollbar {
            display: none;
        }
        .hide-scrollbar {
            -ms-overflow-style: none;
            scrollbar-width: none;
        }
      `}</style>
    </Background>
  );
};

export default App;
