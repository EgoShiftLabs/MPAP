# Changelog

## Unreleased

Phase 2 (owner approved all Phase 2 recommendations):

- Added verification details to the Agency directory. Each contact, appeal addressee, claims route and certified-copy note shows a source link and either "Verified on 22 Dec 2026" or "Not verified — confirm before sending". Bond-record status stays not verified for every agency.
- Described each agency's coverage from its published reports (Treasurer Bond and general liability, self-insured retention with excess coverage, MMRMA pool, state self-insurance) and kept the statement that no individual officer bond has been established.
- Added FOIA appeal addressees for Detroit (Corporation Counsel or Deputy Corporation Counsel), Wayne County (FOIA Appellate Officer) and MSP (Records Resource Section, forwarded to the Director), and showed appeal, claims and certified-copy details in each directory card.
- Added certified-copy notes: Dearborn and Wayne County provide certified copies on written request at no additional cost; Detroit, Dearborn Heights and MSP rely on the written-request right in MCL 15.233(6). The notes appear in the records step and the directory.
- Added claims routes for Wayne County (Risk Management - Claims Division) and the State (State Administrative Board under $1,000; Court of Claims clerk for $1,000 or more), labelled as general/liability claims routes, not bond-claim recipients. The Dearborn Heights claims recipient is marked not verified.
- Changed the Detroit Office of the Chief Investigator address to the official wording, 900 Merrill, Detroit, MI 48203. Labelled the Dearborn Heights 313-277-7471 number as the Records Bureau Supervisor line.
- Removed the "NEEDS ATTORNEY REVIEW" marker from the notice-periods section after the owner's legal review.
- Noted that MSP's online Records Request Portal requires a MILogin account.
- Shortened the mobile layout: compact header and progress card, collapsible save tools and guidance on phones, and collapsible Agency directory and Legal resources cards on phones. Desktop layout is unchanged.
- Fixed printing so collapsed cards and sections print their full content.
- Replaced the broken 42 USC 1983 link (uscode.house.gov returned 404) with the official GovInfo link.
- Added VERIFICATION.md (re-check checklist, sources, dates and open conflicts), tools/check-links.cjs (no dependencies) and regression tests in tests/phase2.test.cjs.

Second audit pass (owner approved implementing all suggestions):

- Added optional autosave on this device. It is off unless the user turns it on, stores entries and the current step only in localStorage (`mpap-autosave-v1`), warns that saved data is not encrypted, and has a "Delete my saved data" button. After a reload, entries return but document reviews do not. Restored data is sanitized like an imported draft. The privacy dialog, PRIVACY.md, README and SECURITY.md describe it.
- Added a "Notice periods" section to Legal resources, marked "NOTICE PERIODS — NEEDS ATTORNEY REVIEW", summarizing MCL 600.6431, MCL 691.1404, MCL 691.1406 and Detroit's statement on pre-suit notice, with links to the sources. It does not calculate deadlines.
- A bond claim now requires the user to record where the bond information came from, and shows that the portal does not verify coverage. FOIA documents are not affected.
- Added FOIA appeal guidance: Dearborn (City Council and Corporation Counsel), Dearborn Heights (Office of the Mayor), MSP (head of the department), and neutral "head of the public body" wording for Detroit, Wayne County and other agencies.
- Added the Wayne County complaint recipient: Wayne County Sheriff's Office, Wayne County Criminal Justice Center, 5301 Russell Street, Detroit, MI 48211.
- Editing a field now clears only the reviews of documents that use that field. Recipient edits clear only that document's review. Certification custodian, date and notes, and the claim reference, appear only in the private summary and no longer clear submission-document reviews.
- Downloaded text files end with a newline. FOIA letters ask for the response by email if an email address is given, otherwise by first-class mail (MCL 15.235(10)).
- Added fee guidance ($20 indigency reduction and the $50 deposit threshold, MCL 15.234) and a note that requests sent by email or fax are received 1 business day after sending (MCL 15.235(1)).
- The Dearborn coverage inquiry keeps the city claims recipient after a surety is entered.
- Added a note on the certified-copy follow-up about which office handles certification.
- Clearing a recipient field restores the portal's default recipient.
- Reduced the coverage record choices from 8 to 5. Selections in older drafts are mapped to the new choices.
- The agency-change warning now says a previously entered surety or bond name may belong to the old agency.
- Added regression tests for these changes and for autosave.

- Audit fixes: accept the portal's own default recipients (Detroit defaults were rejected because the check required a street number of two or more digits), and accept single-digit street numbers.
- Added published Detroit FOIA email addresses, the Detroit Office of the Chief Investigator complaint recipient, the MSP Professional Standards complaint recipient, and the Wayne County Sheriff FOIA email.
- Moved the bond eligibility question below the bond condition and breach fields, and explained that changing bond details resets it.
- Flagged future incident dates; removed unused officer role and incident category fields.
- Added letter dates and readable dates to generated documents; plain-language labels in the case summary; noted that claim bond details are claimant-supplied and unverified.
- Made the document preview keyboard focusable; shortened the mobile layout after starting a case; slightly larger small text.
- Added a Content-Security-Policy meta tag and an inline icon; added regression tests.

- Added targeted document readiness checklists, verified recipient fields, per-document review and guarded copy, print and download actions.
- Reworked document selection, direct missing-field navigation, return-to-document path and reviewed-only packet; preserve early FOIA access and private draft export.
- GitHub Pages root opens the actual case builder instead of a rendered README.
- Added unsaved-case warning and invalidation of document reviews on data changes or import.

- Require certified copies by default in coverage FOIA drafts; add certification tracking, complete executed bond records, certified-copy follow-up, nonexistence certificate requests, and denial appeal drafts.
- Add official certification, evidence and custodian resources and issuer verification guidance.

- Added verified Dearborn and Dearborn Heights police/municipal records contacts, complaint procedures, and claims routing.
- Added Dearborn's municipal claims form link and marked Dearborn Heights financial claim routing as requiring confirmation.
- Added jurisdiction-specific complaint and coverage inquiry drafts and tests.

## v1.0.0 — 2026-12-22

Initial portal:

- Five-step Michigan incident, records, evidence, bond and documents workflow.
- Agency-specific records routing and legal reference directory.
- Seven document types with a conditional official bond claim draft.
- Browser-local drafting, text downloads, JSON export/import, and print support.
- Responsive static interface.
- Project privacy, security, deployment and legal-reference documentation.
- Dependency-free source checks and draft-generation regression tests.

Known limitations: statewide agency contacts are not exhaustive, claim eligibility is not independently verified, templates require legal review, and the portal does not file claims, upload evidence or calculate legal deadlines.
