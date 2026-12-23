const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const manifest = require('../manifest.json');

test('install icons match their declared dimensions', () => {
  for (const icon of manifest.icons) {
    const bytes = fs.readFileSync(icon.src);
    assert.equal(bytes.subarray(1, 4).toString(), 'PNG');
    const size = Number(icon.sizes.split('x')[0]);
    assert.equal(bytes.readUInt32BE(16), size);
    assert.equal(bytes.readUInt32BE(20), size);
  }
  assert.ok(manifest.icons.some(icon => icon.purpose === 'maskable'));
});

test('browser and Android brand assets exist', () => {
  for (const file of ['app/brand-mark.svg', 'app/brand-lockup.svg', 'app/favicon.svg', 'app/favicon.ico',
    'app/apple-touch-icon.png', 'android/app/src/main/res/drawable-v24/ic_launcher_foreground.xml']) {
    assert.ok(fs.statSync(file).size > 0, file);
  }
  const html = fs.readFileSync('index.html', 'utf8');
  assert.match(html, /app\/favicon\.svg/);
  assert.match(html, /app\/apple-touch-icon\.png/);
});
