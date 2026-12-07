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
  <!-- Outfit & Skincare Card -->
  <section class="card outfit-card">
    <div class="head-row">
      <h2 class="section-title">
        <CuteIcons name="sparkle" size={18} />
        Saran Outfit &amp; Skincare
      </h2>
      <span class="pill pill-pink">{data.outfit.uvBadge}</span>
    </div>

    <div class="outfit-list">
      <div class="outfit-row">
        <div class="icon-circle"><CuteIcons name="jacket" size={18} /></div>
        <div>
          <strong>Atasan &amp; Luaran</strong>
          <p>{data.outfit.topLayer}</p>
        </div>
      </div>

      <div class="outfit-row">
        <div class="icon-circle"><CuteIcons name="sandals" size={18} /></div>
        <div>
          <strong>Alas Kaki</strong>
          <p>{data.outfit.footwear}</p>
        </div>
      </div>

      <div class="outfit-row">
        <div class="icon-circle"><CuteIcons name="sunscreen" size={18} /></div>
        <div>
          <strong>Skincare &amp; UV</strong>
          <p>{data.outfit.skincareTip}</p>
        </div>
      </div>
    </div>
  </section>

  <!-- Interactive Bag Checklist -->
  <section class="card checklist-card">
    <div class="head-row">
      <h2 class="section-title">
        <CuteIcons name="bag" size={18} />
        Checklist Tas Manis
      </h2>
      <span class="count-tag">
        {data.outfit.checklist.filter((c) => checkedIds.includes(c.id)).length}/{data.outfit.checklist.length} siap
      </span>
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
          <span class="item-icon">
            <CuteIcons name={item.icon} size={18} />
          </span>
          <span class="item-text">
            <strong>{item.label}</strong>
            <small>{item.reason}</small>
          </span>
          <span class="prio-tag" class:wajib={item.priority === 'wajib'}>
            {item.priority === 'wajib' ? 'Wajib' : 'Jaga-jaga'}
          </span>
        </button>
      {/each}
    </div>
  </section>

  <!-- Daily Activity Cards -->
  <section class="card activities-card">
    <h2 class="section-title">
      <CuteIcons name="heart" size={18} />
      Rekomendasi Aktivitas Hari Ini
    </h2>

    <div class="act-grid">
      {#each data.activities as act (act.id)}
        <article class="act-item">
          <div class="act-top">
            <div class="act-title-wrap">
              <span class="act-icon"><CuteIcons name={activityIcon(act.id)} size={18} /></span>
              <strong>{act.title}</strong>
            </div>
            <span class="pill {pillClass(act.tone)}">{act.statusLabel}</span>
          </div>
          <div class="act-window">Waktu terbaik: <strong>{act.bestWindow}</strong></div>
          <p class="act-desc">{act.recommendation}</p>
          <div class="act-planb">
            <span>Plan B:</span> {act.planB}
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

  .head-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 8px;
  }

  .outfit-card,
  .checklist-card,
  .activities-card {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .outfit-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .outfit-row {
    display: flex;
    align-items: flex-start;
    gap: 11px;
    background: var(--bg-soft);
    border: 1px solid var(--border-pink);
    border-radius: 16px;
    padding: 11px 12px;
  }

  .icon-circle {
    width: 36px;
    height: 36px;
    border-radius: 12px;
    background: #ffffff;
    border: 1px solid var(--border-pink);
    color: var(--accent-pink-deep);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .outfit-row strong {
    display: block;
    font-size: 13px;
    color: var(--ink-primary);
  }

  .outfit-row p {
    margin: 2px 0 0;
    font-size: 12.5px;
    line-height: 1.45;
    color: var(--ink-secondary);
  }

  .count-tag {
    font-size: 12px;
    font-weight: 700;
    color: var(--accent-pink-deep);
  }

  .check-items {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .check-row {
    width: 100%;
    text-align: left;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 12px;
    border-radius: 16px;
    background: var(--bg-soft);
    border: 1.5px solid var(--border-pink);
    transition: opacity 0.15s ease, background-color 0.15s ease;
  }

  .check-row.done {
    background: #f6fcf9;
    border-color: var(--safe-border);
    opacity: 0.85;
  }

  .check-box {
    width: 22px;
    height: 22px;
    border-radius: 8px;
    background: #ffffff;
    border: 2px solid var(--border-strong);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: #ffffff;
    flex-shrink: 0;
  }

  .check-box.checked {
    background: var(--safe-ink);
    border-color: var(--safe-ink);
  }

  .item-icon {
    color: var(--accent-pink-deep);
    display: inline-flex;
  }

  .item-text {
    flex: 1;
    display: flex;
    flex-direction: column;
    line-height: 1.25;
  }

  .item-text strong {
    font-size: 13px;
    color: var(--ink-primary);
  }

  .check-row.done .item-text strong {
    text-decoration: line-through;
  }

  .item-text small {
    font-size: 11px;
    color: var(--ink-secondary);
    margin-top: 2px;
  }

  .prio-tag {
    font-size: 10.5px;
    font-weight: 700;
    padding: 3px 8px;
    border-radius: 999px;
    background: #ffffff;
    color: var(--ink-secondary);
    border: 1px solid var(--border-pink);
    flex-shrink: 0;
  }

  .prio-tag.wajib {
    background: var(--rain-bg);
    color: var(--rain-ink);
    border-color: var(--rain-border);
  }

  .act-grid {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .act-item {
    background: var(--bg-soft);
    border: 1.5px solid var(--border-pink);
    border-radius: 18px;
    padding: 13px;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .act-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .act-title-wrap {
    display: flex;
    align-items: center;
    gap: 8px;
    color: var(--ink-primary);
    font-size: 14.5px;
  }

  .act-icon {
    width: 30px;
    height: 30px;
    border-radius: 10px;
    background: #ffffff;
    border: 1px solid var(--border-pink);
    color: var(--accent-pink-deep);
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  .act-window {
    font-size: 12px;
    color: var(--ink-secondary);
  }

  .act-desc {
    margin: 0;
    font-size: 12.8px;
    line-height: 1.48;
    color: var(--ink-primary);
  }

  .act-planb {
    background: #ffffff;
    border: 1px solid var(--border-pink);
    border-radius: 12px;
    padding: 8px 10px;
    font-size: 12px;
    line-height: 1.42;
    color: var(--ink-secondary);
  }

  .act-planb span {
    font-weight: 700;
    color: var(--accent-pink-deep);
  }
</style>
