<script lang="ts">
  export type IconName =
    | 'sunny'
    | 'partly-cloudy'
    | 'cloudy'
    | 'drizzle'
    | 'rain'
    | 'storm'
    | 'night-clear'
    | 'home'
    | 'calendar'
    | 'bag'
    | 'map-pin'
    | 'gps'
    | 'search'
    | 'refresh'
    | 'offline'
    | 'check'
    | 'alert'
    | 'clock'
    | 'arrow-shift'
    | 'umbrella'
    | 'raincoat'
    | 'sunscreen'
    | 'jacket'
    | 'water'
    | 'tote'
    | 'tissue'
    | 'sandals'
    | 'scooter'
    | 'walk'
    | 'car'
    | 'hanger'
    | 'coffee'
    | 'sparkle'
    | 'heart'
    | 'droplet'
    | 'wind'
    | 'sun-uv'
    | 'phone'
    | 'download'
    | 'share'
    | 'plus'
    | 'dots'
    | 'copy'
    | 'close';

  interface Props {
    name: IconName;
    size?: number;
    filled?: boolean;
  }

  let { name, size = 20, filled = false }: Props = $props();
</script>

<svg
  width={size}
  height={size}
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"
  class="ic"
>
  {#if name === 'sunny'}
    <circle cx="12" cy="12" r="4.2" />
    <path d="M12 2.5v2M12 19.5v2M5 5l1.4 1.4M17.6 17.6L19 19M2.5 12h2M19.5 12h2M5 19l1.4-1.4M17.6 6.4L19 5" />
  {:else if name === 'partly-cloudy'}
    <circle cx="15.5" cy="8.5" r="3" />
    <path d="M15.5 3v1M20 8.5h1M19 5l-.8.8" />
    <path d="M6.8 18.5h9.4a3.3 3.3 0 0 0 .4-6.6 4.6 4.6 0 0 0-8.8-1.2A3.8 3.8 0 0 0 6.8 18.5Z" />
  {:else if name === 'cloudy'}
    <path d="M6.5 17.5h11a3.8 3.8 0 0 0 .5-7.6 5.2 5.2 0 0 0-10-1.2A4.3 4.3 0 0 0 6.5 17.5Z" />
  {:else if name === 'drizzle'}
    <path d="M6.5 14.5h11a3.4 3.4 0 0 0 .4-6.8 4.8 4.8 0 0 0-9.2-1.1A3.9 3.9 0 0 0 6.5 14.5Z" />
    <path d="M9 18v2M15 18v2M12 19v2" />
  {:else if name === 'rain'}
    <path d="M6.5 14h11a3.4 3.4 0 0 0 .4-6.8 4.8 4.8 0 0 0-9.2-1.1A3.9 3.9 0 0 0 6.5 14Z" />
    <path d="M8.5 17l-1 3.2M12.5 17l-1 3.2M16.5 17l-1 3.2" />
  {:else if name === 'storm'}
    <path d="M6.5 13.5h11a3.4 3.4 0 0 0 .4-6.8 4.8 4.8 0 0 0-9.2-1.1A3.9 3.9 0 0 0 6.5 13.5Z" />
    <path d="M13 14l-2.5 4h3l-2 3.5" />
  {:else if name === 'night-clear'}
    <path d="M17.5 14.5A6.5 6.5 0 0 1 9.5 6.5a6.5 6.5 0 1 0 8 8Z" />
  {:else if name === 'home'}
    <path d="M3.5 10.5L12 3.5l8.5 7V19a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-8.5Z" />
    <path d="M9.5 21v-6a2.5 2.5 0 0 1 5 0v6" />
  {:else if name === 'calendar'}
    <rect x="3.5" y="5" width="17" height="15.5" rx="3" />
    <path d="M8 3v4M16 3v4M3.5 9.5h17" />
    <circle cx="12" cy="15" r="1.3" fill="currentColor" stroke="none" />
  {:else if name === 'bag'}
    <path d="M6 8.5h12l1.2 11a2 2 0 0 1-2 2H6.8a2 2 0 0 1-2-2L6 8.5Z" />
    <path d="M9 8.5V6.5a3 3 0 0 1 6 0v2" />
  {:else if name === 'map-pin'}
    <path d="M12 21s-6-5.6-6-10.5a6 6 0 1 1 12 0C18 15.4 12 21 12 21Z" />
    <circle cx="12" cy="10.5" r="2.2" />
  {:else if name === 'gps'}
    <circle cx="12" cy="12" r="3.5" />
    <path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3" />
    <circle cx="12" cy="12" r="7.5" stroke-dasharray="2 2" />
  {:else if name === 'search'}
    <circle cx="10.8" cy="10.8" r="6.5" />
    <path d="M15.8 15.8L20.5 20.5" />
  {:else if name === 'refresh'}
    <path d="M20 11a8 8 0 0 0-14.5-4.5M4 4v4.5h4.5" />
    <path d="M4 13a8 8 0 0 0 14.5 4.5M20 20v-4.5h-4.5" />
  {:else if name === 'offline'}
    <path d="M4.5 9.5a11 11 0 0 1 15 0" />
    <path d="M8 13a6 6 0 0 1 8 0" />
    <circle cx="12" cy="17.5" r="1.2" fill="currentColor" stroke="none" />
    <path d="M3.5 3.5l17 17" />
  {:else if name === 'check'}
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  {:else if name === 'alert'}
    <circle cx="12" cy="12" r="9" />
    <path d="M12 8v5M12 16.2h.01" />
  {:else if name === 'clock'}
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5V12l3.2 2" />
  {:else if name === 'arrow-shift'}
    <path d="M4 8h13M14 4.5L17.5 8 14 11.5M20 16H7M10 12.5L6.5 16 10 19.5" />
  {:else if name === 'umbrella'}
    <path d="M12 3v16.5a2 2 0 0 1-4 0" />
    <path d="M4 12a8 8 0 0 1 16 0H4Z" />
  {:else if name === 'raincoat'}
    <path d="M8.5 5a3.5 3.5 0 0 1 7 0l3.5 3-2 4h-2v8H9v-8H7L5 8l3.5-3Z" />
  {:else if name === 'sunscreen'}
    <rect x="8" y="6" width="8" height="14" rx="2.5" />
    <path d="M10 6V4h4v2M10 12.5h4M12 10.5v4" />
  {:else if name === 'jacket'}
    <path d="M9 4.5L5.5 7 3.5 14l3 1 1.5-4v9h8v-9l1.5 4 3-1L18.5 7 15 4.5a3 3 0 0 1-6 0Z" />
  {:else if name === 'water'}
    <path d="M9 3.5h6l-.8 3H9.8L9 3.5Z" />
    <rect x="7.5" y="6.5" width="9" height="14" rx="3" />
    <path d="M10 12h4" />
  {:else if name === 'tote'}
    <rect x="5" y="8" width="14" height="12" rx="2.5" />
    <path d="M9 8V6a3 3 0 0 1 6 0v2" />
  {:else if name === 'tissue'}
    <rect x="4" y="10" width="16" height="9" rx="2.5" />
    <path d="M9 10c0-3 2-5 3-5s3 2 3 5" />
  {:else if name === 'sandals'}
    <path d="M7 19c-1.5 0-2.5-1.2-2.5-3V8.5a3.5 3.5 0 0 1 7 0V16c0 1.8-1 3-2.5 3H7Z" />
    <path d="M4.8 11c2-2 4.4-2 6.4 0" />
    <path d="M15 20c-1.3 0-2.2-1-2.2-2.6v-6a2.8 2.8 0 0 1 5.6 0v6c0 1.6-.9 2.6-2.2 2.6H15Z" />
  {:else if name === 'scooter'}
    <circle cx="6.5" cy="17.5" r="2.5" />
    <circle cx="17.5" cy="17.5" r="2.5" />
    <path d="M9 17.5h5.5l2-6.5h-4M14.5 7.5h3l1 3.5M7 13h4.5" />
  {:else if name === 'walk'}
    <circle cx="12" cy="5" r="2" />
    <path d="M12 8.5l-2 5 3.5 2.5 1 4.5M10 13.5l-3 6M9.5 10l4.5 1.5 2.5-1.5" />
  {:else if name === 'car'}
    <path d="M5 12l2-5h10l2 5v5.5a1 1 0 0 1-1 1h-1.5a1 1 0 0 1-1-1V16h-7v1.5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V12Z" />
    <circle cx="7.5" cy="13.5" r="1" fill="currentColor" stroke="none" />
    <circle cx="16.5" cy="13.5" r="1" fill="currentColor" stroke="none" />
  {:else if name === 'hanger'}
    <path d="M12 7a2 2 0 1 1 1.7 3l-1.7 1.2-8 5.3a1.2 1.2 0 0 0 .7 2.2h14.6a1.2 1.2 0 0 0 .7-2.2L12 11.2" />
  {:else if name === 'coffee'}
    <path d="M5 10h11v5.5a4.5 4.5 0 0 1-4.5 4.5h-2A4.5 4.5 0 0 1 5 15.5V10Z" />
    <path d="M16 11h1.8a2.2 2.2 0 0 1 0 4.4H16M8 6.5c0-1 .8-1.5.8-2.5M12 6.5c0-1 .8-1.5.8-2.5" />
  {:else if name === 'sparkle'}
    <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" />
    <path d="M18.5 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8.8-2Z" />
  {:else if name === 'heart'}
    <path
      d="M12 20s-7.5-4.8-7.5-10a4.2 4.2 0 0 1 7.5-2.6A4.2 4.2 0 0 1 19.5 10C19.5 15.2 12 20 12 20Z"
      fill={filled ? 'currentColor' : 'none'}
    />
  {:else if name === 'droplet'}
    <path d="M12 3.5S6.5 10 6.5 14.2a5.5 5.5 0 0 0 11 0C17.5 10 12 3.5 12 3.5Z" />
  {:else if name === 'wind'}
    <path d="M3.5 9.5h11a2.5 2.5 0 1 0-2.5-2.5M3.5 13.5h14.5a2.5 2.5 0 1 1-2.5 2.5M3.5 17.5h7.5" />
  {:else if name === 'sun-uv'}
    <circle cx="12" cy="12" r="4" />
    <path d="M12 3v2M12 19v2M4.5 12H3M21 12h-1.5M6.3 6.3l1.4 1.4M16.3 16.3l1.4 1.4M6.3 17.7l1.4-1.4M16.3 7.7l1.4-1.4" />
  {:else if name === 'phone'}
    <rect x="6.5" y="2.5" width="11" height="19" rx="2.5" />
    <path d="M10.5 18h3" />
  {:else if name === 'download'}
    <path d="M12 3.5v11.5M7.5 10.5L12 15l4.5-4.5M4.5 19h15" />
  {:else if name === 'share'}
    <path d="M12 14.5V4M8 8l4-4 4 4M5 13.5v4.5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4.5" />
  {:else if name === 'plus'}
    <rect x="4" y="4" width="16" height="16" rx="3.5" />
    <path d="M12 8.5v7M8.5 12h7" />
  {:else if name === 'dots'}
    <circle cx="12" cy="5.5" r="1.4" fill="currentColor" stroke="none" />
    <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
    <circle cx="12" cy="18.5" r="1.4" fill="currentColor" stroke="none" />
  {:else if name === 'copy'}
    <rect x="9" y="9" width="11" height="11" rx="2.5" />
    <path d="M5 15H4.5a1.5 1.5 0 0 1-1.5-1.5v-9A1.5 1.5 0 0 1 4.5 3h9A1.5 1.5 0 0 1 15 4.5V5" />
  {:else if name === 'close'}
    <path d="M6 6l12 12M18 6L6 18" />
  {/if}
</svg>

<style>
  .ic {
    display: inline-block;
    flex-shrink: 0;
    vertical-align: -0.18em;
  }
</style>
