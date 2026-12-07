<script lang="ts">
  import AwanisMascot from './AwanisMascot.svelte';
  import CuteIcons from './CuteIcons.svelte';
  import SakuraDeco from './SakuraDeco.svelte';

  interface Props {
    variant?: 'sheet' | 'card';
    open?: boolean;
    canNativeInstall: boolean;
    isStandalone: boolean;
    onInstall: () => void;
    onOpenGuide?: () => void;
    onClose?: () => void;
    onCopyLink: () => void;
  }

  let {
    variant = 'sheet',
    open = false,
    canNativeInstall,
    isStandalone,
    onInstall,
    onOpenGuide,
    onClose,
    onCopyLink
  }: Props = $props();

  const platformMode = $derived.by(() => {
    if (typeof navigator === 'undefined') return 'android-manual';
    const ua = navigator.userAgent || '';
    if (/WhatsApp|Instagram|FBAN|FBAV|Line|TikTok|BytedanceWebview/i.test(ua)) {
      return 'inapp';
    }
    if (/iPad|iPhone|iPod/.test(ua)) {
      return 'ios';
    }
    if (canNativeInstall) {
      return 'native';
    }
    return 'android-manual';
  });

  function handleOverlayClick(e: MouseEvent) {
    if (e.target === e.currentTarget && onClose) {
      onClose();
    }
  }

  function handleKeydown(e: KeyboardEvent) {
    if (open && e.key === 'Escape' && onClose) {
      onClose();
    }
  }
</script>

{#if variant === 'card' && !isStandalone}
  <section class="card washi-pink install-inline fade-in">
    <div class="inline-top">
      <div class="inline-title">
        <h2>
          <CuteIcons name="phone" size={18} />
          Pasang Awanis di HP
        </h2>
        <span class="pill pill-safe">Cuma ~230 KB (0,23 MB)</span>
      </div>
      <p class="muted inline-desc">
        Buka 1 ketuk dari layar utama seperti aplikasi asli, hemat kuota, dan tetap jalan saat sinyal susah.
      </p>
    </div>

    {#if canNativeInstall}
      <button type="button" class="btn" onclick={onInstall}>
        <CuteIcons name="download" size={18} />
        Pasang Aplikasi (~230 KB)
      </button>
    {:else if onOpenGuide}
      <button type="button" class="btn soft" onclick={onOpenGuide}>
        <CuteIcons name="download" size={18} />
        Cara Pasang di Layar Utama (~230 KB)
      </button>
    {/if}
  </section>
{/if}

{#if variant === 'sheet' && open && !isStandalone}
  <div
    class="sheet-overlay"
    role="dialog"
    aria-modal="true"
    aria-labelledby="install-sheet-title"
    tabindex="-1"
    onclick={handleOverlayClick}
    onkeydown={handleKeydown}
  >
    <div class="sheet install-sheet">
      <button
        type="button"
        class="icon-btn close-btn"
        onclick={onClose}
        aria-label="Tutup ajakan pasang aplikasi"
      >
        <CuteIcons name="close" size={18} />
      </button>

      <div class="sheet-hero">
        <SakuraDeco kind="sprig" className="sheet-sprig" />
        <AwanisMascot mood="sunny" size={96} />
      </div>

      <h2 id="install-sheet-title" class="sheet-title">Pasang Awanis Jadi Aplikasi</h2>
      <p class="muted sheet-sub">
        Biar bisa dibuka 1 ketuk dari layar utama HP, tampil layar penuh tanpa bar browser, dan tetap terbuka saat offline.
      </p>

      <div class="size-box">
        <div class="size-row">
          <span class="pill pill-safe">Ukuran cuma ~230 KB (0,23 MB)</span>
          <span class="pill pill-caution">Gratis selamanya</span>
        </div>
        <p class="size-note">
          Lebih ringan dari 1 foto WhatsApp (transfer awal hanya ~58 KB gzip), tidak memberatkan memori HP, dan data cuaca terakhir otomatis tersimpan.
        </p>
      </div>

      {#if platformMode === 'native'}
        <button type="button" class="btn" onclick={onInstall}>
          <CuteIcons name="download" size={18} />
          Pasang Sekarang (~230 KB)
        </button>
      {:else if platformMode === 'inapp'}
        <ol class="howto">
          <li>
            <span>Ketuk menu <b>titik tiga</b> <CuteIcons name="dots" size={15} /> di pojok layar, pilih <b>Buka di Chrome / Browser</b>.</span>
          </li>
          <li>
            <span>Setelah terbuka di Chrome, tap tombol <b>Pasang Aplikasi</b> atau menu <b>Tambahkan ke layar utama</b>.</span>
          </li>
        </ol>
        <button type="button" class="btn" onclick={onCopyLink}>
          <CuteIcons name="copy" size={17} />
          Salin Link untuk Dibuka di Chrome
        </button>
      {:else if platformMode === 'ios'}
        <ol class="howto">
          <li>
            <span>Ketuk tombol <b>Bagikan</b> <CuteIcons name="share" size={15} /> di bar bawah Safari.</span>
          </li>
          <li>
            <span>Geser ke bawah, pilih <b>Tambah ke Layar Utama</b> <CuteIcons name="plus" size={15} />.</span>
          </li>
          <li>
            <span>Ketuk <b>Tambah</b> di pojok kanan atas layar.</span>
          </li>
        </ol>
      {:else}
        <ol class="howto">
          <li>
            <span>Ketuk menu <b>titik tiga</b> <CuteIcons name="dots" size={15} /> di pojok kanan atas browser (Chrome / Edge / Samsung Internet).</span>
          </li>
          <li>
            <span>Pilih <b>Tambahkan ke layar utama</b> atau <b>Instal aplikasi</b> (~230 KB).</span>
          </li>
        </ol>
      {/if}

      <button type="button" class="btn ghost later-btn" onclick={onClose}>
        Nanti saja, lihat cuaca dulu
      </button>
    </div>
  </div>
{/if}

<style>
  .install-inline {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding-top: 22px;
  }

  .inline-top {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .inline-title {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 8px;
    flex-wrap: wrap;
  }

  .inline-title h2 {
    margin-bottom: 4px;
  }

  .inline-desc {
    font-size: 0.86rem;
    line-height: 1.45;
    margin: 0;
  }

  .install-sheet {
    display: grid;
    gap: 12px;
    text-align: center;
  }

  .close-btn {
    position: absolute;
    top: 14px;
    right: 14px;
    width: 36px;
    height: 36px;
    border-radius: 12px;
  }

  .sheet-hero {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    margin: 2px auto 0;
  }

  .sheet-hero :global(.sheet-sprig) {
    position: absolute;
    left: -22px;
    bottom: -4px;
    height: 52px;
    transform: rotate(-22deg);
    z-index: 0;
  }

  .sheet-title {
    justify-content: center;
    font-size: 1.35rem;
    margin: 0;
  }

  .sheet-title::after {
    display: none;
  }

  .sheet-sub {
    margin: 0;
    font-size: 0.88rem;
    line-height: 1.45;
  }

  .size-box {
    background: var(--tint-mint);
    border: 1.5px dashed var(--sage);
    border-radius: 16px;
    padding: 11px 12px;
    display: grid;
    gap: 6px;
    text-align: left;
  }

  .size-row {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .size-note {
    margin: 0;
    font-size: 0.82rem;
    line-height: 1.42;
    color: var(--ink);
  }

  .later-btn {
    box-shadow: none;
    border-color: transparent;
    background: transparent;
  }
</style>
