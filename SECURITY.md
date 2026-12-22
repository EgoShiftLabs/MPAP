# Security

This version is a static HTML, CSS and JavaScript application with no external dependencies. It does not transmit case data to a backend or use persistent browser storage unless the user turns on optional autosave, which stores entries only in localStorage on that device. User-supplied text is escaped before rendering.

## Report a vulnerability

Do not open public issues containing case data, personal information, security credentials, or an exploit involving real people. Use GitHub's private security reporting feature if enabled; otherwise request a secure contact method from the project maintainer without including sensitive details.

## Review criteria

- Preserve the browser-local data model unless a reviewed feature explicitly changes it.
- Verify generated notices and agency links.
- Escape all user-controlled text before inserting it into HTML.
- Never place credentials, victim information, or hosting secrets in Git.
- Do not publish or submit records on a visitor's behalf without a reviewed, explicit authorization process.

A claimant's downloadable drafts are unencrypted, and an untrusted browser or device can still expose the information entered.
