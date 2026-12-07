<script lang="ts">
  import CuteIcons, { type IconName } from './CuteIcons.svelte';
  import { computeOutfitAndActivities } from '../lib/advisor';
  import type { CurrentWeather, DailyPoint, HourlyPoint } from '../lib/types';

  interface Props {
    current: CurrentWeather;
    hourly: HourlyPoint[];
    daily: DailyPoint[];
    checkedIds: string[];
    onToggleChecklist: (id: string) => void;
  }

  let { current, hourly, daily, checkedIds, onToggleChecklist }: Props = $props();

  const data = $derived(computeOutfitAndActivities(current, hourly, daily));
  const doneCount = $derived(
    data.outfit.checklist.filter((c) => checkedIds.includes(c.id)).length
  );
  const progressPct = $derived(
    data.outfit.checklist.length > 0
      ? Math.round((doneCount / data.outfit.checklist.length) * 100)
      : 0
  );

  function activityIcon(id: 'jemur' | 'motor' | 'olahraga' | 'nongkrong'): IconName {
    switch (id) {
      case 'jemur':
        return 'hanger';
      case 'motor':
        return 'scooter';
      case 'olahraga':
        return 'walk';
      case 'nongkrong':
        return 'coffee';
    }
  }

  function pillClass(tone: 'safe' | 'caution' | 'rain' | 'info'): string {
    if (tone === 'safe') return 'pill-safe';
    if (tone === 'caution') return 'pill-caution';
    if (tone === 'rain') return 'pill-rain';
    return 'pill-info';
  }
</script>

<div class="gaya-stack fade-in">
  <header class="page-head">
    <h1>Bawaan &amp; Aktivitas</h1>
    <p class="hand">biar siap pakai, nyaman, dan anti salah kostum</p>
  </header>

  <!-- Outfit & Skincare Card -->
  <section class="card washi-pink outfit-card">
    <div class="head-row">
      <h2>Pakaian &amp; Kulit</h2>
      <span class="pill pill-caution">{data.outfit.uvBadge}</span>
    </div>

    <ul class="list outfit-list">
      <li>
        <div class="outfit-item">
          <span class="o-ic"><CuteIcons name="jacket" size={18} /></span>
          <div>
            <strong>Atasan &amp; Luaran</strong>
            <p class="muted">{data.outfit.topLayer}</p>
          </div>
        </div>
      </li>
      <li>
        <div class="outfit-item">
          <span class="o-ic"><CuteIcons name="sandals" size={18} /></span>
          <div>
            <strong>Alas Kaki</strong>
            <p class="muted">{data.outfit.footwear}</p>
          </div>
        </div>
      </li>
      <li>
        <div class="outfit-item">
          <span class="o-ic"><CuteIcons name="sunscreen" size={18} /></span>
          <div>
            <strong>Skincare &amp; UV</strong>
            <p class="muted">{data.outfit.skincareTip}</p>
          </div>
        </div>
      </li>
    </ul>
  </section>

  <!-- Interactive Bag Checklist -->
  <section class="card checklist-card">
    <div class="head-row">
      <h2>Isi Tas Hari Ini</h2>
      <span class="hand count-hand">{doneCount}/{data.outfit.checklist.length} siap</span>
    </div>

    <div class="bar-wrap">
      <div class="bar"><i style="width: {progressPct}%"></i></div>
    </div>

    <div class="check-items">
      {#each data.outfit.checklist as item (item.id)}
        {@const isDone = checkedIds.includes(item.id)}
        <button
          type="button"
          class="check-row"
          class:done={isDone}
          onclick={() => onToggleChecklist(item.id)}
        >
          <span class="check-box" class:checked={isDone}>
            {#if isDone}
              <CuteIcons name="check" size={14} />
            {/if}
          </span>
          <span class="item-ic"><CuteIcons name={item.icon} size={17} /></span>
          <span class="item-text">
            <strong>{item.label}</strong>
            <small>{item.reason}</small>
          </span>
          <span class="pill {item.priority === 'wajib' ? 'pill-rain' : ''}">
            {item.priority === 'wajib' ? 'Wajib' : 'Jaga-jaga'}
          </span>
        </button>
      {/each}
    </div>
  </section>

  <!-- Daily Activity Cards -->
  <section class="card activities-card">
    <h2>Rekomendasi Aktivitas</h2>

    <div class="act-grid">
      {#each data.activities as act (act.id)}
        <article class="act-item">
          <div class="act-top">
            <div class="act-title">
              <CuteIcons name={activityIcon(act.id)} size={18} />
              <strong>{act.title}</strong>
            </div>
            <span class="pill {pillClass(act.tone)}">{act.statusLabel}</span>
          </div>
          <div class="tiny">Waktu terbaik: <b>{act.bestWindow}</b></div>
          <p class="act-desc">{act.recommendation}</p>
          <div class="journal-note" class:safe={act.tone === 'safe'} class:butter={act.tone === 'caution'} class:rain={act.tone === 'rain'} class:info={act.tone === 'info'}>
            <b>Plan B:</b> {act.planB}
          </div>
        </article>
      {/each}
    </div>
  </section>
</div>

<style>
  .gaya-stack {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  .outfit-card {
    padding-top: 22px;
  }

  .head-row {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 8px;
  }

  .head-row h2 {
    margin-bottom: 0.3rem;
  }

  .outfit-list li {
    display: block;
    padding: 0.65rem 0;
  }

  .outfit-item {
    display: flex;
    align-items: flex-start;
    gap: 11px;
  }

  .o-ic {
    width: 34px;
    height: 34px;
    border-radius: 11px;
    background: var(--p1);
    border: 1.5px solid var(--line);
    color: var(--p6);
    display: inline-grid;
    place-items: center;
    flex: none;
  }

  .outfit-item strong {
    display: block;
    font-size: 0.88rem;
  }

  .outfit-item p {
    margin: 2px 0 0;
    font-size: 0.83rem;
    line-height: 1.44;
  }

  .checklist-card,
  .activities-card {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .count-hand {
    color: var(--p6);
    font-size: 1.2rem;
  }

  .bar-wrap {
    display: flex;
    align-items: center;
  }

  .check-items {
    display: grid;
    gap: 8px;
  }

  .check-row {
    width: 100%;
    text-align: left;
    display: flex;
    align-items: center;
    gap: 9px;
    padding: 9px 11px;
    border-radius: 15px;
    background: var(--paper);
    border: 1.5px solid var(--line);
    transition: opacity 0.14s ease, background-color 0.14s ease;
  }

  .check-row.done {
    background: var(--tint-mint);
    border-color: var(--sage);
    opacity: 0.86;
  }

  .check-box {
    width: 22px;
    height: 22px;
    border-radius: 7px;
    background: var(--paper);
    border: 1.5px solid var(--ink);
    display: inline-grid;
    place-items: center;
    color: var(--paper);
    flex: none;
  }

  .check-box.checked {
    background: var(--mint2);
    border-color: var(--mint2);
  }

  .item-ic {
    color: var(--p6);
    display: inline-flex;
    flex: none;
  }

  .item-text {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    line-height: 1.2;
  }

  .item-text strong {
    font-size: 0.86rem;
  }

  .check-row.done .item-text strong {
    text-decoration: line-through;
  }

  .item-text small {
    font-size: 0.74rem;
    color: var(--muted);
    margin-top: 2px;
  }

  .act-grid {
    display: grid;
    gap: 12px;
  }

  .act-item {
    border-bottom: 1.5px dashed var(--p2);
    padding-bottom: 12px;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .act-item:last-child {
    border-bottom: 0;
    padding-bottom: 0;
  }

  .act-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .act-title {
    display: flex;
    align-items: center;
    gap: 7px;
    font-size: 0.94rem;
  }

  .act-desc {
    margin: 0;
    font-size: 0.85rem;
    line-height: 1.46;
  }
</style>
