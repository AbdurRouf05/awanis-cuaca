<script lang="ts">
  import AwanisMascot from './AwanisMascot.svelte';
  import CuteIcons from './CuteIcons.svelte';
  import { conditionLabel, timingLabel } from '../lib/realityCheck';
  import type {
    CalibratedWeatherState,
    RealityCondition,
    RealityReport,
    RealityTiming
  } from '../lib/types';

  interface Props {
    calibrated: CalibratedWeatherState;
    todayLog: RealityReport[];
    onSubmitReport: (timing: RealityTiming, condition: RealityCondition) => void;
    onResetReport: () => void;
  }

  let { calibrated, todayLog, onSubmitReport, onResetReport }: Props = $props();

  let selectedTiming = $state<RealityTiming | null>(null);
  let showForm = $state(false);

  const timingOptions: { value: RealityTiming; label: string; hint: string }[] = [
    { value: 'match', label: 'Sesuai ramalan', hint: 'Cocok sama perkiraan' },
    { value: 'cancelled', label: 'Batal / beda', hint: 'Hujan tapi cerah, atau sebaliknya' },
    { value: 'earlier', label: 'Lebih cepat', hint: 'Datang duluan dari jamnya' },
    { value: 'delayed', label: 'Telat turun', hint: 'Harusnya hujan tapi masih kering' }
  ];

  const conditionOptions: { value: RealityCondition; label: string }[] = [
    { value: 'sunny', label: 'Cerah / Terang' },
    { value: 'cloudy', label: 'Mendung Adem' },
    { value: 'drizzle', label: 'Gerimis' },
    { value: 'rain', label: 'Hujan Deras' },
    { value: 'windy', label: 'Berangin' }
  ];

  function handleConditionPick(cond: RealityCondition) {
    const timing = selectedTiming ?? 'cancelled';
    onSubmitReport(timing, cond);
    selectedTiming = null;
    showForm = false;
  }

  function formatClock(ts: number): string {
    const d = new Date(ts);
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }
</script>

<section class="card reality-card fade-in">
  <div class="reality-top">
    <AwanisMascot mood="curious" size={62} animate={false} />
    <div class="reality-intro">
      <div class="reality-head">
        <h2>Langit di Luar Sekarang</h2>
        {#if calibrated.activeReport}
          <button type="button" class="chip reset-chip" onclick={onResetReport}>
            Reset
          </button>
        {/if}
      </div>
      <p class="muted reality-sub">
        Ramalan bisa meleset. Kalau beda sama langit aslinya, kabari Awanis biar jam keluar langsung disesuaikan.
      </p>
    </div>
  </div>

  {#if calibrated.activeReport && calibrated.summaryBanner}
    <div class="soft-card cal-note" class:bonus={calibrated.bonusWindowActive}>
      <div class="cal-head">
        <span class="pill {calibrated.bonusWindowActive ? 'pill-safe' : 'pill'}">
          {calibrated.bonusWindowActive ? 'Jendela Bonus Aktif' : 'Sudah Dikalibrasi'}
        </span>
        <span class="hand">{formatClock(calibrated.activeReport.timestamp)}</span>
      </div>
      <p class="cal-text">{calibrated.summaryBanner}</p>
      {#if calibrated.shiftNote}
        <p class="tiny">{calibrated.shiftNote}</p>
      {/if}
    </div>
  {/if}

  {#if !showForm && !calibrated.activeReport}
    <div class="chips">
      <button
        type="button"
        class="chip"
        onclick={() => {
          showForm = true;
          selectedTiming = 'match';
        }}
      >
        <CuteIcons name="check" size={15} />
        Sesuai ramalan
      </button>
      <button
        type="button"
        class="chip"
        onclick={() => {
          showForm = true;
          selectedTiming = 'cancelled';
        }}
      >
        <CuteIcons name="alert" size={15} />
        Meleset / batal
      </button>
      <button
        type="button"
        class="chip"
        onclick={() => {
          showForm = true;
          selectedTiming = 'delayed';
        }}
      >
        <CuteIcons name="arrow-shift" size={15} />
        Cepat / telat
      </button>
    </div>
  {:else if calibrated.activeReport && !showForm}
    <button type="button" class="btn soft" onclick={() => (showForm = true)}>
      <CuteIcons name="refresh" size={16} />
      Ubah Catatan Kondisi Nyata
    </button>
  {:else}
    <div class="reality-form">
      <div class="step-label">1. Menurutmu ramalannya gimana?</div>
      <div class="timing-grid">
        {#each timingOptions as opt}
          <button
            type="button"
            class="timing-opt"
            class:sel={selectedTiming === opt.value}
            onclick={() => (selectedTiming = opt.value)}
          >
            <strong>{opt.label}</strong>
            <small>{opt.hint}</small>
          </button>
        {/each}
      </div>

      <div class="step-label">2. Kondisi sebenarnya di luar sekarang:</div>
      <div class="chips">
        {#each conditionOptions as cond}
          <button
            type="button"
            class="chip"
            onclick={() => handleConditionPick(cond.value)}
          >
            {cond.label}
          </button>
        {/each}
      </div>

      <div class="form-foot">
        <button
          type="button"
          class="tiny cancel-btn"
          onclick={() => {
            showForm = false;
            selectedTiming = null;
          }}
        >
          Tutup
        </button>
      </div>
    </div>
  {/if}

  {#if todayLog.length > 0}
    <div class="log-wrap">
      <span class="tiny"><b>Catatan langit hari ini:</b></span>
      <ul class="list hist">
        {#each todayLog.slice(0, 3) as item (item.id)}
          <li>
            <small>{formatClock(item.timestamp)} · {item.locationName}</small>
            <span>{timingLabel(item.timing)} ({conditionLabel(item.actualCondition)})</span>
          </li>
        {/each}
      </ul>
    </div>
  {/if}
</section>

<style>
  .reality-card {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .reality-top {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .reality-intro {
    flex: 1;
    min-width: 0;
  }

  .reality-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 8px;
  }

  .reality-head h2 {
    margin-bottom: 4px;
  }

  .reset-chip {
    min-height: 28px;
    padding: 2px 10px;
    font-size: 0.76rem;
  }

  .reality-sub {
    margin: 0;
    font-size: 0.83rem;
    line-height: 1.42;
  }

  .cal-note {
    display: grid;
    gap: 4px;
  }

  .cal-note.bonus {
    background: var(--tint-mint);
    border-color: var(--sage);
  }

  .cal-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .cal-text {
    margin: 2px 0 0;
    font-size: 0.85rem;
    line-height: 1.45;
  }

  .reality-form {
    display: grid;
    gap: 10px;
  }

  .step-label {
    font-size: 0.83rem;
    font-weight: 700;
    color: var(--ink);
  }

  .timing-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 8px;
  }

  .timing-opt {
    text-align: left;
    padding: 9px 11px;
    border-radius: 14px;
    background: var(--paper);
    border: 1.5px solid var(--line);
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .timing-opt strong {
    font-size: 0.84rem;
  }

  .timing-opt small {
    font-size: 0.72rem;
    color: var(--muted);
    line-height: 1.25;
  }

  .timing-opt.sel {
    background: var(--ink);
    border-color: var(--ink);
    color: var(--paper);
  }

  .timing-opt.sel small {
    color: var(--p2);
  }

  .form-foot {
    display: flex;
    justify-content: flex-end;
  }

  .cancel-btn {
    font-weight: 700;
    padding: 4px 8px;
  }

  .log-wrap {
    border-top: 1.5px dashed var(--p2);
    padding-top: 10px;
  }

  .log-wrap .list li {
    min-height: auto;
    padding: 4px 0;
    font-size: 0.83rem;
  }
</style>
