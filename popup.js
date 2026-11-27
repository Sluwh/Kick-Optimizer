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

  const KEYS = Object.keys(DEFAULTS);
  const dot = document.getElementById('status-dot');
  const controlsList = document.getElementById('controls-list');

  function syncDnrRulesets(cfg) {
    const enableRulesetIds = [];
    const disableRulesetIds = [];

    if (cfg.enabled && cfg.blockTelemetry) {
      enableRulesetIds.push('telemetry');
    } else {
      disableRulesetIds.push('telemetry');
    }

    if (cfg.enabled && cfg.blockAdsPreviews) {
      enableRulesetIds.push('ads_previews');
    } else {
      disableRulesetIds.push('ads_previews');
    }

    chrome.declarativeNetRequest.updateEnabledRulesets({
      enableRulesetIds,
      disableRulesetIds,
    });
  }

  function renderState(cfg) {
    for (const k of KEYS) {
      const el = document.getElementById(k);
      if (el) el.checked = Boolean(cfg[k]);
    }
    dot.classList.toggle('off', !cfg.enabled);
    controlsList.classList.toggle('disabled', !cfg.enabled);
  }

  chrome.storage.local.get(DEFAULTS, (cfg) => {
    renderState(cfg);
    syncDnrRulesets(cfg);

    for (const k of KEYS) {
      const el = document.getElementById(k);
      if (!el) continue;
      el.addEventListener('change', () => {
        cfg[k] = el.checked;
        chrome.storage.local.set({ [k]: cfg[k] });
        renderState(cfg);
        syncDnrRulesets(cfg);
        setTimeout(pollActiveTab, 120);
      });
    }
  });

  function pollActiveTab() {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tab = tabs?.[0];
      if (!tab?.id) return;
      chrome.tabs.sendMessage(tab.id, { type: 'KL_GET_STATS' }, (res) => {
        if (chrome.runtime.lastError || !res?.ok) {
          document.getElementById('stat-dom').textContent = '—';
          document.getElementById('stat-anim').textContent = '—';
          document.getElementById('stat-7tv').textContent = '—';
          return;
        }
        document.getElementById('stat-dom').textContent = res.domNodes.toLocaleString('en-US');
        document.getElementById('stat-anim').textContent = String(res.activeAnimations);
        document.getElementById('stat-7tv').textContent = res.sevenTvActive ? 'Active' : 'Off';
      });
    });
  }

  pollActiveTab();
})();
