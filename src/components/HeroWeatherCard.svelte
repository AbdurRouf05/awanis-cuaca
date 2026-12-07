<script lang="ts">
  import AwanisMascot from './AwanisMascot.svelte';
  import CuteIcons from './CuteIcons.svelte';
  import { categoryToMascotMood } from '../lib/weatherApi';
  import type { QuickWindowAdvice, WeatherBundle } from '../lib/types';

  interface Props {
    bundle: WeatherBundle;
    quickWindow: QuickWindowAdvice;
    loading?: boolean;
    onRefresh: () => void;
    onOpenLocations: () => void;
    onOpenPlanner: () => void;
  }

  let {
    bundle,
    quickWindow,
    loading = false,
    onRefresh,
    onOpenLocations,
    onOpenPlanner
  }: Props = $props();

  let scenarioTab = $state<'happens' | 'not-happens' | 'shifted'>('happens');

  const mascotMood = $derived(
    categoryToMascotMood(bundle.current.category, bundle.current.isDay)
  );

  const sourceLabel = $derived.by(() => {
    if (bundle.isOfflineCache) return 'Cache Offline';
    if (bundle.sources.includes('bmkg')) return 'BMKG + Open-Meteo';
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
</script>

<section class="card hero-card fade-in">
  <div class="hero-top">
    <button type="button" class="loc-btn" onclick={onOpenLocations} title="Ganti wilayah">
      <CuteIcons name="map-pin" size={16} />
      <span class="loc-text">
        <strong>{bundle.location.name}</strong>
        <small>{bundle.location.subtitle}</small>
      </span>
    </button>

    <div class="top-actions">
      <span class="pill pill-pink source-pill">
        {#if bundle.isOfflineCache}
          <CuteIcons name="offline" size={13} />
        {:else}
          <CuteIcons name="sparkle" size={13} />
        {/if}
        {sourceLabel}
      </span>

      <button
        type="button"
        class="refresh-btn"
        onclick={onRefresh}
        disabled={loading}
        aria-label="Perbarui data cuaca"
      >
        <span class:spinning={loading}>
          <CuteIcons name="refresh" size={17} />
        </span>
      </button>
    </div>
  </div>

  <div class="hero-main">
    <div class="mascot-wrap">
      <AwanisMascot mood={mascotMood} size={138} />
    </div>

    <div class="temp-block">
      <div class="temp-row">
        <span class="temp-value font-display tabular-nums">{bundle.current.temp}°</span>
        <span class="temp-unit">C</span>
      </div>
      <div class="weather-desc">{bundle.current.description}</div>
      <div class="feels-like">
        Terasa seperti <strong>{bundle.current.apparentTemp}°C</strong>
      </div>
      {#if bundle.bmkg?.kecamatan}
        <div class="bmkg-sub">
          BMKG: {bundle.bmkg.desa || bundle.bmkg.kecamatan}, {bundle.bmkg.kotkab}
        </div>
      {/if}
    </div>
  </div>

  <div class="stats-grid">
    <div class="stat-item">
      <CuteIcons name="droplet" size={16} />
      <span>Hujan</span>
      <strong class="tabular-nums">{bundle.current.rainProb}%</strong>
    </div>
    <div class="stat-item">
      <CuteIcons name="wind" size={16} />
      <span>Angin</span>
      <strong class="tabular-nums">{bundle.current.windKmh} km/j</strong>
    </div>
    <div class="stat-item">
      <CuteIcons name="sun-uv" size={16} />
      <span>UV</span>
      <strong class="tabular-nums">{bundle.current.uvIndex.toFixed(0)}</strong>
    </div>
    <div class="stat-item">
      <CuteIcons name="umbrella" size={16} />
      <span>Lembap</span>
      <strong class="tabular-nums">{bundle.current.humidity}%</strong>
    </div>
  </div>

  <!-- Quick Departure Window Highlight -->
  <div class="window-box">
    <div class="window-header">
      <span class="pill {statusPillClass}">
        <CuteIcons name="clock" size={13} />
        {quickWindow.badgeLabel}
      </span>
      <button type="button" class="link-btn" onclick={onOpenPlanner}>
        Hitung Jam Pergi
      </button>
    </div>

    <h2 class="window-headline font-display">{quickWindow.headline}</h2>
    <p class="window-sub">{quickWindow.subtext}</p>

    {#if quickWindow.leaveBefore || quickWindow.waitUntil}
      <div class="window-chips">
        {#if quickWindow.leaveBefore}
          <div class="time-card safe-tint">
            <span class="time-tag">Pergi Sebelum</span>
            <strong class="font-display">{quickWindow.leaveBefore.timeLabel}</strong>
            <small>{quickWindow.leaveBefore.durationText}</small>
          </div>
        {/if}
        {#if quickWindow.waitUntil}
          <div class="time-card info-tint">
            <span class="time-tag">Atau Tunggu Reda</span>
            <strong class="font-display">{quickWindow.waitUntil.timeLabel}</strong>
            <small>Perkiraan mulai lega</small>
          </div>
        {/if}
      </div>
    {/if}

    <!-- Plan A vs Plan B vs Shifted Mini Tabs -->
    <div class="scenario-switch" role="tablist" aria-label="Skenario cuaca">
      <button
        type="button"
        role="tab"
        aria-selected={scenarioTab === 'happens'}
        class="sc-tab"
        class:active={scenarioTab === 'happens'}
        onclick={() => (scenarioTab = 'happens')}
      >
        Kalau Beneran Terjadi
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={scenarioTab === 'not-happens'}
        class="sc-tab"
        class:active={scenarioTab === 'not-happens'}
        onclick={() => (scenarioTab = 'not-happens')}
      >
        Kalau Gak Jadi
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={scenarioTab === 'shifted'}
        class="sc-tab"
        class:active={scenarioTab === 'shifted'}
        onclick={() => (scenarioTab = 'shifted')}
      >
        Cepat / Telat
      </button>
    </div>

    <div class="scenario-body">
      {#if scenarioTab === 'happens'}
        <p>{quickWindow.ifHappens}</p>
      {:else if scenarioTab === 'not-happens'}
        <p>{quickWindow.ifNotHappens}</p>
      {:else}
        <p>{quickWindow.ifShifted}</p>
      {/if}
    </div>
  </div>
</section>

<style>
  .hero-card {
    background: linear-gradient(180deg, #ffffff 0%, #fff9fb 100%);
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  .hero-top {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 10px;
  }

  .loc-btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 6px 12px 6px 9px;
    background: var(--bg-soft);
    border: 1.5px solid var(--border-pink);
    border-radius: 16px;
    text-align: left;
    color: var(--accent-pink-deep);
    transition: transform 0.14s ease;
  }

  .loc-btn:active {
    transform: scale(0.98);
  }

  .loc-text {
    display: flex;
    flex-direction: column;
    line-height: 1.15;
  }

  .loc-text strong {
    font-size: 13.5px;
    color: var(--ink-primary);
  }

  .loc-text small {
    font-size: 11px;
    color: var(--ink-secondary);
  }

  .top-actions {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .source-pill {
    font-size: 11px;
    padding: 5px 10px;
    white-space: nowrap;
  }

  .refresh-btn {
    width: 34px;
    height: 34px;
    border-radius: 12px;
    background: var(--bg-soft);
    border: 1.5px solid var(--border-pink);
    color: var(--accent-pink-deep);
    display: inline-flex;
    align-items: center;
    justify-content: center;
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

  .hero-main {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 2px 4px;
  }

  .mascot-wrap {
    flex-shrink: 0;
  }

  .temp-block {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    text-align: right;
  }

  .temp-row {
    display: flex;
    align-items: flex-start;
    line-height: 0.95;
  }

  .temp-value {
    font-size: 56px;
    font-weight: 700;
    color: var(--ink-primary);
    letter-spacing: -1.5px;
  }

  .temp-unit {
    font-family: 'Fredoka', sans-serif;
    font-size: 20px;
    font-weight: 600;
    color: var(--accent-pink);
    margin-top: 6px;
  }

  .weather-desc {
    font-family: 'Fredoka', sans-serif;
    font-size: 18px;
    font-weight: 600;
    color: var(--accent-pink-deep);
    margin-top: 6px;
  }

  .feels-like {
    font-size: 12.5px;
    color: var(--ink-secondary);
    margin-top: 2px;
  }

  .bmkg-sub {
    margin-top: 4px;
    font-size: 11px;
    color: var(--ink-muted);
  }

  .stats-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
  }

  .stat-item {
    background: var(--bg-soft);
    border: 1px solid var(--border-pink);
    border-radius: 15px;
    padding: 9px 6px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    color: var(--accent-pink-deep);
  }

  .stat-item span {
    font-size: 11px;
    color: var(--ink-secondary);
  }

  .stat-item strong {
    font-size: 13.5px;
    color: var(--ink-primary);
  }

  .window-box {
    background: var(--bg-soft);
    border: 1.5px solid var(--border-pink);
    border-radius: 20px;
    padding: 14px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .window-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .link-btn {
    font-size: 12.5px;
    font-weight: 700;
    color: var(--accent-pink-deep);
    text-decoration: underline;
    text-underline-offset: 3px;
  }

  .window-headline {
    margin: 0;
    font-size: 17px;
    line-height: 1.25;
    color: var(--ink-primary);
  }

  .window-sub {
    margin: 0;
    font-size: 13px;
    line-height: 1.48;
    color: var(--ink-secondary);
  }

  .window-chips {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(145px, 1fr));
    gap: 8px;
  }

  .time-card {
    border-radius: 14px;
    padding: 10px 12px;
    display: flex;
    flex-direction: column;
    gap: 2px;
    background: #ffffff;
    border: 1.5px solid var(--border-pink);
  }

  .time-card.safe-tint {
    border-color: var(--safe-border);
    background: #f6fcf9;
  }

  .time-card.info-tint {
    border-color: var(--info-border);
    background: #f5f9ff;
  }

  .time-tag {
    font-size: 11px;
    font-weight: 700;
    color: var(--ink-secondary);
  }

  .time-card strong {
    font-size: 16px;
    color: var(--ink-primary);
  }

  .time-card small {
    font-size: 11.5px;
    color: var(--ink-secondary);
  }

  .scenario-switch {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 5px;
    background: #ffffff;
    padding: 4px;
    border-radius: 14px;
    border: 1px solid var(--border-pink);
  }

  .sc-tab {
    padding: 7px 6px;
    border-radius: 10px;
    font-size: 11.5px;
    font-weight: 600;
    color: var(--ink-secondary);
    transition: background-color 0.15s ease, color 0.15s ease;
  }

  .sc-tab.active {
    background: var(--accent-pink);
    color: #ffffff;
  }

  .scenario-body {
    background: #ffffff;
    border: 1px solid var(--border-pink);
    border-radius: 14px;
    padding: 10px 12px;
  }

  .scenario-body p {
    margin: 0;
    font-size: 12.8px;
    line-height: 1.5;
    color: var(--ink-primary);
  }
</style>
