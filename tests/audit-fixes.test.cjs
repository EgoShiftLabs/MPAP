const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname, '../dist/app.js'), 'utf8');
function portal() {
  const nodes = new Map();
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
const base = "Object.assign(state,{date:'2026-11-15',location:'Demo location',narrative:'Demo narrative',name:'Demo Requester',mail:'123 Demo St, Detroit, MI 48201',contact:'demo@example.com',agencyOther:'Example Agency',requestDate:'2026-11-20',response:'Demo response',appealReason:'Demo reasons',evidenceNotes:'None yet',losses:'None known',surety:'Demo Surety',bond:'DEMO',dates:'2026',condition:'Demo condition',breach:'Demo breach',status:'blanket',eligibility:'yes'})";
const docIds = ['coverage','certify','appeal','incident','preserve','complaint','inquiry','claim'];

test('every default recipient supplied by the portal passes recipient validation for every document', () => {
  const run = portal();
  for (const agency of ['detroit','dearborn','heights','wayne','msp','local','county']) {
    run(base);
    run('state.agency=' + JSON.stringify(agency));
    for (const id of docIds) {
      const rec = run('recipient(' + JSON.stringify(id) + ')');
      if (!rec) continue; // no default supplied; user must enter one
      const gaps = run('documentGaps(' + JSON.stringify(id) + ').map(g=>g.key)');
      assert.ok(!gaps.includes('docRecipient'), agency + ' ' + id + ' default recipient rejected: ' + rec);
    }
  }
});

test('Detroit FOIA defaults are accepted and include the published FOIA email addresses', () => {
  const run = portal();
  run(base + "; state.agency='detroit'");
  for (const id of ['coverage','certify','incident','preserve','complaint']) {
    assert.equal(run('documentGaps(' + JSON.stringify(id) + ').length'), 0, id);
  }
  assert.match(run("makeDoc('coverage')"), /FOIA@detroitmi\.gov/);
  assert.match(run("makeDoc('incident')"), /DPDFOIA@detroitmi\.gov/);
  assert.match(run("makeDoc('incident')"), /2 Woodward Ave, Suite 500/);
  assert.match(run("makeDoc('complaint')"), /Office of the Chief Investigator, 900 Merrill, Detroit, MI 48203/);
});

test('typed Detroit-style single-digit street address is accepted, empty recipient is not', () => {
  const run = portal();
  run(base + "; state.agency='local'; state.coverageTo='Detroit Law Dept, 2 Woodward Ave'");
  assert.ok(!run("documentGaps('coverage').map(g=>g.key)").includes('docRecipient'));
  run("state.coverageTo=' '");
  assert.ok(run("documentGaps('coverage').map(g=>g.key)").includes('docRecipient'));
  run("state.coverageTo='maybe later'");
  assert.ok(run("documentGaps('coverage').map(g=>g.key)").includes('docRecipient'));
});

test('MSP complaint and Wayne County Sheriff incident defaults include published contacts', () => {
  const run = portal();
  run(base + "; state.agency='msp'");
  assert.match(run("recipient('complaint')"), /Professional Standards Section/);
  assert.match(run("recipient('complaint')"), /MSPIA@Michigan\.gov/);
  run("state.agency='wayne'");
  assert.match(run("recipient('incident')"), /cgolson@waynecountymi\.gov/);
  assert.match(run("recipient('preserve')"), /5301 Russell Street/);
});

test('future incident dates are flagged, today and past dates are not', () => {
  const run = portal();
  run(base + "; state.agency='dearborn'");
  run("state.date='2099-01-01'");
  assert.match(run("documentGaps('coverage').map(g=>g.label).join('|')"), /future/);
  assert.ok(run('incidentGaps().some(g=>g.key==="date")'));
  run("state.date=todayISO()");
  assert.ok(!run('incidentGaps().some(g=>g.key==="date")'));
  run("state.date='2020-01-01'");
  assert.ok(!run('incidentGaps().some(g=>g.key==="date")'));
});

test('bond eligibility question comes after the bond condition and breach fields', () => {
  const run = portal();
  const html = run('step=3; stepBody()');
  assert.ok(html.indexOf('id="condition"') < html.indexOf('id="eligibility"'));
  assert.ok(html.indexOf('id="breach"') < html.indexOf('id="eligibility"'));
  assert.match(html, /resets this confirmation/);
});

test('unused officer role and incident category fields are no longer shown', () => {
  const run = portal();
  const html = run('step=0; stepBody()');
  assert.doesNotMatch(html, /id="role"/);
  assert.doesNotMatch(html, /id="type"/);
});

test('documents show a letter date and readable dates', () => {
  const run = portal();
  run(base + "; state.agency='dearborn'; state.certDate='2026-12-02'");
  for (const id of docIds) assert.match(run('makeDoc(' + JSON.stringify(id) + ')'), /\nDate: [A-Z][a-z]+ \d{1,2}, \d{4}\n/, id);
  assert.match(run("makeDoc('coverage')"), /Incident date: November 15, 2026/);
  assert.match(run("makeDoc('certify')"), /Prior request date: November 20, 2026/);
  assert.match(run("makeDoc('summary')"), /Certification date: December 2, 2026/);
  assert.doesNotMatch(run("makeDoc('coverage')"), /2026-11-15/);
});

test('case summary uses plain labels and claim notes that bond details are unverified', () => {
  const run = portal();
  run(base + "; state.agency='dearborn'");
  const summary = run("makeDoc('summary')");
  assert.match(summary, /Coverage status: Blanket surety bond/);
  assert.match(summary, /Claimant eligibility: Confirmed by requester/);
  assert.match(run("makeDoc('claim')"), /entered by the claimant and have not been verified/);
});

test('document preview is keyboard focusable and labelled', () => {
  const run = portal();
  const html = run('step=4; renderDocs()');
  assert.match(html, /<pre id="docText" tabindex="0" role="region" aria-label="Document preview">/);
});

test('page declares a content security policy and an icon', () => {
  const html = fs.readFileSync(path.join(__dirname, '../dist/index.html'), 'utf8');
  assert.match(html, /Content-Security-Policy/);
  assert.match(html, /rel="icon"/);
});

test('Detroit complaint address matches the official Office of the Chief Investigator wording', () => {
  const run = portal();
  run(base + "; state.agency='detroit'");
  assert.doesNotMatch(run("makeDoc('complaint')"), /Merrill Plaisance/);
  assert.match(run("agencies.detroit.complaintAddress"), /900 Merrill, Detroit, MI 48203/);
});
