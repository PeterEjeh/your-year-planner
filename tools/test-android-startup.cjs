const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const html = fs.readFileSync('index.html', 'utf8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
const boot = scripts[scripts.length - 1][1];

function start(profile, search = '') {
  const window = {
    PLANNER_BUILD_TARGET: 'android',
    addEventListener() {}
  };
  let started;
  const context = {
    window, location: { search, protocol: 'https:' }, navigator: {},
    localStorage: { getItem: () => JSON.stringify({ profile }) },
    PlannerCheck: () => [],
    App: { start: planner => { started = planner; } }
  };
  vm.runInNewContext(boot, context);
  return started;
}

test('Android opens personal setup even with a demo query', () => {
  assert.equal(start(undefined, '?demo').localProfile, true);
  assert.equal(start(undefined, '?demo').demo, undefined);
});

test('Android restores an existing personal profile', () => {
  assert.equal(start({ localProfile: true, name: 'Alex' }).name, 'Alex');
});
