import { WeatherType } from './types';

export const WEATHER_CODES: Record<number, WeatherType> = {
  0: WeatherType.CLEAR,
  1: WeatherType.CLEAR,
  2: WeatherType.CLOUDY,
  3: WeatherType.CLOUDY,
  45: WeatherType.FOG,
  48: WeatherType.FOG,
  51: WeatherType.RAIN,
  53: WeatherType.RAIN,
  55: WeatherType.RAIN,
  61: WeatherType.RAIN,
  63: WeatherType.RAIN,
  65: WeatherType.RAIN,
  80: WeatherType.RAIN,
  81: WeatherType.RAIN,
  82: WeatherType.RAIN,
  95: WeatherType.STORM,
  96: WeatherType.STORM,
  99: WeatherType.STORM,
  71: WeatherType.SNOW,
  73: WeatherType.SNOW,
  75: WeatherType.SNOW,
};

export const getConditionText = (code: number): string => {
  const type = WEATHER_CODES[code] || WeatherType.CLEAR;
  switch (type) {
    case WeatherType.CLEAR: return 'Céu Limpo';
    case WeatherType.CLOUDY: return 'Parcialmente Nublado';
    case WeatherType.RAIN: return 'Chuva';
    case WeatherType.STORM: return 'Tempestade';
    case WeatherType.SNOW: return 'Neve';
    case WeatherType.FOG: return 'Nevoeiro';
    default: return 'Desconhecido';
  }
};

export const BIO_METEO_THRESHOLDS = {
  migraine: {
    pressureChangeLimit: 5, // hPa change in 24h considered risky
  },
  uv: {
    high: 6,
    moderate: 3,
  }
};