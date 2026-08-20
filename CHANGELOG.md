# Changelog

All notable changes to this project will be documented here.

## [2.4.0] - 2026-08-20

### Added
- `gulpfile.js`: Gulp 5 build pipeline – `sass`, `js`, `watch`, `build`, `dev` tasks
- `sass` task: `src/scss/main.scss` → `src/css/main.css` + `main.min.css` (autoprefixer, sourcemap, minification)
- `js` task: `src/js/*.js` → minified `_site/js/` (gulp-terser, sourcemap)
- `watch` task: browser-sync on `_site/`, 11ty `--watch` for passthrough + Nunjucks/MD rebuild
- Dev dependencies: `gulp`, `gulp-sass`, `gulp-autoprefixer`, `gulp-clean-css`, `gulp-terser`, `gulp-sourcemaps`, `gulp-plumber`, `gulp-rename`, `gulp-if`, `browser-sync`, `del`

### Changed
- `npm run build`: now runs `npx gulp build` (sass + js + 11ty) instead of sass CLI + eleventy
- `npm run dev`: now runs `npx gulp watch` (browser-sync + file watching) instead of eleventy --serve

## [2.3.0] - 2026-08-12

### Added
- `src/projects/monitoring-demo.md`: project detail entry

### Changed
- `src/index.njk`: Static projects card

## [2.2.0] - 2026-07-21

### Added
- `src/projects/` Eleventy collection: Markdown-based project detail pages
- `src/projects/projects.json`: collection tag configuration
- `src/_includes/project.njk`: project detail page layout template
- `src/projects/index.njk`: projects listing page (auto-generated from collection)
- `src/projects/personal-portfolio.md`: first project detail entry
- `src/projects/docker-cicd-demo.md`: second project detail entry

### Changed
- `src/index.njk`: Projects section cards link to individual detail pages
- `src/_data/navigation.json` and `src/_data/footer.json`: nav and footer links
  replaced with data-driven JSON configuration (rendered dynamically via base.njk)

## [2.1.0] - 2026-07-20

### Added
- `src/js/main.js`: extracted all inline JavaScript (dark mode toggle, navbar scroll behaviour)
- `src/js/analytics.js`: extracted GA4 / Clarity analytics scripts from `<head>`
- `src/scss/` partial structure: `_variables`, `_base`, `_layout`, `_components`, `_nav`
- `sass` npm package added as dev dependency
- `npm run scss` script: compiles `src/scss/main.scss` → `src/css/main.css`
- `npm run build` updated to run SCSS compilation before Eleventy build
- Bootstrap 5 npm package added; imported via SCSS

### Changed
- All inline `<script>` blocks removed from Nunjucks templates
- `base.njk` references external `src/js/main.js` with `defer`
- Bootstrap CDN `<link>` replaced with SCSS-compiled local stylesheet
- Hero, projects, about, footer sections migrated to Bootstrap grid classes

## [2.0.0] - 2026-07-13

### Added
- Eleventy (11ty) SSG setup with `.eleventy.js` configuration
- Nunjucks templating: `_includes/base.njk` layout, `_includes/` partials
- Passthrough copy: `assets/` directory copied to build output
- npm scripts: `dev` (live reload via BrowserSync), `build` (static output)
- GitHub Actions workflow: push to `main` triggers an Eleventy build, output (`_site/`) deployed to GitHub Pages via `actions/deploy-pages`

### Changed
- `index.html` migrated to Nunjucks template (`src/index.njk`)
- Project structure reorganised to SSG-compatible `src/`-based layout

## [1.1.0] - 2026-06-29

### Added
- Bootstrap 5.3.x self-hosted: `bootstrap.min.css` and `bootstrap.bundle.min.js` moved to `assets/css` and `assets/js`
- Google Fonts self-hosted: WOFF2 font files downloaded to `assets/fonts/`, `@font-face` rules in `style.css`
- External `assets/css/style.css` created for all custom styles
- Bootstrap navbar with collapse behaviour replacing custom navigation
- `scroll-margin-top` offset on `section[id]` elements to compensate for sticky navbar height
- JavaScript snippet to auto-close navbar collapse on nav link click (single-page anchor navigation)

### Changed
- All CDN `<link>` and `<script>` references replaced with local paths
- Inline `<style>` block removed from `index.html`
- Navigation HTML rewritten to Bootstrap-conformant structure (`navbar`, `navbar-expand-lg`, `nav-link`, `active` + `aria-current`)

### Removed
- External CDN dependencies (Bootstrap, Google Fonts)
- Inline `<style>` block from `index.html`

## [1.0.0] - 2026-06-28

### Added
- Bootstrap 5 boilerplate with CDN integration
- Responsive navbar, hero section, about, skills, projects, contact
- GitHub Pages deployment via main branch
- Initial README and project documentation