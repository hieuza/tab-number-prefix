function getTabPrefix(tabIndex, totalTabs) {
  if (totalTabs <= 8) {
    return `${tabIndex + 1}/ `;
  }
  if (tabIndex < 8) {
    return `${tabIndex + 1}/ `;
  }
  if (tabIndex === totalTabs - 1) {
    return '9/ ';
  }
  return '';
}

const windowTimers = new Map();

function queueWindowUpdate(windowId) {
  if (windowId === chrome.windows.WINDOW_ID_NONE || windowId == null) return;
  if (windowTimers.has(windowId)) {
    clearTimeout(windowTimers.get(windowId));
  }
  windowTimers.set(
    windowId,
    setTimeout(() => {
      windowTimers.delete(windowId);
      updateWindowTabs(windowId);
    }, 40)
  );
}

function updateWindowTabs(windowId) {
  chrome.tabs.query({ windowId }, (tabs) => {
    if (chrome.runtime.lastError || !tabs || tabs.length === 0) return;
    tabs.sort((a, b) => a.index - b.index);
    const totalTabs = tabs.length;

    for (let i = 0; i < totalTabs; i++) {
      const tab = tabs[i];
      const prefix = getTabPrefix(i, totalTabs);
      chrome.tabs.sendMessage(tab.id, { type: 'SET_PREFIX', prefix }, () => {
        if (chrome.runtime.lastError) {
          // Tab does not have content script (e.g. chrome://)
        }
      });
    }
  });
}

function updateAllWindows() {
  chrome.windows.getAll((windows) => {
    if (chrome.runtime.lastError || !windows) return;
    for (const win of windows) {
      updateWindowTabs(win.id);
    }
  });
}

function injectAllTabs() {
  chrome.tabs.query({}, (tabs) => {
    if (chrome.runtime.lastError || !tabs) return;
    for (const tab of tabs) {
      if (tab.url && !tab.url.startsWith('chrome://') && !tab.url.startsWith('chrome-extension://')) {
        chrome.scripting.executeScript({
          target: { tabId: tab.id },
          files: ['content.js']
        }).catch(() => {});
      }
    }
  });
}

chrome.tabs.onCreated.addListener((tab) => queueWindowUpdate(tab.windowId));
chrome.tabs.onRemoved.addListener((tabId, removeInfo) => {
  if (!removeInfo.isWindowClosing) queueWindowUpdate(removeInfo.windowId);
});
chrome.tabs.onMoved.addListener((tabId, moveInfo) => queueWindowUpdate(moveInfo.windowId));
chrome.tabs.onAttached.addListener((tabId, attachInfo) => queueWindowUpdate(attachInfo.newWindowId));
chrome.tabs.onDetached.addListener((tabId, detachInfo) => queueWindowUpdate(detachInfo.oldWindowId));
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' || changeInfo.title) {
    queueWindowUpdate(tab.windowId);
  }
});
chrome.windows.onFocusChanged.addListener((windowId) => {
  if (windowId !== chrome.windows.WINDOW_ID_NONE) {
    queueWindowUpdate(windowId);
  }
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message && message.type === 'GET_PREFIX' && sender.tab) {
    const tabId = sender.tab.id;
    const windowId = sender.tab.windowId;
    chrome.tabs.query({ windowId }, (tabs) => {
      if (chrome.runtime.lastError || !tabs) {
        sendResponse({ prefix: '' });
        return;
      }
      tabs.sort((a, b) => a.index - b.index);
      const index = tabs.findIndex((t) => t.id === tabId);
      if (index === -1) {
        sendResponse({ prefix: '' });
        return;
      }
      sendResponse({ prefix: getTabPrefix(index, tabs.length) });
    });
    return true;
  }
});

chrome.runtime.onInstalled.addListener(() => {
  injectAllTabs();
  updateAllWindows();
});

chrome.runtime.onStartup.addListener(() => {
  updateAllWindows();
});
