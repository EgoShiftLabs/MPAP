# Privacy design

MPAP's static application holds case details in page memory. It does not include application analytics, account registration, a server-side database, external case-records APIs, evidence uploads, or automatic submissions.

- By default, refreshing or closing the application clears unsaved entries, and nothing is written to browser storage.
- **Optional autosave on this device.** Users can turn on "Save my progress on this device" in the case sidebar. It is off unless the user turns it on. When it is on, the case entries and current step are saved only in that browser on that device, under the localStorage key `mpap-autosave-v1`. Saved data is not encrypted, is not sent anywhere, and can be read by anyone who uses the same device and browser. Document reviews are not saved. Turning the option off, or choosing "Delete my saved data", removes the saved data from the device. Saved data is checked and cleaned the same way as an imported draft before it is restored.
- The user can deliberately download a JSON case draft and restore it from their device.
- Downloaded JSON and text files are not encrypted. Keep them on trusted devices and do not share unredacted material unnecessarily.
- Do not enter Social Security numbers, full medical records, credentials, or unnecessary sensitive personal information.
- Evidence is inventoried using descriptions, not uploaded.
- External government, surety and attorney links are subject to the recipient's own privacy policies. Hosting providers may separately log ordinary website requests, such as access times, IP addresses or browser information.
- The application is intended to help the individual prepare information, not to maintain a public database of accusations or identify claimants.

Reassess this policy before adding accounts, telemetry, cloud storage, file uploads, third-party integrations, or automated filing.
