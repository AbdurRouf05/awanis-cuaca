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

  // Notched 5-petal sakura petal (radius 10, scaled at call site)
  const PETAL = 'M0 0C-5.4 -3.4 -5.4 -8.8 -1.6 -10L0 -8L1.6 -10C5.4 -8.8 5.4 -3.4 0 0Z';
  const ANGLES = [0, 72, 144, 216, 288];
</script>

{#snippet blossom(cx: number, cy: number, scale: number, rot: number, deep: boolean)}
  <g transform={`translate(${cx} ${cy}) rotate(${rot}) scale(${scale})`}>
    <g
      fill={deep ? 'var(--p4, #eb93b4)' : 'var(--p3, #f4bdd1)'}
      stroke={deep ? 'var(--p5, #dd6b96)' : 'var(--p4, #eb93b4)'}
      stroke-width="0.9"
      stroke-linejoin="round"
    >
      {#each ANGLES as a}
        <path d={PETAL} transform={`rotate(${a})`} />
      {/each}
    </g>
    <circle r="2.4" fill="var(--butter, #fdeca6)" />
    {#each ANGLES as a}
      <circle
        cx={Math.cos(((a + 36) * Math.PI) / 180) * 3.6}
        cy={Math.sin(((a + 36) * Math.PI) / 180) * 3.6}
        r="0.8"
        fill="var(--p5, #dd6b96)"
      />
    {/each}
  </g>
{/snippet}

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
      d="M18 96C23 66 13 38 19 8"
      stroke="var(--branch, #9c6d63)"
      stroke-width="2.1"
      stroke-linecap="round"
    />
    <path
      d="M18 76Q27 68 29 58Q20 62 18 76Z"
      fill="var(--sage-l, #b2d3b7)"
      stroke="var(--sage, #7ea884)"
      stroke-width="0.7"
    />
    <path
      d="M17 56Q8 48 7 39Q16 44 17 56Z"
      fill="var(--sage-l, #b2d3b7)"
      stroke="var(--sage, #7ea884)"
      stroke-width="0.7"
    />
    {@render blossom(20, 15, 0.72, 12, false)}
    {@render blossom(12, 34, 0.82, -16, true)}
    {@render blossom(24, 48, 0.68, 24, false)}
  </svg>
{:else if kind === 'bunch'}
  <svg
    class="sakura-deco bunch {className}"
    viewBox="0 0 80 96"
    fill="none"
    aria-hidden="true"
  >
    <path d="M40 78C32 54 22 34 18 14" stroke="var(--branch, #9c6d63)" stroke-width="2" stroke-linecap="round" />
    <path d="M40 78C40 52 40 30 40 8" stroke="var(--branch, #9c6d63)" stroke-width="2.2" stroke-linecap="round" />
    <path d="M40 78C48 54 58 34 62 16" stroke="var(--branch, #9c6d63)" stroke-width="2" stroke-linecap="round" />
    <path d="M35 60Q24 54 21 44Q31 48 35 60Z" fill="var(--sage-l, #b2d3b7)" stroke="var(--sage, #7ea884)" stroke-width="0.7" />
    <path d="M46 58Q57 52 60 42Q50 46 46 58Z" fill="var(--sage-l, #b2d3b7)" stroke="var(--sage, #7ea884)" stroke-width="0.7" />
    {@render blossom(18, 17, 0.78, -14, false)}
    {@render blossom(40, 14, 0.88, 6, true)}
    {@render blossom(62, 19, 0.78, 18, false)}
    {@render blossom(28, 36, 0.66, 22, true)}
    {@render blossom(53, 38, 0.66, -18, true)}
    <!-- Berry ribbon bow -->
    <g transform="translate(40, 66) rotate(-4)">
      <path d="M0 0C-3-6-11-9-13-4-14 0-9 2 0 0Z" fill="var(--p5, #dd6b96)" stroke="var(--berry, #9e3361)" stroke-width="1" />
      <path d="M0 0C3-6 11-9 13-4 14 0 9 2 0 0Z" fill="var(--p5, #dd6b96)" stroke="var(--berry, #9e3361)" stroke-width="1" />
      <path d="M-1 2L-7 13L-3 12L0 3ZM1 2L7 12L10 9L2 1Z" fill="var(--p5, #dd6b96)" />
      <circle cx="0" cy="0" r="3" fill="var(--berry, #9e3361)" />
    </g>
  </svg>
{:else}
  <svg
    class="sakura-deco divider {className}"
    viewBox="0 0 220 24"
    fill="none"
    aria-hidden="true"
  >
    <path d="M12 12.5q4-3 8 0t8 0 8 0 8 0M176 12.5q4-3 8 0t8 0 8 0 8 0" stroke="var(--p4, #eb93b4)" stroke-width="1.6" stroke-linecap="round" opacity="0.72" />
    <path d="M56 12.5Q83 10 110 12Q137 14 164 12.5" stroke="var(--branch, #9c6d63)" stroke-width="1.6" stroke-linecap="round" />
    <path d="M88 12Q80 7 75 12Q80 17 88 12Z" fill="var(--sage-l, #b2d3b7)" stroke="var(--sage, #7ea884)" stroke-width="0.6" />
    <path d="M132 12Q140 7 145 12Q140 17 132 12Z" fill="var(--sage-l, #b2d3b7)" stroke="var(--sage, #7ea884)" stroke-width="0.6" />
    {@render blossom(70, 12, 0.52, -12, false)}
    {@render blossom(150, 12, 0.52, 18, false)}
    {@render blossom(110, 12, 0.76, 0, true)}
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
    background: var(--p3, #f4bdd1);
    opacity: var(--o, 0.45);
  }

  .sakura-petals i:nth-child(odd) {
    background: var(--p4, #eb93b4);
  }

  .sakura-petals i:nth-child(5n) {
    background: var(--blush, #ff9ec2);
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
