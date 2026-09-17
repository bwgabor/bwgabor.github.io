'use strict';

const { src, dest, watch, series, parallel } = require('gulp');
const sass         = require('gulp-sass')(require('sass'));
const sourcemaps   = require('gulp-sourcemaps');
const cleanCSS     = require('gulp-clean-css');
const terser       = require('gulp-terser');
const plumber      = require('gulp-plumber');
const rename       = require('gulp-rename');
const browserSync  = require('browser-sync').create();
const { exec }     = require('child_process');

// ---------------------------------------------------------------------------
// Paths
// ---------------------------------------------------------------------------
const paths = {
  scss: {
    src:   'src/scss/main.scss',
    watch: 'src/scss/**/*.scss',
    dest:  'src/css/',          // 11ty passthrough copies src/css → _site/css
  },
  js: {
    src:   'src/js/*.js',
    dest:  '_site/js/',         // written directly so browser-sync picks it up fast
  },
  site: '_site',
};

// ---------------------------------------------------------------------------
// sass task  –  SCSS → src/css/  (autoprefixer via dynamic import – ESM workaround)
// Két kimenet: main.css (sima) és main.min.css (minifikált)
// ---------------------------------------------------------------------------
async function sassTask() {
  const { default: autoprefixer } = await import('gulp-autoprefixer');

  // 1) Sima main.css – sourcemap-pel, nem minifikált
  await new Promise((resolve, reject) => {
    src(paths.scss.src)
      .pipe(plumber())
      .pipe(sourcemaps.init())
      .pipe(sass().on('error', sass.logError))
      .pipe(autoprefixer())
      .pipe(sourcemaps.write('.'))
      .pipe(dest(paths.scss.dest))
      .on('end', resolve)
      .on('error', reject);
  });

  // 2) Minifikált main.min.css – sourcemap-pel
  return src(paths.scss.src)
    .pipe(plumber())
    .pipe(sourcemaps.init())
    .pipe(sass({ outputStyle: 'compressed' }).on('error', sass.logError))
    .pipe(autoprefixer())
    .pipe(cleanCSS())
    .pipe(rename({ suffix: '.min' }))
    .pipe(sourcemaps.write('.'))
    .pipe(dest(paths.scss.dest));
}

// ---------------------------------------------------------------------------
// js task  –  minify src/js/*.js → _site/js/
// ---------------------------------------------------------------------------
function jsTask() {
  return src(paths.js.src, { sourcemaps: true })
    .pipe(plumber())
    .pipe(terser())
    .pipe(rename({ suffix: '.min' }))
    .pipe(dest(paths.js.dest, { sourcemaps: '.' }));
}

// ---------------------------------------------------------------------------
// 11ty build helper
// ---------------------------------------------------------------------------
function eleventyBuild(done) {
  exec('npx @11ty/eleventy', (err, stdout, stderr) => {
    if (stdout) process.stdout.write(stdout);
    if (stderr) process.stderr.write(stderr);
    done(err);
  });
}

// ---------------------------------------------------------------------------
// browser-sync reload helper
// ---------------------------------------------------------------------------
function reload(done) {
  browserSync.reload();
  done();
}

// ---------------------------------------------------------------------------
// watch task  –  browser-sync on _site/, 11ty --watch handles passthrough
// ---------------------------------------------------------------------------
function watchTask(done) {
  // 11ty in watch mode handles: Nunjucks/MD → HTML + passthrough copy (src/css → _site/css)
  const eleventyWatch = exec('npx @11ty/eleventy --watch');
  eleventyWatch.stdout.pipe(process.stdout);
  eleventyWatch.stderr.pipe(process.stderr);

  browserSync.init({
    server: { baseDir: paths.site },
    notify: false,
    open: false,
  });

  // SCSS: compile → src/css/, 11ty passthrough delivers to _site/css/, browser-sync reloads
  watch(paths.scss.watch, series(sassTask, reload));

  // JS: minify directly to _site/js/, browser-sync reloads
  watch(paths.js.src, series(jsTask, reload));

  // HTML: 11ty regenerates _site/**/*.html, browser-sync reloads
  watch('_site/**/*.html', reload);

  done();
}

// ---------------------------------------------------------------------------
// Exported tasks
// ---------------------------------------------------------------------------
const build = series(parallel(sassTask, jsTask), eleventyBuild);
const dev   = series(build, watchTask);

exports.sass  = sassTask;
exports.js    = jsTask;
exports.watch = watchTask;
exports.build = build;
exports.dev   = dev;
exports.default = build;
