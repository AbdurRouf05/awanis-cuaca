import { describeCategory, isRainyCategory } from './weatherApi';
import type {
  CalibratedWeatherState,
  HourlyPoint,
  RealityCondition,
  RealityReport,
  RealityTiming,
  WeatherBundle,
  WeatherCategory
} from './types';

function conditionToCategory(cond: RealityCondition): WeatherCategory {
  switch (cond) {
    case 'sunny':
      return 'sunny';
    case 'cloudy':
      return 'cloudy';
    case 'windy':
      return 'partly-cloudy';
    case 'drizzle':
      return 'drizzle';
    case 'rain':
      return 'rain';
  }
}

export function conditionLabel(cond: RealityCondition): string {
  switch (cond) {
    case 'sunny':
      return 'Cerah / Terang';
    case 'cloudy':
      return 'Mendung Adem';
    case 'drizzle':
      return 'Gerimis';
    case 'rain':
      return 'Hujan Deras';
    case 'windy':
      return 'Berangin';
  }
}

export function timingLabel(timing: RealityTiming): string {
  switch (timing) {
    case 'match':
      return 'Sesuai ramalan';
    case 'cancelled':
      return 'Batal / beda banget';
    case 'earlier':
      return 'Datang lebih cepat';
    case 'delayed':
      return 'Telat / belum turun';
  }
}

export function createRealityReport(params: {
  locationId: string;
  locationName: string;
  timing: RealityTiming;
  actualCondition: RealityCondition;
  forecastWasRainy: boolean;
}): RealityReport {
  const now = Date.now();
  const note = `${timingLabel(params.timing)} - ${conditionLabel(params.actualCondition)}`;
  return {
    id: `${params.locationId}-${now}`,
    locationId: params.locationId,
    locationName: params.locationName,
    timestamp: now,
    expiresAt: now + 3 * 60 * 60 * 1000, // Valid for 3 hours
    timing: params.timing,
    actualCondition: params.actualCondition,
    forecastWasRainy: params.forecastWasRainy,
    note
  };
}

export function applyRealityCalibration(
  bundle: WeatherBundle,
  report: RealityReport | null
): CalibratedWeatherState {
  if (!report || Date.now() > report.expiresAt || bundle.hourly.length === 0) {
    return {
      bundle,
      activeReport: null,
      summaryBanner: null,
      shiftNote: null,
      bonusWindowActive: false
    };
  }

  const hourly: HourlyPoint[] = bundle.hourly.map((h) => ({ ...h }));
  const current = { ...bundle.current };
  const actualCat = conditionToCategory(report.actualCondition);
  const actualIsRain = isRainyCategory(actualCat);

  let summaryBanner = '';
  let shiftNote = '';
  let bonusWindowActive = false;

  if (report.timing === 'match') {
    current.category = actualCat;
    current.description = `${describeCategory(actualCat, current.isDay)} (Terverifikasi)`;
    if (hourly[0]) {
      hourly[0].isCalibrated = true;
      hourly[0].category = actualCat;
    }
    summaryBanner = `Kondisi nyata cocok dengan ramalan (${conditionLabel(
      report.actualCondition
    )}). Awanis mempertahankan jadwal aman hari ini.`;
    shiftNote = 'Prediksi BMKG & Open-Meteo terkonfirmasi akurat oleh pengamatanmu.';
  } else if (report.timing === 'cancelled') {
    current.category = actualCat;
    current.description = describeCategory(actualCat, current.isDay);

    if (actualIsRain) {
      // Forecast looked dry, but it is actually raining
      current.rainProb = report.actualCondition === 'rain' ? 90 : 75;
      for (let i = 0; i < Math.min(3, hourly.length); i++) {
        hourly[i].rainProb = i === 0 ? current.rainProb : Math.max(hourly[i].rainProb, i === 1 ? 75 : 60);
        hourly[i].category = i <= 1 ? actualCat : hourly[i].category;
        hourly[i].description = describeCategory(hourly[i].category, hourly[i].isDay);
        hourly[i].isCalibrated = true;
      }
      summaryBanner = `Ramalan sempat bilang aman, tapi di luar sekarang ${conditionLabel(
        report.actualCondition
      ).toLowerCase()}. Awanis langsung mengaktifkan mode siaga hujan 2-3 jam ke depan.`;
      shiftNote = 'Tunda berangkat dulu atau siapkan jas hujan sebelum keluar.';
    } else {
      // Forecast predicted rain, but sky is actually dry / bright
      current.rainProb = 15;
      current.rainMm = 0;
      for (let i = 0; i < Math.min(3, hourly.length); i++) {
        hourly[i].rainProb = i === 0 ? 15 : i === 1 ? 20 : 30;
        hourly[i].rainMm = 0;
        hourly[i].category = actualCat;
        hourly[i].description = describeCategory(actualCat, hourly[i].isDay);
        hourly[i].isCalibrated = true;
      }
      summaryBanner = `Hujan di ramalan ternyata batal turun sekarang (${conditionLabel(
        report.actualCondition
      )}). Awanis membuka jendela aman untuk 2 jam ke depan, tetap bawa jaga-jaga untuk awan susulan.`;
      shiftNote = 'Jendela pergi terbuka sekarang, tapi simpan payung lipat di tas.';
    }
  } else if (report.timing === 'earlier') {
    // Shift upcoming rain/weather curve 1 hour earlier
    current.category = actualCat;
    current.description = describeCategory(actualCat, current.isDay);
    if (actualIsRain) {
      current.rainProb = report.actualCondition === 'rain' ? 90 : 75;
    }

    const original = bundle.hourly;
    for (let i = 0; i < Math.min(8, hourly.length); i++) {
      const shiftedSource = original[Math.min(i + 1, original.length - 1)];
      hourly[i] = {
        ...hourly[i],
        rainProb: i === 0 && actualIsRain ? Math.max(shiftedSource.rainProb, 80) : shiftedSource.rainProb,
        rainMm: shiftedSource.rainMm,
        category: i === 0 ? actualCat : shiftedSource.category,
        description:
          i === 0
            ? describeCategory(actualCat, hourly[i].isDay)
            : shiftedSource.description,
        isCalibrated: true
      };
    }

    summaryBanner = `Perubahan cuaca datang 1 jam lebih cepat dari perkiraan. Timeline jam keluar dan waktu reda otomatis dimajukan 1 jam.`;
    shiftNote = 'Karena turun lebih cepat, kemungkinan reda juga bisa lebih awal.';
  } else if (report.timing === 'delayed') {
    // Rain onset shifted +1 hour later -> bonus dry window right now!
    const dryCat = actualIsRain ? 'cloudy' : actualCat;
    current.category = dryCat;
    current.rainProb = actualIsRain ? 45 : 18;
    current.description = describeCategory(dryCat, current.isDay);
    bonusWindowActive = !actualIsRain;

    const original = bundle.hourly;
    if (hourly[0]) {
      hourly[0] = {
        ...hourly[0],
        rainProb: actualIsRain ? 45 : 18,
        rainMm: 0,
        category: dryCat,
        description: describeCategory(dryCat, hourly[0].isDay),
        isCalibrated: true
      };
    }
    for (let i = 1; i < Math.min(8, hourly.length); i++) {
      const prevSource = original[i - 1];
      hourly[i] = {
        ...hourly[i],
        rainProb: i === 1 ? Math.max(prevSource.rainProb, 68) : prevSource.rainProb,
        rainMm: prevSource.rainMm,
        category: i === 1 && prevSource.rainProb < 50 ? 'rain' : prevSource.category,
        description:
          i === 1 && prevSource.rainProb < 50
            ? 'Potensi Hujan Susulan'
            : prevSource.description,
        isCalibrated: true
      };
    }

    summaryBanner = `Cuaca di ramalan telat turun! Ada jendela bonus sekitar 45-60 menit sekarang sebelum potensi hujan bergeser masuk di jam berikutnya.`;
    shiftNote = 'Kalau perlu pergi dekat, berangkat sekarang mumpung masih kering.';
  }

  return {
    bundle: {
      ...bundle,
      current,
      hourly
    },
    activeReport: report,
    summaryBanner,
    shiftNote,
    bonusWindowActive
  };
}
