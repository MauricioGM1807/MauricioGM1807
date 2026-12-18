# Template Usage & Configuration Guide

Automated GitHub Actions workflow that generates dynamic profile SVGs (`Living Identity`, `Solar System`, repository preview cards, `Contribution Snake`, and HUD components) from real GitHub API data with zero external servers. All generated assets are published exclusively to the `output` branch.

**Original author:** Mauricio Gómez ([@MauricioGM1807](https://github.com/MauricioGM1807)) · MIT License

---

## 1. Architecture

```text
.github/
├── TEMPLATE_GUIDE.md          # Usage and configuration guide
├── scripts/
│   └── generate-cards.mjs     # Queries GitHub API (GraphQL/REST) and writes SVGs to dist/
└── workflows/
    └── generate-snake.yml     # Runs the generator + Platane/snk and deploys dist/ to output
README.md                      # Profile README referencing generated SVGs from output/
```

- The `main` branch stays clean with no generated SVG artifacts committed.
- `crazy-max/ghaction-github-pages` publishes `dist/` directly to the `output` branch.
- Assets rebuild automatically every 12 hours (`cron: "0 */12 * * *"`), on every `push` to `main`, or manually via **Actions → Generate Profile Assets → Run workflow**.

---

## 2. Using This Repository as a Template

1. Fork this repository or copy the `.github/` directory into your special profile repository (`<your-username>/<your-username>`).
2. Enable write permissions for GitHub Actions:
   - Go to **Settings → Actions → General → Workflow permissions**.
   - Select **Read and write permissions** and save.
3. Run the workflow manually once:
   - Go to **Actions → Generate Profile Assets → Run workflow**.
   - This creates the `output` branch populated with SVGs generated from **your** account (`${{ github.repository_owner }}` and `${{ secrets.GITHUB_TOKEN }}`).
4. Update the links in your `README.md`:
   - Replace `MauricioGM1807/MauricioGM1807` with `<your-username>/<your-username>` in the `raw.githubusercontent.com/.../output/...` URLs.
   - Update your personal contact links, pinned repository URLs, and the search URL (`https://github.com/search?q=user%3A<your-username>&type=repositories`).

> **Note on repositories and languages:** The default `GITHUB_TOKEN` reads your public non-fork owned repositories (up to 100). Language percentages in **Solar System** and the Top 3 line in **Living Identity** are calculated from real **byte counts** reported by GitHub Linguist.

---

## 3. Configuring Pinned Repository Cover Images

The `repo-card-0` .. `repo-card-5` SVGs pull your profile's pinned repositories via GraphQL `pinnedItems` (with HTML fallback when GraphQL access is restricted). If you have fewer pinned items, the generator fills up the first two cards with your most recently pushed public repositories.

### How to add or update a repository cover image:
1. Open the target repository on GitHub.
2. Navigate to **Settings → General**.
3. Scroll down to **Social preview**.
4. Click **Edit → Upload an image...** and select your image.
5. Save your changes and re-run **Generate Profile Assets** (or wait for the next scheduled run).

**Image guidelines:**
- **Dimensions:** `1280 × 640 px` (`2:1` aspect ratio).
- **Format & size:** PNG, JPG, or GIF under `1 MB`.
- **Fallback behavior:** If a repository has no custom Social preview, the card renders an automated grid banner tinted with the primary language color and its vector icon.
- **Framing:** Square or vertical images are rendered with a blurred backdrop copy to avoid harsh cropping.

---

## 4. Technical Notes for Customizing `README.md`

- **`View All Public Repositories` button:** Link to `https://github.com/search?q=user%3A<your-username>&type=repositories` instead of `?tab=repositories` so the link works reliably in the GitHub mobile app as well as on desktop.
- **External icon strips (`skillicons.dev`):** Always use a direct `<img src="..." />` tag rather than `<picture><source srcset="...">`, because HTML `srcset` treats commas (`,`) between icon identifiers as separate image URLs.
- **Dark & light themes:** All generated SVGs in `output/` include `-dark.svg` and `-light.svg` variants embedded through `<picture>` and `prefers-color-scheme`.
- **Recommended widths (desktop & mobile):**
  - `living-identity`: `width="840"`
  - `solar-system`: `width="820"`
  - `repo-card-*`: `width="370"` (renders two columns side-by-side on desktop and stacks full-width on mobile)
- **GitHub sanitizer compatibility:** Generated SVGs use native CSS and SMIL animations only (no `<script>` tags).

---

## 5. Credits

Created by **Mauricio Gómez** ([@MauricioGM1807](https://github.com/MauricioGM1807)).  
Released under the [MIT License](../LICENSE). If you reuse or adapt this generator for your own profile, please keep attribution in the source files.
