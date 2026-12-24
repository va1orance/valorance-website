# Security Policy

## Supported Versions

Only the latest commit on the `main` branch is actively maintained.

## Security Model

Typetris is a static, client-side web application (`index.html`, `style.css`, `script.js`) with no backend server, user accounts, cookies, or `localStorage` persistence:

- **Content Security Policy (CSP):** `index.html` enforces a strict `<meta http-equiv="Content-Security-Policy">` restricting scripts to `'self'`, styles to `'self'` and Google Fonts, fonts to `fonts.gstatic.com`, and blocking outbound `connect-src`, `base-uri`, and `form-action`.
- **DOM-Safe Rendering:** `script.js` renders all words and typed characters using `textContent` and DOM element nodes (`replaceChildren` / `createElement` / `createTextNode`) with no `innerHTML` usage.
- **CI/CD Hardening:** `.github/workflows/sync-to-homepage.yml` runs with minimal `contents: read` permissions on `GITHUB_TOKEN`, pins `actions/checkout` to a full commit SHA, disables credential persistence on source checkout, and excludes `.github` and `.gitignore` when syncing to the homepage repository.

## Reporting a Vulnerability

If you discover a security issue in this repository or its workflow configuration:

1. **Do not** open a public issue with exploit details.
2. Report it privately via GitHub's private vulnerability reporting (Security Advisories) if enabled, or contact the maintainer directly.
3. Include steps to reproduce, affected files, and potential impact.
