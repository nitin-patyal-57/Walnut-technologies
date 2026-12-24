// Shared by the catalog builder and the Vite plugin: which files make up the
// website, and which translations are really used.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SPLIT, skip } from './config.mjs';
import { extract } from './extract.mjs';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const CONTENT_FILE = path.join(ROOT, 'src/data/content.json');
export const relative = (file) => path.relative(ROOT, file).replace(/\\/g, '/');

// Every module reachable from src/main.jsx (components nobody imports are not
// on the website, so they are not offered for editing).
export function siteFiles() {
  const files = [];
  const seen = new Set();
  (function visit(file) {
    if (seen.has(file) || !/\.jsx?$/.test(file)) return;
    seen.add(file);
    files.push(file);
    const code = fs.readFileSync(file, 'utf8');
    for (const m of code.matchAll(/(?:from\s+|import\s*\(?\s*)['"](\.[^'"]+)['"]/g)) {
      const base = path.join(path.dirname(file), m[1]);
      const hit = ['', '.jsx', '.js'].map((ext) => base + ext).find((f) => fs.existsSync(f) && fs.statSync(f).isFile());
      if (hit) visit(hit);
    }
  })(path.join(ROOT, 'src/main.jsx'));
  return files;
}

// Which t('…') paths appear on the site. A call that only backs up an admin
// field (`careerPage.title || t('career.title')`) does not count: that text is
// edited through the field.
export function translationUsage(files = siteFiles()) {
  const exact = new Set();
  const prefixes = new Set();
  let careerFields = false;
  for (const file of files) {
    if (file.endsWith('translations.js')) continue;
    const code = fs.readFileSync(file, 'utf8').replace(/careerPage\??\.\w+\s*\|\|\s*t\('[^']+'\)/g, '');
    if (/careerPage\?*\.benefits/.test(code)) careerFields = true;
    for (const m of code.matchAll(/\bt\(\s*'([^']+)'/g)) exact.add(m[1]);
    for (const m of code.matchAll(/\bt\(\s*`([^`$]+)\$\{/g)) prefixes.add(m[1]);
  }
  return (p) => {
    // Only shown when the Career collection's own lists are empty.
    if (careerFields && /^careerExtended\.(benefits|hiringSteps)\./.test(p)) return false;
    for (let at = p; at; at = at.includes('.') ? at.slice(0, at.lastIndexOf('.')) : '') if (exact.has(at)) return true;
    return [...prefixes].some((prefix) => p.startsWith(prefix));
  };
}

export function extractFile(code, file, usedPaths) {
  return extract(code, file, {
    split: SPLIT,
    skip: (entry) => skip(entry, file),
    usedPaths: file.endsWith('translations.js') ? usedPaths : undefined,
  });
}
