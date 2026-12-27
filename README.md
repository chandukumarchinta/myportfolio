# CHINTA HEMA CHANDU KUMAR — Portfolio

A fast, dynamic, accessible personal portfolio built with **plain HTML, CSS, and vanilla JavaScript** (no build step, GitHub Pages ready). All content lives in **`data/portfolio.json`**.

---

## `data/portfolio.json` Schema

Edit **`data/portfolio.json`** alone to update every section on the site:

| Key | Type | Notes |
| --- | --- | --- |
| `meta` | object | `{ title, description, lastUpdated }` |
| `identity` | object | `{ fullName, initials, targetRole, rotatingRoles[], valueProposition, openToOpportunities, availabilityText, location, locationShort, photo, photoAlt, resumePdf, highlights[] }` |
| `contact` | object | `{ email, phone, github, githubUsername, linkedin, formspreeEndpoint, otherLinks[] }` |
| `about` | object | `{ summary, problemSolving, technicalInterests, careerAspiration, practicalExperience }` |
| `skills` | array | `[{ code, category, description, items[] }]` — displayed as categorized cards/chips (no fake percentages) |
| `projects` | array | `[{ id, title, domain, problem, solution, features[], stack[], evaluation, contribution, limitations, screenshot, liveDemoUrl, githubUrl, codeSnippetLabel, codeSnippet }]` |
| `capstone` | object | `{ name, targetUsers, problem, solution, architecture[], stack[], deployment, evaluation, contribution, limitations, liveUrl, githubUrl, demoVideoUrl }` |
| `training` | array | `[{ step, period, title, organization, type, details[] }]` — internship/training timeline (never presented as employment) |
| `education` | array | `[{ degree, institution, period, score }]` |
| `certifications` | array | `[{ title, issuer, year, credentialUrl }]` |
| `achievements` | array | Optional — hidden automatically if empty (`[]`) |
| `blog` | array | Optional — hidden automatically if empty (`[]`) |

> **Empty sections / fields**: Leave `blog`, `achievements`, `liveDemoUrl`, `credentialUrl`, or `resumePdf` empty (`[]` or `""`) and the UI hides those elements gracefully.

---

## Adding Your Résumé PDF or Project Screenshots

1. **Résumé PDF**: Place your PDF at `assets/resume.pdf` and set `"resumePdf": "./assets/resume.pdf"` in `data/portfolio.json`. *(Until then, the "Download Résumé" buttons open the print-ready Save-as-PDF dialog.)*
2. **Project screenshots**: Save images inside `assets/` (e.g. `assets/project1.png`) and set `"screenshot": "./assets/project1.png"` on that project in `data/portfolio.json`.
3. **Profile photo**: Already saved at `assets/photo.jpg`.
4. **Optional Formspree contact form**: Paste your Formspree endpoint into `"formspreeEndpoint"` in `data/portfolio.json`. When empty, the form falls back to a pre-filled `mailto:` link.

---

## Run Locally (Important!)

Double-clicking `index.html` will **not** load `data/portfolio.json` because browsers block `fetch()` on `file://` URLs. Use a local HTTP server:

- **Python**:
  ```bash
  cd "C:\Users\Chandu\OneDrive\Desktop\My portfolio"
  python -m http.server 8000
  ```
  Then open **http://localhost:8000/**.
- **VS Code**: Install the **Live Server** extension, right-click `index.html` → **Open with Live Server**.

---

## Deploy Free on GitHub Pages

1. Create a public GitHub repository named `chandukumarchinta.github.io` (or any repo name — all paths are relative).
2. Upload all files keeping this exact structure:
   - `index.html`
   - `css/style.css`
   - `js/main.js`
   - `data/portfolio.json`
   - `assets/photo.jpg` (and optional `assets/resume.pdf`, screenshots)
   - `.nojekyll`
   - `README.md`
3. In the repo: **Settings → Pages → Build and deployment → Source: Deploy from a branch → `main` / `/ (root)` → Save**.
4. Wait 1–3 minutes, then open your live URL and test navigation, dark/light toggle, filters, modal (`Esc`), contact form, and mobile layout.

---

## Updating Later

Just edit `data/portfolio.json`, commit to `main`, and GitHub Pages updates automatically.
