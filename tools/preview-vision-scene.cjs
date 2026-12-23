// Export the exact vision-board SVG for review without building the app.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const name = process.argv[2];
const root = path.resolve(__dirname, '..');
const context = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, 'app/art.js'), 'utf8'), context);
const art = context.window.Art;
if (!art.sceneNames.includes(name)) throw new Error('Choose a scene: ' + art.sceneNames.join(', '));
const svg = art.scene(name).replace('class="vscene"', 'width="600" height="460" role="img"')
  .replace('aria-hidden="true">', '><title>' + name + '</title>');
const dir = path.join(root, 'docs/previews');
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, name + '.svg'), svg + '\n');
console.log('Preview saved to docs/previews/' + name + '.svg');
