// Check the committed web edition without the private recording or a browser.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const site = path.resolve(__dirname, '../docs');

function asset(name) {
  const file = path.join(site, name);
  const stat = fs.statSync(file);
  assert(stat.isFile() && stat.size > 0, 'Missing or empty asset: ' + name);
  return file;
}

const html = fs.readFileSync(asset('index.html'), 'utf8');
const scripts = ['score', 'story', 'meters', 'lettering', 'film', 'breach', 'display', 'player'];
const context = vm.createContext({});
for (const name of scripts) {
  const filename = name + '.js';
  assert(html.includes('src="' + filename + '"'), 'Missing relative script: ' + filename);
  const script = new vm.Script(fs.readFileSync(asset(filename), 'utf8'), {filename});
  if (name === 'score' || name === 'story') script.runInContext(context);
}
for (const name of ['style.css', 'hitosu.webp', 'internet.m4a']) {
  asset(name);
  assert(html.includes('="' + name + '"'), 'Missing relative asset: ' + name);
}
const keys = vm.runInContext('atlasKeys', context);
assert.equal(new Set(keys).size, keys.length, 'Duplicate texture sheet');
for (const key of keys) asset('art/' + key + '.webp');
for (const [, picture] of vm.runInContext('story', context)) {
  assert(keys.includes('p' + Math.ceil(picture / 4)), 'Missing picture ' + picture);
}
console.log('Verified the web player and ' + keys.length + ' texture sheets');
