<script lang="ts">
  import type { MascotMood } from '../lib/types';

  interface Props {
    mood?: MascotMood;
    size?: number;
    animate?: boolean;
  }

  let { mood = 'sunny', size = 100, animate = true }: Props = $props();

  const isWet = $derived(
    mood === 'drizzle' || mood === 'rain' || mood === 'storm' || mood === 'night-rain'
  );
  const isNight = $derived(mood === 'night-clear' || mood === 'night-rain');
</script>

<svg
  class="awanis-mascot"
  class:bob={animate}
  width={size}
  height={Math.round((size * 124) / 128)}
  viewBox="0 0 128 124"
  fill="none"
  aria-hidden="true"
>
  <!-- Weather prop behind mascot -->
  {#if mood === 'sunny' || mood === 'partly-cloudy'}
    <g class="sun-spin" style="transform-origin: 105px 25px;">
      <circle cx="105" cy="25" r="11.5" fill="var(--butter, #fdeb9a)" stroke="var(--ink, #472233)" stroke-width="2" />
      <path
        d="M105 9v3M105 38v3M89 25h3M118 25h3M94 14l2 2M114 34l2 2M116 14l-2 2M96 34l-2 2"
        stroke="var(--ink, #472233)"
        stroke-width="1.8"
        stroke-linecap="round"
      />
    </g>
  {/if}

  {#if isNight}
    <path
      d="M106 14c-6 1.5-10 7-8.5 13 1.5 6 7 10 13 8.5-4.2 4.6-11.4 4.6-16.5.6-5.2-4-6-11.8-1.4-17.6 3.2-4 8.5-5.8 13.4-4.5Z"
      fill="var(--butter, #fdeb9a)"
      stroke="var(--ink, #472233)"
      stroke-width="2"
      stroke-linejoin="round"
    />
    <path
      d="M16 23c.6 3.5 1.5 4.4 5 5-3.5.6-4.4 1.5-5 5-.6-3.5-1.5-4.4-5-5 3.5-.6 4.4-1.5 5-5Z"
      fill="var(--butter, #fdeb9a)"
      stroke="var(--ink, #472233)"
      stroke-width="1.2"
      stroke-linejoin="round"
    />
  {/if}

  <!-- Cute 5-petal sakura blossom behind right ear (matches Sakuradaily mascot) -->
  {#if !isWet}
    <g transform="translate(92, 44) rotate(16)">
      <path d="M3 4Q9 -3 6 -11Q0 -4 3 4Z" fill="var(--sage-l, #b2d3b7)" stroke="var(--sage, #7ea884)" stroke-width="0.8" transform="rotate(38)" />
      <g fill="var(--p4, #eb93b4)" stroke="var(--p5, #dd6b96)" stroke-width="0.9" stroke-linejoin="round">
        <path d="M0 0C-5.4 -3.4 -5.4 -8.8 -1.6 -10L0 -8L1.6 -10C5.4 -8.8 5.4 -3.4 0 0Z" />
        <path d="M0 0C-5.4 -3.4 -5.4 -8.8 -1.6 -10L0 -8L1.6 -10C5.4 -8.8 5.4 -3.4 0 0Z" transform="rotate(72)" />
        <path d="M0 0C-5.4 -3.4 -5.4 -8.8 -1.6 -10L0 -8L1.6 -10C5.4 -8.8 5.4 -3.4 0 0Z" transform="rotate(144)" />
        <path d="M0 0C-5.4 -3.4 -5.4 -8.8 -1.6 -10L0 -8L1.6 -10C5.4 -8.8 5.4 -3.4 0 0Z" transform="rotate(216)" />
        <path d="M0 0C-5.4 -3.4 -5.4 -8.8 -1.6 -10L0 -8L1.6 -10C5.4 -8.8 5.4 -3.4 0 0Z" transform="rotate(288)" />
      </g>
      <circle r="2.4" fill="var(--butter, #fdeca6)" />
    </g>
  {/if}

  <!-- Scalloped sakura umbrella on rainy moods -->
  {#if isWet}
    <path d="M64 7v24" stroke="var(--ink, #472233)" stroke-width="2.4" stroke-linecap="round" />
    <path
      d="M27 29c5-14 19-21 37-21s32 7 37 21c-6-3-12-3-18.5 0-6-3-12.5-3-18.5 0-6-3-12.5-3-18.5 0-6-3-12.5-3-18.5 0Z"
      fill="var(--p4, #e796b5)"
      stroke="var(--ink, #472233)"
      stroke-width="2.2"
      stroke-linejoin="round"
    />
    <circle cx="64" cy="5.5" r="2.5" fill="var(--p6, #b84774)" stroke="var(--ink, #472233)" stroke-width="1.5" />
  {/if}

  <!-- Chubby strawberry-milk bunny ears + mochi body -->
  <g stroke="var(--ink, #4a2538)" stroke-width="2.5" stroke-linejoin="round">
    <ellipse cx="44" cy="33" rx="11.5" ry="22" transform="rotate(-13 44 33)" fill="var(--fur2, #fad0df)" />
    <ellipse cx="84" cy="33" rx="11.5" ry="22" transform="rotate(14 84 33)" fill="var(--fur2, #fad0df)" />
    <path
      d="M64 38C91 38 111 55 111 81C111 103 92 113 64 113C36 113 17 103 17 81C17 55 37 38 64 38Z"
      fill="var(--fur, #ffe4ed)"
    />
    <ellipse cx="48" cy="110.5" rx="8.5" ry="5.5" fill="var(--fur, #ffe4ed)" />
    <ellipse cx="80" cy="110.5" rx="8.5" ry="5.5" fill="var(--fur, #ffe4ed)" />
  </g>

  <!-- Inner ear pink -->
  <ellipse cx="44.6" cy="36" rx="5" ry="13.5" transform="rotate(-13 44 33)" fill="var(--blush, #f5b3cb)" />
  <ellipse cx="83.4" cy="36" rx="5" ry="13.5" transform="rotate(14 84 33)" fill="var(--blush, #f5b3cb)" />

  <!-- Glossy forehead sheen -->
  <path d="M31 61q5-11 16-14" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round" opacity="0.85" />
  <circle cx="52" cy="45" r="1.8" fill="#ffffff" opacity="0.85" />

  <!-- Rosy cheeks -->
  <ellipse cx="34" cy="82" rx="8.2" ry="4.8" fill="var(--blush, #f5b3cb)" opacity="0.9" />
  <ellipse cx="94" cy="82" rx="8.2" ry="4.8" fill="var(--blush, #f5b3cb)" opacity="0.9" />

  <!-- Tiny berry nose -->
  <path d="M61.5 76h5l-2.5 2.8z" fill="var(--p5, #d96b96)" stroke="var(--p5, #d96b96)" stroke-width="1.4" stroke-linejoin="round" />

  <!-- Facial expressions -->
  {#if mood === 'sunny'}
    <!-- Happy squinting smile + sparkle -->
    <path d="M41 72q7-9 14 0M73 72q7-9 14 0" stroke="var(--ink, #472233)" stroke-width="3.8" stroke-linecap="round" />
    <path d="M57.6 81.5q6.4 9 12.8 0z" fill="var(--ink, #472233)" stroke="var(--ink, #472233)" stroke-width="1.6" stroke-linejoin="round" />
    <path d="M60.4 85.6q3.6 2.5 7.2 0q-3.6-2.2-7.2 0z" fill="#f59bc0" />
    <path
      class="float-charm"
      d="M19 29c.6 3.6 1.5 4.5 5 5-3.5.6-4.4 1.5-5 5-.6-3.5-1.5-4.4-5-5 3.5-.6 4.4-1.5 5-5Z"
      fill="var(--butter, #fdeb9a)"
      stroke="var(--ink, #472233)"
      stroke-width="1.2"
      stroke-linejoin="round"
    />
  {:else if mood === 'night-clear'}
    <!-- Sleepy gentle arcs -->
    <path d="M41.5 71q6.5 5 13 0M73.5 71q6.5 5 13 0" stroke="var(--ink, #472233)" stroke-width="3.4" stroke-linecap="round" />
    <ellipse cx="64" cy="84" rx="2.5" ry="2.9" fill="var(--ink, #472233)" />
  {:else if mood === 'curious'}
    <!-- Curious big eyes + question mark -->
    <g fill="var(--ink, #472233)">
      <ellipse cx="48" cy="71" rx="6" ry="7" />
      <ellipse cx="80" cy="71" rx="6" ry="7" />
    </g>
    <g fill="#ffffff">
      <circle cx="50.2" cy="68" r="2.4" />
      <circle cx="82.2" cy="68" r="2.4" />
      <circle cx="46" cy="74.2" r="1.1" />
      <circle cx="78" cy="74.2" r="1.1" />
    </g>
    <ellipse cx="64" cy="84" rx="3" ry="2.6" fill="var(--p4, #e796b5)" stroke="var(--ink, #472233)" stroke-width="1.8" />
    <path d="M18 32c0-4 6-4 6 0 0 2.5-3 3.2-3 5.5" stroke="var(--p6, #b84774)" stroke-width="2.2" stroke-linecap="round" />
    <circle cx="21" cy="41.5" r="1.4" fill="var(--p6, #b84774)" />
  {:else if mood === 'storm'}
    <path d="M42 63l10 2.5M86 63l-10 2.5" stroke="var(--ink, #472233)" stroke-width="2.3" stroke-linecap="round" />
    <g fill="var(--ink, #472233)">
      <ellipse cx="48" cy="72" rx="5.5" ry="6.2" />
      <ellipse cx="80" cy="72" rx="5.5" ry="6.2" />
    </g>
    <g fill="#ffffff">
      <circle cx="50" cy="69.5" r="2.1" />
      <circle cx="82" cy="69.5" r="2.1" />
    </g>
    <ellipse cx="64" cy="84" rx="3.4" ry="2.8" fill="var(--blush, #f5b3cb)" stroke="var(--ink, #472233)" stroke-width="1.8" />
  {:else}
    <!-- Classic glossy oval bunny eyes & w-smile -->
    <g fill="var(--ink, #472233)">
      <ellipse cx="48" cy="71" rx="6" ry="7" />
      <ellipse cx="80" cy="71" rx="6" ry="7" />
    </g>
    <g fill="#ffffff">
      <circle cx="50.2" cy="68" r="2.4" />
      <circle cx="82.2" cy="68" r="2.4" />
      <circle cx="46" cy="74.2" r="1.1" />
      <circle cx="78" cy="74.2" r="1.1" />
    </g>
    <path d="M64 78.8v2M57.6 80.8q3.2 4 6.4 0q3.2 4 6.4 0" stroke="var(--ink, #472233)" stroke-width="2.4" stroke-linecap="round" />
  {/if}

  <!-- Tiny ink droplets for wet moods -->
  {#if isWet}
    <g class="drop-fall">
      <path d="M22 50c0 2.8-2.4 5-2.4 5s-2.4-2.2-2.4-5a2.4 2.4 0 0 1 4.8 0Z" fill="var(--sky, #dfeefc)" stroke="var(--ink, #472233)" stroke-width="1.3" />
      <path d="M111 47c0 2.8-2.4 5-2.4 5s-2.4-2.2-2.4-5a2.4 2.4 0 0 1 4.8 0Z" fill="var(--sky, #dfeefc)" stroke="var(--ink, #472233)" stroke-width="1.3" />
    </g>
  {/if}
</svg>

<style>
  .awanis-mascot {
    display: block;
    flex-shrink: 0;
    overflow: visible;
    filter: drop-shadow(3px 3px 0 var(--p3, #f2bed2));
  }

  @media (prefers-reduced-motion: no-preference) {
    .bob {
      animation: awanisBob 3.6s ease-in-out infinite;
    }

    .sun-spin {
      animation: awanisSpin 24s linear infinite;
    }

    .float-charm {
      animation: charmPop 2.8s ease-in-out infinite;
    }

    .drop-fall {
      animation: dropPulse 2s ease-in-out infinite;
    }
  }

  @keyframes awanisBob {
    0%,
    100% {
      transform: translateY(0px);
    }
    50% {
      transform: translateY(-4px);
    }
  }

  @keyframes awanisSpin {
    from {
      transform: rotate(0deg);
    }
    to {
      transform: rotate(360deg);
    }
  }

  @keyframes charmPop {
    0%,
    100% {
      transform: translateY(0px) scale(1);
    }
    50% {
      transform: translateY(-3px) scale(1.06);
    }
  }

  @keyframes dropPulse {
    0%,
    100% {
      transform: translateY(0px);
      opacity: 1;
    }
    50% {
      transform: translateY(3px);
      opacity: 0.72;
    }
  }
</style>
