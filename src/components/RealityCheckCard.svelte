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
    { value: 'match', label: 'Sesuai ramalan', hint: 'Langit cocok sama perkiraan' },
    { value: 'cancelled', label: 'Batal / beda banget', hint: 'Ramalan hujan tapi cerah, atau sebaliknya' },
    { value: 'earlier', label: 'Datang lebih cepat', hint: 'Hujan/cerah datang duluan' },
    { value: 'delayed', label: 'Telat / belum turun', hint: 'Harusnya hujan tapi masih nahan' }
  ];

  const conditionOptions: { value: RealityCondition; label: string }[] = [
    { value: 'sunny', label: 'Cerah / Terang' },
    { value: 'cloudy', label: 'Mendung Adem' },
    { value: 'drizzle', label: 'Gerimis' },
    { value: 'rain', label: 'Hujan Deras' },
    { value: 'windy', label: 'Berangin' }
  ];

  function handleTimingPick(t: RealityTiming) {
    selectedTiming = t;
  }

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
    <div class="mini-mascot">
      <AwanisMascot mood="curious" size={62} animate={false} />
    </div>
    <div class="reality-intro">
      <div class="reality-head-row">
        <h2 class="section-title">Cek Kondisi Nyata</h2>
        {#if calibrated.activeReport}
          <button type="button" class="reset-btn" onclick={onResetReport}>
            Reset
          </button>
        {/if}
      </div>
      <p class="reality-sub">
        Ramalan bisa meleset. Beritahu Awanis kondisi langit sekarang biar jam keluar langsung dikalibrasi.
      </p>
    </div>
  </div>

  {#if calibrated.activeReport && calibrated.summaryBanner}
    <div class="calibrated-banner" class:bonus={calibrated.bonusWindowActive}>
      <div class="banner-top">
        <span class="pill {calibrated.bonusWindowActive ? 'pill-safe' : 'pill-pink'}">
          <CuteIcons name="sparkle" size={13} />
          {calibrated.bonusWindowActive ? 'Jendela Bonus Aktif' : 'Jadwal Dikalibrasi'}
        </span>
        <small>Laporan {formatClock(calibrated.activeReport.timestamp)}</small>
      </div>
      <p class="banner-text">{calibrated.summaryBanner}</p>
      {#if calibrated.shiftNote}
        <p class="banner-note">{calibrated.shiftNote}</p>
      {/if}
    </div>
  {/if}

  {#if !showForm && !calibrated.activeReport}
    <div class="quick-trigger">
      <button type="button" class="chip-btn" onclick={() => { showForm = true; selectedTiming = 'match'; }}>
        <CuteIcons name="check" size={15} />
        Sesuai Ramalan
      </button>
      <button type="button" class="chip-btn" onclick={() => { showForm = true; selectedTiming = 'cancelled'; }}>
        <CuteIcons name="alert" size={15} />
        Meleset / Batal
      </button>
      <button type="button" class="chip-btn" onclick={() => { showForm = true; selectedTiming = 'delayed'; }}>
        <CuteIcons name="arrow-shift" size={15} />
        Cepat / Telat
      </button>
    </div>
  {:else}
    <div class="reality-form">
      {#if calibrated.activeReport && !showForm}
        <button type="button" class="update-report-btn" onclick={() => (showForm = true)}>
          <CuteIcons name="refresh" size={14} />
          Perbarui Kondisi Nyata Sekarang
        </button>
      {:else}
        <div class="step-label">1. Menurutmu ramalannya gimana?</div>
        <div class="timing-grid">
          {#each timingOptions as opt}
            <button
              type="button"
              class="timing-chip"
              class:active={selectedTiming === opt.value}
              onclick={() => handleTimingPick(opt.value)}
            >
              <strong>{opt.label}</strong>
              <small>{opt.hint}</small>
            </button>
          {/each}
        </div>

        <div class="step-label">2. Kondisi sebenarnya di luar sekarang:</div>
        <div class="cond-row">
          {#each conditionOptions as cond}
            <button
              type="button"
              class="chip-btn cond-chip"
              onclick={() => handleConditionPick(cond.value)}
            >
              {cond.label}
            </button>
          {/each}
        </div>

        <div class="form-footer">
          <button
            type="button"
            class="cancel-link"
            onclick={() => {
              showForm = false;
              selectedTiming = null;
            }}
          >
            Tutup
          </button>
        </div>
      {/if}
    </div>
  {/if}

  {#if todayLog.length > 0}
    <div class="log-strip">
      <span class="log-title">Catatan langit hari ini:</span>
      <div class="log-items">
        {#each todayLog.slice(0, 3) as item (item.id)}
          <span class="log-pill">
            {formatClock(item.timestamp)} - {timingLabel(item.timing)} ({conditionLabel(item.actualCondition)})
          </span>
        {/each}
      </div>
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

  .mini-mascot {
    background: var(--bg-soft);
    border: 1px solid var(--border-pink);
    border-radius: 18px;
    padding: 4px;
    flex-shrink: 0;
  }

  .reality-intro {
    flex: 1;
  }

  .reality-head-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .reset-btn {
    font-size: 12px;
    font-weight: 700;
    color: var(--accent-pink-deep);
    background: var(--bg-soft);
    border: 1px solid var(--border-pink);
    border-radius: 999px;
    padding: 4px 10px;
  }

  .reality-sub {
    margin: 4px 0 0;
    font-size: 12.5px;
    line-height: 1.45;
    color: var(--ink-secondary);
  }

  .quick-trigger {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .quick-trigger .chip-btn {
    flex: 1 1 auto;
    font-size: 12.5px;
    padding: 9px 10px;
  }

  .calibrated-banner {
    background: var(--bg-soft);
    border: 1.5px solid var(--border-strong);
    border-radius: 18px;
    padding: 12px 14px;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .calibrated-banner.bonus {
    background: var(--safe-bg);
    border-color: var(--safe-border);
  }

  .banner-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .banner-top small {
    font-size: 11.5px;
    color: var(--ink-secondary);
    font-weight: 600;
  }

  .banner-text {
    margin: 0;
    font-size: 13px;
    line-height: 1.48;
    color: var(--ink-primary);
    font-weight: 500;
  }

  .banner-note {
    margin: 0;
    font-size: 12px;
    color: var(--ink-secondary);
  }

  .reality-form {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .update-report-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    padding: 9px 12px;
    border-radius: 14px;
    border: 1.5px dashed var(--border-strong);
    color: var(--accent-pink-deep);
    font-size: 12.5px;
    font-weight: 700;
    background: #fffafb;
  }

  .step-label {
    font-size: 12.5px;
    font-weight: 700;
    color: var(--ink-primary);
  }

  .timing-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 8px;
  }

  .timing-chip {
    text-align: left;
    padding: 10px 11px;
    border-radius: 15px;
    background: var(--bg-soft);
    border: 1.5px solid var(--border-pink);
    display: flex;
    flex-direction: column;
    gap: 2px;
    transition: border-color 0.14s ease, background-color 0.14s ease;
  }

  .timing-chip strong {
    font-size: 12.8px;
    color: var(--ink-primary);
  }

  .timing-chip small {
    font-size: 11px;
    line-height: 1.3;
    color: var(--ink-secondary);
  }

  .timing-chip.active {
    background: var(--accent-pink);
    border-color: var(--accent-pink);
  }

  .timing-chip.active strong,
  .timing-chip.active small {
    color: #ffffff;
  }

  .cond-row {
    display: flex;
    flex-wrap: wrap;
    gap: 7px;
  }

  .cond-chip {
    font-size: 12.5px;
    padding: 8px 12px;
  }

  .form-footer {
    display: flex;
    justify-content: flex-end;
  }

  .cancel-link {
    font-size: 12px;
    font-weight: 600;
    color: var(--ink-secondary);
    padding: 4px 8px;
  }

  .log-strip {
    border-top: 1px dashed var(--border-pink);
    padding-top: 10px;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .log-title {
    font-size: 11.5px;
    font-weight: 700;
    color: var(--ink-secondary);
  }

  .log-items {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .log-pill {
    font-size: 11px;
    background: var(--bg-soft);
    color: var(--ink-primary);
    border: 1px solid var(--border-pink);
    border-radius: 999px;
    padding: 4px 9px;
  }
</style>
