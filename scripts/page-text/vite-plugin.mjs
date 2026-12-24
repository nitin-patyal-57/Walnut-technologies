// Applies the "Page Text & Images" edits published from the admin panel.
//
// content.json holds only the edited entries, as text_<page>: { id: value }.
// While Vite compiles a component, each edited string is replaced in the
// source before React sees it; with no edits the code is untouched.
import fs from 'node:fs';
import { extractHtml } from './extract.mjs';
import { CONTENT_FILE, extractFile, relative, translationUsage } from './source.mjs';

const escapeTemplate = (s) => s.replace(/[\\`]|\$\{/g, '\\$&');
const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function loadEdits() {
  const content = JSON.parse(fs.readFileSync(CONTENT_FILE, 'utf8'));
  return Object.assign({}, ...Object.entries(content).filter(([k, v]) => k.startsWith('text_') && v).map(([, v]) => v));
}

// Returns the rewritten source, or null when nothing in it was edited.
export function applyEdits(code, entries, edits) {
  const hits = entries.filter((e) => typeof edits[e.id] === 'string' && edits[e.id] !== e.text);
  if (!hits.length) return null;

  const render = (from, to) => {
    let out = '';
    let at = from;
    for (const e of hits) {
      if (e.start < at || e.end > to) continue;
      out += code.slice(at, e.start) + replacement(e, edits[e.id]);
      at = e.end;
    }
    return out + code.slice(at, to);
  };
  const replacement = (e, value) => {
    if (e.template) {
      // {1}, {2}… stand for the live values inside the sentence.
      const parts = value.split(/\{(\d+)\}/);
      return `\`${parts.map((p, i) => {
        if (i % 2 === 0) return escapeTemplate(p);
        const x = e.node.expressions[p - 1];
        return x ? `\${${render(x.start, x.end)}}` : `{${p}}`;
      }).join('')}\``;
    }
    const literal = JSON.stringify(value);
    return e.jsx || e.attr ? `{${literal}}` : literal;
  };
  return render(0, code.length);
}

// `overrides` replaces the edits read from content.json (used by checks).
export default function pageText({ overrides } = {}) {
  let edits = {};
  let used;
  const applied = new Set();
  return {
    name: 'walnut-page-text',
    enforce: 'pre',
    buildStart() {
      edits = overrides || loadEdits();
      used = translationUsage();
      applied.clear();
    },
    transform(code, id) {
      const file = relative(id.split('?')[0]);
      if (!/^src\/.*\.jsx?$/.test(file) || !Object.keys(edits).length) return null;
      const { entries } = extractFile(code, file, used);
      for (const e of entries) if (e.id in edits) applied.add(e.id);
      const out = applyEdits(code, entries, edits);
      return out === null ? null : { code: out, map: null };
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        let out = html;
        for (const e of extractHtml(html).reverse()) {
          if (typeof edits[e.id] !== 'string') continue;
          applied.add(e.id);
          out = out.slice(0, e.start) + escapeHtml(edits[e.id]) + out.slice(e.end);
        }
        return out;
      },
    },
    // Dev server: a changed content.json can affect any component.
    handleHotUpdate({ file, server }) {
      if (relative(file) !== relative(CONTENT_FILE)) return undefined;
      edits = loadEdits();
      server.moduleGraph.invalidateAll();
      server.ws.send({ type: 'full-reload' });
      return [];
    },
    writeBundle() {
      const orphans = Object.keys(edits).filter((id) => !applied.has(id));
      if (orphans.length) {
        console.warn(`[page-text] ${orphans.length} admin edit(s) no longer match any text on the site (the original wording changed in the code): ${orphans.map((id) => JSON.stringify(edits[id].slice(0, 60))).slice(0, 10).join(', ')}`);
      }
    },
  };
}
