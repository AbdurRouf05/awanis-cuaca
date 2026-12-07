<script lang="ts">
  interface Props {
    kind: 'sprig' | 'bunch' | 'divider' | 'petals';
    className?: string;
  }

  let { kind, className = '' }: Props = $props();

  const petals = [
    { x: '7%', delay: '-1s', dur: '15s', scale: 0.9, op: 0.48 },
    { x: '19%', delay: '-6s', dur: '19s', scale: 1.05, op: 0.4 },
    { x: '34%', delay: '-3s', dur: '17s', scale: 0.85, op: 0.42 },
    { x: '52%', delay: '-10s', dur: '20s', scale: 1, op: 0.36 },
    { x: '67%', delay: '-4.5s', dur: '16s', scale: 0.95, op: 0.45 },
    { x: '81%', delay: '-8s', dur: '18s', scale: 0.85, op: 0.38 },
    { x: '92%', delay: '-2s', dur: '14.5s', scale: 1.05, op: 0.44 }
  ];
</script>

{#if kind === 'petals'}
  <div class="sakura-petals {className}" aria-hidden="true">
    {#each petals as p, i (i)}
      <i
        style={`--x:${p.x}; --w:${p.delay}; --d:${p.dur}; --s:${p.scale}; --o:${p.op};`}
      ></i>
    {/each}
  </div>
{:else if kind === 'sprig'}
  <svg
    class="sakura-deco sprig {className}"
    viewBox="0 0 36 100"
    fill="none"
    aria-hidden="true"
  >
    <path
      d="M18 96C22 65 13 38 19 8"
      stroke="var(--sage, #7fa98b)"
      stroke-width="2.2"
      stroke-linecap="round"
    />
    <path
      d="M18 76Q27 68 29 58Q20 62 18 76Z"
      fill="var(--sage-l, #b4d5be)"
    />
    <path
      d="M17 58Q8 50 7 41Q16 46 17 58Z"
      fill="var(--sage-l, #b4d5be)"
    />
    <!-- Sakura blossoms -->
    <g transform="translate(21, 14)">
      <circle cx="0" cy="-5" r="4" fill="var(--p4, #e796b5)" />
      <circle cx="4.8" cy="-1.5" r="4" fill="var(--p3, #f2bed2)" />
      <circle cx="3" cy="4" r="4" fill="var(--p4, #e796b5)" />
      <circle cx="-3" cy="4" r="4" fill="var(--p3, #f2bed2)" />
      <circle cx="-4.8" cy="-1.5" r="4" fill="var(--p4, #e796b5)" />
      <circle cx="0" cy="0" r="2.6" fill="var(--butter, #fdeb9a)" />
    </g>
    <g transform="translate(12, 34) scale(0.82)">
      <circle cx="0" cy="-5" r="4" fill="var(--p3, #f2bed2)" />
      <circle cx="4.8" cy="-1.5" r="4" fill="var(--p2, #fae1eb)" />
      <circle cx="3" cy="4" r="4" fill="var(--p3, #f2bed2)" />
      <circle cx="-3" cy="4" r="4" fill="var(--p2, #fae1eb)" />
      <circle cx="-4.8" cy="-1.5" r="4" fill="var(--p3, #f2bed2)" />
      <circle cx="0" cy="0" r="2.6" fill="var(--butter, #fdeb9a)" />
    </g>
    <g transform="translate(23, 46) scale(0.7)">
      <circle cx="0" cy="-4.5" r="3.6" fill="var(--p4, #e796b5)" />
      <circle cx="4.2" cy="-1.2" r="3.6" fill="var(--p3, #f2bed2)" />
      <circle cx="2.5" cy="3.5" r="3.6" fill="var(--p4, #e796b5)" />
      <circle cx="-2.5" cy="3.5" r="3.6" fill="var(--p3, #f2bed2)" />
      <circle cx="-4.2" cy="-1.2" r="3.6" fill="var(--p4, #e796b5)" />
      <circle cx="0" cy="0" r="2.3" fill="var(--butter, #fdeb9a)" />
    </g>
  </svg>
{:else if kind === 'bunch'}
  <svg
    class="sakura-deco bunch {className}"
    viewBox="0 0 80 96"
    fill="none"
    aria-hidden="true"
  >
    <path d="M40 78C32 54 22 34 18 14" stroke="var(--sage, #7fa98b)" stroke-width="2.1" stroke-linecap="round" />
    <path d="M40 78C40 52 40 30 40 8" stroke="var(--sage, #7fa98b)" stroke-width="2.3" stroke-linecap="round" />
    <path d="M40 78C48 54 58 34 62 16" stroke="var(--sage, #7fa98b)" stroke-width="2.1" stroke-linecap="round" />
    <g transform="translate(18, 16) scale(0.85)">
      <circle cx="0" cy="-4.5" r="3.8" fill="var(--p3, #f2bed2)" />
      <circle cx="4.5" cy="-1" r="3.8" fill="var(--p4, #e796b5)" />
      <circle cx="2.5" cy="3.8" r="3.8" fill="var(--p3, #f2bed2)" />
      <circle cx="-2.5" cy="3.8" r="3.8" fill="var(--p4, #e796b5)" />
      <circle cx="-4.5" cy="-1" r="3.8" fill="var(--p3, #f2bed2)" />
      <circle cx="0" cy="0" r="2.3" fill="var(--butter, #fdeb9a)" />
    </g>
    <g transform="translate(40, 12)">
      <circle cx="0" cy="-5" r="4.2" fill="var(--p4, #e796b5)" />
      <circle cx="4.8" cy="-1.4" r="4.2" fill="var(--p3, #f2bed2)" />
      <circle cx="2.8" cy="4" r="4.2" fill="var(--p4, #e796b5)" />
      <circle cx="-2.8" cy="4" r="4.2" fill="var(--p3, #f2bed2)" />
      <circle cx="-4.8" cy="-1.4" r="4.2" fill="var(--p4, #e796b5)" />
      <circle cx="0" cy="0" r="2.6" fill="var(--butter, #fdeb9a)" />
    </g>
    <g transform="translate(62, 18) scale(0.85)">
      <circle cx="0" cy="-4.5" r="3.8" fill="var(--p4, #e796b5)" />
      <circle cx="4.5" cy="-1" r="3.8" fill="var(--p3, #f2bed2)" />
      <circle cx="2.5" cy="3.8" r="3.8" fill="var(--p4, #e796b5)" />
      <circle cx="-2.5" cy="3.8" r="3.8" fill="var(--p3, #f2bed2)" />
      <circle cx="-4.5" cy="-1" r="3.8" fill="var(--p4, #e796b5)" />
      <circle cx="0" cy="0" r="2.3" fill="var(--butter, #fdeb9a)" />
    </g>
    <!-- Berry ribbon bow -->
    <g transform="translate(40, 66) rotate(-4)">
      <path d="M0 0C-3-6-11-9-13-4-14 0-9 2 0 0Z" fill="var(--p5, #d96b96)" stroke="var(--p6, #b84774)" stroke-width="1" />
      <path d="M0 0C3-6 11-9 13-4 14 0 9 2 0 0Z" fill="var(--p5, #d96b96)" stroke="var(--p6, #b84774)" stroke-width="1" />
      <path d="M-1 2L-7 13L-3 12L0 3ZM1 2L7 12L10 9L2 1Z" fill="var(--p5, #d96b96)" />
      <circle cx="0" cy="0" r="3" fill="var(--p6, #b84774)" />
    </g>
  </svg>
{:else}
  <svg
    class="sakura-deco divider {className}"
    viewBox="0 0 220 24"
    fill="none"
    aria-hidden="true"
  >
    <path d="M12 12H84M136 12H208" stroke="var(--p3, #f2bed2)" stroke-width="1.8" stroke-dasharray="4 4" stroke-linecap="round" />
    <path d="M98 12Q92 7 87 12Q92 17 98 12Z" fill="var(--sage-l, #b4d5be)" />
    <path d="M122 12Q128 7 133 12Q128 17 122 12Z" fill="var(--sage-l, #b4d5be)" />
    <g transform="translate(110, 12)">
      <circle cx="0" cy="-4.5" r="3.5" fill="var(--p4, #e796b5)" />
      <circle cx="4.3" cy="-1.3" r="3.5" fill="var(--p3, #f2bed2)" />
      <circle cx="2.7" cy="3.6" r="3.5" fill="var(--p4, #e796b5)" />
      <circle cx="-2.7" cy="3.6" r="3.5" fill="var(--p3, #f2bed2)" />
      <circle cx="-4.3" cy="-1.3" r="3.5" fill="var(--p4, #e796b5)" />
      <circle cx="0" cy="0" r="2.1" fill="var(--butter, #fdeb9a)" />
    </g>
  </svg>
{/if}

<style>
  .sakura-deco {
    display: block;
    flex: none;
    pointer-events: none;
    overflow: visible;
  }

  .sakura-deco.sprig {
    height: 60px;
    width: auto;
  }

  .sakura-deco.bunch {
    height: 68px;
    width: auto;
  }

  .sakura-deco.divider {
    width: min(220px, 72%);
    height: auto;
    margin: 4px auto;
  }

  .sakura-petals {
    position: fixed;
    inset: 0;
    z-index: -1;
    overflow: hidden;
    pointer-events: none;
  }

  .sakura-petals i {
    position: absolute;
    top: -28px;
    left: var(--x, 50%);
    width: calc(8px * var(--s, 1));
    height: calc(12px * var(--s, 1));
    border-radius: 80% 8% 80% 8%;
    background: var(--p3, #f2bed2);
    opacity: var(--o, 0.45);
  }

  .sakura-petals i:nth-child(odd) {
    background: var(--p4, #e796b5);
  }

  @media (prefers-reduced-motion: no-preference) {
    .sakura-petals i {
      animation: petalFall var(--d, 16s) linear var(--w, 0s) infinite;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .sakura-petals {
      display: none;
    }
  }

  @keyframes petalFall {
    from {
      transform: translate(0, 0) rotate(0deg);
    }
    50% {
      transform: translate(26px, 50vh) rotate(165deg);
    }
    to {
      transform: translate(-12px, calc(100vh + 32px)) rotate(340deg);
    }
  }
</style>
