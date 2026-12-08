<script lang="ts">
  import { onMount } from 'svelte';
  import AwanisMascot from './components/AwanisMascot.svelte';
  import CuteIcons from './components/CuteIcons.svelte';
  import HeroWeatherCard from './components/HeroWeatherCard.svelte';
  import HourlyStrip from './components/HourlyStrip.svelte';
  import InstallPromptSheet from './components/InstallPromptSheet.svelte';
  import LocationPicker from './components/LocationPicker.svelte';
  import OutfitActivityTab from './components/OutfitActivityTab.svelte';
  import PlanCalculator from './components/PlanCalculator.svelte';
  import RealityCheckCard from './components/RealityCheckCard.svelte';
  import SakuraDeco from './components/SakuraDeco.svelte';
  import { computeQuickWindow } from './lib/advisor';
  import { isInIndonesia, resolveGpsToLocation } from './lib/locations';
  import { applyRealityCalibration, createRealityReport } from './lib/realityCheck';
  import {
    clearRealityReport,
    hasPromptedInitialGps,
    hasSavedLocation,
    isInstallPromptSnoozed,
    loadActiveRealityReport,
    loadDailyChecklist,
    loadDisplayName,
    loadFavoriteLocations,
    loadLastNotifyAt,
    loadNotifyEnabled,
    loadRealityLog,
    loadSelectedLocation,
    markAppInstalled,
    markInitialGpsPrompted,
    saveDailyChecklist,
    saveDisplayName,
    saveFavoriteLocations,
    saveLastNotifyAt,
    saveNotifyEnabled,
    saveRealityReport,
    saveSelectedLocation,
    snoozeInstallPrompt
  } from './lib/storage';
  import type {
    LocationPreset,
    RealityCondition,
    RealityReport,
    RealityTiming,
    WeatherBundle
  } from './lib/types';
  import { fetchHybridWeather, isRainyCategory } from './lib/weatherApi';

  type TabId = 'beranda' | 'rencana' | 'gaya' | 'wilayah';

  interface BeforeInstallPromptEvent extends Event {
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
  }

  const initialLocation = loadSelectedLocation();
  let activeTab = $state<TabId>('beranda');
  let selectedLocation = $state<LocationPreset>(initialLocation);
  let displayName = $state<string>(loadDisplayName());
  let notifyEnabled = $state<boolean>(loadNotifyEnabled());
  let favorites = $state<LocationPreset[]>(loadFavoriteLocations());
  let rawBundle = $state<WeatherBundle | null>(null);
  let activeReport = $state<RealityReport | null>(
    loadActiveRealityReport(initialLocation.id)
  );
  let todayLog = $state<RealityReport[]>(loadRealityLog());
  let checkedIds = $state<string[]>(loadDailyChecklist());

  let loading = $state(true);
  let gpsDetecting = $state(false);
  let errorMsg = $state<string | null>(null);
  let isOnline = $state(typeof navigator !== 'undefined' ? navigator.onLine : true);
  let installPromptEvent = $state<BeforeInstallPromptEvent | null>(null);
  let installSheetOpen = $state(false);
  let isStandalone = $state(false);
  let toastMessage = $state<string | null>(null);
  let toastTimer: ReturnType<typeof setTimeout> | null = null;

  const calibrated = $derived.by(() => {
    if (!rawBundle) return null;
    return applyRealityCalibration(rawBundle, activeReport);
  });

  const quickWindow = $derived.by(() => {
    if (!calibrated) return null;
    return computeQuickWindow(calibrated.bundle.hourly, calibrated);
  });

  function showToast(msg: string) {
    toastMessage = msg;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastMessage = null;
    }, 3200);
  }

  function detectStandalone(): boolean {
    if (typeof window === 'undefined') return false;
    const nav = window.navigator as Navigator & { standalone?: boolean };
    return (
      window.matchMedia('(display-mode: standalone)').matches || nav.standalone === true
    );
  }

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

  async function sendWeatherNotification(title: string, body: string, tag = 'awanis-weather') {
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return false;
    const opts = { body, icon: '/icon-192.png', badge: '/icon-192.png', tag };
    try {
      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg && reg.showNotification) {
          await reg.showNotification(title, opts);
          return true;
        }
      }
    } catch {
      // fallback to window Notification
    }
    try {
      new Notification(title, opts);
      return true;
    } catch {
      return false;
    }
  }

  async function handleToggleNotify(next: boolean) {
    if (!next) {
      notifyEnabled = false;
      saveNotifyEnabled(false);
      showToast('Notifikasi cuaca dimatikan.');
      return;
    }
    if (typeof Notification === 'undefined') {
      showToast('Browser ini belum mendukung notifikasi. Di iPhone, pasang dulu ke Layar Utama.');
      return;
    }
    let perm = Notification.permission;
    if (perm === 'default') perm = await Notification.requestPermission();
    if (perm !== 'granted') {
      notifyEnabled = false;
      saveNotifyEnabled(false);
      showToast('Izin notifikasi belum diizinkan.');
      return;
    }
    notifyEnabled = true;
    saveNotifyEnabled(true);
    showToast('Notifikasi cuaca Awanis aktif!');
    await sendWeatherNotification(
      'Awanis — Cuaca',
      `Notifikasi hujan untuk ${selectedLocation.name} sudah aktif!`,
      'awanis-on'
    );
  }

  async function handleTestNotify() {
    if (typeof Notification === 'undefined') {
      showToast('Browser ini belum mendukung notifikasi.');
      return;
    }
    let perm = Notification.permission;
    if (perm === 'default') perm = await Notification.requestPermission();
    if (perm !== 'granted') {
      showToast('Izin notifikasi belum diizinkan.');
      return;
    }
    const ok = await sendWeatherNotification(
      `Awanis · ${selectedLocation.name}`,
      quickWindow ? quickWindow.headline : 'Halo! Notifikasi cuaca Awanis berjalan lancar.',
      'awanis-test'
    );
    showToast(ok ? 'Notifikasi tes dikirim!' : 'Gagal menampilkan notifikasi.');
  }

  $effect(() => {
    if (!notifyEnabled || !quickWindow || !calibrated) return;
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
    const isRainAlert =
      quickWindow.status === 'go-before' ||
      quickWindow.status === 'wait-after' ||
      quickWindow.status === 'rain-long';
    if (!isRainAlert) return;
    const now = Date.now();
    if (now - loadLastNotifyAt() < 3 * 60 * 60 * 1000) return;
    saveLastNotifyAt(now);
    void sendWeatherNotification(
      `Awanis · ${calibrated.bundle.location.name}`,
      `${quickWindow.headline} — ${quickWindow.subtext}`,
      `awanis-rain-${calibrated.bundle.location.id}`
    );
  });

  function handleSaveDisplayName(name: string) {
    const clean = name.trim().slice(0, 32);
    displayName = clean;
    saveDisplayName(clean);
    showToast(clean ? `Sapaan diubah jadi "${clean}"` : 'Sapaan dikembalikan ke default.');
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
    showToast(exists ? `${loc.name} dihapus dari favorit.` : `${loc.name} disimpan ke favorit.`);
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
    showToast('Catatan langit disimpan.');
  }

  function handleResetReality() {
    clearRealityReport(selectedLocation.id);
    activeReport = null;
    showToast('Kalibrasi direset ke ramalan asli.');
  }

  function handleToggleChecklist(id: string) {
    const next = checkedIds.includes(id)
      ? checkedIds.filter((x) => x !== id)
      : [...checkedIds, id];
    checkedIds = next;
    saveDailyChecklist(next);
  }

  async function handleInstallApp() {
    if (!installPromptEvent) {
      installSheetOpen = true;
      return;
    }
    const evt = installPromptEvent;
    installPromptEvent = null;
    await evt.prompt();
    const choice = await evt.userChoice;
    if (choice.outcome === 'accepted') {
      installSheetOpen = false;
      markAppInstalled();
      showToast('Awanis siap di layar utama HP.');
    } else {
      snoozeInstallPrompt(3);
      installSheetOpen = false;
    }
  }

  function handleCloseInstallSheet() {
    snoozeInstallPrompt(3);
    installSheetOpen = false;
  }

  async function handleCopyLink() {
    const url = typeof window !== 'undefined' ? window.location.href : 'https://awanis-cuaca.vercel.app';
    try {
      await navigator.clipboard.writeText(url);
      showToast('Link disalin! Buka di Chrome untuk pasang aplikasi.');
    } catch {
      showToast('Salin alamat dari bar browser lalu buka di Chrome.');
    }
  }

  $effect(() => {
    if (typeof document !== 'undefined') {
      document.body.classList.toggle('noscroll', installSheetOpen);
    }
  });

  async function detectGpsLocation(isAutoFirstOpen = false): Promise<void> {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      if (!isAutoFirstOpen) {
        showToast('Perangkat tidak mendukung GPS browser.');
      }
      return;
    }

    gpsDetecting = true;
    try {
      const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: false,
          timeout: 7500,
          maximumAge: 300000
        });
      });

      if (isAutoFirstOpen) markInitialGpsPrompted();
      if (isAutoFirstOpen && !isInIndonesia(pos.coords.latitude, pos.coords.longitude)) {
        // Jangan otomatis pindah ke luar Indonesia (mis. VPN / lokasi browser desktop)
        return;
      }
      const loc = await resolveGpsToLocation(pos.coords.latitude, pos.coords.longitude);
      selectedLocation = loc;
      saveSelectedLocation(loc);
      activeReport = loadActiveRealityReport(loc.id);
      await loadWeather(loc, false);
      showToast(`Lokasi sesuai GPS: ${loc.name}`);
    } catch {
      if (isAutoFirstOpen) {
        markInitialGpsPrompted();
      } else {
        showToast('Izin lokasi belum aktif atau sinyal GPS belum tersedia.');
      }
    } finally {
      gpsDetecting = false;
    }
  }

  onMount(() => {
    isStandalone = detectStandalone();
    loadWeather(selectedLocation, false);

    const shouldAutoGps =
      !hasSavedLocation() &&
      !hasPromptedInitialGps() &&
      typeof navigator !== 'undefined' &&
      !!navigator.geolocation;

    let autoOfferTimer: ReturnType<typeof setTimeout> | null = null;
    let postGpsTimer: ReturnType<typeof setTimeout> | null = null;

    if (shouldAutoGps) {
      autoOfferTimer = setTimeout(async () => {
        await detectGpsLocation(true);
        postGpsTimer = setTimeout(() => {
          if (!isStandalone && !isInstallPromptSnoozed()) {
            installSheetOpen = true;
          }
        }, 650);
      }, 480);
    } else {
      // Automatically offer app installation on first visit (if not installed & not snoozed)
      autoOfferTimer = setTimeout(() => {
        if (!isStandalone && !isInstallPromptSnoozed()) {
          installSheetOpen = true;
        }
      }, 950);
    }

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
      if (!gpsDetecting && !isStandalone && !isInstallPromptSnoozed()) {
        installSheetOpen = true;
      }
    };
    const onInstalled = () => {
      installPromptEvent = null;
      installSheetOpen = false;
      isStandalone = true;
      markAppInstalled();
      showToast('Awanis terpasang! Buka dari layar utama HP.');
    };

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);

    return () => {
      if (autoOfferTimer) clearTimeout(autoOfferTimer);
      if (postGpsTimer) clearTimeout(postGpsTimer);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  });
</script>

<SakuraDeco kind="petals" />

<div class="app-frame">
  <main class="app-shell">
    {#if !isOnline}
      <div class="offline-strip">
        <CuteIcons name="offline" size={14} />
        <span>Mode offline · menampilkan catatan cuaca terakhir yang tersimpan</span>
      </div>
    {/if}

    {#if loading && !calibrated}
      <section class="card loading-card">
        <AwanisMascot mood="partly-cloudy" size={108} />
        <p class="hand">Awanis lagi melihat langit {selectedLocation.name}...</p>
        <div class="skeleton-box" style="width: 100%; height: 84px;"></div>
        <div class="skeleton-box" style="width: 100%; height: 104px;"></div>
      </section>
    {:else if errorMsg && !calibrated}
      <section class="card error-card">
        <AwanisMascot mood="curious" size={104} />
        <h2>Ups, koneksi lagi malu-malu</h2>
        <p class="muted">{errorMsg}</p>
        <button type="button" class="btn" onclick={() => loadWeather(selectedLocation, true)}>
          <CuteIcons name="refresh" size={17} />
          Coba Muat Ulang
        </button>
      </section>
    {:else if calibrated && quickWindow}
      {#if activeTab === 'beranda'}
        <div class="home-grid">
          <div class="home-col">
            <HeroWeatherCard
              bundle={calibrated.bundle}
              {quickWindow}
              {displayName}
              {loading}
              {gpsDetecting}
              {isStandalone}
              onRefresh={() => loadWeather(selectedLocation, true)}
              onUseGps={() => detectGpsLocation(false)}
              onOpenInstall={() => (installSheetOpen = true)}
              onOpenLocations={() => (activeTab = 'wilayah')}
              onOpenPlanner={() => (activeTab = 'rencana')}
            />

            <HourlyStrip hourly={calibrated.bundle.hourly} daily={calibrated.bundle.daily} />
          </div>

          <div class="home-col">
            <RealityCheckCard
              {calibrated}
              {todayLog}
              onSubmitReport={handleSubmitReality}
              onResetReport={handleResetReality}
            />

            <InstallPromptSheet
              variant="card"
              canNativeInstall={!!installPromptEvent}
              {isStandalone}
              onInstall={handleInstallApp}
              onOpenGuide={() => (installSheetOpen = true)}
              onCopyLink={handleCopyLink}
            />
          </div>
        </div>

        <SakuraDeco kind="divider" />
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
          {displayName}
          {notifyEnabled}
          canNativeInstall={!!installPromptEvent}
          {isStandalone}
          onSelect={handleSelectLocation}
          onToggleFavorite={handleToggleFavorite}
          onSaveDisplayName={handleSaveDisplayName}
          onToggleNotify={handleToggleNotify}
          onTestNotify={handleTestNotify}
          onInstall={handleInstallApp}
          onOpenGuide={() => (installSheetOpen = true)}
          onCopyLink={handleCopyLink}
        />
      {/if}
    {/if}
  </main>

  <nav class="bottom-nav" aria-label="Navigasi utama">
    <div class="nav-brand">
      <span class="nb-mascot"><AwanisMascot mood="sunny" size={50} animate={false} /></span>
      <b>Awanis</b>
    </div>

    <button
      type="button"
      class="nav-item"
      class:active={activeTab === 'beranda'}
      onclick={() => (activeTab = 'beranda')}
    >
      <span class="nav-icon-pill"><CuteIcons name="home" size={20} /></span>
      <span>Hari Ini</span>
    </button>

    <button
      type="button"
      class="nav-item"
      class:active={activeTab === 'rencana'}
      onclick={() => (activeTab = 'rencana')}
    >
      <span class="nav-icon-pill"><CuteIcons name="calendar" size={20} /></span>
      <span>Jam Pergi</span>
    </button>

    <button
      type="button"
      class="nav-item"
      class:active={activeTab === 'gaya'}
      onclick={() => (activeTab = 'gaya')}
    >
      <span class="nav-icon-pill"><CuteIcons name="bag" size={20} /></span>
      <span>Bawaan</span>
    </button>

    <button
      type="button"
      class="nav-item"
      class:active={activeTab === 'wilayah'}
      onclick={() => (activeTab = 'wilayah')}
    >
      <span class="nav-icon-pill"><CuteIcons name="map-pin" size={20} /></span>
      <span>Wilayah</span>
    </button>

    {#if !isStandalone}
      <div class="nav-foot">
        <button
          type="button"
          class="nav-item"
          onclick={() => (installSheetOpen = true)}
        >
          <span class="nav-icon-pill"><CuteIcons name="phone" size={20} /></span>
          <span>Pasang Aplikasi</span>
        </button>
      </div>
    {/if}
  </nav>
</div>

<InstallPromptSheet
  variant="sheet"
  open={installSheetOpen}
  canNativeInstall={!!installPromptEvent}
  {isStandalone}
  onInstall={handleInstallApp}
  onClose={handleCloseInstallSheet}
  onCopyLink={handleCopyLink}
/>

{#if toastMessage}
  <div class="toast" role="status">{toastMessage}</div>
{/if}

<style>
  .offline-strip {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    padding: 7px 12px;
    border-radius: 999px;
    background: var(--butter);
    border: 1.5px solid var(--ink);
    font-size: 0.78rem;
    font-weight: 700;
  }

  .loading-card,
  .error-card {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: 12px;
    padding: 26px 18px;
  }

  .error-card h2 {
    justify-content: center;
  }

  .error-card h2::after {
    display: none;
  }
</style>
