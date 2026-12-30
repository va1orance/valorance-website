# valorance.net

Static portfolio and project showcase hosted on GitHub Pages at [valorance.net](https://valorance.net) (`CNAME`).

## Projects

| Path | Project | Description |
| --- | --- | --- |
| `/` | **Valorance Homepage** | Main portfolio hub (`index.html`, `style.css`, `script.js`, `theme-init.js`) with scroll-driven liquid SVG logo, dynamic pointer lighting, and light/dark theme persistence. |
| `/islandbridge/` | **IslandBridge** | Live upload history for Android, including sample captures and a [source build guide](https://github.com/va1orance/islandbridge). |
| `/orbit/` | **Orbit 3.1** | Product page for Orbit — Mobile Agent OS for Android (`orbit/index.html`, `orbit/orbit.css`, `orbit/orbit.js`, `orbit/theme-init.js`), featuring Snapdragon 8 Gen 3 Hexagon HTP NPU & Adreno OpenCL benchmarks, interactive preview stage, and v3.1 architecture details. Source: [va1orance/orbit](https://github.com/va1orance/orbit). |
| `/macrolift/` | **MacroLift** | Landing page and interactive screenshot showcase for the open-source campus dining, nutrition, and workout Android app (`macrolift/index.html`, `macrolift/styles.css`, `macrolift/assets/site.js`). Source: [va1orance/macrolift](https://github.com/va1orance/macrolift). |
| `/learneth/` | **Learneth** | Open-source active learning workspace showcase and live interactive web demo (`learneth/index.html`, `learneth/demo/index.html`). Source: [va1orance/learneth-website](https://github.com/va1orance/learneth-website). |
| `/night/` | **Night** | Ergonomic thumb-alpha keyboard layout documentation. Source: [luminespire/night-source](https://github.com/luminespire/night-source). |
| `/typetris/` | **Typetris** | Keyboard-first typing arcade game inspired by Tetris (`typetris/index.html`, `typetris/script.js`, `typetris/style.css`). |
| `/doro-doro/` | **ドロドロ (Doro-Doro)** | Architectural Pomodoro timer with cutecore telemetry, live canvas visualizers, and generative Web Audio soundtrack (`doro-doro/index.html`, `doro-doro/assets/`). |

## Architecture & Conventions

- **Zero build step required for deployment:** All pages are self-contained static HTML, CSS, and JavaScript served directly by GitHub Pages (`.nojekyll`).
- **No third-party CDN runtime dependencies:** Fonts, scripts, and assets are served from `'self'`.
- **Content Security Policy:** Pages declare strict `<meta http-equiv="Content-Security-Policy">` policies and `<meta name="referrer" content="no-referrer">`.
- **Accessibility & Battery:** Respects `prefers-reduced-motion: reduce`, pauses `requestAnimationFrame` loops when `document.hidden` is true (or off-screen), and applies theme preferences before first paint.

## Local Preview

Serve the site locally using Python's built-in HTTP server:

```sh
python3 -m http.server 8000
```

Or use the included development preview server (see `PREVIEW.md` for Playwright verification scripts under `tools/`):

```sh
python3 tools/preview_server.py --port 8787
```

## Security

See [SECURITY.md](SECURITY.md) for security controls and vulnerability reporting.
