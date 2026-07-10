# Caleb Campus Store

A static website for the Caleb University campus supermarket, built for a final year project. Product listing, category filters, search, and a browser-based cart — no backend or database required.

## Structure

```
school-supermarket/
├── index.html          Homepage
├── products.html        Full catalog with search + category filters
├── cart.html             Cart (reads/writes localStorage)
├── about.html            About the store / project
├── contact.html          Static demo contact form
├── css/style.css         All styling
├── js/
│   ├── main.js            Nav toggle, cart badge
│   ├── cart.js             Cart logic (localStorage)
│   └── products.js         Loads data/products.json, renders product grid
├── data/products.json    Product catalog (edit this to add/remove items)
└── images/                Product photos (add your own; falls back to text tiles if empty)
```

## Running locally

No build step needed. Because `products.json` is loaded with `fetch()`, open it through a local server rather than double-clicking the HTML file:

```bash
# from inside the school-supermarket folder
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Deploying to GitHub Pages

1. Push this folder to a GitHub repository.
2. Go to **Settings → Pages**.
3. Under **Source**, select the `main` branch and `/ (root)`.
4. Save — GitHub will publish at `https://<username>.github.io/<repo-name>/`.

## Security testing with OWASP ZAP

1. Open ZAP → **Automated Scan**.
2. Enter the GitHub Pages URL and run the spider + active scan.
3. Export the findings: **Report → Generate Report** (HTML or PDF).
4. Because this is a static site with no server-side code or forms that submit to a backend, expect findings to mostly be about response headers (e.g. missing `Content-Security-Policy`, `X-Frame-Options`) rather than injection-class vulnerabilities — note this distinction in your report.

## Known vulnerabilities (for coursework demonstration)

Two vulnerabilities were added on purpose so the security-testing report has
real findings to walk through, not just missing headers. Both are contained,
client-side, and clearly marked `VULNERABLE-BY-DESIGN` in the source. **Fix
or remove these before submitting/hosting a version you intend to keep live
long-term** — see the fixes below.

### 1. DOM-based XSS — `js/products.js`, `renderSearchBanner()`
The `q` URL parameter is written into the page with `innerHTML` and no
sanitization.

- **Demo payload:**
  `products.html?q=<img src=x onerror=alert(document.title)>`
- **Why it matters:** anyone who gets a victim to click a crafted link can run
  arbitrary JavaScript in that victim's browser session on your site.
- **Fix:** use `textContent` instead of `innerHTML` so the browser treats the
  input as plain text, not markup:
  ```js
  banner.textContent = 'Showing results related to: ' + q;
  ```

### 2. Information disclosure — `index.html`, top of `<body>`
A leftover HTML comment references a fake staging login (`staging-admin` /
`temp1234`). This mirrors a very common real-world mistake: developers leave
debug notes or credentials in comments, and anyone can read them via
"View Source" — no scanner needed.

- **Fix:** delete the comment. Never leave credentials, even fake/staging
  ones, in committed source — use environment variables or a secrets manager
  for anything real.

### Suggested report structure
State clearly that a static site with no backend has a narrower attack
surface than a dynamic app, so injecting these two issues was a deliberate
choice to produce demonstrable findings for the assignment. Then show:
"vulnerable" scan → exploit walkthrough → code fix → "remediated" rescan.
That before/after pair is generally more convincing than either state alone.

## Notes

- The cart and contact form are demo-only: cart data lives in `localStorage` and the contact form does not send data anywhere (see the inline note on the Contact page).
- To add a product, add an entry to `data/products.json` — the grid renders from that file automatically.
