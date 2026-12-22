const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname, '../dist/app.js'), 'utf8');
const nodes = new Map();
function portal() {
  nodes.clear();
  const document = {
    querySelector(selector) {
      if (!nodes.has(selector)) nodes.set(selector, { style: {}, addEventListener() {}, classList: { toggle() {}, add() {}, remove() {} } });
      return nodes.get(selector);
    },
    addEventListener() {},
    querySelectorAll() { return []; }
  };
  const context = vm.createContext({ document });
  vm.runInContext(source, context);
  return code => vm.runInContext(code, context);
}
const html = id => nodes.get(id).innerHTML;
const NAMED = ['detroit', 'dearborn', 'heights', 'wayne', 'msp'];

test('every agency contact has a verification status, date and https source where one exists', () => {
  const run = portal();
  const data = run('agencyVerification');
  for (const k of [...NAMED, 'local', 'county']) {
    assert.ok(Array.isArray(data[k]) && data[k].length > 0, k);
    for (const v of data[k]) {
      assert.ok(['confirmed', 'unverified'].includes(v.status), k + ' ' + v.item);
      assert.match(v.date, /^\d{4}-\d{2}-\d{2}$/, k + ' ' + v.item);
      assert.ok(v.item && v.detail, k);
      if (NAMED.includes(k)) assert.match(v.source, /^https:\/\//, k + ' ' + v.item);
    }
  }
});

test('agency directory shows verified dates, not-verified labels and sources for each agency', () => {
  const run = portal();
  run('renderDirectory()');
  const h = html('#directory');
  for (const k of NAMED) assert.ok(h.includes(run(`agencyVerificationList('${k}')`)), k);
  assert.match(h, /Verified on 22 Dec 2026/);
  assert.match(h, /Not verified — confirm before sending/);
  assert.equal((h.match(/class="verify-box"/g) || []).length, 7);
  assert.equal((h.match(/class="resource resource-fold"/g) || []).length, 7);
  const heights = run("agencyVerificationList('heights')");
  assert.match(heights, /313-277-7471 \(Records Bureau Supervisor line\)/);
  assert.match(run("agencyVerificationList('detroit')"), /Office of the Chief Investigator, 900 Merrill, Detroit, MI 48203/);
  assert.doesNotMatch(h, /Merrill Plaisance/);
});

test('verified labels are not shown for unverified items, and bond records stay unverified', () => {
  const run = portal();
  for (const k of NAMED) {
    const bond = run(`agencyVerification['${k}'].find(v=>/(officer|deputy|trooper) bond records/i.test(v.item))`);
    assert.ok(bond, k);
    assert.equal(bond.status, 'unverified', k);
  }
  const heights = run("agencyVerification['heights'].find(v=>/claims recipient/i.test(v.item))");
  assert.equal(heights.status, 'unverified');
  assert.equal(run("verificationStatus({status:'unverified',date:'2026-12-22'})"), 'Not verified — confirm before sending');
  assert.equal(run("verificationStatus({status:'confirmed',date:'2026-12-22'})"), 'Verified on 22 Dec 2026');
});

test('certified-copy notes give each agency rule or the statewide MCL 15.233(6) right', () => {
  const run = portal();
  assert.match(run("certifiedCopyNotes.dearborn"), /upon written request, furnish a certified copy of a public record at no additional cost/);
  assert.match(run("certifiedCopyNotes.wayne"), /certification of a public record at no additional cost/);
  for (const k of ['detroit', 'heights', 'msp']) assert.match(run(`certifiedCopyNotes['${k}']`), /no certified-copy procedure of its own\. Under MCL 15\.233\(6\)/, k);
  run('renderDirectory()');
  const h = html('#directory');
  for (const k of NAMED) assert.ok(h.includes('<strong>Certified copies:</strong>'), k);
  for (const k of NAMED) {
    run(`state.agency='${k}';step=1;render()`);
    assert.ok(html('#formCard').includes('Certified copies from this agency.'), k);
  }
});

test('claims routes are labelled as general claims routes, not bond-claim recipients', () => {
  const run = portal();
  const c = run('claimsRoutes');
  assert.match(c.wayne.join(' '), /Wayne County Risk Management - Claims Division, 500 Griswold, 20th Floor, Detroit, MI 48226, 313-224-7766/);
  assert.match(c.wayne.join(' '), /confirm that it accepts your type of claim/);
  assert.match(c.msp.join(' '), /State Administrative Board, PO Box 30026, Lansing, MI 48909-7526/);
  assert.match(c.msp.join(' '), /notarized form DTMB-1104/);
  assert.match(c.msp.join(' '), /\$1,000 or more.*clerk of the Michigan Court of Claims/);
  for (const k of ['detroit', 'dearborn', 'wayne', 'msp'])
    for (const line of c[k]) assert.match(line, /general\/liability claims route, not a bond-claim recipient/, k);
  assert.match(c.heights.join(' '), /not verified/);
  run('renderDirectory()');
  assert.equal((html('#directory').match(/<strong>Claims:<\/strong>/g) || []).length, 5);
});

test('appeal addressees are shown for Detroit, Wayne County, Dearborn, Dearborn Heights and MSP', () => {
  const run = portal();
  const expect = {
    detroit: /Corporation Counsel or Deputy Corporation Counsel, City of Detroit Law Department, 2 Woodward Avenue, Suite 500, Detroit, MI 48226/,
    wayne: /Wayne County FOIA Appellate Officer, Guardian Building, 500 Griswold – 31st Floor, Detroit, MI 48226/,
    dearborn: /City Council and Corporation Counsel/,
    heights: /Office of the Mayor/,
    msp: /forwarded to the Director/
  };
  for (const [k, re] of Object.entries(expect)) {
    run(`state.agency='${k}'`);
    assert.match(run('appealGuidance()'), re, k);
    assert.match(run(`agencyExtraInfo('${k}')`), /<strong>FOIA appeal:<\/strong>/, k);
  }
  for (const k of ['local', 'county']) {
    run(`state.agency='${k}'`);
    assert.match(run('appealGuidance()'), /head of the public body/, k);
  }
});

test('legal resources cards are collapsible and print styles reveal collapsed cards', () => {
  const run = portal();
  run('renderLaw()');
  const l = html('#law');
  const folds = (l.match(/class="resource resource-fold/g) || []).length;
  assert.ok(folds >= 10, String(folds));
  assert.equal((l.match(/<summary>/g) || []).length, folds);
  assert.match(l, /NOTICE PERIODS/);
  assert.doesNotMatch(l, /NEEDS ATTORNEY REVIEW/);
  const css = fs.readFileSync(path.join(__dirname, '../dist/style.css'), 'utf8');
  assert.match(css, /@media print\{details::details-content\{content-visibility:visible!important/);
  assert.match(css, /@media print\{[^}]*\.resource-fold:not\(\[open\]\)>:not\(summary\)\{display:block\}/);
});
