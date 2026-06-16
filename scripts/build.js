#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');

const DEMO_DIR = path.join(__dirname, '..', 'public', 'demos', 'kandi');

const EXPECTED_FILES = [
  'index.html',
  'portfolio.html',
  'assets/styles.css',
  'assets/script.js',
  'assets/favicon.svg',
];

let errors = 0;

console.log('\nK&I Kitchens demo — build check\n');

// 1. Check all required files exist and are non-empty
EXPECTED_FILES.forEach(function (file) {
  const fullPath = path.join(DEMO_DIR, file);
  if (!fs.existsSync(fullPath)) {
    console.error('  MISSING: ' + file);
    errors++;
  } else {
    const size = fs.statSync(fullPath).size;
    if (size === 0) {
      console.error('  EMPTY:   ' + file);
      errors++;
    } else {
      console.log('  OK       ' + file + ' (' + size + ' bytes)');
    }
  }
});

// 2. Check index.html includes Three.js, GSAP, ScrollTrigger CDN links
const indexHtml = fs.readFileSync(path.join(DEMO_DIR, 'index.html'), 'utf8');
const requiredScripts = [
  'three.min.js',
  'gsap.min.js',
  'ScrollTrigger.min.js',
];
requiredScripts.forEach(function (script) {
  if (indexHtml.includes(script)) {
    console.log('  CDN OK   ' + script);
  } else {
    console.error('  MISSING CDN: ' + script);
    errors++;
  }
});

// 3. Check InteliSite credit appears in both pages
['index.html', 'portfolio.html'].forEach(function (page) {
  const html = fs.readFileSync(path.join(DEMO_DIR, page), 'utf8');
  if (html.includes('InteliSite')) {
    console.log('  CREDIT OK ' + page);
  } else {
    console.error('  MISSING CREDIT: ' + page);
    errors++;
  }
});

// 4. Check dark colour tokens (navy/near-black backgrounds) are absent from CSS
const css = fs.readFileSync(path.join(DEMO_DIR, 'assets', 'styles.css'), 'utf8');
const darkPatterns = [
  /#0[0-2][0-9a-f][0-9a-f][0-9a-f][0-9a-f]/gi,  // very dark hex colours
  /background[^;]*#1[0-3][0-9a-f]{4}/gi,           // near-black backgrounds
];
let darkFound = false;
darkPatterns.forEach(function (re) {
  if (re.test(css)) {
    darkFound = true;
  }
});
if (!darkFound) {
  console.log('  PALETTE  No dark navy/black backgrounds found in CSS');
} else {
  console.warn('  WARN     Possible dark background colour in CSS — verify manually');
}

// 5. Verify scrub keyword appears in script.js (scroll-driven animations)
const js = fs.readFileSync(path.join(DEMO_DIR, 'assets', 'script.js'), 'utf8');
const scrubCount = (js.match(/scrub/g) || []).length;
if (scrubCount >= 4) {
  console.log('  SCRUB    scrub: found ' + scrubCount + ' times in script.js ✓');
} else {
  console.error('  SCRUB    Expected >=4 scrub: occurrences, found ' + scrubCount);
  errors++;
}

console.log('\n' + (errors === 0 ? 'Build complete — 0 errors.' : errors + ' error(s) found.') + '\n');

if (errors > 0) {
  process.exit(1);
}
