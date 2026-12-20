// Optional check for my-planner.js. Needs Node: node tools/check.js
// Without Node, just open index.html: a broken file shows a message and the demo instead.
const fs = require('fs'), path = require('path'), vm = require('vm');
const file = path.join(__dirname, '..', process.argv[2] || 'my-planner.js');
const check = require('../app/validate.js');
let src;
try { src = fs.readFileSync(file, 'utf8'); } catch (e) { console.log('No file at ' + file); process.exit(1); }
const sandbox = { window: {} };
try { vm.runInNewContext(src, sandbox, { filename: path.basename(file) }); }
catch (e) { console.log('Syntax problem: ' + e.message); process.exit(1); }
const problems = check(sandbox.window.PLANNER);
if (problems.length) { console.log('Things to fix:\n- ' + problems.join('\n- ')); process.exit(1); }
console.log(path.basename(file) + ' looks good.');
