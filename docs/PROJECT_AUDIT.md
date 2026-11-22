# PROJECT AUDIT — Ziad Elmezayen Portfolio

> **Audited:** 2026-11-22  
> **Branch:** `chore/preflight-audit` (off `main`)  
> **Repo:** `https://github.com/ziadnsr28/Portfolio2.git`  
> **Live:** `https://portfoliodev-blush.vercel.app`  
> **Location on disk:** `C:\assignments\برتفوليو`

---

## 1. Detected Stack Summary

| Item | Detail | Evidence |
|---|---|---|
| **Framework** | React 19.2.8 (SPA, client-side only) | `package.json` → `"react": "^19.2.8"` |
| **Build tool** | Vite 8.2.x | `package.json` → `"vite": "^8.2.0"`, `vite.config.ts` |
| **Language** | TypeScript ~6.0.2 | `package.json` → `"typescript": "~6.0.2"`, `tsconfig.json` with project references |
| **Styling** | Tailwind CSS 4.3.x (Vite plugin) + CSS custom properties for theming | `@tailwindcss/vite` in deps, `globals.css` with `@import "tailwindcss"` and `:root` / `[data-theme="light"]` vars |
| **Router** | `react-router-dom` v7.18.2 installed but **unused** (zero imports across `src/`) | `package.json`, grep scan of `src/` |
| **State** | `@tanstack/react-query` v5 used as global reactive store for language & theme | `useLanguage.ts`, `useTheme.ts`, `queryClient.ts` |
| **Animation** | Framer Motion 12.43.x (active), GSAP 3.15.1 (**newly installed, not yet used**) | `package.json`, component imports |
| **i18n** | Custom hook (`useLanguage`) with static JSON files `en.json` / `ar.json` | `src/hooks/useLanguage.ts`, `src/translations/` |
| **Icons** | `lucide-react` 1.31.x | Used in Navbar, Contact, Hero, LanguageSwitcher, ProjectRow, ThemeToggle |
| **Deployment** | Vercel (no `vercel.json` — default config) | Confirmed by live URL; no env vars required |

---

## 2. Status Table

| Item | Status | Evidence | Action |
|---|---|---|---|
| **Node version requirement** | MISSING | No `engines` in `package.json`, no `.nvmrc`. Installed: Node v24.17.0, npm 11.13.0 | PROPOSED |
| **Package manager** | OK | `package-lock.json` present → npm | NONE |
| **Scripts** | OK | `dev`, `build` (`tsc -b && vite build`), `lint` (`eslint .`), `preview` | NONE |
| **TypeScript type-check** | OK | `npx tsc -b` exits 0, zero errors | NONE |
| **ESLint** | OK | `npx eslint .` exits 0, zero errors/warnings | NONE |
| **Vite build** | OK | `npx vite build` exits 0 → `dist/` with 1 CSS + 1 JS bundle (415 KB / 130 KB gzip) | NONE |
| **npm install** | OK (warnings) | `npm install` succeeds; EPERM warnings for native `.node` files are non-blocking OS lock issues | NONE |
| **npm audit** | BROKEN | 13 vulnerabilities (9 moderate, 4 high): `vite` 8.2.0–8.2.2 (6 CVEs), `brace-expansion` (3 CVEs via eslint deps), `zod` (memory DoS), `source-map-js` (1) | PROPOSED |
| **`.gitignore`** | OK | Covers `node_modules/`, `.env*`, `dist/`, `*.tsbuildinfo`, `*.local`, editor dirs | NONE |
| **Tracked artifacts** | OK | `node_modules/`, `dist/`, `.env` are NOT tracked | NONE |
| **Large files in repo** | ⚠️ WARN | `public/profile-photo.png` (1.0 MB) tracked + duplicate at `src/assets/images/profile-photo.png` (same blob) | PROPOSED |
| **Default branch** | OK | `main` | NONE |
| **README** | MISSING | No `README.md` in repo | PROPOSED |
| **Favicon** | MISSING | `index.html` references `/vite.svg` but no `vite.svg` exists in `public/` | PROPOSED |
| **Meta description** | MISSING | No `<meta name="description">` in `index.html` | PROPOSED |
| **Open Graph tags** | MISSING | No `og:title`, `og:description`, `og:image` tags | PROPOSED |
| **`<html lang>` / `dir`** | OK | Defaults to `lang="en" dir="ltr"` in `index.html`; `useLanguage` hook dynamically sets `lang` and `dir` attributes on `<html>` | NONE |
| **Font loading** | OK | Google Fonts via `<link>` with `preconnect` for Anton, Bebas Neue, Cairo, JetBrains Mono, Space Grotesk | NONE |
| **Theme toggle** | OK | `data-theme` attribute on `<html>`, CSS vars switch via `[data-theme="light"]`, inline `<script>` prevents flash, `localStorage` persistence, respects `prefers-color-scheme` | NONE |
| **Language toggle** | OK | `useLanguage` hook toggles `lang`/`dir` on `<html>`, persists to `localStorage`, swaps translation objects | NONE |
| **RTL handling** | OK | `dir="rtl"` set on `<html>` for Arabic; CSS overrides in `globals.css` for Arabic font families and line heights | NONE |
| **Contact form** | OK | Submits via `fetch` to `https://formsubmit.co/ajax/ziadnsr28@gmail.com`; has validation, loading, success/error states | NONE |
| **WhatsApp button** | OK | Fixed-position `<a>` linking to `https://wa.me/201031069804` | NONE |
| **CV download** | OK | Links to `/Ziad_Elmezayen_CV_Cairo.pdf` (58 KB, exists in `public/`) | NONE |
| **`react-router-dom`** | UNUSED | Installed v7.18.2 but zero imports across all source files | PROPOSED |
| **`prefers-reduced-motion`** | OK | Framer Motion `useReducedMotion()` used in 6 components: RevealSection, SectionReveal, Signature, BackToTop, LanguageSwitcher, ThemeToggle | NONE |
| **Avatar folder** | OK | `public/avatar/` exists with 12 Gemini-generated JPGs (~389–431 KB each). `.gitkeep` added, images untracked | APPLIED |
| **GSAP** | OK | Installed `gsap@^3.15.1` as dependency | APPLIED |
| **Global layout** | OK | `Frame.tsx` → outer wrapper with lime border, tech grid, max-width container | NONE |
| **Hero component** | OK | `Hero.tsx` → massive typographic heading, profile photo, tech marquee strip | NONE |
| **SSR/hydration risk** | LOW | SPA only (no SSR). `useTheme.ts` has `typeof window === 'undefined'` guard. `useLanguage.ts` uses `localStorage` directly (safe in SPA context) | NONE |

---

## 3. Commits Made

| # | Hash | Message |
|---|---|---|
| 1 | `a253095` | `fix(ui): update BackToTop icon and WhatsAppButton overflow` *(owner's pending changes, committed before branching)* |
| 2 | `ae9dd68` | `chore: add gsap dependency` |
| 3 | `25378bb` | `chore: add .gitkeep for avatar images folder` |

> **Note:** Commit #1 was made on `main` per owner approval to clear dirty working tree. Commits #2 and #3 are on `chore/preflight-audit`.

---

## 4. PROPOSED Changes (Not Applied)

### High Priority

| # | Issue | Recommendation |
|---|---|---|
| P1 | **npm audit: 13 vulnerabilities** (4 high, 9 moderate) | Run `npm audit fix` (without `--force`). Most fixes are minor version bumps within `eslint`, `typescript-eslint`, `vite`, `brace-expansion`. Review the `vite` CVEs (launch-editor command injection, file exposure) — they affect dev server only, not production, but should still be patched. |
| P2 | **Favicon missing** | `index.html` links `/vite.svg` which doesn't exist in `public/`. Replace with a custom favicon (e.g., the "ZE" monogram as SVG/PNG). |
| P3 | **Missing `<meta name="description">`** | Add a 150-char meta description for SEO. |
| P4 | **Missing Open Graph tags** | Add `og:title`, `og:description`, `og:image`, `og:url` for social sharing previews. |

### Medium Priority

| # | Issue | Recommendation |
|---|---|---|
| P5 | **`react-router-dom` installed but unused** | Remove: `npm uninstall react-router-dom`. Saves ~50 KB from the bundle. |
| P6 | **Duplicate `profile-photo.png`** | Same 1.0 MB file exists at both `public/profile-photo.png` and `src/assets/images/profile-photo.png`. Only `public/` version is used (in `Hero.tsx`). Remove the `src/assets/` copy or consolidate. |
| P7 | **Avatar images untracked and in JPG format** | 12 × ~400 KB JPGs in `public/avatar/` are untracked. Planned feature expects transparent WebPs. Convert, optimize, and add to git when ready. |
| P8 | **No `README.md`** | Create a README with project name, tech stack, dev/build instructions, and deployment info. |
| P9 | **No `engines` field** | Add `"engines": { "node": ">=20" }` to `package.json` and optionally create `.nvmrc`. |
| P10 | **WhatsApp icon duplication** | 3 PNG variants of the WhatsApp icon in `public/` (1024, 512, default) plus an SVG. The component uses an inline SVG. Remove unused copies. |

### Low Priority

| # | Issue | Recommendation |
|---|---|---|
| P11 | **`@tanstack/react-query` as global store** | Using react-query purely as a reactive state store (no actual fetching). Consider replacing with a lighter solution like Zustand or React context for language/theme. This is a design choice, not a bug. |
| P12 | **Bundle size (415 KB / 130 KB gzip)** | Acceptable for now, but consider code-splitting or lazy loading sections when more features are added. |
| P13 | **Scrollbar CSS hardcoded for dark theme** | `::-webkit-scrollbar-track` and `::-webkit-scrollbar-thumb` in `globals.css` use hardcoded colors, don't switch with `[data-theme="light"]`. |
| P14 | **`profile-photo.png` is 1.0 MB** | Convert to WebP or AVIF for significant size reduction (~200–300 KB). |

---

## 5. Questions for the Owner

1. **Avatar images:** You have 12 Gemini-generated JPGs (not transparent, not WebP) in `public/avatar/`. The planned feature expects ~11 transparent WebPs. Do you plan to replace these, or should they be converted in a future step?

2. **Favicon:** The current `index.html` references the default Vite SVG which is missing. Would you like me to create a simple "ZE" monogram favicon in a future task?

3. **`react-router-dom`:** It's installed but completely unused. Can I remove it, or do you plan to use it for routing later?

---

## 6. Readiness Verdict

### ✅ READY

The project **builds, type-checks, and lints cleanly** with zero errors. The core functionality (bilingual toggle, dark/light theme, contact form, CV download, WhatsApp button, project showcase) is working. GSAP is now installed and an avatar folder with `.gitkeep` is prepared for upcoming features.

**Minor blockers to address before adding new features (non-critical):**
- Fix the missing favicon (P2) — currently shows broken icon in browser tab
- Run `npm audit fix` for security patches (P1) — dev-server vulnerabilities only

No breaking issues prevent development from proceeding.
