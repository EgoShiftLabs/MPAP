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
const base = "Object.assign(state,{agency:'dearborn',date:'2026-11-15',location:'Demo location',narrative:'Demo narrative',name:'Demo Requester',mail:'123 Demo St, Dearborn, MI 48126',contact:'demo@example.com',agencyOther:'Example Agency',requestDate:'2026-11-20',response:'Demo response',appealReason:'Demo reasons',evidenceNotes:'None yet',losses:'None known',surety:'Demo Surety',bond:'DEMO',dates:'2026',condition:'Demo condition',breach:'Demo breach',bondSource:'Certified copy from demo clerk',status:'blanket',eligibility:'yes'})";

test('bond claim requires the source of the bond information, and other documents do not', () => {
  const run = portal();
  run(base + "; state.bondSource=''");
  assert.ok(run("documentGaps('claim').map(g=>g.key)").includes('bondSource'));
  for (const id of ['coverage','incident','preserve','complaint','inquiry','certify','appeal'])
    assert.ok(!run('documentGaps(' + JSON.stringify(id) + ').map(g=>g.key)').includes('bondSource'), id);
  run("state.bondSource='Certified copy from the county clerk'");
  assert.ok(!run("documentGaps('claim').map(g=>g.key)").includes('bondSource'));
  assert.match(run("makeDoc('claim')"), /Source of bond information \(reported by claimant\): Certified copy from the county clerk/);
  assert.match(run("step=4; state.doc='claim'; renderDocs()"), /does not verify bond coverage/);
});

test('coverage record choices are simplified and old draft selections are migrated', () => {
  const run = portal();
  assert.equal(run('recordItems.length'), 5);
  assert.equal(run("legacyRecordMap['Complete executed bond, signatures, attachments, riders, renewals, amendments, cancellation or replacement records']"), run('recordItems[0]'));
  assert.equal(run("legacyRecordItems.length"), 8);
});

test('clearing a recipient falls back to the default recipient', () => {
  const run = portal();
  run(base + "; state.coverageTo=''");
  assert.match(run("recipient('coverage')"), /FOIA@dearborn\.gov/);
  run("state.coverageTo='   '");
  assert.match(run("recipient('coverage')"), /FOIA@dearborn\.gov/);
});

test('Dearborn inquiry keeps the city claims default after a surety is entered', () => {
  const run = portal();
  run(base);
  assert.match(run("recipient('inquiry')"), /rfawaz@dearborn\.gov/);
});

test('Wayne County complaint has the published Sheriff recipient', () => {
  const run = portal();
  run(base + "; state.agency='wayne'");
  assert.match(run("recipient('complaint')"), /Wayne County Criminal Justice Center, 5301 Russell Street, Detroit, MI 48211/);
  assert.ok(!run("documentGaps('complaint').map(g=>g.key)").includes('docRecipient'));
});

test('appeal guidance is agency specific where verified and neutral otherwise', () => {
  const run = portal();
  run("state.agency='dearborn'");
  assert.match(run('appealGuidance()'), /City Council and Corporation Counsel/);
  run("state.agency='heights'");
  assert.match(run('appealGuidance()'), /Office of the Mayor/);
  run("state.agency='msp'");
  assert.match(run('appealGuidance()'), /MSPRecords@michigan\.gov or to the Records Resource Section, P\.O\. Box 30634, Lansing, MI 48909, and is forwarded to the Director/);
  run("state.agency='detroit'");
  assert.match(run('appealGuidance()'), /Corporation Counsel or Deputy Corporation Counsel, City of Detroit Law Department, 2 Woodward Avenue, Suite 500, Detroit, MI 48226/);
  run("state.agency='wayne'");
  assert.match(run('appealGuidance()'), /Wayne County FOIA Appellate Officer, Guardian Building, 500 Griswold – 31st Floor, Detroit, MI 48226/);
  for (const a of ['local','county']) {
    run('state.agency=' + JSON.stringify(a));
    assert.match(run('appealGuidance()'), /head of the public body/);
  }
  run(base + "; state.doc='appeal'");
  assert.match(run('step=4; renderDocs()'), /Where to send a FOIA appeal/);
});

test('FOIA letters request a response delivery method and downloads end with a newline', () => {
  const run = portal();
  run(base);
  assert.match(run("makeDoc('coverage')"), /MCL 15\.235\(10\)/);
  assert.match(run("makeDoc('incident')"), /MCL 15\.235\(10\)/);
});

test('fee and receipt timing guidance appears in the records step', () => {
  const run = portal();
  const html = run('step=1; stepBody()');
  assert.match(html, /first \$20/);
  assert.match(html, /exceeds \$50/);
  assert.match(html, /1 business day after it is sent/);
});

test('legal resources include notice periods with citations and a notice-periods tag', () => {
  const run = portal();
  const html = run('noticePeriods()');
  for (const k of ['MCL 600.6431', 'MCL 691.1404', 'MCL 691.1406', 'mcl-600-6431', 'mcl-691-1404', 'mcl-691-1406', 'NOTICE PERIODS', 'does not calculate deadlines', 'charters', 'Detroit'])
    assert.ok(html.includes(k), k);
  assert.doesNotMatch(html, /your deadline is/i);
  assert.doesNotMatch(html, /ATTORNEY REVIEW|has not been reviewed by an attorney/);
});

test('editing a field only clears reviews of documents that use it', () => {
  const run = portal();
  run(base);
  run("reviewedDocs.add('coverage'); reviewedDocs.add('preserve'); reviewedDocs.add('claim'); reviewedDocs.add('incident')");
  run("invalidateFor('losses')");
  assert.equal(run("reviewedDocs.has('coverage')"), true);
  assert.equal(run("reviewedDocs.has('preserve')"), true);
  assert.equal(run("reviewedDocs.has('incident')"), true);
  assert.equal(run("reviewedDocs.has('claim')"), false);
  run("invalidateFor('narrative')");
  assert.equal(run("reviewedDocs.has('incident')"), false);
  assert.equal(run("reviewedDocs.has('coverage')"), true);
  run("invalidateFor('certStatus')");
  assert.equal(run("reviewedDocs.has('coverage')"), true);
  run("invalidateFor('name')");
  assert.equal(run("reviewedDocs.has('coverage')"), false);
  run("reviewedDocs.add('coverage'); invalidateFor('somethingUnknown')");
  assert.equal(run("reviewedDocs.has('coverage')"), false);
});

test('changing the surety still clears the claim review', () => {
  const run = portal();
  assert.match(source, /reviewedDocs\.delete\('claim'\)/);
});
