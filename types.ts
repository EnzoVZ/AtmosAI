
export interface WeatherAlert {
  sender: string;
  event: string;
  start: string;
  end: string;
  description: string;
  tags?: string[];
}

export interface WeatherData {
  current: {
    temperature: number;
    apparentTemperature: number; // Added Real Feel
    conditionCode: number;
    windSpeed: number;
    humidity: number;
    pressure: number;
    isDay: boolean;
    coordinates?: {
      lat: number;
      lon: number;
    };
    cloudCover?: number;
  };
  daily: {
    minTemp: number;
    maxTemp: number;
    uvIndex: number;
    sunrise: string;
    sunset: string;
  };
  hourly: {
    time: string;
    temp: number;
    precipProb: number;
  }[];
  minutely: {
    time: string;
    precipitation: number;
  }[];
  alerts?: WeatherAlert[];
  location: string;
}

export enum WeatherType {
  CLEAR = 'CLEAR',
  CLOUDY = 'CLOUDY',
  RAIN = 'RAIN',
  STORM = 'STORM',
  SNOW = 'SNOW',
  FOG = 'FOG'
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
  sources?: { title: string; uri: string }[];
}

export interface BioMetric {
  label: string;
  value: string;
  status: 'good' | 'moderate' | 'bad';
  description: string;
  iconName: string;
}

export type FitzpatrickType = 1 | 2 | 3 | 4 | 5 | 6 | null;

export interface UserSettings {
  skinType: FitzpatrickType;
  notifications: {
    rain: boolean;
    severe: boolean;
    daily: boolean;
    health: boolean;
  };
  userName?: string;
}

export interface LifestyleMetrics {
  pawScore: {
    status: 'safe' | 'caution' | 'danger';
    asphaltTemp: number;
    message: string;
  };
  goldenHour: {
    time: string;
    qualityScore: number; // 0-10
    message: string;
  };
  stargazing: {
    visibility: 'excellent' | 'good' | 'poor';
    message: string;
  };
  petrichor: boolean;
  shadowSide: string;
}
