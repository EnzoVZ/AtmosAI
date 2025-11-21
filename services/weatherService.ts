
import { WeatherData, WeatherType, WeatherAlert, LifestyleMetrics } from '../types';
import { WEATHER_CODES } from '../constants';

const BASE_URL = 'https://api.open-meteo.com/v1/forecast';
const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const NOMINATIM_URL = 'https://nominatim.openstreetmap.org/reverse';

// Fallback location (São Paulo)
const DEFAULT_LAT = -23.5505;
const DEFAULT_LON = -46.6333;

export interface SearchResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  admin1?: string;
}

export const searchLocations = async (query: string): Promise<SearchResult[]> => {
  if (query.length < 3) return [];
  try {
    const response = await fetch(`${GEOCODING_URL}?name=${encodeURIComponent(query)}&count=5&language=pt&format=json`);
    const data = await response.json();
    return data.results || [];
  } catch (error) {
    console.error("Search failed", error);
    return [];
  }
};

// Get detailed location name (City, Neighborhood)
const getDetailedLocationName = async (lat: number, lon: number): Promise<string> => {
  try {
    const response = await fetch(`${NOMINATIM_URL}?lat=${lat}&lon=${lon}&format=json`, {
      headers: {
        'User-Agent': 'AtmosAI-Weather-App/1.0'
      }
    });
    const data = await response.json();
    if (data && data.address) {
      const suburb = data.address.suburb || data.address.neighbourhood || data.address.city_district;
      const city = data.address.city || data.address.town || data.address.village || data.address.municipality;
      
      if (suburb && city) return `${city}, ${suburb}`;
      if (city) return city;
      return data.display_name.split(',')[0];
    }
    return "Localização Desconhecida";
  } catch (error) {
    console.warn("Reverse geocoding failed", error);
    return "Localização Atual";
  }
};

export const calculateLifestyleMetrics = (data: WeatherData): LifestyleMetrics => {
    const { temperature, isDay, humidity, pressure } = data.current;
    const { uvIndex, sunset } = data.daily;
    const cloudCover = data.current.cloudCover || 50; // Default if missing

    // --- Paw Test (Asphalt Temp) ---
    // Asphalt absorbs heat. Rough estimate: Air Temp + (UV * 2.5)
    const asphaltTemp = isDay ? temperature + (uvIndex * 3.5) : temperature;
    let pawStatus: 'safe' | 'caution' | 'danger' = 'safe';
    let pawMessage = "Passeio liberado!";

    if (asphaltTemp > 50) {
        pawStatus = 'danger';
        pawMessage = "Proibido passear! Asfalto queimando.";
    } else if (asphaltTemp > 35) {
        pawStatus = 'caution';
        pawMessage = "Cuidado (" + Math.round(asphaltTemp) + "°C). Teste com a mão por 5s.";
    }

    // --- Golden Hour ---
    // Sunset time - 1 hour
    const sunsetDate = new Date(sunset);
    const goldenHourTime = new Date(sunsetDate.getTime() - 60 * 60 * 1000);
    const ghTimeStr = goldenHourTime.toLocaleTimeString('pt-BR', {hour: '2-digit', minute:'2-digit'});
    
    // Quality depends on clouds (30-60% is ideal for drama, 0% is flat, 100% is blocked)
    let ghScore = 0;
    if (cloudCover > 90) ghScore = 1;
    else if (cloudCover < 10) ghScore = 6; // Clear but boring
    else if (cloudCover >= 30 && cloudCover <= 60) ghScore = 10; // Perfect texture
    else ghScore = 5;

    // --- Stargazing ---
    let starVisibility: 'excellent' | 'good' | 'poor' = 'poor';
    if (!isDay) {
        if (cloudCover < 10) starVisibility = 'excellent';
        else if (cloudCover < 30) starVisibility = 'good';
    }

    // --- Petrichor ---
    // Dry period followed by rain, or high humidity + pressure drop
    const petrichor = humidity > 65 && pressure < 1010 && temperature > 20;

    // --- Shadow Side ---
    // Simplified: Morning Sun is East -> Shade is West. Afternoon Sun is West -> Shade is East.
    const hour = new Date().getHours();
    const shadowSide = hour < 12 ? "Lado Oeste (Sombra)" : "Lado Leste (Sombra)";

    return {
        pawScore: { status: pawStatus, asphaltTemp, message: pawMessage },
        goldenHour: { time: ghTimeStr, qualityScore: ghScore, message: ghScore > 7 ? "Épico" : "Comum" },
        stargazing: { visibility: starVisibility, message: starVisibility === 'excellent' ? "Céu Cristalino" : "Nuvens detectadas" },
        petrichor,
        shadowSide
    };
};

export const fetchWeatherData = async (lat: number | null, lon: number | null, locationName?: string): Promise<WeatherData> => {
  const latitude = lat ?? DEFAULT_LAT;
  const longitude = lon ?? DEFAULT_LON;

  // Determine name: provided > reverse geocode > fallback
  let finalLocationName = locationName;
  
  if (!finalLocationName && lat && lon) {
     finalLocationName = await getDetailedLocationName(lat, lon);
  }
  
  if (!finalLocationName) {
      finalLocationName = "São Paulo, BR";
  }

  const params = new URLSearchParams({
    latitude: latitude.toString(),
    longitude: longitude.toString(),
    current: 'temperature_2m,apparent_temperature,weather_code,wind_speed_10m,relative_humidity_2m,pressure_msl,is_day,cloud_cover',
    hourly: 'temperature_2m,precipitation_probability',
    minutely_15: 'precipitation',
    daily: 'temperature_2m_max,temperature_2m_min,uv_index_max,sunrise,sunset',
    timezone: 'auto',
    forecast_days: '1',
    alerts: 'true'
  });

  try {
    const response = await fetch(`${BASE_URL}?${params.toString()}`);
    if (!response.ok) throw new Error('Weather API failed');
    
    const data = await response.json();

    // Process Minutely Data (Next 4 chunks of 15 mins = 1 Hour)
    const minutelyData = data.minutely_15 ? data.minutely_15.time.map((t: string, i: number) => ({
        time: t,
        precipitation: data.minutely_15.precipitation[i]
    })).slice(0, 5) : []; 

    // Process Alerts
    const alerts: WeatherAlert[] = data.alerts ? data.alerts.map((alert: any) => ({
        sender: alert.sender_name || 'Agência Meteorológica',
        event: alert.event || 'Alerta Meteorológico',
        start: alert.start,
        end: alert.end,
        description: alert.description || 'Condições severas esperadas.',
        tags: alert.tags || []
    })) : [];

    return {
      location: finalLocationName,
      current: {
        temperature: Math.round(data.current.temperature_2m),
        apparentTemperature: Math.round(data.current.apparent_temperature),
        conditionCode: data.current.weather_code,
        windSpeed: data.current.wind_speed_10m,
        humidity: data.current.relative_humidity_2m,
        pressure: data.current.pressure_msl,
        isDay: !!data.current.is_day,
        coordinates: { lat: latitude, lon: longitude },
        cloudCover: data.current.cloud_cover
      },
      daily: {
        minTemp: Math.round(data.daily.temperature_2m_min[0]),
        maxTemp: Math.round(data.daily.temperature_2m_max[0]),
        uvIndex: data.daily.uv_index_max[0],
        sunrise: data.daily.sunrise[0],
        sunset: data.daily.sunset[0],
      },
      hourly: data.hourly.time.map((t: string, i: number) => ({
        time: t,
        temp: data.hourly.temperature_2m[i],
        precipProb: data.hourly.precipitation_probability[i]
      })).slice(0, 24),
      minutely: minutelyData,
      alerts: alerts
    };

  } catch (error) {
    console.error("Failed to fetch weather", error);
    return {
        location: "Modo Offline",
        current: { 
            temperature: 25, 
            apparentTemperature: 27,
            conditionCode: 0, 
            windSpeed: 5, 
            humidity: 50, 
            pressure: 1013, 
            isDay: true,
            coordinates: { lat: DEFAULT_LAT, lon: DEFAULT_LON },
            cloudCover: 50
        },
        daily: { minTemp: 20, maxTemp: 28, uvIndex: 4, sunrise: '', sunset: '' },
        hourly: [],
        minutely: [],
        alerts: []
    };
  }
};
