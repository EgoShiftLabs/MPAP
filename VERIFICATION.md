# MPAP agency information: verification checklist

Agency contacts, appeal addressees, claims routes and certified-copy notes shown in the Agency directory live in `dist/app.js` (`agencies`, `agencyVerification`, `certifiedCopyNotes`, `claimsRoutes`). Each directory entry records a source link, a verification date and a status:

- **Confirmed**: read on the linked authoritative source on the verification date. Shown to users as "Verified on <date>".
- **Not verified**: could not be confirmed from an authoritative source. Shown to users as "Not verified — confirm before sending".

No public source found shows that individual officers, deputies or troopers at any listed agency carry an individual surety bond. Bond-record entries therefore stay "Not verified" until an agency response establishes otherwise.

## Schedule

Re-check every 6 months (next due **22 Jun 2027**) and whenever an agency reports a change. Git history is the audit trail.

## Checklist for each re-check

1. Run `node tools/check-links.cjs`. It needs no installed packages.
   - `OK`: the page loaded.
   - `MANUAL`: the site blocked or refused the automated request (for example 403). This is not proof the page is gone; open it in a browser.
   - `FAIL`: the page returned an error such as 404. Open it in a browser and find the replacement on the agency's official site.
2. Open each source below and confirm the address, email, phone and procedure still match the portal.
3. Update the entry, its status and `VERIFIED_ON` in `dist/app.js`. Never mark an item Confirmed without reading its source.
4. Record conflicts in the list below instead of guessing.
5. Run `npm test` and commit with a note of what changed.

## Adding agencies statewide

Add agencies a few at a time, starting with the largest departments, and only with verified official sources. Agencies without verified contacts keep the generic "Other Michigan city or township police" and "Other Michigan county sheriff" options, which tell users to find the FOIA coordinator themselves. Do not pre-fill unverified contacts.

## Known open items and conflicts (as of 22 Dec 2026)

- Current officer, deputy or trooper bond status and the office that keeps bond records: not established for any of the five agencies. Detroit Charter §7.5-206 (Corporation Counsel keeps a registry of bonds) is a lead only.
- Dearborn Heights phone: the City FOIA page lists 313-277-7407 for public-safety requests; the Records Bureau page lists 313-277-7471. The portal labels 7471 as the Records Bureau Supervisor line until the City settles it.
- Dearborn Heights claims recipient: not found.
- Wayne County: no dedicated Sheriff misconduct complaint office found. Whether Risk Management - Claims Division accepts police-misconduct or bond claims is not established; it is published for damage claims.
- Certified-copy procedures: published by Dearborn and Wayne County. Detroit, Dearborn Heights and MSP publish none; the portal relies on MCL 15.233(6). Their fees are not verified.
- Detroit CY2025 risk report insurance schedule did not extract as text; its line items are unverified.

## Link check result, 22 Dec 2026

`node tools/check-links.cjs`: 56 URLs, 50 OK, 6 need manual review, 0 failed.

- The 6 manual items are all detroitmi.gov pages, which return 403 to automated requests. They were read during the Phase 2 review through a web fetch tool.
- The 42 USC 1983 link (`uscode.house.gov/view.xhtml?req=granuleid:USC-prelim-title42-section1983`) returned 404 and was replaced with the official GovInfo link `https://www.govinfo.gov/link/uscode/42/1983`.

## Agency entries

### Detroit Police Department

| Item | Detail shown in portal | Status | Source | Verified on |
|---|---|---|---|---|
| Coverage / bond records FOIA | City of Detroit Law Department, FOIA Division, 2 Woodward Ave, Suite 500, Detroit, MI 48226 / FOIA@detroitmi.gov | Confirmed | <https://detroitmi.gov/departments/law-department/submit-foia-request/non-police-freedom-information-act-request> | 2026-12-22 |
| Police incident records FOIA | DPDFOIA@detroitmi.gov | Confirmed | <https://detroitmi.gov/departments/law-department/submit-foia-request/police-freedom-information-act-request> | 2026-12-22 |
| Misconduct complaint | Office of the Chief Investigator, 900 Merrill, Detroit, MI 48203 | Confirmed | <https://detroitmi.gov/government/boards/board-police-commissioners/office-chief-investigator-police-complaints> | 2026-12-22 |
| City claims (general/liability claims route, not a bond-claim recipient) | Law Department Claims, 2 Woodward Ave, Suite 500, Detroit, MI 48226, 313-224-4550 option 3 | Confirmed | <https://detroitmi.gov/departments/law-department/law-claims-information> | 2026-12-22 |
| FOIA appeal | Corporation Counsel or Deputy Corporation Counsel, City of Detroit Law Department, 2 Woodward Avenue, Suite 500, Detroit, MI 48226 | Confirmed | <https://detroitmi.gov/Portals/0/docs/Law/City%20of%20Detroit%20FOIA%20Guidelines%2012.2%20updates.pdf> | 2026-12-22 |
| Certified copies | No City certified-copy procedure found. MCL 15.233(6) requires the custodian to furnish a certified copy on written request. | Not verified | <https://www.legislature.mi.gov/Laws/MCL?objectName=mcl-15-233> | 2026-12-22 |
| Officer bond records and custodian | No police-officer bond found in the City risk reports. Which office keeps any bond records is not established. | Not verified | <https://detroitmi.gov/sites/detroitmi.localhost/files/2025-11/RM%20Annual%20Report%202025%20FINAL.pdf> | 2026-12-22 |

### Dearborn Police Department

| Item | Detail shown in portal | Status | Source | Verified on |
|---|---|---|---|---|
| Coverage / bond records FOIA | City of Dearborn Department of Law, FOIA Coordinator, 16901 Michigan Avenue, Suite 14, Dearborn, MI 48126 / FOIA@dearborn.gov | Confirmed | <https://www.dearborn.gov/index.php/government/government-transparency/freedom-information-act-foia> | 2026-12-22 |
| Police incident records FOIA | Police FOIA Unit, 16099 Michigan Avenue, Dearborn, MI / Police-FOIA@dearborn.gov | Confirmed | <https://dearborn.gov/index.php/government/police-fire/police-reports-records> | 2026-12-22 |
| Misconduct complaint | Citizen Complaint Form, Police-Complaints@dearborn.gov or at the police station | Confirmed | <https://dearborn.gov/Police> | 2026-12-22 |
| City claims (general/liability claims route, not a bond-claim recipient) | Department of Law, Claims, 16901 Michigan Avenue, Suite 14, Dearborn, MI 48126 / rfawaz@dearborn.gov | Confirmed | <https://dearborn.gov/index.php/resources/file-claim> | 2026-12-22 |
| FOIA appeal | City Council and Corporation Counsel; no separate appeal mailing address is published | Confirmed | <https://dearborn.gov/sites/default/files/2026-02/Dearborn%20FOIA%20Filing%20Procedures%20and%20Guidelines_02132026.pdf> | 2026-12-22 |
| Certified copies | Certified copy on written request to the FOIA Coordinator, at no additional cost | Confirmed | <https://dearborn.gov/sites/default/files/2026-02/Dearborn%20FOIA%20Filing%20Procedures%20and%20Guidelines_02132026.pdf> | 2026-12-22 |
| Officer bond records | FY2026 report describes self-insured retention and excess liability coverage. No officer bond found. | Not verified | <https://dearborn.gov/sites/default/files/2026-12/1.%20FY2026%20City%20of%20Dearborn%20ACFR.pdf> | 2026-12-22 |

### Dearborn Heights Police Department

| Item | Detail shown in portal | Status | Source | Verified on |
|---|---|---|---|---|
| Coverage / bond records FOIA | City FOIA Coordinator, Mayor’s Office, 6045 Fenton, Dearborn Heights, MI 48127 / FOIA@dearbornheightsmi.gov | Confirmed | <https://www.dearbornheightsmi.gov/383/Freedom-of-Information-Act-FOIA> | 2026-12-22 |
| Police incident records | Records Bureau, 25637 Michigan Avenue, Dearborn Heights, MI 48125 / records@dearbornheightsmi.gov / 313-277-7471 (Records Bureau Supervisor line). The City FOIA page lists 313-277-7407 for public-safety requests. | Confirmed | <https://dearbornheightsmi.gov/335/Records-Bureau> | 2026-12-22 |
| Misconduct complaint | Office of the Chief of Police, 25637 Michigan Avenue, Dearborn Heights, MI 48125 | Confirmed | <https://www.dearbornheightsmi.gov/319/Chiefs-Office> | 2026-12-22 |
| FOIA appeal | Office of the Mayor; confirm the mailing address from the denial notice or City Hall | Confirmed | <https://www.dearbornheightsmi.gov/383/Freedom-of-Information-Act-FOIA> | 2026-12-22 |
| City claims recipient | No City claims recipient or claims form found. Ask City Hall (313-791-3400) to identify the claims administrator. | Not verified | <https://www.dearbornheightsmi.gov/142/Contact-Dearborn-Heights> | 2026-12-22 |
| Certified copies | No City certified-copy procedure found. MCL 15.233(6) requires the custodian to furnish a certified copy on written request. | Not verified | <https://www.legislature.mi.gov/Laws/MCL?objectName=mcl-15-233> | 2026-12-22 |
| Officer bond records | FY2025 report describes participation in the MMRMA liability pool. No officer bond found. | Not verified | <https://dearbornheightsmi.gov/DocumentCenter/View/5286/Fiscal-Year-2024-2025-Audit-PDF> | 2026-12-22 |

### Wayne County Sheriff’s Office

| Item | Detail shown in portal | Status | Source | Verified on |
|---|---|---|---|---|
| County coverage / bond records FOIA | Wayne County FOIA Coordinator, 500 Griswold, 31st Floor, Detroit, MI 48226 / foiarequests@waynecountymi.gov | Confirmed | <https://www.waynecountymi.gov/Services/Records/FOIA-Request-Form-General> | 2026-12-22 |
| Sheriff incident records FOIA | Sheriff’s FOIA Coordinator, 5301 Russell Street, Detroit, MI 48211 / cgolson@waynecountymi.gov | Confirmed | <https://sheriffconnect.com/freedom-of-information-act-foia-requests/> | 2026-12-22 |
| FOIA appeal | Wayne County FOIA Appellate Officer, Guardian Building, 500 Griswold – 31st Floor, Detroit, MI 48226 | Confirmed | <https://www.waynecountymi.gov/files/assets/mainsite/v/1/clerk/documents/records/procedures_and_guidelines_and_detailed_cost_itemization.pdf> | 2026-12-22 |
| Certified copies | Certification of a public record on written request, at no additional cost | Confirmed | <https://www.waynecountymi.gov/files/assets/mainsite/v/1/clerk/documents/records/procedures_and_guidelines_and_detailed_cost_itemization.pdf> | 2026-12-22 |
| County claims (general/liability claims route, not a bond-claim recipient) | Wayne County Risk Management - Claims Division, 500 Griswold, 20th Floor, Detroit, MI 48226, 313-224-7766. Published for damage claims; whether it takes police-misconduct claims is not established. | Confirmed | <https://www.waynecountymi.gov/Government/Departments/Public-Services/Roads/File-a-Damage-Claim> | 2026-12-22 |
| Misconduct complaint recipient | No dedicated Sheriff complaint office found. 5301 Russell Street is the Sheriff’s administration address. | Not verified | <https://sheriffconnect.com/contact-us/> | 2026-12-22 |
| Sheriff or deputy bond records | MCL 51.68 and 51.70 leave blanket or individual bonds to the county board. Which option Wayne County chose is not established. | Not verified | <https://www.legislature.mi.gov/Laws/MCL?objectName=mcl-51-68> | 2026-12-22 |

### Michigan State Police

| Item | Detail shown in portal | Status | Source | Verified on |
|---|---|---|---|---|
| Records FOIA | Records Resource Section, P.O. Box 30634, Lansing, MI 48909 / MSPRecords@Michigan.gov | Confirmed | <https://www.michigan.gov/msp/services/foia> | 2026-12-22 |
| FOIA appeal | Written appeals may go to MSPRecords@michigan.gov or the Records Resource Section, P.O. Box 30634, Lansing, MI 48909, and are forwarded to the Director | Confirmed | <https://www.michigan.gov/msp/services/foia/written-public-summary-of-the-departments-freedom-of-information-act-foia-procedures-and-guidelines> | 2026-12-22 |
| Misconduct complaint | Professional Standards Section, P.O. Box 30634, 7150 Harris Drive, Dimondale, MI 48821 / MSPIA@Michigan.gov | Confirmed | <https://www.michigan.gov/msp/about-msp/contact/internal-affairs/complaints-about-employee-misconduct> | 2026-12-22 |
| State claims under $1,000 (general/liability claims route, not a bond-claim recipient) | State Administrative Board, PO Box 30026, Lansing, MI 48909-7526 / DTMB-StateAdBoard@michigan.gov. Form DTMB-1104 must be notarized. | Confirmed | <https://www.michigan.gov/dtmb/policies/state-ad-board/claims-against-the-state-of-michigan> | 2026-12-22 |
| State claims of $1,000 or more (general/liability claims route, not a bond-claim recipient) | Clerk of the Michigan Court of Claims | Confirmed | <https://www.legislature.mi.gov/Laws/MCL?objectName=mcl-600-6431> | 2026-12-22 |
| Certified copies | No MSP certified-copy procedure found. MCL 15.233(6) requires the custodian to furnish a certified copy on written request. | Not verified | <https://www.legislature.mi.gov/Laws/MCL?objectName=mcl-15-233> | 2026-12-22 |
| Trooper bond records | The State is self-insured for most general liability. Whether any trooper is bonded is not established. | Not verified | <https://www.michigan.gov/budget/-/media/Project/Websites/budget/Archive/Annual-Comprehensive-Financial-Report/ACFR-FY2024.pdf> | 2026-12-22 |

### Other Michigan city or township police

| Item | Detail shown in portal | Status | Source | Verified on |
|---|---|---|---|---|
| Agency contacts | Find and confirm the FOIA coordinator on the municipality’s official website. | Not verified | — | 2026-12-22 |

### Other Michigan county sheriff

| Item | Detail shown in portal | Status | Source | Verified on |
|---|---|---|---|---|
| Agency contacts | Find and confirm the county FOIA coordinator or clerk on the county’s official website. | Not verified | — | 2026-12-22 |
