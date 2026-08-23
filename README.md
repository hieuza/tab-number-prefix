# Tab Number Prefix Chrome Extension

A lightweight, zero-overhead Chrome extension (Manifest V3) that dynamically prefixes tab titles with `1/ `, `2/ `, ..., `8/ `, and `9/ ` for the last tab to match macOS Chrome's native `Command + 1` through `Command + 9` keyboard shortcuts.

---

## Features

- **Native Shortcut Matching**: 
  - Tabs 1 through 8 are prefixed with `1/ ` through `8/ ` (`Command + 1` ... `Command + 8`).
  - The **last tab** is prefixed with `9/ ` (`Command + 9` jumps to the last tab).
  - Middle tabs (when $\ge 10$ tabs are open) remain clean and unprefixed.
- **Dynamic Updates**: Automatically updates numbers when tabs are opened, closed, moved, detached, or attached.
- **SPA & Dynamic Title Support**: Uses a scoped `MutationObserver` on `<title>` to support SPAs (YouTube, Gmail, GitHub, Notion) without infinite recursion loops.
- **Multi-Window Isolation**: Each Chrome window maintains its own independent tab numbering sequence.
- **Zero Overhead**: Event-driven background service worker sleeps when idle; content script occupies $< 5\,\text{KB}$ RAM per tab.

---

## Installation in Chrome

1. Open Google Chrome.
2. Navigate to `chrome://extensions` in the address bar.
3. In the top-right corner, turn on **Developer mode**.
4. Click the **Load unpacked** button in the top-left corner.
5. Select the folder:
   ```
   /Users/hieuza/code/tab-number-prefix
   ```
6. The extension is now active! Open multiple tabs to see the prefixes appear.

---

## Keyboard Shortcuts (macOS)

| Shortcut | Destination Tab |
|---|---|
| `Command + 1` | Tab 1 (`1/ ...`) |
| `Command + 2` | Tab 2 (`2/ ...`) |
| `Command + 3` | Tab 3 (`3/ ...`) |
| `Command + 4` | Tab 4 (`4/ ...`) |
| `Command + 5` | Tab 5 (`5/ ...`) |
| `Command + 6` | Tab 6 (`6/ ...`) |
| `Command + 7` | Tab 7 (`7/ ...`) |
| `Command + 8` | Tab 8 (`8/ ...`) |
| `Command + 9` | Last Tab (`9/ ...`) |

---

## Project Structure

```
/Users/hieuza/code/tab-number-prefix/
├── manifest.json            # Manifest V3 extension configuration
├── background.js           # Debounced tab event orchestrator
├── content.js              # Scoped title updater & MutationObserver
├── icons/                  # 16, 32, 48, 128px PNG icon assets
├── tests/
│   └── tab_indexer.test.js # Comprehensive test suite
└── README.md               # Documentation
```

---

## Running Tests

Run the automated test suite with Node.js:
```bash
node /Users/hieuza/code/tab-number-prefix/tests/tab_indexer.test.js
```
