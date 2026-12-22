# MPAP — Michigan Police Accountability Portal

An independent Michigan public-service toolkit to help people document alleged police misconduct, request official records, identify available bond or liability coverage, and prepare drafts for review and submission.

## What the portal does

- A guided five-step case builder: incident and agency, records, evidence and losses, bond and coverage, then documents.
- Agency-specific routing for Detroit Police, Dearborn Police, Dearborn Heights Police, Wayne County Sheriff's Office, Michigan State Police, and a general path for other Michigan agencies.
- Drafts for certified bond/coverage FOIA, incident FOIA, certified-copy follow-up, FOIA denial appeal, preservation, misconduct complaints, coverage inquiries, official bond claim notices, and case summaries.
- Certified copies are requested by default under MCL 15.233(6). Track certification status, custodian, date and missing documents separately from coverage; request a certificate of nonexistence where applicable. No comprehensive public officer-bond lookup has been verified for the covered agencies.
- A bond-claim draft requires the user to identify actual bond coverage, enter the relevant bond terms and alleged breach, and confirm claimant eligibility. The portal does not independently verify coverage or legal standing.
- Document-specific readiness checks identify missing information and link directly to the relevant earlier field. Copy, print and document downloads require an individual review; the reviewed packet excludes incomplete or unreviewed letters. FOIA and preservation can be prepared before establishing bond coverage.
- Download and restore a private case draft without accounts or a central case database; reviews expire when the relevant information changes or a draft is restored.

The portal does not submit filings, make legal determinations, calculate limitation periods, or promise recovery. Not every officer has a personal surety bond. Please review the legal references in [LEGAL.md](LEGAL.md), and consult qualified Michigan counsel when needed.

## Run locally

No build system, framework, or third-party package is required.

```sh
python3 -m http.server 8080 --directory dist
```

Open http://localhost:8080. The portal works through a standard static web host.

## Test

Node.js 20+:

```sh
npm test
```

## Deployment

Public portal: https://egoshiftlabs.github.io/MPAP/ (opens the app in `dist/`).

Publish **dist/** on a static host; see [DEPLOYMENT.md](DEPLOYMENT.md). The public repository and the existing private ChatGPT Site are separate. No proprietary hosting metadata or credentials are included.

## Privacy and security

The application keeps case details in browser page memory and generates draft downloads on the visitor's device. Nothing is automatically transmitted to agencies. Reloading or closing the page loses unsaved data unless the user turns on optional saving on this device, which keeps entries only in that browser (see PRIVACY.md). Draft exports are unencrypted and should be handled securely. Evidence files are not uploaded.

See [PRIVACY.md](PRIVACY.md) and [SECURITY.md](SECURITY.md).

## Release

Initial version: **1.0.0**. See [CHANGELOG.md](CHANGELOG.md).

## Roadmap

- Obtain independent Michigan civil rights attorney review of legal templates and language before a broad public launch.
- Expand verified agency coverage statewide, prioritizing counties and municipalities with accessible public-records contacts.
- Add independently reviewed instructions for fee disputes and expand FOIA appeal guidance, agency-specific claim processes, and evidence retention questions.
- Improve accessibility, mobile testing and export formats.
- Establish an update and verification schedule for statutory and agency links.
- Evaluate optional secure case storage only after a privacy, security, and legal review.

MPAP is an independent resource and is not a government office or law firm.
