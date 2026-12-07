<script lang="ts">
  import { onMount } from 'svelte';
  import AwanisMascot from './components/AwanisMascot.svelte';
  import CuteIcons from './components/CuteIcons.svelte';
  import HeroWeatherCard from './components/HeroWeatherCard.svelte';
  import RealityCheckCard from './components/RealityCheckCard.svelte';
  import HourlyStrip from './components/HourlyStrip.svelte';
  import PlanCalculator from './components/PlanCalculator.svelte';
  import OutfitActivityTab from './components/OutfitActivityTab.svelte';
  import LocationPicker from './components/LocationPicker.svelte';
  import { fetchHybridWeather, isRainyCategory } from './lib/weatherApi';
  import { applyRealityCalibration, createRealityReport } from './lib/realityCheck';
  import { computeQuickWindow } from './lib/advisor';
  import {
    clearRealityReport,
    loadActiveRealityReport,
    loadDailyChecklist,
    loadFavoriteLocations,
    loadRealityLog,
    loadSelectedLocation,
    saveDailyChecklist,
    saveFavoriteLocations,
    saveRealityReport,
    saveSelectedLocation
  } from './lib/storage';
  import type {
    LocationPreset,
    RealityCondition,
    RealityReport,
    RealityTiming,
    WeatherBundle
  } from './lib/types';

  type TabId = 'beranda' | 'rencana' | 'gaya' | 'wilayah';

  interface BeforeInstallPromptEvent extends Event {
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
  }

  const initialLocation = loadSelectedLocation();
  let activeTab = $state<TabId>('beranda');
  let selectedLocation = $state<LocationPreset>(initialLocation);
  let favorites = $state<LocationPreset[]>(loadFavoriteLocations());
  let rawBundle = $state<WeatherBundle | null>(null);
  let activeReport = $state<RealityReport | null>(
    loadActiveRealityReport(initialLocation.id)
  );
  let todayLog = $state<RealityReport[]>(loadRealityLog());
  let checkedIds = $state<string[]>(loadDailyChecklist());

  let loading = $state(true);
  let errorMsg = $state<string | null>(null);
  let isOnline = $state(typeof navigator !== 'undefined' ? navigator.onLine : true);
  let installPromptEvent = $state<BeforeInstallPromptEvent | null>(null);
  let installDismissed = $state(false);

  const calibrated = $derived.by(() => {
    if (!rawBundle) return null;
    return applyRealityCalibration(rawBundle, activeReport);
  });

  const quickWindow = $derived.by(() => {
    if (!calibrated) return null;
    return computeQuickWindow(calibrated.bundle.hourly, calibrated);
  });

  async function loadWeather(loc: LocationPreset, force = false) {
    loading = true;
    errorMsg = null;
    try {
      const data = await fetchHybridWeather(loc, force);
      rawBundle = data;
      activeReport = loadActiveRealityReport(loc.id);
    } catch (err) {
      errorMsg =
        err instanceof Error ? err.message : 'Gagal memuat data cuaca saat ini.';
    } finally {
      loading = false;
    }
  }

  function handleSelectLocation(loc: LocationPreset) {
    selectedLocation = loc;
    saveSelectedLocation(loc);
    activeReport = loadActiveRealityReport(loc.id);
    activeTab = 'beranda';
    loadWeather(loc, false);
  }

  function handleToggleFavorite(loc: LocationPreset) {
    const exists = favorites.some((f) => f.id === loc.id);
    const next = exists
      ? favorites.filter((f) => f.id !== loc.id)
      : [loc, ...favorites].slice(0, 12);
    favorites = next;
    saveFavoriteLocations(next);
  }

  function handleSubmitReality(timing: RealityTiming, condition: RealityCondition) {
    if (!rawBundle) return;
    const forecastWasRainy =
      rawBundle.current.rainProb >= 50 || isRainyCategory(rawBundle.current.category);
    const report = createRealityReport({
      locationId: selectedLocation.id,
      locationName: selectedLocation.name,
      timing,
      actualCondition: condition,
      forecastWasRainy
    });
    saveRealityReport(report);
    activeReport = report;
    todayLog = loadRealityLog();
  }

  function handleResetReality() {
    clearRealityReport(selectedLocation.id);
    activeReport = null;
  }

  function handleToggleChecklist(id: string) {
    const next = checkedIds.includes(id)
      ? checkedIds.filter((x) => x !== id)
      : [...checkedIds, id];
    checkedIds = next;
    saveDailyChecklist(next);
  }

  async function handleInstallApp() {
    if (!installPromptEvent) return;
    await installPromptEvent.prompt();
    const choice = await installPromptEvent.userChoice;
    if (choice.outcome === 'accepted') {
      installPromptEvent = null;
    }
  }

  onMount(() => {
    loadWeather(selectedLocation, false);

    const onOnline = () => {
      isOnline = true;
      loadWeather(selectedLocation, true);
    };
    const onOffline = () => {
      isOnline = false;
    };
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      installPromptEvent = e as BeforeInstallPromptEvent;
    };

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    window.addEventListener('beforeinstallprompt', onBeforeInstall);

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
    };
  });
</script>

<main class="app-shell">
  <!-- Header Brand Strip -->
  <header class="brand-bar">
    <div class="brand-left">
      <span class="brand-dot" aria-hidden="true"></span>
      <span class="brand-name font-display">Awanis</span>
      <span class="brand-tag">Teman Cuaca</span>
    </div>

    {#if !isOnline}
      <span class="pill pill-caution offline-pill">
        <CuteIcons name="offline" size={13} />
        Mode Offline
      </span>
    {:else if installPromptEvent && !installDismissed}
      <div class="install-wrap">
        <button type="button" class="pill pill-pink install-btn" onclick={handleInstallApp}>
          <CuteIcons name="sparkle" size={13} />
          Pasang di HP
        </button>
        <button
          type="button"
          class="dismiss-x"
          onclick={() => (installDismissed = true)}
          aria-label="Tutup ajakan pasang"
        >
          x
        </button>
      </div>
    {/if}
  </header>

  {#if loading && !calibrated}
    <section class="card loading-card">
      <div class="loading-mascot">
        <AwanisMascot mood="partly-cloudy" size={120} />
        <p>Awanis lagi ngecek langit {selectedLocation.name}...</p>
      </div>
      <div class="skeleton-box" style="height: 84px;"></div>
      <div class="skeleton-box" style="height: 110px;"></div>
    </section>
  {:else if errorMsg && !calibrated}
    <section class="card error-card">
      <AwanisMascot mood="curious" size={115} />
      <h2 class="font-display">Ups, koneksi lagi malu-malu</h2>
      <p>{errorMsg}</p>
      <button type="button" class="primary-btn" onclick={() => loadWeather(selectedLocation, true)}>
        <CuteIcons name="refresh" size={16} />
        Coba Muat Ulang
      </button>
    </section>
  {:else if calibrated && quickWindow}
    {#if activeTab === 'beranda'}
      <HeroWeatherCard
        bundle={calibrated.bundle}
        {quickWindow}
        {loading}
        onRefresh={() => loadWeather(selectedLocation, true)}
        onOpenLocations={() => (activeTab = 'wilayah')}
        onOpenPlanner={() => (activeTab = 'rencana')}
      />

      <RealityCheckCard
        {calibrated}
        {todayLog}
        onSubmitReport={handleSubmitReality}
        onResetReport={handleResetReality}
      />

      <HourlyStrip hourly={calibrated.bundle.hourly} daily={calibrated.bundle.daily} />
    {:else if activeTab === 'rencana'}
      <PlanCalculator
        hourly={calibrated.bundle.hourly}
        locationName={calibrated.bundle.location.name}
      />
    {:else if activeTab === 'gaya'}
      <OutfitActivityTab
        current={calibrated.bundle.current}
        hourly={calibrated.bundle.hourly}
        daily={calibrated.bundle.daily}
        {checkedIds}
        onToggleChecklist={handleToggleChecklist}
      />
    {:else if activeTab === 'wilayah'}
      <LocationPicker
        {selectedLocation}
        {favorites}
        onSelect={handleSelectLocation}
        onToggleFavorite={handleToggleFavorite}
      />
    {/if}
  {/if}
</main>

<nav class="bottom-nav" aria-label="Navigasi utama">
  <button
    type="button"
    class="nav-item"
    class:active={activeTab === 'beranda'}
    onclick={() => (activeTab = 'beranda')}
  >
    <CuteIcons name="home" size={20} />
    <span>Beranda</span>
  </button>

  <button
    type="button"
    class="nav-item"
    class:active={activeTab === 'rencana'}
    onclick={() => (activeTab = 'rencana')}
  >
    <CuteIcons name="calendar" size={20} />
    <span>Rencana</span>
  </button>

  <button
    type="button"
    class="nav-item"
    class:active={activeTab === 'gaya'}
    onclick={() => (activeTab = 'gaya')}
  >
    <CuteIcons name="bag" size={20} />
    <span>Gaya</span>
  </button>

  <button
    type="button"
    class="nav-item"
    class:active={activeTab === 'wilayah'}
    onclick={() => (activeTab = 'wilayah')}
  >
    <CuteIcons name="map-pin" size={20} />
    <span>Wilayah</span>
  </button>
</nav>

<style>
  .brand-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 2px 4px;
  }

  .brand-left {
    display: flex;
    align-items: center;
    gap: 7px;
  }

  .brand-dot {
    width: 11px;
    height: 11px;
    border-radius: 999px;
    background: linear-gradient(135deg, #ff9ebc 0%, #e8638f 100%);
    box-shadow: 0 0 0 3px #ffe2ec;
  }

  .brand-name {
    font-size: 20px;
    font-weight: 700;
    color: var(--ink-primary);
    letter-spacing: -0.3px;
  }

  .brand-tag {
    font-size: 11.5px;
    font-weight: 600;
    color: var(--accent-pink-deep);
    background: var(--bg-soft);
    border: 1px solid var(--border-pink);
    border-radius: 999px;
    padding: 3px 9px;
  }

  .install-wrap {
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }

  .install-btn {
    cursor: pointer;
    font-size: 11.5px;
    padding: 5px 10px;
  }

  .dismiss-x {
    width: 22px;
    height: 22px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 700;
    color: var(--ink-secondary);
    background: var(--bg-soft);
  }

  .offline-pill {
    font-size: 11.5px;
  }

  .loading-card,
  .error-card {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: 12px;
    padding: 28px 18px;
  }

  .loading-mascot {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
  }

  .loading-mascot p,
  .error-card p {
    margin: 0;
    font-size: 13.5px;
    color: var(--ink-secondary);
  }

  .error-card h2 {
    margin: 0;
    font-size: 19px;
    color: var(--ink-primary);
  }
</style>
