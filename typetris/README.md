# Typetris

A browser-based competitive typing game where you race an AI opponent by building word combos and sending penalty words to cap out their board.

## How It Works

- **Word Grid:** Both you and the opponent start with 4 rows of 5 words (`INITIAL_ROWS = 4`, `GRID_COLS = 5`). Exceeding 8 rows (`MAX_ROWS = 8`) ends the match.
- **Combos & Attacks:**
  - Type each highlighted target word followed by a space to increment your combo.
  - Press **Enter** to unleash your current combo. Any penalty words above your starting 4 rows are cleared from your own grid first, and the remainder is sent to your opponent's grid.
  - Making a typing mistake automatically triggers your current combo attack and resets the current word.
- **Tug-of-War Indicators:**
  - A vertical bar beside your board shows live danger (red, rising) vs. advantage (green, descending) based on each side's potential cap-out height.
  - A combo differential badge (`X<n>`) displays the current combo surplus or deficit against the opponent.
- **AI Opponent:** Adapts to your speed (`player WPM + 10`, with a `20 WPM` baseline before you start), with a 5% chance to make a mistake and a 10% chance to send an attack on each word.
- **Auto-Pause on Background Tabs:** Switching browser tabs pauses both the AI and WPM timers and excludes hidden time from WPM calculations.

## Running Locally

No build step or dependencies are required.

1. Clone the repository:
   ```bash
   git clone https://github.com/va1orance/typetris.git
   cd typetris
   ```
2. Open `index.html` directly in a browser, or serve the directory with any static HTTP server:
   ```bash
   python3 -m http.server 8000
   ```
   Then visit `http://localhost:8000`.

## Project Structure

- `index.html` — Game markup, Google Fonts (`Press Start 2P`), and strict Content Security Policy meta tag.
- `style.css` — Catppuccin-inspired dark theme, caret/row animations, tug-of-war danger bar, and `prefers-reduced-motion` support.
- `script.js` — `Game` state machine, DOM-safe rendering, AI opponent scheduler, WPM tracker, and visibility-aware pause/resume.
- `.github/workflows/sync-to-homepage.yml` — Automated sync workflow to the homepage repository on pushes to `main`.

## Security

See [SECURITY.md](SECURITY.md) for the security model and vulnerability reporting guidelines.

## License

Project-owned material is licensed under the custom [Typetris License](LICENSE),
adapted from the Open WebUI License. Typetris branding must be retained except
under the exceptions in clause 4, including deployments or distributions with
no more than 50 end users in a rolling 30-day period. See [LICENSE_HISTORY](LICENSE_HISTORY)
for scope and provenance. Third-party material retains its original terms.
