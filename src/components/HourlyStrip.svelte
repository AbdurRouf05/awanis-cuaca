<script lang="ts">
  import CuteIcons, { type IconName } from './CuteIcons.svelte';
  import type { DailyPoint, HourlyPoint, WeatherCategory } from '../lib/types';

  interface Props {
    hourly: HourlyPoint[];
    daily: DailyPoint[];
  }

  let { hourly, daily }: Props = $props();

  function categoryIcon(category: WeatherCategory, isDay: boolean): IconName {
    if (!isDay && (category === 'sunny' || category === 'partly-cloudy')) {
      return 'night-clear';
    }
    return category;
  }

  const next24 = $derived(hourly.slice(0, 24));
  const globalMin = $derived(
    daily.length > 0 ? Math.min(...daily.map((d) => d.tempMin)) : 20
  );
  const globalMax = $derived(
    daily.length > 0 ? Math.max(...daily.map((d) => d.tempMax)) : 34
  );

  function barStyle(min: number, max: number): string {
    const span = Math.max(1, globalMax - globalMin);
    const left = ((min - globalMin) / span) * 100;
    const width = Math.max(16, ((max - min) / span) * 100);
    return `left: ${left.toFixed(1)}%; width: ${Math.min(100 - left, width).toFixed(1)}%;`;
  }
</script>

<section class="card fade-in">
  <div class="card-head">
    <h2>Ramalan 24 Jam</h2>
    <span class="hand hint-hand">geser ke samping</span>
  </div>

  <div class="hourly-scroll">
    {#each next24 as item, idx (item.time)}
      <div class="hour-cell" class:now={idx === 0} class:calibrated={item.isCalibrated}>
        <span class="h-time">{idx === 0 ? 'Kini' : item.hourLabel}</span>
        <span class="h-ic" class:wet={item.rainProb >= 50}>
          <CuteIcons name={categoryIcon(item.category, item.isDay)} size={21} />
        </span>
        <strong class="font-display tabular-nums">{item.temp}°</strong>
        <div class="rain-col" title={`Peluang hujan ${item.rainProb}%`}>
          <div class="rain-fill" style="height: {Math.max(12, item.rainProb)}%"></div>
        </div>
        <span class="h-rain tabular-nums">{item.rainProb}%</span>
        {#if item.isCalibrated}
          <span class="cal-dot" title="Sudah disesuaikan laporanmu"></span>
        {/if}
      </div>
    {/each}
  </div>
</section>

<section class="card fade-in">
  <div class="card-head">
    <h2>Prakiraan 5 Hari</h2>
    <span class="tiny">Hujan &amp; suhu</span>
  </div>

  <ul class="list daily-list">
    {#each daily as day (day.date)}
      <li>
        <div class="d-day">
          <strong>{day.dayLabel}</strong>
          <small class="muted">{day.description}</small>
        </div>
        <div class="d-mid">
          <CuteIcons name={categoryIcon(day.category, true)} size={19} />
          <span class="d-rain tabular-nums">{day.rainProbMax}%</span>
        </div>
        <div class="d-temps">
          <span class="tiny tabular-nums">{day.tempMin}°</span>
          <div class="bar range-bar">
            <i style={barStyle(day.tempMin, day.tempMax)}></i>
          </div>
          <strong class="t-max tabular-nums">{day.tempMax}°</strong>
        </div>
      </li>
    {/each}
  </ul>
</section>

<style>
  .card-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 8px;
  }

  .card-head h2 {
    margin-bottom: 0.45rem;
  }

  .hint-hand {
    color: var(--p6);
    font-size: 1.15rem;
  }

  .hourly-scroll {
    display: flex;
    gap: 8px;
    overflow-x: auto;
    padding: 2px 2px 6px;
    scroll-snap-type: x proximity;
    scrollbar-width: thin;
    scrollbar-color: var(--p3) transparent;
  }

  .hour-cell {
    position: relative;
    flex: 0 0 60px;
    scroll-snap-align: start;
    background: var(--p1);
    border: 1.5px solid var(--line);
    border-radius: 16px;
    padding: 9px 5px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
  }

  .hour-cell.now {
    background: var(--paper);
    border-color: var(--ink);
    box-shadow: 2px 2px 0 var(--p3);
  }

  .hour-cell.calibrated {
    border-style: dashed;
    border-color: var(--p6);
  }

  .cal-dot {
    position: absolute;
    top: 5px;
    right: 5px;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--p6);
  }

  .h-time {
    font-size: 0.72rem;
    font-weight: 700;
    color: var(--muted);
  }

  .h-ic {
    color: var(--ink);
    display: inline-flex;
  }

  .h-ic.wet {
    color: var(--sky2);
  }

  .hour-cell strong {
    font-size: 1rem;
  }

  .rain-col {
    width: 8px;
    height: 22px;
    border-radius: 999px;
    background: var(--paper);
    border: 1px solid var(--line);
    display: flex;
    align-items: flex-end;
    overflow: hidden;
  }

  .rain-fill {
    width: 100%;
    background: var(--sky2);
    border-radius: 999px;
  }

  .h-rain {
    font-size: 0.68rem;
    font-weight: 700;
    color: var(--sky2);
  }

  .daily-list li {
    display: grid;
    grid-template-columns: 1.15fr 0.7fr 1.25fr;
    gap: 8px;
  }

  .d-day {
    display: flex;
    flex-direction: column;
    line-height: 1.18;
  }

  .d-day strong {
    font-size: 0.88rem;
  }

  .d-day small {
    font-size: 0.72rem;
  }

  .d-mid {
    display: flex;
    align-items: center;
    gap: 5px;
    color: var(--ink);
  }

  .d-rain {
    font-size: 0.78rem;
    font-weight: 700;
    color: var(--sky2);
  }

  .d-temps {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .t-max {
    font-size: 0.85rem;
  }

  .range-bar {
    position: relative;
    height: 10px;
  }

  .range-bar i {
    position: absolute;
    top: 0;
    bottom: 0;
  }
</style>
