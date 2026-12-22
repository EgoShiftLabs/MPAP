const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname, '../dist/app.js'), 'utf8');
const KEY = 'mpap-autosave-v1';

// Minimal DOM that records listeners so tests can drive the autosave controls.
function portal(store = new Map(), opts = {}) {
  const nodes = new Map();
  const listeners = {};
  const document = {
    body: { classList: { toggle() {}, add() {}, remove() {} } },
    querySelector(selector) {
      if (!nodes.has(selector)) nodes.set(selector, { style: {}, value: '', innerHTML: '', textContent: '', addEventListener() {}, classList: { toggle() {}, add() {}, remove() {} }, click() {}, focus() {}, scrollIntoView() {} });
      return nodes.get(selector);
    },
    addEventListener(type, fn) { (listeners[type] ||= []).push(fn); },
    querySelectorAll() { return []; }
  };
  const localStorage = {
    getItem: k => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => { if (opts.quotaError) throw Error('QuotaExceeded'); store.set(k, String(v)); },
    removeItem: k => { store.delete(k); }
  };
  const context = vm.createContext({ document, localStorage, setTimeout: fn => 0, clearTimeout() {}, console });
  vm.runInContext(source, context);
  const run = code => vm.runInContext(code, context);
  const fire = (type, target) => { for (const fn of listeners[type] || []) fn({ target, preventDefault() {} }); };
  const toggle = checked => fire('change', { id: 'autosaveToggle', checked });
  const type = (field, value) => { fire('input', { dataset: { field }, value }); };
  const clickButton = id => fire('click', { closest: () => ({ id, disabled: false, dataset: {} }) });
  return { run, store, toggle, type, clickButton, nodes };
}
const fill = "Object.assign(state,{agency:'detroit',date:'2026-11-15',location:'Demo location',narrative:'Demo narrative',name:'Demo Requester',mail:'123 Demo St, Detroit, MI 48226',contact:'demo@example.com'})";

test('autosave is off by default and writes nothing to storage', () => {
  const p = portal();
  assert.equal(p.run('autosaveOn'), false);
  p.type('name', 'Demo Requester');
  p.clickButton('next');
  assert.equal(p.store.size, 0);
  assert.match(p.nodes.get('#autosaveBox').innerHTML, /id="autosaveToggle" >/);
  assert.match(p.nodes.get('#autosaveBox').innerHTML, /Saving on this device is off/);
});

test('opting in saves entries and the current step on this device only', () => {
  const p = portal();
  p.run(fill);
  p.toggle(true);
  assert.equal(p.run('autosaveOn'), true);
  assert.ok(p.store.has(KEY));
  p.type('officer', 'Demo Officer');
  const saved = JSON.parse(p.store.get(KEY));
  assert.equal(saved.format, 'mi-accountability-v1');
  assert.equal(saved.case.name, 'Demo Requester');
  assert.equal(saved.case.officer, 'Demo Officer');
  assert.equal(saved.case.agency, 'detroit');
  assert.match(p.nodes.get('#autosaveBox').innerHTML, /not encrypted/);
});

test('turning autosave off deletes the saved data', () => {
  const p = portal();
  p.run(fill);
  p.toggle(true);
  p.toggle(false);
  assert.equal(p.store.has(KEY), false);
  p.type('name', 'Changed');
  assert.equal(p.store.has(KEY), false);
});

test('reload restores entries and step but not document reviews', () => {
  const store = new Map();
  const a = portal(store);
  a.run(fill + "; step=2; state.records=[...recordItems]; reviewedDocs.add('coverage'); reviewedDocs.add('preserve')");
  a.toggle(true);
  a.run("step=2");
  a.clickButton('next'); // saved step written on navigation
  const b = portal(store);
  assert.equal(b.run('state.name'), 'Demo Requester');
  assert.equal(b.run('state.agency'), 'detroit');
  assert.equal(b.run('state.narrative'), 'Demo narrative');
  assert.equal(b.run('autosaveOn'), true);
  assert.equal(b.run('reviewedDocs.size'), 0);
  assert.equal(b.run("exportable('coverage')"), false);
  assert.match(b.nodes.get('#autosaveBox').innerHTML, /checked/);
});

test('Delete my saved data removes storage and turns autosave off', () => {
  const store = new Map();
  const a = portal(store);
  a.run(fill);
  a.toggle(true);
  a.clickButton('deleteSavedBtn');
  assert.equal(store.has(KEY), false);
  assert.equal(a.run('autosaveOn'), false);
  a.type('name', 'After delete');
  assert.equal(store.has(KEY), false);
  const b = portal(store);
  assert.equal(b.run('state.name'), '');
});

test('tampered or malformed autosave data is sanitized or discarded', () => {
  const bad = new Map([[KEY, '{not json']]);
  let b = portal(bad);
  assert.equal(b.run('state.name'), '');
  assert.equal(bad.has(KEY), false);

  const evil = new Map([[KEY, JSON.stringify({ format: 'mi-accountability-v1', step: 99, case: {
    name: '<img src=x onerror=alert(1)>', agency: 'not-an-agency', status: 'hacked', eligibility: 'yes<script>', certStatus: 'bogus', doc: 'evil',
    records: ['<script>', 'not a record'], incidentRecords: 'nope', extraKey: 'ignored', mail: 'x'.repeat(50000), reviewed: true
  } })]]);
  // unknown agency is rejected outright
  b = portal(evil);
  assert.equal(b.run('state.name'), '');
  assert.equal(evil.has(KEY), false);

  const mixed = new Map([[KEY, JSON.stringify({ format: 'mi-accountability-v1', step: 99, case: {
    name: '<img src=x onerror=alert(1)>', agency: 'detroit', status: 'hacked', eligibility: 'yes<script>', certStatus: 'bogus', doc: 'evil',
    records: ['<script>', 'not a record', 'Official individual and blanket surety bonds applicable on the incident date'], incidentRecords: 'nope', extraKey: 'ignored', mail: 'x'.repeat(50000)
  } })]]);
  b = portal(mixed);
  assert.equal(b.run('state.name'), '<img src=x onerror=alert(1)>');
  assert.equal(b.run('state.status'), 'unknown');
  assert.equal(b.run('state.eligibility'), 'unknown');
  assert.equal(b.run('state.certStatus'), 'not_requested');
  assert.equal(b.run('state.doc'), 'coverage');
  assert.equal(b.run('state.records.length'), 1);
  assert.equal(b.run('state.records[0]'), b.run('recordItems[0]'));
  assert.equal(b.run('Array.isArray(state.incidentRecords)'), true);
  assert.equal(b.run('state.mail.length'), 40000);
  assert.equal(b.run("'extraKey' in state"), false);
  assert.ok(b.run('step') >= 0 && b.run('step') <= 4);
  assert.doesNotMatch(b.run("step=0; stepBody()"), /<img src=x/);
});

test('storage failures do not break the page', () => {
  const p = portal(new Map(), { quotaError: true });
  p.toggle(true);
  p.type('name', 'Demo');
  assert.equal(p.run('state.name'), 'Demo');
});

test('draft download content round-trips through the same sanitizing rules', () => {
  const p = portal();
  p.run(fill + "; state.records=[legacyRecordItems[0]]");
  const draft = JSON.parse(p.run("JSON.stringify({format:'mi-accountability-v1',case:state,step})"));
  const clean = p.run('sanitizeCase(' + JSON.stringify(draft) + ')');
  assert.equal(clean.name, 'Demo Requester');
  assert.equal(clean.records.length, 1);
  assert.equal(clean.records[0], p.run('recordItems[0]'));
  const html = fs.readFileSync(path.join(__dirname, '../dist/index.html'), 'utf8');
  assert.match(html, /id="draftBtn"/);
  assert.match(html, /id="importFile"/);
  assert.match(source, /importFile'\)\.addEventListener\('change'/);
});

test('certification custodian, date, notes and claim reference edits keep submission document reviews', () => {
  const p = portal();
  p.run(fill);
  for (const f of ['certCustodian', 'certDate', 'certNotes', 'claimNumber']) {
    p.run("[...docs].forEach(([id])=>id!=='summary'&&reviewedDocs.add(id))");
    p.run('invalidateFor(' + JSON.stringify(f) + ')');
    assert.equal(p.run('reviewedDocs.size'), 8, f);
  }
  p.run("invalidateFor('status')");
  assert.equal(p.run("reviewedDocs.has('claim')"), false);
  assert.equal(p.run('reviewedDocs.size'), 7);
});

test('recipient edits clear only that document review', () => {
  assert.match(source, /if\(t\.dataset\.recipient\)\{state\[t\.dataset\.recipient\+'To'\]=t\.value;invalidateReviews\(t\.dataset\.recipient\)/);
});
