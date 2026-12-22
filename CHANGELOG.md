# Changelog

## Unreleased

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
