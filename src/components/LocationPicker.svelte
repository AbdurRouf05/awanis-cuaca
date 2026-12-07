<script lang="ts">
  import CuteIcons from './CuteIcons.svelte';
  import {
    PRESET_LOCATIONS,
    findNearestPreset,
    searchIndonesianLocations
  } from '../lib/locations';
  import type { LocationPreset } from '../lib/types';

  interface Props {
    selectedLocation: LocationPreset;
    favorites: LocationPreset[];
    onSelect: (loc: LocationPreset) => void;
    onToggleFavorite: (loc: LocationPreset) => void;
  }

  let { selectedLocation, favorites, onSelect, onToggleFavorite }: Props = $props();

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
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(4));
        const lon = Number(pos.coords.longitude.toFixed(4));
        const nearest = findNearestPreset(lat, lon, 16);
        gpsLoading = false;
        if (nearest) {
          gpsStatus = `Terdeteksi dekat ${nearest.name} (termasuk data resmi BMKG).`;
          onSelect(nearest);
        } else {
          const customLoc: LocationPreset = {
            id: `gps-${lat}-${lon}`,
            name: 'Lokasi GPS Saat Ini',
            subtitle: `${lat}, ${lon}`,
            region: 'custom',
            lat,
            lon
          };
          gpsStatus = 'Lokasi GPS berhasil dikunci.';
          onSelect(customLoc);
        }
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
  <section class="card search-card">
    <h2 class="section-title">
      <CuteIcons name="map-pin" size={18} />
      Pilih Wilayah Indonesia
    </h2>
    <p class="loc-sub">
      Preset Lumajang &amp; kota besar Jawa sudah terhubung ke kode resmi BMKG + Open-Meteo.
    </p>

    <div class="search-bar">
      <CuteIcons name="search" size={18} />
      <input
        type="search"
        placeholder="Cari kota atau kecamatan di Indonesia..."
        value={searchQuery}
        oninput={(e) => handleSearchInput((e.currentTarget as HTMLInputElement).value)}
      />
    </div>

    <button type="button" class="primary-btn gps-btn" onclick={useGpsLocation} disabled={gpsLoading}>
      <CuteIcons name="gps" size={17} />
      {gpsLoading ? 'Mendeteksi Lokasi...' : 'Pakai Lokasi GPS Saya'}
    </button>

    {#if gpsStatus}
      <div class="gps-note">{gpsStatus}</div>
    {/if}

    {#if searchQuery.trim().length >= 2}
      <div class="search-results">
        <div class="group-label">
          {searching ? 'Mencari wilayah...' : `Hasil Pencarian (${searchResults.length})`}
        </div>
        {#if !searching && searchResults.length === 0}
          <p class="empty-msg">Tidak ketemu. Coba ketik nama kabupaten atau kota terdekat.</p>
        {:else}
          <div class="loc-list">
            {#each searchResults as loc (loc.id)}
              <div class="loc-row" class:active={selectedLocation.id === loc.id}>
                <button type="button" class="loc-choose" onclick={() => onSelect(loc)}>
                  <strong>{loc.name}</strong>
                  <small>{loc.subtitle}{loc.adm4 ? ' - BMKG Ready' : ''}</small>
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
              </div>
            {/each}
          </div>
        {/if}
      </div>
    {/if}
  </section>

  {#if favorites.length > 0}
    <section class="card group-card">
      <div class="group-label">Favorit Tersimpan</div>
      <div class="preset-grid">
        {#each favorites as fav (fav.id)}
          <div class="preset-chip-wrap" class:active={selectedLocation.id === fav.id}>
            <button type="button" class="preset-btn" onclick={() => onSelect(fav)}>
              <strong>{fav.name}</strong>
              <small>{fav.subtitle}</small>
            </button>
            <button
              type="button"
              class="mini-fav"
              class:loved={true}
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

  <section class="card group-card">
    <div class="group-head">
      <span class="group-label">Lumajang &amp; Sekitarnya (10 Kecamatan)</span>
      <span class="pill pill-pink">Prioritas Utama</span>
    </div>
    <div class="preset-grid">
      {#each lumajangPresets as loc (loc.id)}
        <div class="preset-chip-wrap" class:active={selectedLocation.id === loc.id}>
          <button type="button" class="preset-btn" onclick={() => onSelect(loc)}>
            <strong>{loc.name}</strong>
            <small>{loc.subtitle}</small>
          </button>
          <button
            type="button"
            class="mini-fav"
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

  <section class="card group-card">
    <div class="group-label">Pulau Jawa (10 Kota Utama)</div>
    <div class="preset-grid">
      {#each jawaPresets as loc (loc.id)}
        <div class="preset-chip-wrap" class:active={selectedLocation.id === loc.id}>
          <button type="button" class="preset-btn" onclick={() => onSelect(loc)}>
            <strong>{loc.name}</strong>
            <small>{loc.subtitle}</small>
          </button>
          <button
            type="button"
            class="mini-fav"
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

  <section class="card group-card">
    <div class="group-label">Indonesia Lainnya</div>
    <div class="preset-grid">
      {#each indonesiaPresets as loc (loc.id)}
        <div class="preset-chip-wrap" class:active={selectedLocation.id === loc.id}>
          <button type="button" class="preset-btn" onclick={() => onSelect(loc)}>
            <strong>{loc.name}</strong>
            <small>{loc.subtitle}</small>
          </button>
          <button
            type="button"
            class="mini-fav"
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
</div>

<style>
  .loc-stack {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  .search-card,
  .group-card {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .loc-sub {
    margin: 0;
    font-size: 12.5px;
    color: var(--ink-secondary);
    line-height: 1.45;
  }

  .search-bar {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 13px;
    border-radius: 16px;
    background: var(--bg-soft);
    border: 1.5px solid var(--border-pink);
    color: var(--accent-pink-deep);
  }

  .search-bar input {
    border: none;
    background: transparent;
    outline: none;
    width: 100%;
    font-size: 13.5px;
    color: var(--ink-primary);
  }

  .gps-btn {
    width: 100%;
  }

  .gps-note {
    font-size: 12px;
    color: var(--accent-pink-deep);
    background: var(--bg-soft);
    padding: 8px 11px;
    border-radius: 12px;
  }

  .group-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .group-label {
    font-family: 'Fredoka', sans-serif;
    font-size: 14.5px;
    font-weight: 600;
    color: var(--ink-primary);
  }

  .search-results {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding-top: 4px;
  }

  .empty-msg {
    margin: 0;
    font-size: 12.5px;
    color: var(--ink-secondary);
  }

  .loc-list {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .loc-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 9px 12px;
    border-radius: 15px;
    background: var(--bg-soft);
    border: 1.5px solid var(--border-pink);
  }

  .loc-row.active {
    border-color: var(--accent-pink);
    background: #ffe8f0;
  }

  .loc-choose {
    flex: 1;
    text-align: left;
    display: flex;
    flex-direction: column;
    line-height: 1.2;
  }

  .loc-choose strong {
    font-size: 13.5px;
  }

  .loc-choose small {
    font-size: 11.5px;
    color: var(--ink-secondary);
  }

  .fav-btn,
  .mini-fav {
    color: var(--ink-muted);
    padding: 4px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  .fav-btn.loved,
  .mini-fav.loved {
    color: var(--accent-pink);
  }

  .preset-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 8px;
  }

  .preset-chip-wrap {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 4px;
    padding: 9px 10px;
    border-radius: 15px;
    background: var(--bg-soft);
    border: 1.5px solid var(--border-pink);
  }

  .preset-chip-wrap.active {
    background: #ffe3ee;
    border-color: var(--accent-pink);
    box-shadow: var(--shadow-soft);
  }

  .preset-btn {
    flex: 1;
    text-align: left;
    display: flex;
    flex-direction: column;
    line-height: 1.2;
    min-width: 0;
  }

  .preset-btn strong {
    font-size: 13px;
    color: var(--ink-primary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .preset-btn small {
    font-size: 11px;
    color: var(--ink-secondary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
</style>
