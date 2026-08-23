(() => {
  if (window.__TAB_NUMBER_PREFIX_LOADED__) return;
  window.__TAB_NUMBER_PREFIX_LOADED__ = true;

  let currentPrefix = '';
  let isSettingTitle = false;

  function cleanTitle(title) {
    if (!title) return '';
    return title.replace(/^(\d+\/\s*)+/, '').trimStart();
  }

  function applyPrefix() {
    if (isSettingTitle) return;
    const raw = document.title || '';
    const base = cleanTitle(raw);
    const target = currentPrefix ? `${currentPrefix}${base}` : base;

    if (document.title !== target) {
      isSettingTitle = true;
      document.title = target;
      setTimeout(() => {
        isSettingTitle = false;
      }, 0);
    }
  }

  const observer = new MutationObserver(() => {
    if (!isSettingTitle) applyPrefix();
  });

  function startObserver() {
    const titleEl = document.querySelector('title');
    if (titleEl) {
      observer.observe(titleEl, { childList: true, characterData: true, subtree: true });
    }
    if (document.head) {
      observer.observe(document.head, { childList: true, subtree: true });
    } else if (document.documentElement) {
      observer.observe(document.documentElement, { childList: true, subtree: true });
    }
  }

  startObserver();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      startObserver();
      applyPrefix();
    });
  }

  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message && message.type === 'SET_PREFIX') {
      currentPrefix = message.prefix || '';
      applyPrefix();
      sendResponse({ ok: true });
    }
  });

  try {
    chrome.runtime.sendMessage({ type: 'GET_PREFIX' }, (res) => {
      if (chrome.runtime.lastError) return;
      if (res && typeof res.prefix === 'string') {
        currentPrefix = res.prefix;
        applyPrefix();
      }
    });
  } catch (_) {}
})();
