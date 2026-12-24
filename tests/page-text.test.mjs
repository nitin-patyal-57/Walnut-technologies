// node --test tests/page-text.test.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { parseSource, extract, extractHtml } from '../scripts/page-text/extract.mjs';
import { extractFile, relative, siteFiles, translationUsage } from '../scripts/page-text/source.mjs';
import { applyEdits } from '../scripts/page-text/vite-plugin.mjs';

const edit = (code, map) => {
  const { entries } = extract(code, 'src/x.jsx');
  return applyEdits(code, entries, Object.fromEntries(entries.filter((e) => e.text in map).map((e) => [e.id, map[e.text]])));
};

test('no edits leaves the source untouched', () => {
  assert.equal(edit('const A = () => <p>Hello</p>;', {}), null);
});

test('text, attributes, templates and special characters', () => {
  const code = 'const A = ({ n }) => <p title="Tip">Hello <b>big</b> world<i aria-label={`Go to ${n}`} /></p>;';
  const out = edit(code, { Tip: 'A "tip"', Hello: 'Hi {you} <3', 'Go to {1}': '`{1}` ${x} now', world: '' });
  assert.equal(out, 'const A = ({ n }) => <p title={"A \\"tip\\""}>{"Hi {you} <3"} <b>big</b> {""}<i aria-label={`\\`${n}\\` \\${x} now`} /></p>;');
  parseSource(out);
});

test('strings the code compares against are not editable', () => {
  const { entries } = extract("const A = [{ label: 'Medical' }]; if (x === 'Medical') y();", 'src/x.jsx');
  assert.equal(entries.length, 0);
});

test('identical copy gets separate ids', () => {
  const { entries } = extract('const A = () => <><p>Same</p><p>Same</p></>;', 'src/x.jsx');
  assert.equal(new Set(entries.map((e) => e.id)).size, 2);
});

test('editing every entry on the site still yields valid code', () => {
  const files = siteFiles();
  const used = translationUsage(files);
  let total = 0;
  for (const f of files) {
    const code = fs.readFileSync(f, 'utf8');
    const { entries } = extractFile(code, relative(f), used);
    if (!entries.length) continue;
    total += entries.length;
    const edits = Object.fromEntries(entries.map((e) => [e.id, `ZZ ${e.text} "'\`<b>`]));
    const out = applyEdits(code, entries, edits);
    parseSource(out);
    assert.ok(out.split('ZZ ').length - 1 >= entries.length, `${relative(f)}: an edit was lost`);
  }
  assert.ok(total > 1500);
});

test('index.html link preview text is found', () => {
  const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const entries = extractHtml(html);
  assert.equal(entries.length, 5);
  for (const e of entries) assert.equal(html.slice(e.start, e.end), e.text);
  // Edits are spliced in from the end, so the order must follow the document.
  assert.deepEqual(entries.map((e) => e.start), entries.map((e) => e.start).sort((a, b) => a - b));
});
