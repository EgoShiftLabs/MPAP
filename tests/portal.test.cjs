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
  assert.match(run('step=4; renderDocs()'), /INCOMPLETE PREVIEW — DO NOT SUBMIT/);
  assert.equal(run("exportable('claim')"),false);
});
test('Wayne County FOIA routes coverage separately from incident records', () => {
  const run = portal();
  run("state.agency='wayne'; state.name='Test Requester'; state.date='2026-12-01'; state.location='Fictional location'");
  assert.match(run("makeDoc('coverage')"), /Wayne County FOIA Coordinator/);
  assert.match(run("makeDoc('incident')"), /Wayne County Sheriff’s Office FOIA Coordinator/);
  assert.match(run("makeDoc('coverage')"), /Test Requester/);
  assert.match(run("makeDoc('coverage')"), /Incident date: December 1, 2026/);
});
test('claim draft requires identified bond and requester-confirmed eligibility', () => {
  const run = portal();
  run("Object.assign(state,{agency:'wayne',status:'individual',eligibility:'yes',surety:'Fictional Surety',bond:'DEMO-ONLY',condition:'Fictional condition',breach:'Fictional breach',bondSource:'Certified copy from demo clerk',date:'2026-12-01',narrative:'Fictional incident',location:'Demo location',dates:'2026 calendar year',losses:'Demo loss',evidenceNotes:'Records pending'})");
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
test('application does not fetch case data or use session storage', () => {
  assert.doesNotMatch(source, /\bfetch\s*\(|\bXMLHttpRequest\b|\bsessionStorage\b/);
});

test('local storage is used only by the opt-in autosave feature', () => {
  const uses = source.match(/localStorage\.\w+/g) || [];
  assert.ok(uses.length > 0);
  for (const u of uses) assert.match(u, /localStorage\.(getItem|setItem|removeItem)/);
  assert.match(source, /let autosaveOn=false/);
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
  assert.match(run("agency().claimsAddress"), /confirm the claims administrator before submission/);
  assert.match(run("makeDoc('inquiry')"), /Enter verified surety/);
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
    assert.match(request, /complete executed bond/);
  }
});
test('certified copy follow-up and denial appeal use the prior request details', () => {
  const run = portal();
  run("Object.assign(state,{agency:'heights',requestDate:'2026-12-01',response:'Demo reference 123',appealReason:'Separability of nonexempt terms'})");
  const followup=run("makeDoc('certify')");
  assert.match(followup,/FOIA@dearbornheightsmi.gov/);
  assert.match(followup,/Prior request date: December 1, 2026/);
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
  run("Object.assign(state,{agency:'wayne',certStatus:'certified',status:'individual',eligibility:'yes',surety:'Demo Surety',bond:'DEMO',date:'2026-12-01',condition:'Demo term',breach:'Demo breach',bondSource:'Certified copy from demo clerk',narrative:'Demo incident',location:'Demo location',dates:'2026 calendar year',losses:'Demo loss',evidenceNotes:'Evidence pending'})");
  assert.equal(run('claimReady()'),true);
  assert.match(run("makeDoc('claim')"),/Certified copies received/);
  run("state.certStatus='requested'");
  assert.equal(run('claimReady()'),true);
  assert.match(run("makeDoc('claim')"),/do not delay timely notice solely to obtain certification/);
});

const completeRequest = "Object.assign(state,{agency:'dearborn',date:'2026-12-01',location:'Demo location',name:'Demo Requester',mail:'123 Demo St, Detroit, MI 48201',contact:'demo@example.com'})";
test('jumping straight to documents cannot export incomplete claim or FOIA', () => {
  const run=portal();
  assert.equal(run("setStep(4,false); exportable('coverage')"),false);
  assert.equal(run("exportable('claim')"),false);
  assert.match(run("previewText('coverage')"),/INCOMPLETE PREVIEW — DO NOT SUBMIT/);
  assert.match(run("renderDocs()"),/id="downloadDoc" disabled/);
  assert.match(run("renderDocs()"),/data-fix="date" data-fix-step="0"/);
  assert.equal(run("exportable('summary')"),true);
});
test('FOIA can be completed early without evidence, coverage or officer ID, but requires review', () => {
  const run=portal();run(completeRequest);
  assert.equal(run("documentGaps('coverage').length"),0);
  assert.equal(run("exportable('coverage')"),false);
  assert.match(run("previewText('coverage')"),/UNREVIEWED PREVIEW/);
  run("reviewedDocs.add('coverage')");
  assert.equal(run("exportable('coverage')"),true);
  assert.equal(run("exportable('claim')"),false);
  assert.equal(run("exportable('incident')"),false);
  assert.match(run("makeDoc('coverage')"),/Officer: Unknown/);
});
test('reviewed packet includes only individually reviewed, complete drafts', () => {
  const run=portal();run(completeRequest);
  run("reviewedDocs.add('coverage'); reviewedDocs.add('claim'); reviewedDocs.add('appeal')");
  assert.equal(run("packetIds().join(',')"),'coverage');
  run("state.name='  '");
  assert.equal(run("packetIds().length"),0);
});
test('recipient must be identified and changes invalidate review for affected document', () => {
  const run=portal();run(completeRequest);
  run("reviewedDocs.add('coverage'); state.coverageTo='not a recipient'; invalidateReviews('coverage')");
  assert.match(run("documentGaps('coverage').map(g=>g.key).join(',')"),/docRecipient/);
  run("state.coverageTo='Verified Office, official@example.com'");
  assert.match(run("makeDoc('coverage')"), /To: Verified Office, official@example.com/);
  assert.equal(run("exportable('coverage')"),false);
  run("reviewedDocs.add('coverage'); invalidateReviews()");
  assert.equal(run("exportable('coverage')"),false);
});
test('unknown agency, whitespace, invalid date and zero selected records are blocked', () => {
  const run=portal();run(completeRequest);
  run("Object.assign(state,{agency:'unknown',name:' ',date:'2026-02-30',records:[],fee:'-1'})");
  const keys=run("documentGaps('coverage').map(g=>g.key).join(' ')");
  for(const k of ['agency','date','name','records','fee','docRecipient'])assert.match(keys,new RegExp(k));
});
test('appeal requires prior request, denial details, grounds and actual recipient', () => {
  const run=portal();run(completeRequest);
  const keys=run("documentGaps('appeal').map(g=>g.key).join(' ')");
  for(const k of ['requestDate','response','appealReason','docRecipient'])assert.match(keys,new RegExp(k));
  run("Object.assign(state,{requestDate:'2026-12-01',response:'Denial received Dec 4; demo grounds',appealReason:'Demo reasons',appealTo:'Head, demo@example.com'})");
  assert.equal(run("documentGaps('appeal').length"),0);
});
test('bond claim requires additional loss/evidence/coverage details but not certified copies', () => {
  const run=portal();run(completeRequest);
  run("Object.assign(state,{status:'blanket',eligibility:'yes',surety:'Demo Surety',bond:'DEMO',condition:'Demo term',breach:'Demo breach',bondSource:'Certified copy from demo clerk',narrative:'Demo facts',claimTo:'Demo Surety, claims@example.com'})");
  const keys=run("documentGaps('claim').map(g=>g.key).join(' ')");
  for(const k of ['dates','losses','evidenceNotes'])assert.match(keys,new RegExp(k));
  run("Object.assign(state,{dates:'2026 calendar year',losses:'Demo loss',evidenceNotes:'Evidence pending',certStatus:'requested'})");
  assert.equal(run("documentGaps('claim').length"),0);
  assert.equal(run("exportable('claim')"),false);
  run("reviewedDocs.add('claim')");
  assert.equal(run("exportable('claim')"),true);
  assert.match(run("makeDoc('claim')"),/Certified copies requested/);
});

test('complaint requires an explicit evidence and loss inventory, including none known', () => {
  const run=portal();run(completeRequest);
  run("Object.assign(state,{narrative:'Demo incident',complaintTo:'Verified office, complaints@example.com'})");
  assert.match(run("documentGaps('complaint').map(g=>g.key).join(' ')"),/evidenceNotes/);
  run("Object.assign(state,{evidenceNotes:'No evidence on hand yet',losses:'No known losses yet'})");
  assert.equal(run("documentGaps('complaint').length"),0);
  run("state.contact='invalid'");
  assert.match(run("documentGaps('complaint').map(g=>g.key).join(' ')"),/contact/);
});
