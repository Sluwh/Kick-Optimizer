(() => {
  'use strict';

  const DEFAULTS = {
    enabled: true,
    animations: true,
    virtualDom: true,
    noBgVideo: true,
    cleanUi: true,
    blockTelemetry: true,
    blockAdsPreviews: true,
  };

  let cfg = { ...DEFAULTS };
  const root = document.documentElement;

  const ATTR_MAP = {
    enabled: 'data-kl-enabled',
    animations: 'data-kl-animations',
    virtualDom: 'data-kl-virtual-dom',
    noBgVideo: 'data-kl-no-bg-video',
    cleanUi: 'data-kl-clean-ui',
  };

  function applyRootAttrs() {
    for (const [key, attr] of Object.entries(ATTR_MAP)) {
      if (cfg[key]) {
        root.setAttribute(attr, '1');
      } else {
        root.removeAttribute(attr);
      }
    }
  }

  applyRootAttrs();

  chrome.storage.local.get(DEFAULTS, (stored) => {
    cfg = { ...DEFAULTS, ...stored };
    applyRootAttrs();
    runPagePass();
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local') return;
    for (const [k, v] of Object.entries(changes)) {
      cfg[k] = v.newValue;
    }
    applyRootAttrs();
    runPagePass();
  });

  function getPageKind() {
    const p = location.pathname;
    if (p === '/' || p === '') return 'home';
    if (/^\/(browse|categories|category|following)(\/|$)/.test(p)) return 'browse';
    if (/^\/(video|clips)(\/|$)/.test(p)) return 'vod';
    const parts = p.split('/').filter(Boolean);
    return parts.length === 1 ? 'channel' : 'other';
  }

  // Track videos clicked by the user so click-to-play on Home still works
  const userActivatedVideos = new WeakSet();
  document.addEventListener(
    'pointerdown',
    (ev) => {
      const container = ev.target?.closest?.('video, [class*="player"], [data-theatre-mode-container]');
      if (!container) return;
      const vids = container.tagName === 'VIDEO' ? [container] : container.querySelectorAll('video');
      vids.forEach((v) => userActivatedVideos.add(v));
    },
    { capture: true, passive: true }
  );

  // Pause background/carousel/preview videos on Home & Following without touching active stream player or chat
  function optimizeVideos(kind) {
    if (!cfg.enabled || !cfg.noBgVideo) return;
    const videos = document.querySelectorAll('video');
    for (const v of videos) {
      if (userActivatedVideos.has(v)) continue;

      if (kind === 'channel' || kind === 'vod') {
        if (v.id === 'video-player' || v.closest('[data-theatre-mode-container]')) continue;
        const src = v.currentSrc || v.src || '';
        if (src.includes('follow-animation') || src.includes('/preview.mp4')) {
          if (!v.paused) v.pause();
        }
      } else {
        if (!v.paused) v.pause();
        v.autoplay = false;
        v.preload = 'none';
      }
    }
  }

  // Hide "Obtén KICKs" button cleanly in navbar without touching 7TV or chat buttons
  function cleanNavbarPromos() {
    const marked = document.querySelectorAll('[data-kl-promo-hidden]');
    if (!cfg.enabled || !cfg.cleanUi) {
      marked.forEach((el) => {
        el.style.display = '';
        el.removeAttribute('data-kl-promo-hidden');
      });
      return;
    }
    const navButtons = document.querySelectorAll('nav button, nav a');
    for (const btn of navButtons) {
      if (btn.classList.contains('seventv-kick-settings-button') || btn.closest('.seventv-kick-settings-module-root')) {
        continue;
      }
      const txt = (btn.textContent || '').trim().toLowerCase();
      if (txt === 'obtén kicks' || txt === 'get kicks') {
        btn.style.display = 'none';
        btn.setAttribute('data-kl-promo-hidden', '1');
      }
    }
  }

  function runPagePass() {
    if (!document.body) return;
    const kind = getPageKind();
    optimizeVideos(kind);
    cleanNavbarPromos();
  }

  function startLifecycle() {
    runPagePass();
    setInterval(runPagePass, 1500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startLifecycle, { once: true });
  } else {
    startLifecycle();
  }

  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg?.type === 'KL_GET_STATS') {
      let anims = 0;
      try {
        anims = document.getAnimations ? document.getAnimations().length : 0;
      } catch {}
      sendResponse({
        ok: true,
        path: location.pathname,
        domNodes: document.getElementsByTagName('*').length,
        activeAnimations: anims,
        sevenTvActive: document.documentElement.classList.contains('seventv-platform-kick'),
      });
      return true;
    }
  });
})();
