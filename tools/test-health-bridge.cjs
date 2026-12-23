const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync('app/health-bridge.js', 'utf8');

function bridge(plugin) {
  const window = { Capacitor: { Plugins: { HealthConnect: plugin } } };
  vm.runInNewContext(source, { window, localStorage: { getItem: () => null } });
  return window.HealthBridge;
}

test('unapproved access stops before reading and shows a useful message', async () => {
  let reads = 0;
  const health = bridge({
    checkHealthAccess: async () => ({ granted: false }),
    readSummary: async () => { reads++; }
  });
  await assert.rejects(health.syncDays(14), /Health Connect access has not been granted/);
  assert.equal(reads, 0);
  assert.match(health.lastMessage(), /manually/);
});

test('unavailable Health Connect gets a readable message', async () => {
  const health = bridge({ checkHealthAccess: async () => { throw new Error('not installed'); } });
  await assert.rejects(health.syncDays(14), /unavailable on this device/);
});

test('web users receive the Android availability message', async () => {
  const health = bridge(undefined);
  await assert.rejects(health.syncDays(14), /available in the Android app/);
});
