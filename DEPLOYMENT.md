# Deployment guide

MPAP is a buildless static site. Deploy the files in `dist/` to an ordinary HTTPS static host. No secrets, environment variables, database or build command are required.

## Cloudflare Pages

1. Connect the GitHub repository to a new Pages project.
2. Select the `main` branch.
3. Framework preset: None.
4. Build command: leave blank (or use `true` if the host requires a command).
5. Build output directory: `dist`.
6. Preview the resulting site and review HTTPS, privacy, legal language and accessibility before sharing it publicly.

A GitHub Actions test workflow validates JavaScript syntax and the portal's core draft-generation behavior when Actions is enabled; it does not make the application public on a new host.

The existing private ChatGPT Site is independent of GitHub. Do not assume pushes to MPAP update that preview. No private hosting manifest or project credentials are included.

## Release checklist

1. Update and review `package.json` version and `CHANGELOG.md`.
2. Run `npm test`; manually test the agency selection, documents, downloads/import and mobile layout.
3. Review the legal references and templates.
4. Create a Git tag and GitHub Release matching the version.
5. Deploy deliberately to the approved host and verify the deployed URL.
