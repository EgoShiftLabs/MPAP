const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

test('public landing URL serves the full portal and matches the legacy dist entry', () => {
  const root = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
  const dist = fs.readFileSync(path.join(__dirname, '../dist/index.html'), 'utf8');
  const normalized = root.replace('href="dist/style.css"', 'href="style.css"').replace('src="dist/app.js"', 'src="app.js"');
  assert.equal(normalized, dist);
  assert.doesNotMatch(root, /http-equiv="refresh"/i);
  assert.match(root, /id="workspace"/);
  assert.ok(root.includes('property="og:url" content="https://egoshiftlabs.github.io/MPAP/"'));
  assert.ok(root.includes('property="og:image" content="https://egoshiftlabs.github.io/MPAP/dist/mpap-social-preview.jpg"'));
  assert.ok(fs.existsSync(path.join(__dirname, '../dist/mpap-social-preview.jpg')));
});
