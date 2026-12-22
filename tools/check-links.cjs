// Link check for MPAP source URLs. No dependencies (Node 20+ built-in fetch).
// Usage: node tools/check-links.cjs
// A failed or blocked request is NOT proof that a page is gone; check it by hand.
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const urls = new Set();
for (const f of ['dist/app.js', 'dist/index.html', 'index.html']) {
  const text = fs.readFileSync(path.join(root, f), 'utf8');
  for (const m of text.matchAll(/https:\/\/[^\s'"<>)]+/g)) {
    const u = m[0].replace(/&amp;/g, '&').replace(/[.,;]+$/, '');
    if (!u.includes('w3.org')) urls.add(u);
  }
}
async function check(url) {
  try {
    const res = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(20000), headers: { 'User-Agent': 'Mozilla/5.0 (MPAP link check)' } });
    const body = res.status < 400 ? '' : await res.text().catch(() => '');
    if (res.ok) return ['OK', res.status];
    if ([401, 403, 429, 503].includes(res.status) || /captcha|cloudflare|access denied/i.test(body)) return ['MANUAL', res.status];
    return ['FAIL', res.status];
  } catch (e) {
    return ['MANUAL', e.cause?.code || e.name || 'error'];
  }
}
(async () => {
  const list = [...urls].sort();
  const counts = { OK: 0, MANUAL: 0, FAIL: 0 };
  for (let i = 0; i < list.length; i += 6) {
    const batch = list.slice(i, i + 6);
    const results = await Promise.all(batch.map(check));
    batch.forEach((u, j) => { counts[results[j][0]]++; console.log(results[j][0].padEnd(6) + ' ' + String(results[j][1]).padEnd(12) + ' ' + u); });
  }
  console.log('\n' + list.length + ' URLs: ' + counts.OK + ' OK, ' + counts.MANUAL + ' need manual review, ' + counts.FAIL + ' failed');
})();
