# Security Policy

## Scope

This repository (`va1orance/valorance-website`) hosts static HTML, CSS, JavaScript, and media assets for [valorance.net](https://valorance.net) via GitHub Pages. It does not run server-side application code or store user accounts.

## Security Controls

- **Content Security Policy (CSP):** Site pages define strict `<meta http-equiv="Content-Security-Policy">` directives (`default-src 'none'`, `script-src 'self'`, `base-uri 'self'`/`'none'`, `form-action 'none'`, `object-src 'none'`) and `<meta name="referrer" content="no-referrer">`.
- **No external runtime scripts:** No third-party CDN scripts, analytics trackers, or ad networks are loaded.
- **Safe DOM rendering:** Dynamic UI updates use `textContent` and DOM element APIs (`createElement`, `replaceChildren`) rather than interpolating untrusted input into `innerHTML`.
- **External link isolation:** External links opened in new tabs (`target="_blank"`) include `rel="noopener noreferrer"`.
- **Client-side API key handling (`/learneth/demo/`):** Optional user-supplied OpenAI-compatible API keys in the Learneth web demo are kept strictly in browser memory for the active session and are never persisted to `localStorage`, cookies, or URLs.

## Reporting a Vulnerability

If you discover a security issue (such as a cross-site scripting vector, CSP bypass, open redirect, or leaked credential) on `valorance.net`:

1. **Do not** open a public GitHub issue with exploit details.
2. Report privately via [GitHub Security Advisories](https://github.com/va1orance/valorance-website/security/advisories/new) on this repository.
3. Include the affected page URL or file path, reproduction steps, and potential impact.

Reports will be reviewed and addressed promptly once verified.
