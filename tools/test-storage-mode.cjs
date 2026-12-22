const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync('app/sync.js', 'utf8');

function createApp(config) {
  const values = new Map(), scripts = [];
  const context = {
    window: { FIREBASE_CONFIG: config },
    localStorage: {
      getItem: key => values.get(key) || null,
      setItem: (key, value) => values.set(key, value)
    },
    document: {
      querySelector: () => null,
      createElement: () => ({}),
      head: { appendChild: script => scripts.push(script.src) }
    },
    clearTimeout, setTimeout
  };
  vm.runInNewContext(source, context);
  return { sync: context.window.PlannerSync, scripts };
}

test('local mode does not load Firebase on startup', () => {
  const { sync, scripts } = createApp({ projectId: 'example', apiKey: 'example' });
  sync.init();
  assert.equal(sync.getMode(), 'local');
  assert.equal(scripts.length, 0);
});

test('cloud mode requires shared configuration and an explicit choice', () => {
  assert.equal(createApp(null).sync.setMode('cloud'), false);
  const { sync, scripts } = createApp({ projectId: 'example', apiKey: 'example' });
  assert.equal(sync.setMode('cloud'), true);
  assert.equal(sync.getMode(), 'cloud');
  assert.equal(scripts.length, 1);
  sync.setMode('local');
  assert.equal(sync.getMode(), 'local');
});
