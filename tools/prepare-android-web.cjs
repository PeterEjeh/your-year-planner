const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const output = path.join(root, 'www');
fs.mkdirSync(output, { recursive: true });

for (const name of ['index.html', 'manifest.json', 'sw.js', 'planner.demo.js', 'my-planner.js', 'app', 'themes', 'vision']) {
  const source = path.join(root, name);
  if (fs.existsSync(source)) {
    fs.cpSync(source, path.join(output, name), { recursive: true });
  }
}
console.log('Prepared web assets in www/');
