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
  <header class="page-head">
    <h1>Jam Pergi</h1>
    <p class="hand">hitung waktu keluar terbaik di {locationName}</p>
  </header>

  <section class="card plan-controls">
    <div class="field-group">
      <div class="field-head">
        <span>Jam berangkat</span>
        <strong class="font-display hl">{selectedHourLabel}</strong>
      </div>
      <div class="chips">
        {#each quickOffsets as item}
          {#if item.offset <= maxSlider}
            <button
              type="button"
              class="chip"
              class:sel={startHourOffset === item.offset}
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
        class="sakura-slider"
        aria-label="Pilih jam berangkat"
      />
    </div>

    <div class="field-group">
      <div class="field-head">
        <span>Durasi di luar</span>
        <strong>{durationHours} Jam</strong>
      </div>
      <div class="chips">
        {#each durations as d}
          <button
            type="button"
            class="chip"
            class:sel={durationHours === d}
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
      <div class="chips">
        <button
          type="button"
          class="chip"
          class:sel={transport === 'motor'}
          onclick={() => (transport = 'motor')}
        >
          <CuteIcons name="scooter" size={15} />
          Motor
        </button>
        <button
          type="button"
          class="chip"
          class:sel={transport === 'jalan'}
          onclick={() => (transport = 'jalan')}
        >
          <CuteIcons name="walk" size={15} />
          Jalan Kaki
        </button>
        <button
          type="button"
          class="chip"
          class:sel={transport === 'mobil'}
          onclick={() => (transport = 'mobil')}
        >
          <CuteIcons name="car" size={15} />
          Mobil
        </button>
      </div>
    </div>

    <div class="field-group">
      <div class="field-head">
        <span>Agenda</span>
      </div>
      <div class="chips">
        <button
          type="button"
          class="chip"
          class:sel={activity === 'nongkrong'}
          onclick={() => (activity = 'nongkrong')}
        >
          <CuteIcons name="coffee" size={15} />
          Nongkrong
        </button>
        <button
          type="button"
          class="chip"
          class:sel={activity === 'urusan'}
          onclick={() => (activity = 'urusan')}
        >
          <CuteIcons name="bag" size={15} />
          Urusan / Belanja
        </button>
        <button
          type="button"
          class="chip"
          class:sel={activity === 'kuliah-kerja'}
          onclick={() => (activity = 'kuliah-kerja')}
        >
          <CuteIcons name="clock" size={15} />
          Kuliah / Kerja
        </button>
        <button
          type="button"
          class="chip"
          class:sel={activity === 'olahraga'}
          onclick={() => (activity = 'olahraga')}
        >
          <CuteIcons name="sparkle" size={15} />
          Olahraga / Jalan
        </button>
      </div>
    </div>
  </section>

  <!-- Result Sticker Card -->
  <section class="card washi-butter result-card">
    <div class="result-top">
      <div>
        <span class="pill {tonePillClass}">{advice.verdictTitle}</span>
        <div class="window-range font-display">{advice.windowLabel}</div>
      </div>
      <div class="score-stamp">
        <b class="font-display tabular-nums">{advice.score}</b>
        <small>dari 100</small>
      </div>
    </div>

    <p class="result-summary">{advice.summary}</p>

    <ul class="list compact-metrics">
      <li>
        <span class="muted">Peluang hujan maks</span>
        <strong class="tabular-nums">{advice.maxRainProb}%</strong>
      </li>
      <li>
        <span class="muted">Suhu terasa puncak</span>
        <strong class="tabular-nums">{advice.peakTemp}°C · UV {advice.maxUv.toFixed(0)} · Angin {advice.maxWind} km/j</strong>
      </li>
    </ul>

    {#if advice.earlierOption || advice.laterOption}
      <div class="soft-card shift-box">
        <div class="shift-head">
          <CuteIcons name="arrow-shift" size={15} />
          <b>Opsi Geser Waktu Lebih Nyaman</b>
        </div>
        <div class="shift-grid">
          {#if advice.earlierOption}
            <button
              type="button"
              class="shift-btn"
              onclick={() => (startHourOffset = advice.earlierOption!.offset)}
            >
              <small>Maju lebih awal</small>
              <strong class="font-display">{advice.earlierOption.timeLabel}</strong>
              <span>{advice.earlierOption.reason}</span>
            </button>
          {/if}
          {#if advice.laterOption}
            <button
              type="button"
              class="shift-btn"
              onclick={() => (startHourOffset = advice.laterOption!.offset)}
            >
              <small>Geser sesudah reda</small>
              <strong class="font-display">{advice.laterOption.timeLabel}</strong>
              <span>{advice.laterOption.reason}</span>
            </button>
          {/if}
        </div>
      </div>
    {/if}

    <div class="notes-stack">
      <div class="journal-note rain">
        <b>Plan A — Kalau beneran terjadi:</b> {advice.planIfHappens}
      </div>
      <div class="journal-note safe">
        <b>Plan B — Kalau ternyata batal / cerah:</b> {advice.planIfNotHappens}
      </div>
      <div class="journal-note info">
        <b>Kalau datang lebih cepat atau telat:</b> {advice.planIfShifted}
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

  .field-group {
    display: flex;
    flex-direction: column;
    gap: 7px;
  }

  .field-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 0.86rem;
    font-weight: 700;
  }

  .field-head strong {
    font-size: 0.96rem;
  }

  .sakura-slider {
    width: 100%;
    accent-color: var(--p6);
    cursor: pointer;
    height: 6px;
  }

  .result-card {
    padding-top: 22px;
    display: flex;
    flex-direction: column;
    gap: 11px;
  }

  .result-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
  }

  .window-range {
    margin-top: 6px;
    font-size: 1.45rem;
    font-weight: 800;
  }

  .score-stamp {
    min-width: 78px;
    padding: 7px 10px;
    border-radius: 16px;
    background: var(--p1);
    border: 1.5px dashed var(--p4);
    text-align: center;
    line-height: 1.05;
  }

  .score-stamp b {
    display: block;
    font-size: 1.55rem;
    color: var(--p6);
  }

  .score-stamp small {
    font-size: 0.72rem;
    font-weight: 600;
    color: var(--muted);
  }

  .result-summary {
    margin: 0;
    font-size: 0.9rem;
    line-height: 1.48;
  }

  .compact-metrics li {
    min-height: 36px;
    font-size: 0.85rem;
  }

  .shift-box {
    display: grid;
    gap: 8px;
  }

  .shift-head {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 0.84rem;
    color: var(--p6);
  }

  .shift-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: 8px;
  }

  .shift-btn {
    text-align: left;
    background: var(--paper);
    border: 1.5px solid var(--ink);
    border-radius: 14px;
    padding: 8px 10px;
    box-shadow: 2px 2px 0 var(--p3);
    display: flex;
    flex-direction: column;
    gap: 1px;
  }

  .shift-btn small {
    font-size: 0.72rem;
    font-weight: 700;
    color: var(--mint2);
  }

  .shift-btn strong {
    font-size: 1.05rem;
  }

  .shift-btn span {
    font-size: 0.74rem;
    color: var(--muted);
  }

  .notes-stack {
    display: grid;
    gap: 8px;
  }
</style>
