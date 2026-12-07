import { describe, expect, it } from 'vitest';
import { computeOutfitAndActivities, computePlanAdvice, computeQuickWindow } from '../advisor';
import { findNearestPreset, getDefaultLocation, resolveGpsToLocation } from '../locations';
import { applyRealityCalibration, createRealityReport } from '../realityCheck';
import type { HourlyPoint, WeatherBundle } from '../types';

function makeHourly(rainProbs: number[], startHour = 9): HourlyPoint[] {
  return rainProbs.map((prob, idx) => {
    const hour = (startHour + idx) % 24;
    const isWet = prob >= 50;
    return {
      time: `2026-12-08T${String(hour).padStart(2, '0')}:00`,
      hour,
      hourLabel: `${String(hour).padStart(2, '0')}:00`,
      temp: isWet ? 25 : 31,
      apparentTemp: isWet ? 27 : 34,
      rainProb: prob,
      rainMm: isWet ? 1.8 : 0,
      weatherCode: isWet ? 61 : 1,
      category: isWet ? 'rain' : 'sunny',
      description: isWet ? 'Hujan Turun' : 'Cerah Manis',
      uvIndex: hour >= 10 && hour <= 14 ? 8 : 2,
      windKmh: 10,
      humidity: isWet ? 90 : 72,
      isDay: hour >= 6 && hour < 18
    };
  });
}

function makeBundle(rainProbs: number[]): WeatherBundle {
  const hourly = makeHourly(rainProbs, 9);
  const first = hourly[0];
  return {
    location: getDefaultLocation(),
    fetchedAt: Date.now(),
    sources: ['bmkg', 'open-meteo'],
    isOfflineCache: false,
    current: {
      time: first.time,
      temp: first.temp,
      apparentTemp: first.apparentTemp,
      humidity: first.humidity,
      windKmh: first.windKmh,
      rainProb: first.rainProb,
      rainMm: first.rainMm,
      uvIndex: first.uvIndex,
      weatherCode: first.weatherCode,
      category: first.category,
      description: first.description,
      isDay: first.isDay
    },
    hourly,
    daily: [
      {
        date: '2026-12-08',
        dayLabel: 'Hari Ini',
        tempMax: 32,
        tempMin: 23,
        rainProbMax: Math.max(...rainProbs),
        uvMax: 8.5,
        weatherCode: 61,
        category: 'rain',
        description: 'Hujan Turun',
        sunrise: '05:15',
        sunset: '17:45'
      }
    ]
  };
}

describe('locations', () => {
  it('resolves Lumajang Kota as default with valid BMKG adm4', () => {
    const def = getDefaultLocation();
    expect(def.id).toBe('lumajang-kota');
    expect(def.adm4).toMatch(/^\d{2}\.\d{2}\.\d{2}\.\d{4}$/);
  });

  it('finds Lumajang Kota for nearby GPS coordinates', () => {
    const nearest = findNearestPreset(-8.133, 113.22, 18);
    expect(nearest?.id).toBe('lumajang-kota');
  });

  it('resolves GPS coordinates inside Lumajang directly to lumajang-kota with adm4', async () => {
    const resolved = await resolveGpsToLocation(-8.131, 113.213);
    expect(resolved.id).toBe('lumajang-kota');
    expect(resolved.adm4).toBe('35.08.10.1003');
  });
});

describe('realityCheck calibration', () => {
  it('activates bonus window and delays rain +1h when user reports delayed', () => {
    const bundle = makeBundle([75, 80, 20, 15, 10, 10]);
    const report = createRealityReport({
      locationId: bundle.location.id,
      locationName: bundle.location.name,
      timing: 'delayed',
      actualCondition: 'cloudy',
      forecastWasRainy: true
    });

    const calibrated = applyRealityCalibration(bundle, report);
    expect(calibrated.bonusWindowActive).toBe(true);
    expect(calibrated.bundle.hourly[0].rainProb).toBeLessThan(30);
    expect(calibrated.bundle.hourly[1].rainProb).toBeGreaterThanOrEqual(68);
  });

  it('shifts rain earlier when user reports earlier', () => {
    const bundle = makeBundle([15, 85, 80, 20, 15, 10]);
    const report = createRealityReport({
      locationId: bundle.location.id,
      locationName: bundle.location.name,
      timing: 'earlier',
      actualCondition: 'rain',
      forecastWasRainy: false
    });

    const calibrated = applyRealityCalibration(bundle, report);
    expect(calibrated.bundle.hourly[0].rainProb).toBeGreaterThanOrEqual(80);
    expect(calibrated.bundle.hourly[0].isCalibrated).toBe(true);
  });

  it('flips dry forecast to rain and rain forecast to dry when cancelled', () => {
    const rainyBundle = makeBundle([80, 75, 70, 20]);
    const dryReport = createRealityReport({
      locationId: rainyBundle.location.id,
      locationName: rainyBundle.location.name,
      timing: 'cancelled',
      actualCondition: 'sunny',
      forecastWasRainy: true
    });
    const resDry = applyRealityCalibration(rainyBundle, dryReport);
    expect(resDry.bundle.hourly[0].rainProb).toBeLessThanOrEqual(20);
    expect(resDry.bundle.current.category).toBe('sunny');

    const dryBundle = makeBundle([10, 15, 15, 20]);
    const rainReport = createRealityReport({
      locationId: dryBundle.location.id,
      locationName: dryBundle.location.name,
      timing: 'cancelled',
      actualCondition: 'rain',
      forecastWasRainy: false
    });
    const resRain = applyRealityCalibration(dryBundle, rainReport);
    expect(resRain.bundle.hourly[0].rainProb).toBeGreaterThanOrEqual(85);
    expect(resRain.bundle.current.category).toBe('rain');
  });
});

describe('advisor engine', () => {
  it('detects leave-before and wait-after windows plus Plan A/B', () => {
    const hourly = makeHourly([15, 15, 80, 85, 20, 15, 15, 15], 9);
    const qw = computeQuickWindow(hourly);
    expect(qw.status).toBe('go-before');
    expect(qw.leaveBefore?.timeLabel).toBe('11:00');
    expect(qw.waitUntil?.timeLabel).toBe('13:00');
    expect(qw.ifHappens.length).toBeGreaterThan(10);
    expect(qw.ifNotHappens.length).toBeGreaterThan(10);
  });

  it('suggests earlier or later shift options when planned window is rainy', () => {
    const hourly = makeHourly([10, 15, 85, 85, 15, 10, 10, 10], 9);
    const plan = computePlanAdvice(hourly, {
      startHourOffset: 2,
      durationHours: 2,
      transport: 'motor',
      activity: 'nongkrong'
    });
    expect(plan.verdictTone).toBe('rain');
    expect(plan.earlierOption).not.toBeNull();
    expect(plan.laterOption).not.toBeNull();
    expect(plan.planIfHappens).toContain('jas hujan');
    expect(plan.planIfNotHappens.length).toBeGreaterThan(10);
  });

  it('recommends SPF 50+ and sunscreen in checklist when UV is high', () => {
    const bundle = makeBundle([10, 10, 10, 10, 10, 10, 10, 10]);
    const { outfit, activities } = computeOutfitAndActivities(
      bundle.current,
      bundle.hourly,
      bundle.daily
    );
    expect(outfit.uvBadge).toContain('SPF 50+');
    expect(outfit.checklist.some((c) => c.id === 'sunscreen')).toBe(true);
    expect(activities).toHaveLength(4);
  });
});
