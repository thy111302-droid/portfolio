# THY DINH — Personal Portfolio Website

An editorial digital portfolio built for a Digital Production university assignment, expressing the intersection of **analytical thinking × creative problem-solving**.

## Project Structure

```text
portfolio/
├── index.html        # Semantic HTML5 structure across 6 editorial sections + project overlay
├── style.css         # Responsive CSS3 editorial grid, typography, variables, and reduced-motion rules
├── script.js         # Vanilla JavaScript interactions (navigation, plate mode, project overlay, timeline, skills matrix)
├── assets/
│   └── emblem.svg    # Original geometric SVG emblem / favicon
└── README.md         # Documentation and editing guide
```

## How to Run Locally

1. Open the project folder in VS Code.
2. **Option A (VS Code Live Server):** Right-click `index.html` and select **Open with Live Server**.
3. **Option B (Python local server):** Run in your terminal:
   ```bash
   python3 -m http.server 8080
   ```
   Then open `http://localhost:8080` in your browser.
4. **Option C (Direct open):** Double-click `index.html` to open it directly in your browser (all assets and scripts are self-contained with zero external dependencies).

## Editable Placeholders & Customization

### 1. Contact Placeholders (`index.html`)
Search for `EDITABLE PLACEHOLDER` in `index.html` under `#contact`:
- Replace `mailto:your.email@example.com` and `[your.email@example.com]` with your real email address.
- Replace `https://www.linkedin.com/in/your-profile` and `[linkedin.com/in/your-profile]` with your real LinkedIn URL.

### 2. Experience Dates (`index.html`)
Search for `[EDIT YEAR — PRESENT]` and `[3 MONTHS · EDIT DATES]` under `#experience` to fill in your exact study and internship years/months.

### 3. Colors & Typography (`style.css`)
All colors are defined in `:root` at the top of `style.css`:
- `--bg-page`: `#f7f5f0` (warm editorial paper)
- `--bg-surface`: `#efece4` (soft stone surface)
- `--ink-primary`: `#17161d` (primary ink)
- `--accent`: `#3b349c` (editorial cobalt-indigo accent)

## Implemented Interactions

1. **Dual Navigation (`Editorial Scroll` & `Focused Plates`)**: Sticky navigation bar, active section indicator via `IntersectionObserver`, floating right-hand index rail, mobile drawer toggle, and optional plate-by-plate viewing mode.
2. **Interactive Hero Lens Diagram**: Click `01 Question`, `02 Uncover`, or `03 Create` nodes to inspect Thy Dinh's problem-solving method, with subtle pointer-reactive concentric orbits.
3. **Selected Projects Showcase & Overlay**: Custom geometric SVG diagrams for each project; clicking opens an accessible overlay (`Esc`, `←` / `→` arrows, backdrop click, and focus return).
4. **Interactive Experience Timeline**: Tabbed timeline switching between SRH University and WURP, Berlin.
5. **Interactive 4-Category Skills Matrix**: Switch between *Research & Analysis*, *Digital & AI Tools*, *Communication*, and *Digital Productivity* and click individual skills to inspect them.
