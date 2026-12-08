<script lang="ts">
  import CuteIcons from './CuteIcons.svelte';
  import InstallPromptSheet from './InstallPromptSheet.svelte';
  import {
    PRESET_LOCATIONS,
    resolveGpsToLocation,
    searchIndonesianLocations
  } from '../lib/locations';
  import type { LocationPreset } from '../lib/types';

  interface Props {
    selectedLocation: LocationPreset;
    favorites: LocationPreset[];
    displayName: string;
    notifyEnabled: boolean;
    canNativeInstall: boolean;
    isStandalone: boolean;
    onSelect: (loc: LocationPreset) => void;
    onToggleFavorite: (loc: LocationPreset) => void;
    onSaveDisplayName: (name: string) => void;
    onToggleNotify: (enabled: boolean) => void;
    onTestNotify: () => void;
    onInstall: () => void;
    onOpenGuide: () => void;
    onCopyLink: () => void;
  }

  let {
    selectedLocation,
    favorites,
    displayName,
    notifyEnabled,
    canNativeInstall,
    isStandalone,
    onSelect,
    onToggleFavorite,
    onSaveDisplayName,
    onToggleNotify,
    onTestNotify,
    onInstall,
    onOpenGuide,
    onCopyLink
  }: Props = $props();

  let nameDraft = $state('');
  $effect(() => {
    nameDraft = displayName;
  });

  const notifySupported = typeof Notification !== 'undefined';
  const notifyDenied = $derived(notifySupported && Notification.permission === 'denied');

  let searchQuery = $state('');
  let searchResults = $state<LocationPreset[]>([]);
  let searching = $state(false);
  let gpsStatus = $state<string | null>(null);
  let gpsLoading = $state(false);

  const lumajangPresets = PRESET_LOCATIONS.filter((p) => p.region === 'lumajang');
  const jawaPresets = PRESET_LOCATIONS.filter((p) => p.region === 'jawa');
  const indonesiaPresets = PRESET_LOCATIONS.filter((p) => p.region === 'indonesia');

  let debounceTimer: ReturnType<typeof setTimeout> | null = null;
  let activeController: AbortController | null = null;

  function handleSearchInput(val: string) {
    searchQuery = val;
    if (debounceTimer) clearTimeout(debounceTimer);
    if (activeController) activeController.abort();

    if (val.trim().length < 2) {
      searchResults = [];
      searching = false;
      return;
    }

    searching = true;
    debounceTimer = setTimeout(async () => {
      activeController = new AbortController();
      const results = await searchIndonesianLocations(val, activeController.signal);
      searchResults = results;
      searching = false;
    }, 350);
  }

  function isFavorite(id: string): boolean {
    return favorites.some((f) => f.id === id);
  }

  function useGpsLocation() {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      gpsStatus = 'Perangkat tidak mendukung GPS browser.';
      return;
    }
    gpsLoading = true;
    gpsStatus = 'Mencari titik lokasimu...';
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const loc = await resolveGpsToLocation(pos.coords.latitude, pos.coords.longitude);
        gpsLoading = false;
        gpsStatus = loc.adm4
          ? `Terdeteksi di ${loc.name} (terhubung data resmi BMKG).`
          : `Lokasi GPS dikunci: ${loc.name}.`;
        onSelect(loc);
      },
      () => {
        gpsLoading = false;
        gpsStatus = 'Izin lokasi ditolak atau sinyal GPS belum tersedia.';
      },
      { enableHighAccuracy: false, timeout: 8000 }
    );
  }
</script>

<div class="loc-stack fade-in">
  <header class="page-head">
    <h1>Pilih Wilayah</h1>
    <p class="hand">Lumajang, Pulau Jawa, dan seluruh Indonesia</p>
  </header>

  <section class="card name-card">
    <h2>Nama Panggilan</h2>
    <p class="tiny">Opsional — muncul sebagai sapaan manis di halaman Hari Ini.</p>
    <form
      class="name-form"
      onsubmit={(e) => {
        e.preventDefault();
        onSaveDisplayName(nameDraft);
      }}
    >
      <div class="search">
        <input
          type="text"
          maxlength="32"
          placeholder="Misal: Lila, Sayang, atau kosongkan..."
          bind:value={nameDraft}
        />
      </div>
      <button type="submit" class="btn soft name-save-btn">Simpan</button>
    </form>
  </section>

  <section class="card notify-card">
    <div class="group-head">
      <h2>Notifikasi Cuaca</h2>
      <span class="pill" class:pill-safe={notifyEnabled && !notifyDenied}>
        {notifyEnabled && !notifyDenied ? 'Aktif' : 'Nonaktif'}
      </span>
    </div>
    <p class="tiny">
      {#if !notifySupported}
        Browser ini belum mendukung notifikasi. Di iPhone, pasang Awanis ke Layar Utama dulu lewat Safari.
      {:else if notifyDenied}
        Izin notifikasi diblokir browser. Aktifkan lagi di pengaturan situs browser.
      {:else}
        Ingatkan otomatis saat ada potensi hujan di {selectedLocation.name} (maks. tiap 3 jam).
      {/if}
    </p>
    {#if notifySupported}
      <div class="notify-actions">
        <button
          type="button"
          class="btn"
          class:soft={notifyEnabled}
          disabled={notifyDenied}
          onclick={() => onToggleNotify(!notifyEnabled)}
        >
          {notifyEnabled ? 'Matikan Notifikasi' : 'Aktifkan Notifikasi'}
        </button>
        <button
          type="button"
          class="btn ghost"
          disabled={notifyDenied}
          onclick={onTestNotify}
        >
          Tes Notif
        </button>
      </div>
    {/if}
  </section>

  <section class="card search-card">
    <div class="search">
      <CuteIcons name="search" size={18} />
      <input
        type="search"
        placeholder="Cari kota atau kecamatan di Indonesia..."
        value={searchQuery}
        oninput={(e) => handleSearchInput((e.currentTarget as HTMLInputElement).value)}
      />
    </div>

    <button type="button" class="btn" onclick={useGpsLocation} disabled={gpsLoading}>
      <CuteIcons name="gps" size={17} />
      {gpsLoading ? 'Mendeteksi Lokasi...' : 'Pakai Lokasi GPS Saya'}
    </button>

    {#if gpsStatus}
      <div class="soft-card gps-note">{gpsStatus}</div>
    {/if}

    {#if searchQuery.trim().length >= 2}
      <div class="search-results">
        <div class="tiny">
          <b>{searching ? 'Mencari wilayah...' : `Hasil Pencarian (${searchResults.length})`}</b>
        </div>
        {#if !searching && searchResults.length === 0}
          <p class="muted tiny">Tidak ketemu. Coba ketik nama kabupaten atau kota terdekat.</p>
        {:else}
          <ul class="list">
            {#each searchResults as loc (loc.id)}
              <li class="search-row" class:active={selectedLocation.id === loc.id}>
                <button type="button" class="loc-choose" onclick={() => onSelect(loc)}>
                  <strong>{loc.name}</strong>
                  <small class="muted">{loc.subtitle}{loc.adm4 ? ' · BMKG' : ''}</small>
                </button>
                <button
                  type="button"
                  class="fav-btn"
                  class:loved={isFavorite(loc.id)}
                  onclick={() => onToggleFavorite(loc)}
                  aria-label="Simpan ke favorit"
                >
                  <CuteIcons name="heart" size={17} filled={isFavorite(loc.id)} />
                </button>
              </li>
            {/each}
          </ul>
        {/if}
      </div>
    {/if}
  </section>

  {#if favorites.length > 0}
    <section class="card">
      <h2>Favorit Tersimpan</h2>
      <div class="preset-grid">
        {#each favorites as fav (fav.id)}
          <div class="preset-tile" class:active={selectedLocation.id === fav.id}>
            <button type="button" class="preset-btn" onclick={() => onSelect(fav)}>
              <strong>{fav.name}</strong>
              <small>{fav.subtitle}</small>
            </button>
            <button
              type="button"
              class="fav-btn loved"
              onclick={() => onToggleFavorite(fav)}
              aria-label="Hapus dari favorit"
            >
              <CuteIcons name="heart" size={14} filled={true} />
            </button>
          </div>
        {/each}
      </div>
    </section>
  {/if}

  <section class="card">
    <div class="group-head">
      <h2>Lumajang (10 Kecamatan)</h2>
      <span class="pill">Prioritas</span>
    </div>
    <div class="preset-grid">
      {#each lumajangPresets as loc (loc.id)}
        <div class="preset-tile" class:active={selectedLocation.id === loc.id}>
          <button type="button" class="preset-btn" onclick={() => onSelect(loc)}>
            <strong>{loc.name}</strong>
            <small>{loc.subtitle}</small>
          </button>
          <button
            type="button"
            class="fav-btn"
            class:loved={isFavorite(loc.id)}
            onclick={() => onToggleFavorite(loc)}
            aria-label="Simpan favorit"
          >
            <CuteIcons name="heart" size={14} filled={isFavorite(loc.id)} />
          </button>
        </div>
      {/each}
    </div>
  </section>

  <section class="card">
    <h2>Pulau Jawa (10 Kota)</h2>
    <div class="preset-grid">
      {#each jawaPresets as loc (loc.id)}
        <div class="preset-tile" class:active={selectedLocation.id === loc.id}>
          <button type="button" class="preset-btn" onclick={() => onSelect(loc)}>
            <strong>{loc.name}</strong>
            <small>{loc.subtitle}</small>
          </button>
          <button
            type="button"
            class="fav-btn"
            class:loved={isFavorite(loc.id)}
            onclick={() => onToggleFavorite(loc)}
            aria-label="Simpan favorit"
          >
            <CuteIcons name="heart" size={14} filled={isFavorite(loc.id)} />
          </button>
        </div>
      {/each}
    </div>
  </section>

  <section class="card">
    <h2>Indonesia Lainnya</h2>
    <div class="preset-grid">
      {#each indonesiaPresets as loc (loc.id)}
        <div class="preset-tile" class:active={selectedLocation.id === loc.id}>
          <button type="button" class="preset-btn" onclick={() => onSelect(loc)}>
            <strong>{loc.name}</strong>
            <small>{loc.subtitle}</small>
          </button>
          <button
            type="button"
            class="fav-btn"
            class:loved={isFavorite(loc.id)}
            onclick={() => onToggleFavorite(loc)}
            aria-label="Simpan favorit"
          >
            <CuteIcons name="heart" size={14} filled={isFavorite(loc.id)} />
          </button>
        </div>
      {/each}
    </div>
  </section>

  <InstallPromptSheet
    variant="card"
    {canNativeInstall}
    {isStandalone}
    {onInstall}
    {onOpenGuide}
    {onCopyLink}
  />
</div>

<style>
  .loc-stack {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  .name-card {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .name-form {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 8px;
    align-items: center;
  }

  .name-save-btn {
    width: auto;
    padding: 0.65rem 1.1rem;
    white-space: nowrap;
  }

  .notify-card {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .notify-actions {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 8px;
  }

  .notify-actions .btn.ghost {
    width: auto;
    padding: 0.65rem 1rem;
    white-space: nowrap;
  }

  .search-card {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .gps-note {
    font-size: 0.82rem;
    font-weight: 600;
  }

  .search-results {
    display: grid;
    gap: 6px;
    padding-top: 4px;
  }

  .search-row.active {
    background: var(--p1);
    padding-inline: 8px;
    border-radius: 10px;
  }

  .loc-choose {
    flex: 1;
    text-align: left;
    display: flex;
    flex-direction: column;
    line-height: 1.2;
  }

  .loc-choose strong {
    font-size: 0.9rem;
  }

  .loc-choose small {
    font-size: 0.74rem;
  }

  .group-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 8px;
  }

  .group-head h2 {
    margin-bottom: 0.5rem;
  }

  .fav-btn {
    color: var(--muted);
    padding: 4px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  .fav-btn.loved {
    color: var(--p6);
  }

  .preset-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 8px;
  }

  .preset-tile {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 4px;
    padding: 9px 10px;
    border-radius: 14px;
    background: var(--p1);
    border: 1.5px solid var(--line);
  }

  .preset-tile.active {
    background: var(--paper);
    border-color: var(--ink);
    box-shadow: 2px 2px 0 var(--p3);
  }

  .preset-btn {
    flex: 1;
    text-align: left;
    display: flex;
    flex-direction: column;
    line-height: 1.18;
    min-width: 0;
  }

  .preset-btn strong {
    font-size: 0.85rem;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .preset-btn small {
    font-size: 0.71rem;
    color: var(--muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
</style>
