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
    const width = Math.max(14, ((max - min) / span) * 100);
    return `left: ${left.toFixed(1)}%; width: ${Math.min(100 - left, width).toFixed(1)}%;`;
  }
</script>

<section class="card hourly-card fade-in">
  <div class="card-head">
    <h2 class="section-title">
      <CuteIcons name="clock" size={18} />
      Ramalan 24 Jam ke Depan
    </h2>
    <span class="head-hint">Geser ke samping</span>
  </div>

  <div class="hourly-scroll">
    {#each next24 as item, idx (item.time)}
      <div class="hour-pill" class:now={idx === 0} class:calibrated={item.isCalibrated}>
        <span class="h-time">{idx === 0 ? 'Kini' : item.hourLabel}</span>
        <div class="h-icon">
          <CuteIcons name={categoryIcon(item.category, item.isDay)} size={24} />
        </div>
        <strong class="h-temp font-display tabular-nums">{item.temp}°</strong>
        <div class="rain-meter" title={`Peluang hujan ${item.rainProb}%`}>
          <div class="rain-fill" style="height: {Math.max(12, item.rainProb)}%"></div>
        </div>
        <span class="h-rain tabular-nums">{item.rainProb}%</span>
        {#if item.isCalibrated}
          <span class="cal-dot" title="Sudah disesuaikan dengan laporanmu"></span>
        {/if}
      </div>
    {/each}
  </div>
</section>

<section class="card daily-card fade-in">
  <div class="card-head">
    <h2 class="section-title">
      <CuteIcons name="calendar" size={18} />
      Prakiraan 5 Hari
    </h2>
    <span class="head-hint">Peluang hujan & suhu</span>
  </div>

  <div class="daily-list">
    {#each daily as day (day.date)}
      <div class="daily-row">
        <div class="d-day">
          <strong>{day.dayLabel}</strong>
          <small>{day.description}</small>
        </div>
        <div class="d-mid">
          <CuteIcons name={categoryIcon(day.category, true)} size={22} />
          <span class="d-rain tabular-nums">{day.rainProbMax}%</span>
        </div>
        <div class="d-temps">
          <span class="t-min tabular-nums">{day.tempMin}°</span>
          <div class="range-track">
            <div class="range-fill" style={barStyle(day.tempMin, day.tempMax)}></div>
          </div>
          <span class="t-max tabular-nums">{day.tempMax}°</span>
        </div>
      </div>
    {/each}
  </div>
</section>

<style>
  .hourly-card,
  .daily-card {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .card-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .head-hint {
    font-size: 11.5px;
    color: var(--ink-muted);
    font-weight: 600;
  }

  .hourly-scroll {
    display: flex;
    gap: 8px;
    overflow-x: auto;
    padding: 2px 2px 6px;
    scroll-snap-type: x proximity;
    scrollbar-width: thin;
    scrollbar-color: var(--border-strong) transparent;
  }

  .hour-pill {
    position: relative;
    flex: 0 0 64px;
    scroll-snap-align: start;
    background: var(--bg-soft);
    border: 1.5px solid var(--border-pink);
    border-radius: 18px;
    padding: 10px 6px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 5px;
  }

  .hour-pill.now {
    background: #fff0f5;
    border-color: var(--accent-pink);
    box-shadow: var(--shadow-soft);
  }

  .hour-pill.calibrated {
    border-style: dashed;
    border-color: var(--accent-pink-deep);
  }

  .cal-dot {
    position: absolute;
    top: 6px;
    right: 6px;
    width: 6px;
    height: 6px;
    border-radius: 999px;
    background: var(--accent-pink);
  }

  .h-time {
    font-size: 11.5px;
    font-weight: 700;
    color: var(--ink-secondary);
  }

  .h-temp {
    font-size: 16px;
    color: var(--ink-primary);
  }

  .rain-meter {
    width: 8px;
    height: 24px;
    border-radius: 999px;
    background: #ffffff;
    border: 1px solid var(--border-pink);
    display: flex;
    align-items: flex-end;
    overflow: hidden;
  }

  .rain-fill {
    width: 100%;
    background: linear-gradient(180deg, #8ec5fc 0%, #5b9be6 100%);
    border-radius: 999px;
  }

  .h-rain {
    font-size: 10.5px;
    font-weight: 600;
    color: var(--info-ink);
  }

  .daily-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .daily-row {
    display: grid;
    grid-template-columns: 1.15fr 0.75fr 1.25fr;
    align-items: center;
    gap: 8px;
    padding: 9px 12px;
    border-radius: 15px;
    background: var(--bg-soft);
    border: 1px solid var(--border-pink);
  }

  .d-day {
    display: flex;
    flex-direction: column;
    line-height: 1.2;
  }

  .d-day strong {
    font-size: 13.5px;
    color: var(--ink-primary);
  }

  .d-day small {
    font-size: 11px;
    color: var(--ink-secondary);
  }

  .d-mid {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .d-rain {
    font-size: 12px;
    font-weight: 700;
    color: var(--info-ink);
  }

  .d-temps {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .t-min {
    font-size: 12px;
    color: var(--ink-secondary);
  }

  .t-max {
    font-size: 12.5px;
    font-weight: 700;
    color: var(--ink-primary);
  }

  .range-track {
    position: relative;
    flex: 1;
    height: 7px;
    border-radius: 999px;
    background: #ffffff;
    border: 1px solid var(--border-pink);
    overflow: hidden;
  }

  .range-fill {
    position: absolute;
    top: 0;
    bottom: 0;
    border-radius: 999px;
    background: linear-gradient(90deg, #ffadc7 0%, #e8638f 100%);
  }
</style>
