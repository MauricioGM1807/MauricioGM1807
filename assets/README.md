# MGM Logo Assets — Usage Guide

Reusable vector logos hosted in `main/assets/` for embedding across GitHub READMEs, documentation, and web projects.

## Available Files

| File | Background | Theme Behavior |
| :--- | :--- | :--- |
| `mgm-logo-animated-transparent.svg` | Transparent | Adaptive (`prefers-color-scheme`) — silver/cyan on dark, slate/cyan on light |
| `mgm-logo-animated-light.svg` | Transparent | Always dark slate/cyan (for explicit light-mode pairing in `<picture>`) |
| `mgm-logo-adaptive.svg` | Transparent | Static adaptive (`prefers-color-scheme`) |
| `mgm-logo-transparent-white.svg` | Transparent | Always white (for dark backgrounds) |
| `mgm-logo-transparent-black.svg` | Transparent | Always black (for light backgrounds) |

---

## Ready-to-Paste Snippets

### 1. Animated Logo (Recommended — Auto Dark & Light)

Uses `<picture>` so it always matches the **visitor's GitHub theme**, even if their OS theme is different:

```html
<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/MauricioGM1807/MauricioGM1807/main/assets/mgm-logo-animated-transparent.svg" />
    <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/MauricioGM1807/MauricioGM1807/main/assets/mgm-logo-animated-light.svg" />
    <img src="https://raw.githubusercontent.com/MauricioGM1807/MauricioGM1807/main/assets/mgm-logo-animated-transparent.svg" width="320" alt="MGM Logo" />
  </picture>
</div>
```

### 2. Static Logo (Auto Dark & Light)

```html
<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/MauricioGM1807/MauricioGM1807/main/assets/mgm-logo-transparent-white.svg" />
    <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/MauricioGM1807/MauricioGM1807/main/assets/mgm-logo-transparent-black.svg" />
    <img src="https://raw.githubusercontent.com/MauricioGM1807/MauricioGM1807/main/assets/mgm-logo-adaptive.svg" width="280" alt="MGM Logo" />
  </picture>
</div>
```

### 3. Single-URL Markdown (No `<picture>` Support)

```markdown
<!-- Animated adaptive -->
![MGM Logo](https://raw.githubusercontent.com/MauricioGM1807/MauricioGM1807/main/assets/mgm-logo-animated-transparent.svg)

<!-- Static adaptive -->
![MGM Logo](https://raw.githubusercontent.com/MauricioGM1807/MauricioGM1807/main/assets/mgm-logo-adaptive.svg)

<!-- Dark background only -->
![MGM Logo](https://raw.githubusercontent.com/MauricioGM1807/MauricioGM1807/main/assets/mgm-logo-transparent-white.svg)

<!-- Light background only -->
![MGM Logo](https://raw.githubusercontent.com/MauricioGM1807/MauricioGM1807/main/assets/mgm-logo-transparent-black.svg)
```

### 4. Direct Raw URLs

```text
https://raw.githubusercontent.com/MauricioGM1807/MauricioGM1807/main/assets/mgm-logo-animated-transparent.svg
https://raw.githubusercontent.com/MauricioGM1807/MauricioGM1807/main/assets/mgm-logo-animated-light.svg
https://raw.githubusercontent.com/MauricioGM1807/MauricioGM1807/main/assets/mgm-logo-adaptive.svg
https://raw.githubusercontent.com/MauricioGM1807/MauricioGM1807/main/assets/mgm-logo-transparent-white.svg
https://raw.githubusercontent.com/MauricioGM1807/MauricioGM1807/main/assets/mgm-logo-transparent-black.svg
```

---

## Sizing Tip

Adjust `width="320"` (e.g. `180` for small footers, `280`–`360` for README headers). SVG scales cleanly at any resolution with zero quality loss.

## Public vs. Private Repositories

- **This hosting repository (`MauricioGM1807/MauricioGM1807`) must remain public** for `raw.githubusercontent.com` URLs to load without authentication. If it were private, images would return `404`.
- **Target repositories can be public or private:** pasting these snippets into a private repository's `README.md` works as long as this hosting repository stays public.
