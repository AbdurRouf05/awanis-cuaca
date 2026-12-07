export type RegionGroup = 'lumajang' | 'jawa' | 'indonesia' | 'custom';

export interface LocationPreset {
  id: string;
  name: string;
  subtitle: string;
  region: RegionGroup;
  lat: number;
  lon: number;
  adm4?: string;
}

export type WeatherCategory =
  | 'sunny'
  | 'partly-cloudy'
  | 'cloudy'
  | 'drizzle'
  | 'rain'
  | 'storm';

export type MascotMood =
  | 'sunny'
  | 'partly-cloudy'
  | 'cloudy'
  | 'drizzle'
  | 'rain'
  | 'storm'
  | 'night-clear'
  | 'night-rain'
  | 'curious';

export interface CurrentWeather {
  time: string;
  temp: number;
  apparentTemp: number;
  humidity: number;
  windKmh: number;
  rainProb: number;
  rainMm: number;
  uvIndex: number;
  weatherCode: number;
  category: WeatherCategory;
  description: string;
  isDay: boolean;
}

export interface HourlyPoint {
  time: string;
  hour: number;
  hourLabel: string;
  temp: number;
  apparentTemp: number;
  rainProb: number;
  rainMm: number;
  weatherCode: number;
  category: WeatherCategory;
  description: string;
  uvIndex: number;
  windKmh: number;
  humidity: number;
  isDay: boolean;
  bmkgDesc?: string;
  isCalibrated?: boolean;
}

export interface DailyPoint {
  date: string;
  dayLabel: string;
  tempMax: number;
  tempMin: number;
  rainProbMax: number;
  uvMax: number;
  weatherCode: number;
  category: WeatherCategory;
  description: string;
  sunrise: string;
  sunset: string;
}

export interface BmkgInfo {
  desa: string;
  kecamatan: string;
  kotkab: string;
  provinsi: string;
  currentDesc: string;
  nextDesc?: string;
  updatedAt: string;
}

export type WeatherSource = 'bmkg' | 'open-meteo';

export interface WeatherBundle {
  location: LocationPreset;
  fetchedAt: number;
  sources: WeatherSource[];
  isOfflineCache: boolean;
  current: CurrentWeather;
  hourly: HourlyPoint[];
  daily: DailyPoint[];
  bmkg?: BmkgInfo;
}

export type RealityTiming = 'match' | 'cancelled' | 'earlier' | 'delayed';
export type RealityCondition = 'sunny' | 'cloudy' | 'drizzle' | 'rain' | 'windy';

export interface RealityReport {
  id: string;
  locationId: string;
  locationName: string;
  timestamp: number;
  expiresAt: number;
  timing: RealityTiming;
  actualCondition: RealityCondition;
  forecastWasRainy: boolean;
  note: string;
}

export interface CalibratedWeatherState {
  bundle: WeatherBundle;
  activeReport: RealityReport | null;
  summaryBanner: string | null;
  shiftNote: string | null;
  bonusWindowActive: boolean;
}

export type QuickWindowStatus =
  | 'safe'
  | 'go-before'
  | 'wait-after'
  | 'rain-long'
  | 'hot-uv';

export interface WindowSuggestion {
  timeLabel: string;
  durationText?: string;
  detail: string;
}

export interface QuickWindowAdvice {
  status: QuickWindowStatus;
  badgeLabel: string;
  headline: string;
  subtext: string;
  leaveBefore: WindowSuggestion | null;
  waitUntil: WindowSuggestion | null;
  ifHappens: string;
  ifNotHappens: string;
  ifShifted: string;
}

export type TransportMode = 'motor' | 'jalan' | 'mobil';
export type ActivityType = 'nongkrong' | 'urusan' | 'kuliah-kerja' | 'olahraga';

export interface PlanQuery {
  startHourOffset: number;
  durationHours: number;
  transport: TransportMode;
  activity: ActivityType;
}

export interface ShiftOption {
  offset: number;
  timeLabel: string;
  score: number;
  reason: string;
}

export interface PlanAdvice {
  score: number;
  verdictTitle: string;
  verdictTone: 'safe' | 'caution' | 'rain' | 'info';
  summary: string;
  windowLabel: string;
  maxRainProb: number;
  peakTemp: number;
  maxUv: number;
  maxWind: number;
  earlierOption: ShiftOption | null;
  laterOption: ShiftOption | null;
  planIfHappens: string;
  planIfNotHappens: string;
  planIfShifted: string;
}

export interface ChecklistItem {
  id: string;
  label: string;
  reason: string;
  priority: 'wajib' | 'jaga-jaga';
  icon:
    | 'umbrella'
    | 'raincoat'
    | 'sunscreen'
    | 'jacket'
    | 'water'
    | 'tote'
    | 'tissue'
    | 'sandals';
}

export interface OutfitAdvice {
  topLayer: string;
  footwear: string;
  skincareTip: string;
  uvBadge: string;
  checklist: ChecklistItem[];
}

export interface ActivityCardAdvice {
  id: 'jemur' | 'motor' | 'olahraga' | 'nongkrong';
  title: string;
  statusLabel: string;
  tone: 'safe' | 'caution' | 'rain' | 'info';
  bestWindow: string;
  recommendation: string;
  planB: string;
}
