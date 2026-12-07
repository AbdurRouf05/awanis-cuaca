import { loadCachedWeather, saveCachedWeather } from './storage';
import type {
  BmkgInfo,
  CurrentWeather,
  DailyPoint,
  HourlyPoint,
  LocationPreset,
  MascotMood,
  WeatherBundle,
  WeatherCategory,
  WeatherSource
} from './types';

export function mapWmoToCategory(code: number): WeatherCategory {
  if (code === 0 || code === 1) return 'sunny';
  if (code === 2) return 'partly-cloudy';
  if (code === 3 || code === 45 || code === 48) return 'cloudy';
  if (code === 51 || code === 53 || code === 55 || code === 56 || code === 57) return 'drizzle';
  if (code === 95 || code === 96 || code === 99) return 'storm';
  if (code >= 61 && code <= 86) return 'rain';
  return 'partly-cloudy';
}

export function describeCategory(category: WeatherCategory, isDay = true): string {
  switch (category) {
    case 'sunny':
      return isDay ? 'Cerah Manis' : 'Malam Cerah';
    case 'partly-cloudy':
      return isDay ? 'Cerah Berawan' : 'Berawan Ringan';
    case 'cloudy':
      return 'Mendung Adem';
    case 'drizzle':
      return 'Gerimis Tipis';
    case 'rain':
      return 'Hujan Turun';
    case 'storm':
      return 'Hujan Petir';
  }
}

export function categoryToMascotMood(category: WeatherCategory, isDay: boolean): MascotMood {
  if (!isDay) {
    if (category === 'rain' || category === 'drizzle' || category === 'storm') {
      return 'night-rain';
    }
    if (category === 'sunny' || category === 'partly-cloudy') {
      return 'night-clear';
    }
  }
  return category;
}

export function isRainyCategory(category: WeatherCategory): boolean {
  return category === 'drizzle' || category === 'rain' || category === 'storm';
}

function formatDayLabel(dateStr: string, idx: number): string {
  if (idx === 0) return 'Hari Ini';
  if (idx === 1) return 'Besok';
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  const days = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  return days[dt.getUTCDay()] ?? dateStr;
}

interface OpenMeteoResponse {
  current: {
    time: string;
    temperature_2m: number;
    relative_humidity_2m: number;
    apparent_temperature: number;
    is_day: number;
    precipitation: number;
    rain: number;
    weather_code: number;
    wind_speed_10m: number;
  };
  hourly: {
    time: string[];
    temperature_2m: number[];
    apparent_temperature: number[];
    precipitation_probability: number[];
    precipitation: number[];
    weather_code: number[];
    uv_index: number[];
    wind_speed_10m: number[];
    relative_humidity_2m: number[];
  };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    sunrise: string[];
    sunset: string[];
    uv_index_max: number[];
    precipitation_probability_max: number[];
  };
}

interface BmkgSlot {
  weather?: number;
  weather_desc?: string;
  local_datetime?: string;
  t?: number;
  hu?: number;
  ws?: number;
  tp?: number;
  analysis_date?: string;
}

interface BmkgResponse {
  lokasi?: {
    desa?: string;
    kecamatan?: string;
    kotkab?: string;
    provinsi?: string;
  };
  data?: Array<{
    cuaca?: BmkgSlot[][];
  }>;
}

function bmkgSlotIndicatesRain(slot: BmkgSlot): boolean {
  const desc = (slot.weather_desc ?? '').toLowerCase();
  const code = slot.weather ?? 0;
  return code >= 60 || desc.includes('hujan') || desc.includes('petir');
}

function bmkgSlotToCategory(slot: BmkgSlot): WeatherCategory | null {
  const desc = (slot.weather_desc ?? '').toLowerCase();
  if (desc.includes('petir')) return 'storm';
  if (desc.includes('hujan lebat') || desc.includes('hujan sedang')) return 'rain';
  if (desc.includes('hujan ringan')) return 'drizzle';
  if (desc.includes('berawan tebal') || desc.includes('mendung')) return 'cloudy';
  if (desc.includes('cerah berawan')) return 'partly-cloudy';
  if (desc.includes('cerah')) return 'sunny';
  if (desc.includes('berawan')) return 'cloudy';
  return null;
}

function parseBmkgSlots(bmkg: BmkgResponse): {
  slotByHourKey: Map<string, BmkgSlot>;
  info?: BmkgInfo;
} {
  const slotByHourKey = new Map<string, BmkgSlot>();
  const groups = bmkg.data?.[0]?.cuaca ?? [];
  const flatSlots: BmkgSlot[] = [];

  for (const dayArr of groups) {
    if (!Array.isArray(dayArr)) continue;
    for (const slot of dayArr) {
      if (!slot?.local_datetime) continue;
      flatSlots.push(slot);
      // local_datetime format: "YYYY-MM-DD HH:00:00"
      const isoBase = slot.local_datetime.replace(' ', 'T').slice(0, 13); // YYYY-MM-DDTHH
      const [datePart, hourPart] = isoBase.split('T');
      const baseHour = Number(hourPart);
      if (!datePart || Number.isNaN(baseHour)) continue;

      for (let offset = 0; offset < 3; offset++) {
        const h = baseHour + offset;
        if (h < 24) {
          const key = `${datePart}T${String(h).padStart(2, '0')}`;
          if (!slotByHourKey.has(key)) {
            slotByHourKey.set(key, slot);
          }
        }
      }
    }
  }

  let info: BmkgInfo | undefined;
  if (bmkg.lokasi && flatSlots.length > 0) {
    info = {
      desa: bmkg.lokasi.desa ?? '',
      kecamatan: bmkg.lokasi.kecamatan ?? '',
      kotkab: bmkg.lokasi.kotkab ?? '',
      provinsi: bmkg.lokasi.provinsi ?? '',
      currentDesc: flatSlots[0]?.weather_desc ?? '',
      nextDesc: flatSlots[1]?.weather_desc,
      updatedAt: flatSlots[0]?.analysis_date ?? ''
    };
  }

  return { slotByHourKey, info };
}

async function fetchJsonWithTimeout<T>(url: string, timeoutMs: number): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchHybridWeather(
  location: LocationPreset,
  forceRefresh = false
): Promise<WeatherBundle> {
  if (!forceRefresh) {
    const cached = loadCachedWeather(location.id);
    const maxAgeMs = 12 * 60 * 1000;
    if (cached && Date.now() - cached.fetchedAt < maxAgeMs) {
      return cached;
    }
  }

  const openMeteoUrl =
    `https://api.open-meteo.com/v1/forecast?latitude=${location.lat}&longitude=${location.lon}` +
    `&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,weather_code,wind_speed_10m` +
    `&hourly=temperature_2m,apparent_temperature,precipitation_probability,precipitation,weather_code,uv_index,wind_speed_10m,relative_humidity_2m` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max` +
    `&timezone=Asia%2FJakarta&forecast_days=5`;

  const bmkgPromise = location.adm4
    ? fetchJsonWithTimeout<BmkgResponse>(
        `/api/bmkg?adm4=${encodeURIComponent(location.adm4)}`,
        5000
      )
    : Promise.reject(new Error('No adm4 code'));

  const [omResult, bmkgResult] = await Promise.allSettled([
    fetchJsonWithTimeout<OpenMeteoResponse>(openMeteoUrl, 8000),
    bmkgPromise
  ]);

  if (omResult.status === 'rejected') {
    const cached = loadCachedWeather(location.id);
    if (cached) {
      return { ...cached, isOfflineCache: true };
    }
    throw new Error('Tidak dapat terhubung ke layanan cuaca dan belum ada data tersimpan.');
  }

  const om = omResult.value;
  const sources: WeatherSource[] = ['open-meteo'];

  let slotByHourKey = new Map<string, BmkgSlot>();
  let bmkgInfo: BmkgInfo | undefined;

  if (bmkgResult.status === 'fulfilled' && bmkgResult.value?.data?.length) {
    const parsed = parseBmkgSlots(bmkgResult.value);
    slotByHourKey = parsed.slotByHourKey;
    bmkgInfo = parsed.info;
    if (slotByHourKey.size > 0) {
      sources.unshift('bmkg');
    }
  }

  // Locate current local hour in Open-Meteo hourly array
  const currentPrefix = om.current.time.slice(0, 13); // YYYY-MM-DDTHH
  let startIndex = om.hourly.time.findIndex((t) => t.slice(0, 13) === currentPrefix);
  if (startIndex < 0) startIndex = 0;

  const hourly: HourlyPoint[] = [];
  const limit = Math.min(om.hourly.time.length, startIndex + 48);

  for (let i = startIndex; i < limit; i++) {
    const timeStr = om.hourly.time[i];
    const hourKey = timeStr.slice(0, 13);
    const hourNum = Number(timeStr.slice(11, 13));
    const isDay = hourNum >= 6 && hourNum < 18;

    let category = mapWmoToCategory(om.hourly.weather_code[i] ?? 2);
    let rainProb = Math.round(om.hourly.precipitation_probability[i] ?? 0);
    const rainMm = Number((om.hourly.precipitation[i] ?? 0).toFixed(1));
    const bmkgSlot = slotByHourKey.get(hourKey);
    let bmkgDesc: string | undefined;

    if (bmkgSlot) {
      bmkgDesc = bmkgSlot.weather_desc;
      if (bmkgSlotIndicatesRain(bmkgSlot)) {
        rainProb = Math.max(rainProb, 60);
        if (!isRainyCategory(category)) {
          category = bmkgSlotToCategory(bmkgSlot) ?? 'drizzle';
        }
      }
    }

    hourly.push({
      time: timeStr,
      hour: hourNum,
      hourLabel: `${String(hourNum).padStart(2, '0')}:00`,
      temp: Math.round(om.hourly.temperature_2m[i] ?? om.current.temperature_2m),
      apparentTemp: Math.round(
        om.hourly.apparent_temperature[i] ?? om.current.apparent_temperature
      ),
      rainProb,
      rainMm,
      weatherCode: om.hourly.weather_code[i] ?? 2,
      category,
      description: bmkgDesc ?? describeCategory(category, isDay),
      uvIndex: Number((om.hourly.uv_index[i] ?? 0).toFixed(1)),
      windKmh: Math.round(om.hourly.wind_speed_10m[i] ?? om.current.wind_speed_10m),
      humidity: Math.round(om.hourly.relative_humidity_2m[i] ?? om.current.relative_humidity_2m),
      isDay,
      bmkgDesc
    });
  }

  const firstHour = hourly[0];
  const currentIsDay = om.current.is_day === 1;
  let currentCategory = mapWmoToCategory(om.current.weather_code);
  const currentBmkgSlot = slotByHourKey.get(currentPrefix);
  if (currentBmkgSlot && bmkgSlotIndicatesRain(currentBmkgSlot) && !isRainyCategory(currentCategory)) {
    currentCategory = bmkgSlotToCategory(currentBmkgSlot) ?? 'drizzle';
  }

  if (bmkgInfo && currentBmkgSlot?.weather_desc) {
    bmkgInfo = { ...bmkgInfo, currentDesc: currentBmkgSlot.weather_desc };
  }

  const current: CurrentWeather = {
    time: om.current.time,
    temp: Math.round(om.current.temperature_2m),
    apparentTemp: Math.round(om.current.apparent_temperature),
    humidity: Math.round(om.current.relative_humidity_2m),
    windKmh: Math.round(om.current.wind_speed_10m),
    rainProb: firstHour?.rainProb ?? 0,
    rainMm: Number((om.current.rain || om.current.precipitation || 0).toFixed(1)),
    uvIndex: firstHour?.uvIndex ?? 0,
    weatherCode: om.current.weather_code,
    category: currentCategory,
    description: currentBmkgSlot?.weather_desc ?? describeCategory(currentCategory, currentIsDay),
    isDay: currentIsDay
  };

  const daily: DailyPoint[] = om.daily.time.map((dateStr, idx) => {
    const cat = mapWmoToCategory(om.daily.weather_code[idx] ?? 2);
    return {
      date: dateStr,
      dayLabel: formatDayLabel(dateStr, idx),
      tempMax: Math.round(om.daily.temperature_2m_max[idx] ?? current.temp),
      tempMin: Math.round(om.daily.temperature_2m_min[idx] ?? current.temp - 4),
      rainProbMax: Math.round(om.daily.precipitation_probability_max[idx] ?? 0),
      uvMax: Number((om.daily.uv_index_max[idx] ?? 0).toFixed(1)),
      weatherCode: om.daily.weather_code[idx] ?? 2,
      category: cat,
      description: describeCategory(cat, true),
      sunrise: (om.daily.sunrise[idx] ?? '').slice(11, 16),
      sunset: (om.daily.sunset[idx] ?? '').slice(11, 16)
    };
  });

  const bundle: WeatherBundle = {
    location,
    fetchedAt: Date.now(),
    sources,
    isOfflineCache: false,
    current,
    hourly,
    daily,
    bmkg: bmkgInfo
  };

  saveCachedWeather(bundle);
  return bundle;
}
