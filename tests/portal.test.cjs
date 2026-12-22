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
test('new case cannot generate an official bond claim', () => {
  const run = portal();
  assert.equal(run('claimReady()'), false);
  assert.match(run('step=4; renderDocs()'), /coverage details required/);
});
test('Wayne County FOIA routes coverage separately from incident records', () => {
  const run = portal();
  run("state.agency='wayne'; state.name='Test Requester'; state.date='2026-12-01'; state.location='Fictional location'");
  assert.match(run("makeDoc('coverage')"), /Wayne County FOIA Coordinator/);
  assert.match(run("makeDoc('incident')"), /Wayne County Sheriff’s Office FOIA Coordinator/);
  assert.match(run("makeDoc('coverage')"), /Test Requester/);
  assert.match(run("makeDoc('coverage')"), /2026-12-01/);
});
test('claim draft requires identified bond and requester-confirmed eligibility', () => {
  const run = portal();
  run("Object.assign(state,{agency:'wayne',status:'individual',eligibility:'yes',surety:'Fictional Surety',bond:'DEMO-ONLY',condition:'Fictional condition',breach:'Fictional breach',date:'2026-12-01',narrative:'Fictional incident'})");
  assert.equal(run('claimReady()'),true);
  assert.match(run("makeDoc('claim')"), /official bond DEMO-ONLY/);
  assert.match(run("makeDoc('claim')"), /Fictional condition/);
  run("state.status='liability'");
  assert.equal(run('claimReady()'),false);
  assert.match(run("makeDoc('inquiry')"), /not a formal assertion of bond coverage/);
});
test('individual records request includes a configurable fee cap', () => {
  const run = portal();
  run("state.fee='15'; state.agency='msp'");
  assert.match(run("makeDoc('coverage')"), /exceeding \$15/);
  assert.match(run("makeDoc('coverage')"), /MSPRecords@Michigan.gov/);
});
test('user text is escaped before display', () => {
  const run = portal();
  assert.equal(run("esc('<script>&')"),'&lt;script&gt;&amp;');
  run("state.narrative='<img src=x onerror=alert(1)>'");
  assert.doesNotMatch(run("step=0;stepBody()"), /<img src=x/);
});
test('application does not fetch case data or persist it automatically', () => {
  assert.doesNotMatch(source, /\bfetch\s*\(|\bXMLHttpRequest\b|\blocalStorage\b|\bsessionStorage\b/);
});
test('Dearborn uses separate municipal and police FOIA contacts', () => {
  const run = portal();
  run("state.agency='dearborn'");
  assert.match(run("makeDoc('coverage')"), /FOIA@dearborn.gov/);
  assert.match(run("makeDoc('incident')"), /Police-FOIA@dearborn.gov/);
  assert.match(run("makeDoc('complaint')"), /Police-Complaints@dearborn.gov/);
  assert.match(run("makeDoc('inquiry')"), /16901 Michigan Avenue/);
  assert.match(run("agency().links.map(x=>x[1]).join(' ')"), /resources\/file-claim/);
});
test('Dearborn Heights routes records and identifies unverified claim intake', () => {
  const run = portal();
  run("state.agency='heights'");
  assert.match(run("makeDoc('coverage')"), /6045 Fenton/);
  assert.match(run("makeDoc('incident')"), /records@dearbornheightsmi.gov/);
  assert.match(run("makeDoc('complaint')"), /on-duty desk supervisor/);
  assert.match(run("makeDoc('inquiry')"), /confirm the claims administrator before submission/);
  assert.match(run("agency().note"), /No individual officer bond or dedicated municipal financial-claim form has been verified/);
  assert.equal(run('claimReady()'), false);
});
test('every agency requests certified copies and correct denial documentation', () => {
  const run = portal();
  for (const key of ['detroit','dearborn','heights','wayne','msp','local','county','unknown']) {
    run('state.agency='+JSON.stringify(key));
    const request = run("makeDoc('coverage')");
    assert.match(request, /certified copies under MCL 15\.233\(6\)/);
    assert.match(request, /mail certified paper copies/);
    assert.match(request, /MCL 15\.235\(5\)\(b\)/);
    assert.match(request, /Complete executed bond/);
  }
});
test('certified copy follow-up and denial appeal use the prior request details', () => {
  const run = portal();
  run("Object.assign(state,{agency:'heights',requestDate:'2026-12-01',response:'Demo reference 123',appealReason:'Separability of nonexempt terms'})");
  const followup=run("makeDoc('certify')");
  assert.match(followup,/FOIA@dearbornheightsmi.gov/);
  assert.match(followup,/2026-12-01/);
  assert.match(followup,/Demo reference 123/);
  assert.match(followup,/previously furnished without certification/);
  const appeal=run("makeDoc('appeal')");
  assert.match(appeal,/FOIA APPEAL — MCL 15\.240/);
  assert.match(appeal,/Separability of nonexempt terms/);
});
test('certification tracking is separate from eligibility and preserved in summary', () => {
  const run = portal();
  run("Object.assign(state,{certStatus:'ordinary',certCustodian:'Demo Clerk',certNotes:'Missing rider',certDate:'2026-12-01'})");
  assert.match(run("makeDoc('summary')"),/Ordinary copies only received/);
  assert.match(run("makeDoc('summary')"),/Demo Clerk/);
  assert.match(run("makeDoc('summary')"),/Missing rider/);
  assert.match(run("step=3; stepBody()"),/Do not notarize your own photocopy/);
  assert.equal(run('claimReady()'),false);
  run("Object.assign(state,{certStatus:'certified',status:'individual',eligibility:'yes',surety:'Demo Surety',bond:'DEMO',date:'2026-12-01',condition:'Demo term',breach:'Demo breach',narrative:'Demo incident'})");
  assert.equal(run('claimReady()'),true);
  assert.match(run("makeDoc('claim')"),/Certified copies received/);
  run("state.certStatus='requested'");
  assert.equal(run('claimReady()'),true);
  assert.match(run("makeDoc('claim')"),/do not delay timely notice solely to obtain certification/);
});
