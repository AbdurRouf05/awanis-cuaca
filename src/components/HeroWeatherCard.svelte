<script lang="ts">
  import AwanisMascot from './AwanisMascot.svelte';
  import CuteIcons from './CuteIcons.svelte';
  import SakuraDeco from './SakuraDeco.svelte';
  import { categoryToMascotMood } from '../lib/weatherApi';
  import type { QuickWindowAdvice, WeatherBundle } from '../lib/types';

  interface Props {
    bundle: WeatherBundle;
    quickWindow: QuickWindowAdvice;
    displayName?: string;
    loading?: boolean;
    gpsDetecting?: boolean;
    isStandalone?: boolean;
    onRefresh: () => void;
    onUseGps: () => void;
    onOpenInstall: () => void;
    onOpenLocations: () => void;
    onOpenPlanner: () => void;
  }

  let {
    bundle,
    quickWindow,
    displayName = '',
    loading = false,
    gpsDetecting = false,
    isStandalone = false,
    onRefresh,
    onUseGps,
    onOpenInstall,
    onOpenLocations,
    onOpenPlanner
  }: Props = $props();

  let scenarioTab = $state<'happens' | 'not-happens' | 'shifted'>('happens');

  const mascotMood = $derived(
    categoryToMascotMood(bundle.current.category, bundle.current.isDay)
  );

  const sourceText = $derived.by(() => {
    if (bundle.isOfflineCache) return 'Data tersimpan offline di HP';
    if (bundle.sources.includes('bmkg') && bundle.bmkg?.kecamatan) {
      return `BMKG (${bundle.bmkg.desa || bundle.bmkg.kecamatan}) & Open-Meteo`;
    }
    if (bundle.sources.includes('bmkg')) return 'BMKG & Open-Meteo';
    return 'Open-Meteo';
  });

  const statusPillClass = $derived.by(() => {
    if (quickWindow.status === 'safe') return 'pill-safe';
    if (quickWindow.status === 'go-before' || quickWindow.status === 'hot-uv') {
      return 'pill-caution';
    }
    if (quickWindow.status === 'wait-after' || quickWindow.status === 'rain-long') {
      return 'pill-rain';
    }
    return 'pill-info';
  });

  const handGreeting = $derived.by(() => {
    const base = bundle.current.isDay ? 'catatan langit hari ini' : 'catatan langit malam ini';
    return displayName ? `hai ${displayName} · ${base}` : base;
  });
</script>

<!-- Open-air Journal Hero -->
<header class="journal-hero fade-in">
  <div class="hero-mascot-wrap">
    <SakuraDeco kind="sprig" className="hero-sprig" />
    <AwanisMascot mood={mascotMood} size={88} />
  </div>

  <div class="hero-copy">
    <p class="hand hero-date">{handGreeting}</p>
    <button type="button" class="hero-loc-btn" onclick={onOpenLocations} title="Ganti wilayah">
      <h1 class="hero-title"><span class="hl">{bundle.location.name}</span></h1>
    </button>
    <p class="hero-sub">
      <CuteIcons name="map-pin" size={14} />
      <span>{gpsDetecting ? 'Mencari lokasi GPS kamu...' : bundle.location.subtitle}</span>
      {#if !gpsDetecting}
        <button
          type="button"
          class="gps-inline-btn"
          onclick={onUseGps}
          title="Sesuaikan dengan lokasi GPS sekarang"
        >
          <CuteIcons name="gps" size={12} />
          GPS
        </button>
      {/if}
    </p>
  </div>

  <div class="hero-actions">
    {#if !isStandalone}
      <button
        type="button"
        class="icon-btn"
        onclick={onOpenInstall}
        aria-label="Pasang Awanis jadi aplikasi"
        title="Pasang aplikasi (~230 KB)"
      >
        <CuteIcons name="phone" size={18} />
      </button>
    {/if}
    <button
      type="button"
      class="icon-btn"
      onclick={onRefresh}
      disabled={loading}
      aria-label="Perbarui data cuaca"
      title="Perbarui cuaca"
    >
      <span class:spinning={loading}>
        <CuteIcons name="refresh" size={18} />
      </span>
    </button>
  </div>
</header>

<!-- Main Weather Sticker Card -->
<section class="card washi-pink weather-card fade-in">
  <div class="weather-top">
    <div class="temp-display">
      <span class="temp-num font-display tabular-nums">
        <span class="hl">{bundle.current.temp}°</span>
      </span>
      <span class="temp-c">C</span>
    </div>

    <div class="weather-meta">
      <strong class="weather-label font-display">{bundle.current.description}</strong>
      <span class="muted feels">
        Terasa seperti <b>{bundle.current.apparentTemp}°C</b> · Lembap {bundle.current.humidity}%
      </span>
    </div>
  </div>

  <div class="journal-stats">
    <div class="j-stat">
      <b class="font-display tabular-nums">{bundle.current.rainProb}%</b>
      <small>Peluang hujan</small>
    </div>
    <div class="j-stat">
      <b class="font-display tabular-nums">{bundle.current.uvIndex.toFixed(0)}</b>
      <small>Indeks UV</small>
    </div>
    <div class="j-stat">
      <b class="font-display tabular-nums">{bundle.current.windKmh}</b>
      <small>Angin km/j</small>
    </div>
  </div>

  <div class="source-foot">
    <CuteIcons name={bundle.isOfflineCache ? 'offline' : 'sparkle'} size={13} />
    <span>Sumber: {sourceText}</span>
  </div>
</section>

<!-- Departure & Backup Plan Card -->
<section class="card window-card fade-in">
  <div class="window-head">
    <h2>Saran Jam Keluar</h2>
    <span class="pill {statusPillClass}">{quickWindow.badgeLabel}</span>
  </div>

  <p class="window-headline font-display">{quickWindow.headline}</p>
  <p class="muted window-sub">{quickWindow.subtext}</p>

  {#if quickWindow.leaveBefore || quickWindow.waitUntil}
    <div class="ticket-row">
      {#if quickWindow.leaveBefore}
        <div class="ticket safe">
          <small>Pergi sebelum</small>
          <strong class="font-display">{quickWindow.leaveBefore.timeLabel}</strong>
          <span>{quickWindow.leaveBefore.durationText}</span>
        </div>
      {/if}
      {#if quickWindow.waitUntil}
        <div class="ticket info">
          <small>Atau tunggu reda</small>
          <strong class="font-display">{quickWindow.waitUntil.timeLabel}</strong>
          <span>Perkiraan mulai lega</span>
        </div>
      {/if}
    </div>
  {/if}

  <div class="chips" role="tablist" aria-label="Skenario cuaca">
    <button
      type="button"
      role="tab"
      aria-selected={scenarioTab === 'happens'}
      class="chip"
      class:sel={scenarioTab === 'happens'}
      onclick={() => (scenarioTab = 'happens')}
    >
      Kalau kejadian
    </button>
    <button
      type="button"
      role="tab"
      aria-selected={scenarioTab === 'not-happens'}
      class="chip"
      class:sel={scenarioTab === 'not-happens'}
      onclick={() => (scenarioTab = 'not-happens')}
    >
      Kalau batal
    </button>
    <button
      type="button"
      role="tab"
      aria-selected={scenarioTab === 'shifted'}
      class="chip"
      class:sel={scenarioTab === 'shifted'}
      onclick={() => (scenarioTab = 'shifted')}
    >
      Cepat / telat
    </button>
  </div>

  <div
    class="journal-note"
    class:rain={scenarioTab === 'happens'}
    class:safe={scenarioTab === 'not-happens'}
    class:info={scenarioTab === 'shifted'}
  >
    {#if scenarioTab === 'happens'}
      {quickWindow.ifHappens}
    {:else if scenarioTab === 'not-happens'}
      {quickWindow.ifNotHappens}
    {:else}
      {quickWindow.ifShifted}
    {/if}
  </div>

  <button type="button" class="btn soft" onclick={onOpenPlanner}>
    <CuteIcons name="clock" size={17} />
    Atur Jam Pergi Sendiri
  </button>
</section>

<style>
  .journal-hero {
    position: relative;
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    column-gap: 12px;
    align-items: center;
    padding: 4px 2px 2px;
  }

  .hero-mascot-wrap {
    position: relative;
    z-index: 1;
  }

  .hero-mascot-wrap :global(.hero-sprig) {
    position: absolute;
    z-index: -1;
    left: -10px;
    bottom: -4px;
    height: 54px;
    transform: rotate(-24deg);
  }

  .hero-copy {
    min-width: 0;
  }

  .hero-date {
    margin: 0;
    color: var(--p6);
    font-size: 1.28rem;
  }

  .hero-loc-btn {
    display: block;
    text-align: left;
    padding: 0;
    max-width: 100%;
  }

  .hero-title {
    margin: 2px 0 0;
    font-size: 1.72rem;
    line-height: 1.12;
    overflow-wrap: anywhere;
  }

  .hero-sub {
    margin: 4px 0 0;
    font-size: 0.84rem;
    font-weight: 600;
    color: var(--muted);
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 5px;
  }

  .gps-inline-btn {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    padding: 2px 8px;
    border-radius: 999px;
    background: var(--paper);
    border: 1px solid var(--line);
    color: var(--p6);
    font-size: 0.72rem;
    font-weight: 700;
  }

  .hero-actions {
    display: flex;
    align-items: center;
    gap: 6px;
    align-self: flex-start;
    margin-top: 2px;
  }

  .spinning {
    display: inline-flex;
    animation: spin 0.9s linear infinite;
  }

  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }

  .weather-card {
    padding-top: 22px;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .weather-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 14px;
  }

  .temp-display {
    display: flex;
    align-items: flex-start;
    line-height: 0.92;
  }

  .temp-num {
    font-size: 3.45rem;
    font-weight: 800;
    color: var(--ink);
    letter-spacing: -0.03em;
  }

  .temp-c {
    font-family: var(--font-display);
    font-size: 1.2rem;
    font-weight: 700;
    color: var(--p6);
    margin: 4px 0 0 2px;
  }

  .weather-meta {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    text-align: right;
    gap: 3px;
  }

  .weather-label {
    font-size: 1.22rem;
    color: var(--p6);
    line-height: 1.15;
  }

  .feels {
    font-size: 0.83rem;
  }

  .journal-stats {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 8px;
  }

  .j-stat {
    border: 1.5px dashed var(--p3);
    border-radius: 14px;
    padding: 0.52rem 0.35rem;
    text-align: center;
    background: var(--p1);
  }

  .j-stat:nth-child(2) {
    background: var(--tint-butter);
    border-color: #dec068;
  }

  .j-stat:nth-child(3) {
    background: var(--tint-mint);
    border-color: var(--sage);
  }

  .j-stat b {
    display: block;
    font-size: 1.38rem;
    line-height: 1.1;
    color: var(--ink);
  }

  .j-stat small {
    font-size: 0.76rem;
    font-weight: 600;
    color: var(--muted);
  }

  .source-foot {
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 0.78rem;
    color: var(--muted);
    font-weight: 600;
  }

  .window-card {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .window-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 8px;
  }

  .window-head h2 {
    margin-bottom: 0;
  }

  .window-headline {
    margin: 0;
    font-size: 1.15rem;
    line-height: 1.25;
    color: var(--ink);
  }

  .window-sub {
    margin: 0;
    font-size: 0.86rem;
    line-height: 1.45;
  }

  .ticket-row {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(145px, 1fr));
    gap: 8px;
  }

  .ticket {
    border-radius: 15px;
    padding: 9px 12px;
    display: flex;
    flex-direction: column;
    gap: 1px;
    border: 1.5px dashed var(--p3);
    background: var(--p1);
  }

  .ticket.safe {
    background: var(--tint-mint);
    border-color: var(--sage);
  }

  .ticket.info {
    background: var(--tint-sky);
    border-color: #7ca7d6;
  }

  .ticket small {
    font-size: 0.74rem;
    font-weight: 700;
    color: var(--muted);
  }

  .ticket strong {
    font-size: 1.18rem;
    color: var(--ink);
  }

  .ticket span {
    font-size: 0.78rem;
    color: var(--muted);
  }
</style>
