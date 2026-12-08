import type { LocationPreset } from './types';

export const DEFAULT_LOCATION_ID = 'lumajang-kota';

export const PRESET_LOCATIONS: LocationPreset[] = [
  // Lumajang (10 verified BMKG adm4 presets)
  {
    id: 'lumajang-kota',
    name: 'Lumajang Kota',
    subtitle: 'Alun-alun / Citrodiwangsan',
    region: 'lumajang',
    lat: -8.1301,
    lon: 113.2124,
    adm4: '35.08.10.1003'
  },
  {
    id: 'lumajang-selatan',
    name: 'Lumajang Selatan',
    subtitle: 'Ditotrunan',
    region: 'lumajang',
    lat: -8.1426,
    lon: 113.2193,
    adm4: '35.08.10.1004'
  },
  {
    id: 'lumajang-senduro',
    name: 'Senduro',
    subtitle: 'Kandangtepus / Lereng Semeru',
    region: 'lumajang',
    lat: -8.0439,
    lon: 113.0542,
    adm4: '35.08.12.2006'
  },
  {
    id: 'lumajang-pasirian',
    name: 'Pasirian',
    subtitle: 'Condro',
    region: 'lumajang',
    lat: -8.231,
    lon: 113.1317,
    adm4: '35.08.04.2006'
  },
  {
    id: 'lumajang-klakah',
    name: 'Klakah',
    subtitle: 'Papringan',
    region: 'lumajang',
    lat: -7.9955,
    lon: 113.3075,
    adm4: '35.08.19.2005'
  },
  {
    id: 'lumajang-pronojiwo',
    name: 'Pronojiwo',
    subtitle: 'Sumberurip / Tumpak Sewu',
    region: 'lumajang',
    lat: -8.2017,
    lon: 112.9718,
    adm4: '35.08.02.2004'
  },
  {
    id: 'lumajang-tempeh',
    name: 'Tempeh',
    subtitle: 'Kaliwungu',
    region: 'lumajang',
    lat: -8.1958,
    lon: 113.2008,
    adm4: '35.08.05.2006'
  },
  {
    id: 'lumajang-sukodono',
    name: 'Sukodono',
    subtitle: 'Sumberejo',
    region: 'lumajang',
    lat: -8.1206,
    lon: 113.2475,
    adm4: '35.08.15.2007'
  },
  {
    id: 'lumajang-yosowilangun',
    name: 'Yosowilangun',
    subtitle: 'Yosowilangun Lor',
    region: 'lumajang',
    lat: -8.2473,
    lon: 113.2994,
    adm4: '35.08.07.2006'
  },
  {
    id: 'lumajang-gucialit',
    name: 'Gucialit',
    subtitle: 'Dadapan / Kebun Teh',
    region: 'lumajang',
    lat: -8.0521,
    lon: 113.1715,
    adm4: '35.08.13.2005'
  },

  // Pulau Jawa (10 verified BMKG adm4 presets)
  {
    id: 'jawa-malang',
    name: 'Malang',
    subtitle: 'Klojen, Jawa Timur',
    region: 'jawa',
    lat: -7.9732,
    lon: 112.6346,
    adm4: '35.73.02.1001'
  },
  {
    id: 'jawa-surabaya',
    name: 'Surabaya',
    subtitle: 'Genteng, Jawa Timur',
    region: 'jawa',
    lat: -7.2681,
    lon: 112.7441,
    adm4: '35.78.07.1001'
  },
  {
    id: 'jawa-jember',
    name: 'Jember',
    subtitle: 'Sumbersari, Jawa Timur',
    region: 'jawa',
    lat: -8.1867,
    lon: 113.7058,
    adm4: '35.09.21.1001'
  },
  {
    id: 'jawa-probolinggo',
    name: 'Probolinggo',
    subtitle: 'Mayangan, Jawa Timur',
    region: 'jawa',
    lat: -7.7337,
    lon: 113.2166,
    adm4: '35.74.03.1001'
  },
  {
    id: 'jawa-banyuwangi',
    name: 'Banyuwangi',
    subtitle: 'Pakis, Jawa Timur',
    region: 'jawa',
    lat: -8.253,
    lon: 114.3656,
    adm4: '35.10.16.1001'
  },
  {
    id: 'jawa-yogyakarta',
    name: 'Yogyakarta',
    subtitle: 'Gondokusuman, DIY',
    region: 'jawa',
    lat: -7.7862,
    lon: 110.3883,
    adm4: '34.71.03.1001'
  },
  {
    id: 'jawa-solo',
    name: 'Solo',
    subtitle: 'Pasar Kliwon, Jawa Tengah',
    region: 'jawa',
    lat: -7.5881,
    lon: 110.8269,
    adm4: '33.72.03.1001'
  },
  {
    id: 'jawa-semarang',
    name: 'Semarang',
    subtitle: 'Semarang Tengah, Jateng',
    region: 'jawa',
    lat: -6.9837,
    lon: 110.4187,
    adm4: '33.74.01.1001'
  },
  {
    id: 'jawa-bandung',
    name: 'Bandung',
    subtitle: 'Bandung Wetan, Jawa Barat',
    region: 'jawa',
    lat: -6.9083,
    lon: 107.627,
    adm4: '32.73.09.1001'
  },
  {
    id: 'jawa-jakarta',
    name: 'Jakarta Pusat',
    subtitle: 'Gambir, DKI Jakarta',
    region: 'jawa',
    lat: -6.1764,
    lon: 106.8267,
    adm4: '31.71.01.1001'
  },

  // Indonesia Lainnya (3 verified BMKG adm4 presets)
  {
    id: 'id-denpasar',
    name: 'Denpasar',
    subtitle: 'Denpasar Selatan, Bali',
    region: 'indonesia',
    lat: -8.7363,
    lon: 115.2321,
    adm4: '51.71.01.1001'
  },
  {
    id: 'id-makassar',
    name: 'Makassar',
    subtitle: 'Mamajang, Sulawesi Selatan',
    region: 'indonesia',
    lat: -5.1733,
    lon: 119.4071,
    adm4: '73.71.02.1001'
  },
  {
    id: 'id-medan',
    name: 'Medan',
    subtitle: 'Medan Kota, Sumatera Utara',
    region: 'indonesia',
    lat: 3.584,
    lon: 98.6847,
    adm4: '12.71.01.1001'
  }
];

export function isInIndonesia(lat: number, lon: number): boolean {
  return lat >= -12 && lat <= 7 && lon >= 94 && lon <= 142;
}

export function getDefaultLocation(): LocationPreset {
  return (
    PRESET_LOCATIONS.find((loc) => loc.id === DEFAULT_LOCATION_ID) ?? PRESET_LOCATIONS[0]
  );
}

export function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function findNearestPreset(
  lat: number,
  lon: number,
  maxKm = 18
): LocationPreset | null {
  let best: LocationPreset | null = null;
  let bestDist = Infinity;

  for (const preset of PRESET_LOCATIONS) {
    const dist = haversineKm(lat, lon, preset.lat, preset.lon);
    if (dist <= maxKm && dist < bestDist) {
      bestDist = dist;
      best = preset;
    }
  }

  return best;
}

interface OpenMeteoGeoResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  admin1?: string;
  admin2?: string;
  country_code?: string;
}

export async function searchIndonesianLocations(
  query: string,
  signal?: AbortSignal
): Promise<LocationPreset[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const lower = trimmed.toLowerCase();
  const localMatches = PRESET_LOCATIONS.filter(
    (p) =>
      p.name.toLowerCase().includes(lower) || p.subtitle.toLowerCase().includes(lower)
  );

  try {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
      trimmed
    )}&count=8&language=id&format=json&countryCode=ID`;
    const res = await fetch(url, { signal });
    if (!res.ok) return localMatches;
    const data = (await res.json()) as { results?: OpenMeteoGeoResult[] };
    const remote: LocationPreset[] = (data.results ?? []).map((item) => {
      const nearest = findNearestPreset(item.latitude, item.longitude, 12);
      const parts = [item.admin2, item.admin1].filter(Boolean);
      return {
        id: `geo-${item.id}`,
        name: item.name,
        subtitle: parts.length > 0 ? parts.join(', ') : 'Indonesia',
        region: nearest?.region ?? 'custom',
        lat: Number(item.latitude.toFixed(4)),
        lon: Number(item.longitude.toFixed(4)),
        adm4: nearest?.adm4
      };
    });

    // Combine local presets first, then deduplicated remote results
    const seen = new Set(localMatches.map((m) => m.name.toLowerCase()));
    const merged = [...localMatches];
    for (const r of remote) {
      const key = `${r.name.toLowerCase()}-${r.subtitle.toLowerCase()}`;
      if (!seen.has(r.name.toLowerCase()) && !seen.has(key)) {
        seen.add(key);
        merged.push(r);
      }
    }
    return merged.slice(0, 10);
  } catch {
    return localMatches;
  }
}

interface BigDataCloudReverseResult {
  locality?: string;
  city?: string;
  principalSubdivision?: string;
}

export async function resolveGpsToLocation(
  lat: number,
  lon: number
): Promise<LocationPreset> {
  const rLat = Number(lat.toFixed(4));
  const rLon = Number(lon.toFixed(4));

  const exactPreset = findNearestPreset(rLat, rLon, 7);
  if (exactPreset) {
    return exactPreset;
  }

  const nearbyBmkg = findNearestPreset(rLat, rLon, 16);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3500);

  try {
    const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${rLat}&longitude=${rLon}&localityLanguage=id`;
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error('Reverse geo failed');
    const data = (await res.json()) as BigDataCloudReverseResult;
    const name = data.locality || data.city || nearbyBmkg?.name || 'Lokasi GPS Kamu';
    const subParts = [
      data.city && data.city !== name ? data.city : '',
      data.principalSubdivision ?? ''
    ].filter(Boolean);
    const subtitle = subParts.join(', ') || 'Titik GPS Saat Ini';

    return {
      id: `gps-${rLat}-${rLon}`,
      name,
      subtitle,
      region: nearbyBmkg?.region ?? 'custom',
      lat: rLat,
      lon: rLon,
      adm4: nearbyBmkg?.adm4
    };
  } catch {
    return {
      id: `gps-${rLat}-${rLon}`,
      name: nearbyBmkg ? `Sekitar ${nearbyBmkg.name}` : 'Lokasi GPS Kamu',
      subtitle: `${rLat}, ${rLon}`,
      region: nearbyBmkg?.region ?? 'custom',
      lat: rLat,
      lon: rLon,
      adm4: nearbyBmkg?.adm4
    };
  } finally {
    clearTimeout(timer);
  }
}
