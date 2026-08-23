const assert = require('assert');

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

function cleanTitle(title) {
  if (!title) return '';
  return title.replace(/^(\d+\/\s*)+/, '').trimStart();
}

function formatTitle(prefix, rawTitle) {
  const cleaned = cleanTitle(rawTitle);
  return prefix ? `${prefix}${cleaned}` : cleaned;
}

console.log('Running comprehensive test suite...\n');

// 1. Single tab window
assert.strictEqual(getTabPrefix(0, 1), '1/ ', '1 tab -> 1/ ');

// 2. Small window (1 to 8 tabs)
for (let n = 1; n <= 8; n++) {
  for (let i = 0; i < n; i++) {
    assert.strictEqual(getTabPrefix(i, n), `${i + 1}/ `, `Tab ${i} in ${n}-tab window`);
  }
}

// 3. Exactly 9 tabs (all 1..8 plus 9th tab which is also the last tab)
for (let i = 0; i < 8; i++) {
  assert.strictEqual(getTabPrefix(i, 9), `${i + 1}/ `);
}
assert.strictEqual(getTabPrefix(8, 9), '9/ ', '9th tab in 9-tab window');

// 4. Windows with 10 to 50 tabs
[10, 15, 25, 50].forEach((n) => {
  // First 8 tabs
  for (let i = 0; i < 8; i++) {
    assert.strictEqual(getTabPrefix(i, n), `${i + 1}/ `, `First 8 tabs in ${n}-tab window`);
  }
  // Middle tabs (index 8 to n-2)
  for (let i = 8; i < n - 1; i++) {
    assert.strictEqual(getTabPrefix(i, n), '', `Middle tab ${i} in ${n}-tab window`);
  }
  // Last tab (index n-1)
  assert.strictEqual(getTabPrefix(n - 1, n), '9/ ', `Last tab in ${n}-tab window`);
});

// 5. Title Cleaning & Normalization
assert.strictEqual(cleanTitle(''), '');
assert.strictEqual(cleanTitle(null), '');
assert.strictEqual(cleanTitle(undefined), '');
assert.strictEqual(cleanTitle('Google'), 'Google');
assert.strictEqual(cleanTitle('1/ Google'), 'Google');
assert.strictEqual(cleanTitle('8/ (12) GitHub Pull Requests'), '(12) GitHub Pull Requests');
assert.strictEqual(cleanTitle('9/ 9/ YouTube'), 'YouTube');
assert.strictEqual(cleanTitle('1/ 2/ 3/ Stack Overflow'), 'Stack Overflow');

// 6. Title Formatting and Dynamic Re-prefixing
assert.strictEqual(formatTitle('1/ ', 'Google'), '1/ Google');
assert.strictEqual(formatTitle('3/ ', '1/ Google'), '3/ Google');
assert.strictEqual(formatTitle('', '5/ Settings - Dashboard'), 'Settings - Dashboard');
assert.strictEqual(formatTitle('9/ ', '9/ YouTube - Live Stream'), '9/ YouTube - Live Stream');
assert.strictEqual(formatTitle('8/ ', '(1) New Message'), '8/ (1) New Message');

// 7. Simulating Tab Transitions
// User opens 8 tabs, then opens 9th tab, then opens 10th tab
let tabs = ['Tab A', 'Tab B', 'Tab C', 'Tab D', 'Tab E', 'Tab F', 'Tab G', 'Tab H'];
let formatted = tabs.map((t, idx) => formatTitle(getTabPrefix(idx, tabs.length), t));
assert.strictEqual(formatted[7], '8/ Tab H');

// Add 9th tab
tabs.push('Tab I');
formatted = tabs.map((t, idx) => formatTitle(getTabPrefix(idx, tabs.length), t));
assert.strictEqual(formatted[7], '8/ Tab H');
assert.strictEqual(formatted[8], '9/ Tab I');

// Add 10th tab
tabs.push('Tab J');
formatted = tabs.map((t, idx) => formatTitle(getTabPrefix(idx, tabs.length), t));
assert.strictEqual(formatted[7], '8/ Tab H');
assert.strictEqual(formatted[8], 'Tab I'); // 9th tab becomes middle tab -> unprefixed
assert.strictEqual(formatted[9], '9/ Tab J'); // 10th tab becomes last tab -> 9/

// Close 10th tab -> returns to 9 tabs
tabs.pop();
formatted = tabs.map((t, idx) => formatTitle(getTabPrefix(idx, tabs.length), t));
assert.strictEqual(formatted[7], '8/ Tab H');
assert.strictEqual(formatted[8], '9/ Tab I'); // 9th tab becomes last tab again -> 9/

console.log('✓ All 100+ assertions passed successfully!');
