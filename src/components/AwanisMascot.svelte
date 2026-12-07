<script lang="ts">
  import type { MascotMood } from '../lib/types';

  interface Props {
    mood?: MascotMood;
    size?: number;
    animate?: boolean;
  }

  let { mood = 'sunny', size = 140, animate = true }: Props = $props();
</script>

<svg
  class="awanis-mascot"
  class:floating={animate}
  width={size}
  height={Math.round((size * 150) / 180)}
  viewBox="0 0 180 150"
  fill="none"
  aria-hidden="true"
>
  <defs>
    <radialGradient id="awanisGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#FFD6E7" stop-opacity="0.7" />
      <stop offset="100%" stop-color="#FFF7F9" stop-opacity="0" />
    </radialGradient>
  </defs>

  <!-- Soft background halo -->
  <circle cx="90" cy="78" r="64" fill="url(#awanisGlow)" />

  <!-- Dynamic weather backdrops -->
  {#if mood === 'sunny' || mood === 'partly-cloudy'}
    <g class="sun-spin" style="transform-origin: 132px 42px;">
      <circle cx="132" cy="42" r="19" fill="#FFD166" stroke="#5D3A47" stroke-width="2.6" />
      <path
        d="M132 14v5M132 65v5M104 42h5M155 42h5M112 22l3.5 3.5M148.5 58.5l3.5 3.5M152 22l-3.5 3.5M115.5 58.5L112 62"
        stroke="#F4A261"
        stroke-width="3"
        stroke-linecap="round"
      />
    </g>
  {/if}

  {#if mood === 'night-clear' || mood === 'night-rain'}
    <!-- Crescent moon & pastel sparkles -->
    <path
      d="M136 25c-9 2-15 10-13 20 2 9 10 15 20 13-6 7-17 7-25 1-8-6-9-18-2-27 5-6 13-9 20-7Z"
      fill="#FFE29A"
      stroke="#5D3A47"
      stroke-width="2.4"
      stroke-linejoin="round"
    />
    <path d="M40 30l2.5 5.5 5.5 2.5-5.5 2.5-2.5 5.5-2.5-5.5-5.5-2.5 5.5-2.5L40 30Z" fill="#FFC0D6" />
    <circle cx="152" cy="62" r="2.8" fill="#FFD166" />
  {/if}

  {#if mood === 'cloudy' || mood === 'storm'}
    <!-- Secondary grey-lavender fluffy cloud behind -->
    <path
      d="M104 54h38a12 12 0 0 0 1-24 16 16 0 0 0-31-3 13 13 0 0 0-8 27Z"
      fill={mood === 'storm' ? '#D6C8DC' : '#F3E5EC'}
      stroke="#5D3A47"
      stroke-width="2.5"
      stroke-linejoin="round"
    />
  {/if}

  {#if mood === 'drizzle' || mood === 'rain' || mood === 'storm' || mood === 'night-rain'}
    <!-- Scalloped pink umbrella above Awanis -->
    <path
      d="M89 16v30"
      stroke="#5D3A47"
      stroke-width="3"
      stroke-linecap="round"
    />
    <path
      d="M42 42c6-17 24-26 47-26s41 9 47 26c-7-4-15-4-23 0-8-4-16-4-24 0-8-4-16-4-24 0-8-4-16-4-23 0Z"
      fill="#F48FB1"
      stroke="#5D3A47"
      stroke-width="2.8"
      stroke-linejoin="round"
    />
    <path
      d="M65 42c3-14 11-23 24-26 13 3 21 12 24 26"
      stroke="#FFE6EF"
      stroke-width="2.2"
      stroke-linecap="round"
      opacity="0.8"
    />
    <circle cx="89" cy="14" r="3.2" fill="#E8638F" stroke="#5D3A47" stroke-width="2" />
  {/if}

  <!-- Main plump Awanis cloud body -->
  <g>
    <path
      d="M45 110h88a25 25 0 0 0 3-49.7A34 34 0 0 0 70 48a28 28 0 0 0-25 62Z"
      fill="#FFFFFF"
      stroke="#5D3A47"
      stroke-width="3.6"
      stroke-linejoin="round"
    />
    <!-- Soft blush under-belly shading -->
    <ellipse cx="90" cy="102" rx="41" ry="5.5" fill="#FCE2EC" />

    <!-- Little pink ribbon bow -->
    {#if mood !== 'drizzle' && mood !== 'rain' && mood !== 'storm' && mood !== 'night-rain'}
      <g transform="translate(108, 43) rotate(12)">
        <ellipse cx="-6" cy="0" rx="6.5" ry="4.5" fill="#E8638F" stroke="#5D3A47" stroke-width="2" />
        <ellipse cx="6" cy="0" rx="6.5" ry="4.5" fill="#E8638F" stroke="#5D3A47" stroke-width="2" />
        <circle cx="0" cy="0" r="3.2" fill="#C94673" stroke="#5D3A47" stroke-width="1.8" />
      </g>
    {/if}

    <!-- Rosy cheeks -->
    <ellipse cx="65" cy="87" rx="7.5" ry="4.2" fill="#FFA6C1" opacity="0.85" />
    <ellipse cx="115" cy="87" rx="7.5" ry="4.2" fill="#FFA6C1" opacity="0.85" />

    <!-- Facial expression by mood -->
    {#if mood === 'sunny'}
      <!-- Cute round pink sunglasses -->
      <rect x="64" y="71" width="20" height="14" rx="7" fill="#E8638F" fill-opacity="0.28" stroke="#5D3A47" stroke-width="2.6" />
      <rect x="96" y="71" width="20" height="14" rx="7" fill="#E8638F" fill-opacity="0.28" stroke="#5D3A47" stroke-width="2.6" />
      <path d="M84 77h12" stroke="#5D3A47" stroke-width="2.6" stroke-linecap="round" />
      <path d="M69 75l4 4M101 75l4 4" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" />
      <path d="M82 88c3 4 13 4 16 0" stroke="#5D3A47" stroke-width="2.8" stroke-linecap="round" />
    {:else if mood === 'curious'}
      <!-- Curious tilted eyes + question swirl -->
      <circle cx="74" cy="78" r="4.2" fill="#5D3A47" />
      <circle cx="106" cy="78" r="4.2" fill="#5D3A47" />
      <circle cx="75.4" cy="76.5" r="1.4" fill="#FFFFFF" />
      <circle cx="107.4" cy="76.5" r="1.4" fill="#FFFFFF" />
      <circle cx="90" cy="88" r="3" fill="#E8638F" opacity="0.7" stroke="#5D3A47" stroke-width="2" />
      <path
        d="M140 38c0-5 8-5 8 0 0 3-4 4-4 7"
        stroke="#E8638F"
        stroke-width="2.8"
        stroke-linecap="round"
      />
      <circle cx="144" cy="50" r="1.8" fill="#E8638F" />
    {:else if mood === 'storm'}
      <!-- Determined cute eyebrows + o-mouth -->
      <path d="M68 72l10 3M112 72l-10 3" stroke="#5D3A47" stroke-width="2.5" stroke-linecap="round" />
      <circle cx="74" cy="79" r="3.8" fill="#5D3A47" />
      <circle cx="106" cy="79" r="3.8" fill="#5D3A47" />
      <ellipse cx="90" cy="89" rx="3.8" ry="3.2" fill="#F48FB1" stroke="#5D3A47" stroke-width="2.2" />
    {:else if mood === 'night-clear'}
      <!-- Happy sleepy eyes -->
      <path d="M68 79c2.5 3 8.5 3 11 0" stroke="#5D3A47" stroke-width="2.8" stroke-linecap="round" />
      <path d="M101 79c2.5 3 8.5 3 11 0" stroke="#5D3A47" stroke-width="2.8" stroke-linecap="round" />
      <path d="M84 88c2.5 2.5 9.5 2.5 12 0" stroke="#5D3A47" stroke-width="2.6" stroke-linecap="round" />
    {:else}
      <!-- Classic cheerful kawaii eyes & cat-like soft smile -->
      <circle cx="74" cy="78" r="4.2" fill="#5D3A47" />
      <circle cx="106" cy="78" r="4.2" fill="#5D3A47" />
      <circle cx="75.5" cy="76.4" r="1.5" fill="#FFFFFF" />
      <circle cx="107.5" cy="76.4" r="1.5" fill="#FFFFFF" />
      <path
        d="M83 87c2.2 2.8 5.2 2.8 7 0 1.8 2.8 4.8 2.8 7 0"
        stroke="#5D3A47"
        stroke-width="2.6"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    {/if}
  </g>

  <!-- Raindrops & lightning below cloud -->
  {#if mood === 'drizzle' || mood === 'rain' || mood === 'night-rain'}
    <g class="rain-drops">
      <path d="M62 120c0 4-3.5 7-3.5 7s-3.5-3-3.5-7a3.5 3.5 0 0 1 7 0Z" fill="#7AB3EF" />
      <path d="M90 124c0 4-3.5 7-3.5 7s-3.5-3-3.5-7a3.5 3.5 0 0 1 7 0Z" fill="#9CC9F5" />
      <path d="M118 119c0 4-3.5 7-3.5 7s-3.5-3-3.5-7a3.5 3.5 0 0 1 7 0Z" fill="#7AB3EF" />
      {#if mood === 'rain' || mood === 'night-rain'}
        <path d="M76 130c0 3.5-3 6-3 6s-3-2.5-3-6a3 3 0 0 1 6 0Z" fill="#7AB3EF" />
        <path d="M104 130c0 3.5-3 6-3 6s-3-2.5-3-6a3 3 0 0 1 6 0Z" fill="#9CC9F5" />
      {/if}
    </g>
  {/if}

  {#if mood === 'storm'}
    <path
      d="M93 114l-9 13h8l-4 13 13-16h-8l5-10Z"
      fill="#FFD166"
      stroke="#5D3A47"
      stroke-width="2"
      stroke-linejoin="round"
    />
    <path d="M63 121c0 3.5-3 6-3 6s-3-2.5-3-6a3 3 0 0 1 6 0Z" fill="#7AB3EF" />
    <path d="M118 121c0 3.5-3 6-3 6s-3-2.5-3-6a3 3 0 0 1 6 0Z" fill="#7AB3EF" />
  {/if}
</svg>

<style>
  .awanis-mascot {
    display: block;
    flex-shrink: 0;
  }

  .floating {
    animation: awanisFloat 4.2s ease-in-out infinite;
  }

  .sun-spin {
    animation: awanisSunSpin 22s linear infinite;
  }

  .rain-drops {
    animation: awanisDrops 1.8s ease-in-out infinite;
  }

  @keyframes awanisFloat {
    0%,
    100% {
      transform: translateY(0px);
    }
    50% {
      transform: translateY(-5px);
    }
  }

  @keyframes awanisSunSpin {
    from {
      transform: rotate(0deg);
    }
    to {
      transform: rotate(360deg);
    }
  }

  @keyframes awanisDrops {
    0%,
    100% {
      transform: translateY(0px);
      opacity: 0.95;
    }
    50% {
      transform: translateY(3px);
      opacity: 0.7;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .floating,
    .sun-spin,
    .rain-drops {
      animation: none;
    }
  }
</style>
