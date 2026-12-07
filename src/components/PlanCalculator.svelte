<script lang="ts">
  import CuteIcons from './CuteIcons.svelte';
  import { computePlanAdvice } from '../lib/advisor';
  import type {
    ActivityType,
    HourlyPoint,
    PlanQuery,
    TransportMode
  } from '../lib/types';

  interface Props {
    hourly: HourlyPoint[];
    locationName: string;
  }

  let { hourly, locationName }: Props = $props();

  let startHourOffset = $state(0);
  let durationHours = $state(2);
  let transport = $state<TransportMode>('motor');
  let activity = $state<ActivityType>('nongkrong');

  const query: PlanQuery = $derived({
    startHourOffset,
    durationHours,
    transport,
    activity
  });

  const advice = $derived(computePlanAdvice(hourly, query));
  const selectedHourLabel = $derived(hourly[startHourOffset]?.hourLabel ?? 'Sekarang');

  const maxSlider = $derived(Math.max(0, Math.min(23, hourly.length - 1)));

  const tonePillClass = $derived.by(() => {
    if (advice.verdictTone === 'safe') return 'pill-safe';
    if (advice.verdictTone === 'caution') return 'pill-caution';
    if (advice.verdictTone === 'rain') return 'pill-rain';
    return 'pill-info';
  });

  const quickOffsets = [
    { offset: 0, label: 'Sekarang' },
    { offset: 1, label: '+1 Jam' },
    { offset: 2, label: '+2 Jam' },
    { offset: 4, label: '+4 Jam' },
    { offset: 6, label: '+6 Jam' }
  ];

  const durations = [1, 2, 3, 5];
</script>

<div class="plan-stack fade-in">
  <section class="card plan-controls">
    <div class="plan-header">
      <div>
        <h2 class="section-title">
          <CuteIcons name="calendar" size={18} />
          Mau Keluar Jam Berapa?
        </h2>
        <p class="sub">
          Atur jam pergi di <strong>{locationName}</strong> untuk dapat saran sebelum, sesudah, dan Plan A/B.
        </p>
      </div>
    </div>

    <div class="field-group">
      <div class="field-head">
        <span>Jam Berangkat</span>
        <strong class="font-display">{selectedHourLabel}</strong>
      </div>
      <div class="chip-row">
        {#each quickOffsets as item}
          {#if item.offset <= maxSlider}
            <button
              type="button"
              class="chip-btn"
              class:active={startHourOffset === item.offset}
              onclick={() => (startHourOffset = item.offset)}
            >
              {item.label}
            </button>
          {/if}
        {/each}
      </div>
      <input
        type="range"
        min="0"
        max={maxSlider}
        bind:value={startHourOffset}
        class="pink-slider"
        aria-label="Pilih jam berangkat"
      />
    </div>

    <div class="field-group">
      <div class="field-head">
        <span>Durasi di Luar</span>
        <strong>{durationHours} Jam</strong>
      </div>
      <div class="chip-row">
        {#each durations as d}
          <button
            type="button"
            class="chip-btn"
            class:active={durationHours === d}
            onclick={() => (durationHours = d)}
          >
            {d} Jam
          </button>
        {/each}
      </div>
    </div>

    <div class="field-group">
      <div class="field-head">
        <span>Transportasi</span>
      </div>
      <div class="chip-row three-col">
        <button
          type="button"
          class="chip-btn"
          class:active={transport === 'motor'}
          onclick={() => (transport = 'motor')}
        >
          <CuteIcons name="scooter" size={16} />
          Motor
        </button>
        <button
          type="button"
          class="chip-btn"
          class:active={transport === 'jalan'}
          onclick={() => (transport = 'jalan')}
        >
          <CuteIcons name="walk" size={16} />
          Jalan Kaki
        </button>
        <button
          type="button"
          class="chip-btn"
          class:active={transport === 'mobil'}
          onclick={() => (transport = 'mobil')}
        >
          <CuteIcons name="car" size={16} />
          Mobil
        </button>
      </div>
    </div>

    <div class="field-group">
      <div class="field-head">
        <span>Jenis Aktivitas</span>
      </div>
      <div class="chip-row two-col">
        <button
          type="button"
          class="chip-btn"
          class:active={activity === 'nongkrong'}
          onclick={() => (activity = 'nongkrong')}
        >
          <CuteIcons name="coffee" size={16} />
          Nongkrong
        </button>
        <button
          type="button"
          class="chip-btn"
          class:active={activity === 'urusan'}
          onclick={() => (activity = 'urusan')}
        >
          <CuteIcons name="bag" size={16} />
          Urusan / Belanja
        </button>
        <button
          type="button"
          class="chip-btn"
          class:active={activity === 'kuliah-kerja'}
          onclick={() => (activity = 'kuliah-kerja')}
        >
          <CuteIcons name="clock" size={16} />
          Kuliah / Kerja
        </button>
        <button
          type="button"
          class="chip-btn"
          class:active={activity === 'olahraga'}
          onclick={() => (activity = 'olahraga')}
        >
          <CuteIcons name="sparkle" size={16} />
          Olahraga / Jalan
        </button>
      </div>
    </div>
  </section>

  <!-- Result Card -->
  <section class="card result-card">
    <div class="result-top">
      <div>
        <span class="pill {tonePillClass}">{advice.verdictTitle}</span>
        <div class="window-range font-display">{advice.windowLabel}</div>
      </div>
      <div class="score-badge">
        <span class="score-num font-display tabular-nums">{advice.score}</span>
        <small>Skor Nyaman</small>
      </div>
    </div>

    <p class="result-summary">{advice.summary}</p>

    <div class="mini-metrics">
      <div>
        <span>Hujan Maks</span>
        <strong class="tabular-nums">{advice.maxRainProb}%</strong>
      </div>
      <div>
        <span>Terasa</span>
        <strong class="tabular-nums">{advice.peakTemp}°C</strong>
      </div>
      <div>
        <span>UV Maks</span>
        <strong class="tabular-nums">{advice.maxUv.toFixed(0)}</strong>
      </div>
      <div>
        <span>Angin</span>
        <strong class="tabular-nums">{advice.maxWind} km/j</strong>
      </div>
    </div>

    {#if advice.earlierOption || advice.laterOption}
      <div class="shift-box">
        <div class="shift-title">
          <CuteIcons name="arrow-shift" size={16} />
          Opsi Waktu Lebih Aman
        </div>
        <div class="shift-grid">
          {#if advice.earlierOption}
            <button
              type="button"
              class="shift-btn"
              onclick={() => (startHourOffset = advice.earlierOption!.offset)}
            >
              <span class="shift-tag">Maju Lebih Awal</span>
              <strong class="font-display">{advice.earlierOption.timeLabel}</strong>
              <small>{advice.earlierOption.reason} (Skor {advice.earlierOption.score})</small>
            </button>
          {/if}
          {#if advice.laterOption}
            <button
              type="button"
              class="shift-btn"
              onclick={() => (startHourOffset = advice.laterOption!.offset)}
            >
              <span class="shift-tag">Geser Sesudah Reda</span>
              <strong class="font-display">{advice.laterOption.timeLabel}</strong>
              <small>{advice.laterOption.reason} (Skor {advice.laterOption.score})</small>
            </button>
          {/if}
        </div>
      </div>
    {/if}

    <div class="plans-list">
      <div class="plan-item plan-a">
        <span class="plan-label">Plan A - Kalau Beneran Terjadi</span>
        <p>{advice.planIfHappens}</p>
      </div>
      <div class="plan-item plan-b">
        <span class="plan-label">Plan B - Kalau Ternyata Batal / Cerah</span>
        <p>{advice.planIfNotHappens}</p>
      </div>
      <div class="plan-item plan-c">
        <span class="plan-label">Antisipasi Datang Lebih Cepat atau Telat</span>
        <p>{advice.planIfShifted}</p>
      </div>
    </div>
  </section>
</div>

<style>
  .plan-stack {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  .plan-controls {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  .sub {
    margin: 4px 0 0;
    font-size: 12.8px;
    color: var(--ink-secondary);
    line-height: 1.45;
  }

  .field-group {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .field-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 12.8px;
    font-weight: 700;
    color: var(--ink-primary);
  }

  .field-head strong {
    color: var(--accent-pink-deep);
    font-size: 14px;
  }

  .chip-row {
    display: flex;
    flex-wrap: wrap;
    gap: 7px;
  }

  .chip-row .chip-btn {
    flex: 1 1 auto;
    padding: 8px 10px;
    font-size: 12.5px;
  }

  .three-col {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
  }

  .two-col {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
  }

  .pink-slider {
    width: 100%;
    accent-color: var(--accent-pink);
    cursor: pointer;
    height: 6px;
  }

  .result-card {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .result-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
  }

  .window-range {
    margin-top: 6px;
    font-size: 22px;
    font-weight: 700;
    color: var(--ink-primary);
  }

  .score-badge {
    min-width: 80px;
    padding: 8px 12px;
    border-radius: 18px;
    background: var(--bg-soft);
    border: 1.5px solid var(--border-pink);
    display: flex;
    flex-direction: column;
    align-items: center;
    line-height: 1.1;
  }

  .score-num {
    font-size: 24px;
    font-weight: 700;
    color: var(--accent-pink-deep);
  }

  .score-badge small {
    font-size: 10.5px;
    font-weight: 600;
    color: var(--ink-secondary);
  }

  .result-summary {
    margin: 0;
    font-size: 13.5px;
    line-height: 1.5;
    color: var(--ink-primary);
  }

  .mini-metrics {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
  }

  .mini-metrics > div {
    background: var(--bg-soft);
    border: 1px solid var(--border-pink);
    border-radius: 14px;
    padding: 8px 6px;
    text-align: center;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .mini-metrics span {
    font-size: 10.5px;
    color: var(--ink-secondary);
  }

  .mini-metrics strong {
    font-size: 13px;
    color: var(--ink-primary);
  }

  .shift-box {
    background: var(--bg-soft);
    border: 1.5px solid var(--border-pink);
    border-radius: 18px;
    padding: 12px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .shift-title {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 12.5px;
    font-weight: 700;
    color: var(--accent-pink-deep);
  }

  .shift-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: 8px;
  }

  .shift-btn {
    text-align: left;
    background: #ffffff;
    border: 1.5px solid var(--border-strong);
    border-radius: 14px;
    padding: 10px 12px;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .shift-tag {
    font-size: 11px;
    font-weight: 700;
    color: var(--safe-ink);
  }

  .shift-btn strong {
    font-size: 16px;
    color: var(--ink-primary);
  }

  .shift-btn small {
    font-size: 11px;
    color: var(--ink-secondary);
  }

  .plans-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .plan-item {
    border-radius: 16px;
    padding: 11px 13px;
    border: 1.5px solid var(--border-pink);
    background: #fffafc;
  }

  .plan-item.plan-a {
    background: var(--rain-bg);
    border-color: var(--rain-border);
  }

  .plan-item.plan-b {
    background: var(--safe-bg);
    border-color: var(--safe-border);
  }

  .plan-item.plan-c {
    background: var(--info-bg);
    border-color: var(--info-border);
  }

  .plan-label {
    display: block;
    font-size: 11.5px;
    font-weight: 700;
    color: var(--ink-primary);
    margin-bottom: 4px;
  }

  .plan-item p {
    margin: 0;
    font-size: 12.8px;
    line-height: 1.48;
    color: var(--ink-primary);
  }
</style>
