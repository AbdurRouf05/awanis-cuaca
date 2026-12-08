import { getDefaultLocation, isInIndonesia } from './locations';
import type { LocationPreset, RealityReport, WeatherBundle } from './types';

const KEYS = {
  selectedLocation: 'awanis_selected_location_v1',
  favorites: 'awanis_favorites_v1',
  weatherCache: 'awanis_weather_cache_v1',
  realityReports: 'awanis_reality_reports_v1',
  realityLog: 'awanis_reality_log_v1',
  checklist: 'awanis_checklist_v1',
  installSnoozeUntil: 'awanis_install_snooze_until_v1',
  appInstalled: 'awanis_app_installed_v1',
  gpsPrompted: 'awanis_gps_prompted_v1',
  displayName: 'awanis_display_name_v1',
  notifyEnabled: 'awanis_notify_enabled_v1',
  lastNotifyAt: 'awanis_last_notify_at_v1'
};

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined' || !window.localStorage) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota / private mode storage errors
  }
}

export function loadSelectedLocation(): LocationPreset {
  const saved = readJson<LocationPreset>(KEYS.selectedLocation, getDefaultLocation());
  // Jika sebelumnya tersimpan titik GPS nyasar ke luar Indonesia (mis. VPN/browser desktop), kembalikan ke default
  if (saved.id?.startsWith('gps-') && !isInIndonesia(saved.lat, saved.lon)) {
    return getDefaultLocation();
  }
  return saved;
}

export function saveSelectedLocation(location: LocationPreset): void {
  writeJson(KEYS.selectedLocation, location);
}

export function loadDisplayName(): string {
  return readJson<string>(KEYS.displayName, '');
}

export function saveDisplayName(name: string): void {
  writeJson(KEYS.displayName, name.trim().slice(0, 32));
}

export function loadNotifyEnabled(): boolean {
  return readJson<boolean>(KEYS.notifyEnabled, false);
}

export function saveNotifyEnabled(enabled: boolean): void {
  writeJson(KEYS.notifyEnabled, enabled);
}

export function loadLastNotifyAt(): number {
  return readJson<number>(KEYS.lastNotifyAt, 0);
}

export function saveLastNotifyAt(ts: number): void {
  writeJson(KEYS.lastNotifyAt, ts);
}

export function loadFavoriteLocations(): LocationPreset[] {
  return readJson<LocationPreset[]>(KEYS.favorites, [getDefaultLocation()]);
}

export function saveFavoriteLocations(favorites: LocationPreset[]): void {
  writeJson(KEYS.favorites, favorites);
}

export function loadCachedWeather(locationId: string): WeatherBundle | null {
  const map = readJson<Record<string, WeatherBundle>>(KEYS.weatherCache, {});
  return map[locationId] ?? null;
}

export function saveCachedWeather(bundle: WeatherBundle): void {
  const map = readJson<Record<string, WeatherBundle>>(KEYS.weatherCache, {});
  map[bundle.location.id] = bundle;
  // Keep at most 12 cached locations so localStorage stays lean
  const entries = Object.entries(map).sort((a, b) => b[1].fetchedAt - a[1].fetchedAt);
  const trimmed = Object.fromEntries(entries.slice(0, 12));
  writeJson(KEYS.weatherCache, trimmed);
}

export function loadActiveRealityReport(locationId: string): RealityReport | null {
  const map = readJson<Record<string, RealityReport>>(KEYS.realityReports, {});
  const report = map[locationId];
  if (!report) return null;
  if (Date.now() > report.expiresAt) {
    delete map[locationId];
    writeJson(KEYS.realityReports, map);
    return null;
  }
  return report;
}

export function saveRealityReport(report: RealityReport): void {
  const map = readJson<Record<string, RealityReport>>(KEYS.realityReports, {});
  map[report.locationId] = report;
  writeJson(KEYS.realityReports, map);

  const log = loadRealityLog();
  const nextLog = [report, ...log.filter((item) => item.id !== report.id)].slice(0, 12);
  writeJson(KEYS.realityLog, nextLog);
}

export function clearRealityReport(locationId: string): void {
  const map = readJson<Record<string, RealityReport>>(KEYS.realityReports, {});
  if (map[locationId]) {
    delete map[locationId];
    writeJson(KEYS.realityReports, map);
  }
}

export function loadRealityLog(): RealityReport[] {
  const list = readJson<RealityReport[]>(KEYS.realityLog, []);
  const todayStr = new Date().toISOString().slice(0, 10);
  return list.filter((item) => new Date(item.timestamp).toISOString().slice(0, 10) === todayStr);
}

interface ChecklistStore {
  date: string;
  checkedIds: string[];
}

export function loadDailyChecklist(): string[] {
  const today = new Date().toISOString().slice(0, 10);
  const stored = readJson<ChecklistStore>(KEYS.checklist, { date: today, checkedIds: [] });
  if (stored.date !== today) return [];
  return stored.checkedIds;
}

export function saveDailyChecklist(checkedIds: string[]): void {
  const today = new Date().toISOString().slice(0, 10);
  writeJson<ChecklistStore>(KEYS.checklist, { date: today, checkedIds });
}

export function isInstallPromptSnoozed(): boolean {
  if (typeof window === 'undefined' || !window.localStorage) return false;
  if (window.localStorage.getItem(KEYS.appInstalled) === '1') return true;
  const raw = window.localStorage.getItem(KEYS.installSnoozeUntil);
  if (!raw) return false;
  const until = Number(raw);
  return Number.isFinite(until) && Date.now() < until;
}

export function snoozeInstallPrompt(days = 3): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    const until = Date.now() + days * 24 * 60 * 60 * 1000;
    window.localStorage.setItem(KEYS.installSnoozeUntil, String(until));
  } catch {
    // Ignore storage errors
  }
}

export function clearInstallSnooze(): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.removeItem(KEYS.installSnoozeUntil);
  } catch {
    // Ignore
  }
}

export function markAppInstalled(): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(KEYS.appInstalled, '1');
    window.localStorage.removeItem(KEYS.installSnoozeUntil);
  } catch {
    // Ignore
  }
}

export function hasSavedLocation(): boolean {
  if (typeof window === 'undefined' || !window.localStorage) return false;
  try {
    return window.localStorage.getItem(KEYS.selectedLocation) !== null;
  } catch {
    return false;
  }
}

export function hasPromptedInitialGps(): boolean {
  if (typeof window === 'undefined' || !window.localStorage) return false;
  try {
    return window.localStorage.getItem(KEYS.gpsPrompted) === '1';
  } catch {
    return false;
  }
}

export function markInitialGpsPrompted(): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(KEYS.gpsPrompted, '1');
  } catch {
    // Ignore storage errors
  }
}
