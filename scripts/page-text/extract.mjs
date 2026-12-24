// Finds every piece of visible, hard-coded copy in a website source file:
// text, image paths and links written directly in a component.
//
// Used by both halves of the "Page Text & Images" feature, so they can never
// disagree about what is editable:
//   build-catalog.mjs  lists the entries for the admin panel
//   vite-plugin.mjs    swaps in the edits published from the admin
//
// An entry's id is a hash of file + component + type + original text. Editing
// in the admin never changes it; rewording the source does (the old edit then
// no longer applies, and the build prints a warning).
import { createHash } from 'node:crypto';
import { parse } from '@babel/parser';

const TEXT_ATTRS = new Set([
  'alt', 'title', 'placeholder', 'aria-label', 'label', 'subtitle', 'description', 'heading',
  'eyebrow', 'text', 'content', 'keywords', 'badge', 'tagline', 'highlight', 'cta', 'message',
]);
const TEXT_KEYS = new Set([
  ...TEXT_ATTRS, 'desc', 'name', 'value', 'note', 'details', 'detail', 'features', 'specs', 'spec', 'points',
  'bullets', 'items', 'highlights', 'summary', 'body', 'intro', 'overview', 'question', 'answer', 'q', 'a',
  'caption', 'sub', 'short', 'long', 'full', 'num', 'from', 'stat', 'stats', 'unit', 'suffix', 'prefix',
  'benefits', 'applications', 'capabilities', 'tags', 'areas', 'paragraphs', 'quote', 'author', 'role',
  'outcome', 'outcomes', 'challenge', 'solution', 'result', 'results', 'step', 'year', 'tech', 'technologies',
  'category', 'headline', 'lead', 'metric', 'number', 'buttonText', 'ctaText', 'ctaLabel', 'primary', 'secondary',
  'special', 'story', 'vision', 'impact', 'process', 'tools', 'industries', 'standards', 'certifications',
  'titleTop', 'titleBottom', 'line1', 'line2', 'topic', 'count', 'nextTitle', 'tag', 'status', 'time', 'location', 'model', 'models',
]);
const SKIP_ATTRS = new Set([
  'className', 'class', 'style', 'sizes', 'd', 'viewBox', 'fill', 'stroke', 'id', 'key', 'type', 'role',
  'rel', 'target', 'loading', 'decoding', 'fetchpriority', 'name', 'htmlFor', 'autoComplete', 'element', 'path',
]);
const IMAGE = /^\/[^?\n]*\.(webp|png|jpe?g|gif|svg|avif)(\?\S*)?$/i;
// Tailwind class lists ("text-blue-600", "bg-blue-100 text-blue-700") are styling, not copy.
const CLASSES = /^(?:(?:[a-z-]+:)*(?:text|bg|from|via|to|border|ring|shadow|hover)-[\w/[\]#.-]+\s*)+$/;
const LINK = /^(https?:\/\/|mailto:|tel:|\/(?!\/)[\w#?=&%./ -]*$)/;
const LINK_KEYS = new Set(['href', 'to', 'link', 'url', 'path', 'file', 'ctaLink', 'src']);
// Object keys whose arrays are never copy.
const SKIP_ARRAYS = new Set(['ease', 'offset', 'times', 'keywords', 'aliases', 'phrases', 'tokens']);

const LABELS = {
  desc: 'Description', num: 'Number', q: 'Question', a: 'Answer', sub: 'Subtitle', to: 'Link', href: 'Link', url: 'Link', src: 'Image',
  alt: 'Image description (alt text)', 'aria-label': 'Screen-reader label', from: 'Label', cta: 'Call to action',
};
const SEO_LABELS = { title: 'Browser tab / Google title', description: 'Google search description', keywords: 'Search keywords' };
const labelFor = (key) => {
  if (LABELS[key]) return LABELS[key];
  if (!/^[a-z]/i.test(key)) return '';
  const words = key.replace(/([a-z\d])([A-Z])/g, '$1 $2').replace(/[-_]/g, ' ').toLowerCase();
  return words[0].toUpperCase() + words.slice(1);
};

const hash = (s) => createHash('sha1').update(s).digest('hex').slice(0, 12);
const nameOf = (n) => n?.name ?? n?.value;

// Text of a template literal with {1}, {2}… standing in for the live values.
function templateText(node) {
  return node.quasis.map((q, i) => q.value.cooked + (i < node.expressions.length ? `{${i + 1}}` : '')).join('');
}
const hasWords = (s) => /[\p{L}\p{N}]/u.test(s);

export function parseSource(code) {
  return parse(code, { sourceType: 'module', plugins: ['jsx'] });
}

// options.skip(entry) → true drops an entry (see config.mjs).
// options.usedPaths   → for translations.js, only these t('…') paths count.
// options.split       → const names whose top-level keys each become a section.
export function extract(code, file, { skip = () => false, usedPaths, split = [] } = {}) {
  const ast = parseSource(code);
  const entries = [];
  const leftovers = [];
  const logic = new Set(); // strings the code compares against: never editable
  const taken = new Set();
  const attrs = new Set();
  const seen = new Map(); // repeated identical copy gets its own id per occurrence

  const isStr = (n) => n?.type === 'StringLiteral';
  (function collectLogic(n) {
    if (!n || typeof n !== 'object') return;
    if (Array.isArray(n)) { n.forEach(collectLogic); return; }
    if (n.type === 'BinaryExpression' && /^[!=]==?$/.test(n.operator)) {
      for (const side of [n.left, n.right]) if (isStr(side)) logic.add(side.value);
    }
    if (n.type === 'SwitchCase' && isStr(n.test)) logic.add(n.test.value);
    if (n.type === 'CallExpression' && ['includes', 'indexOf', 'get', 'has', 'startsWith', 'endsWith', 'useState'].includes(nameOf(n.callee.property) ?? nameOf(n.callee))) {
      n.arguments.forEach((a) => isStr(a) && logic.add(a.value));
    }
    for (const k in n) if (k !== 'loc' && k !== 'extra' && !k.endsWith('Comments')) collectLogic(n[k]);
  })(ast.program);

  function add(node, kindOf, text, ctx, extra = {}) {
    taken.add(node.start);
    const kind = kindOf;
    if (kind !== 'image' && kind !== 'link' && !hasWords(text)) return;
    if (kind === 'text' && CLASSES.test(text)) return;
    if (kind === 'link' && text === '/') return;
    const entry = {
      kind, text, component: ctx.component, label: ctx.label || '', line: node.loc.start.line,
      start: node.start, end: node.end, node, ...extra,
    };
    if (!skip(entry)) entries.push(entry);
  }

  // A value sitting in a visible position: literal, template, ternary, array.
  function visible(node, ctx) {
    if (!node) return;
    switch (node.type) {
      case 'StringLiteral': {
        const v = node.value;
        if (logic.has(v)) { taken.add(node.start); leftovers.push({ why: 'logic', v, line: node.loc.start.line }); return; }
        const kind = IMAGE.test(v) ? 'image' : LINK.test(v) && (ctx.link || (!ctx.noLink && /^(https?:|mailto:|tel:)/.test(v))) ? 'link' : 'text';
        if (kind === 'text' && ctx.link) return;
        add(node, kind, v, ctx);
        return;
      }
      case 'TemplateLiteral': {
        const text = templateText(node);
        const isLink = ctx.link || LINK.test(text);
        if (!isLink && hasWords(text.replace(/\{\d+\}/g, ''))) add(node, 'text', text, ctx, { template: true });
        node.expressions.forEach((e) => walk(e, ctx));
        return;
      }
      case 'ConditionalExpression':
        walk(node.test, ctx); visible(node.consequent, ctx); visible(node.alternate, ctx); return;
      case 'LogicalExpression':
        // `content.x || 'fallback'`: x already has its own field in the admin.
        if (node.operator === '&&') { walk(node.left, ctx); visible(node.right, ctx); } else {
          visible(node.left, ctx);
          const left = code.slice(node.left.start, node.left.end);
          if (isStr(node.right) && !/^(careerPage|item|product|division|news|page|brand|job)\b/.test(left)) visible(node.right, ctx);
          else if (isStr(node.right) && hasWords(node.right.value)) { taken.add(node.right.start); leftovers.push({ why: 'fallback', v: node.right.value, line: node.loc.start.line }); } else walk(node.right, ctx);
        }
        return;
      case 'ArrayExpression':
        node.elements.forEach((e) => visible(e, ctx)); return;
      default:
        walk(node, ctx);
    }
  }

  const plain = (n) => (n.type === 'JSXText' ? n.value.replace(/\s+/g, ' ')
    : n.type === 'JSXElement' ? n.children.map(plain).join('')
    : n.type === 'JSXExpressionContainer' ? (isStr(n.expression) ? n.expression.value : n.expression.type === 'JSXEmptyExpression' ? '' : '…') : '');

  function walk(n, ctx) {
    if (!n || typeof n !== 'object') return;
    if (Array.isArray(n)) { n.forEach((x) => walk(x, ctx)); return; }
    switch (n.type) {
      case 'ImportDeclaration': case 'ExportAllDeclaration': return;
      case 'FunctionDeclaration': case 'ClassDeclaration':
        if (ctx.top) ctx = { ...ctx, component: n.id?.name || 'Page', top: false };
        break;
      case 'VariableDeclarator':
        if (ctx.top) ctx = { ...ctx, component: nameOf(n.id) || 'Page', top: false };
        if (split.includes(nameOf(n.id))) {
          for (const p of n.init.properties) walk(p.value, { ...ctx, component: `${ctx.component}/${nameOf(p.key)}` });
          return;
        }
        if (n.init?.type === 'ArrayExpression' && n.init.elements.length && n.init.elements.every(isStr)) { visible(n.init, ctx); return; }
        break;
      case 'JSXText': {
        const raw = code.slice(n.start, n.end);
        const lead = raw.length - raw.trimStart().length;
        const text = n.value.trim().replace(/\s*\n\s*/g, ' ');
        if (!hasWords(text)) return;
        add({ ...n, start: n.start + lead, end: n.start + raw.trimEnd().length }, 'text', text, ctx, { jsx: true });
        return;
      }
      case 'JSXElement': {
        walk(n.openingElement, { ...ctx, seo: n.openingElement.name.name === 'SEO' });
        const full = n.children.length > 1 ? plain(n).trim() : '';
        const label = full && full.length < 200 ? full : ctx.label;
        const inner = { ...ctx, label };
        for (const c of n.children) {
          if (c.type === 'JSXExpressionContainer') visible(c.expression, inner); else walk(c, inner);
        }
        return;
      }
      case 'JSXAttribute': {
        const name = n.name.type === 'JSXNamespacedName' ? '' : n.name.name;
        if (SKIP_ATTRS.has(name)) { if (n.value?.type === 'JSXExpressionContainer') walk(n.value, { ...ctx, quiet: true }); return; }
        const v = n.value?.type === 'JSXExpressionContainer' ? n.value.expression : n.value;
        const c = { ...ctx, seo: false, noLink: name === 'placeholder', label: (ctx.seo && SEO_LABELS[name]) || labelFor(name) };
        if (isStr(n.value)) attrs.add(n.value.start); // alt="x" → needs braces when replaced
        if (isStr(v) && IMAGE.test(v.value)) visible(v, c);
        else if (LINK_KEYS.has(name)) visible(v, { ...c, link: true });
        else if (TEXT_ATTRS.has(name)) visible(v, c);
        else walk(v, c);
        return;
      }
      case 'ObjectProperty': {
        const key = String(nameOf(n.key));
        if (key === 'icon' || key === 'color' || key === 'id' || key === 'key' || key === 'className' || key === 'gradient') return;
        const path = ctx.path !== undefined ? [ctx.path, key].filter(Boolean).join('.') : undefined;
        const c = { ...ctx, component: ctx.trans ? path.split('.')[0] : ctx.component, label: ctx.trans ? ctx.label : labelFor(key), path };
        if (ctx.trans) {
          if (c.path && usedPaths && !['StringLiteral', 'TemplateLiteral', 'ArrayExpression'].includes(n.value.type)) { walk(n.value, c); return; }
          if (usedPaths && !usedPaths(c.path)) return;
          visible(n.value, { ...c, label: labelFor(key) });
          return;
        }
        if (LINK_KEYS.has(key) && isStr(n.value)) { visible(n.value, { ...c, link: true }); return; }
        if (TEXT_KEYS.has(key) || (isStr(n.value) && IMAGE.test(n.value.value))) { visible(n.value, c); return; }
        if (n.value.type === 'AssignmentPattern') break;
        if (n.value.type === 'ArrayExpression' && !SKIP_ARRAYS.has(key) && n.value.elements.some((e) => isStr(e) && /[A-Z ]/.test(e.value) && !CLASSES.test(e.value))) { visible(n.value, c); return; }
        if (isStr(n.value) && / /.test(n.value.value) && !CLASSES.test(n.value.value)) { visible(n.value, c); return; }
        break;
      }
      case 'CallExpression': {
        const fn = nameOf(n.callee.property) ?? nameOf(n.callee) ?? '';
        if (/^set\w*(Error|Status|Message)s?$|^(imgV|alert)$/.test(fn)) { n.arguments.forEach((a) => visible(a, ctx)); return; }
        break;
      }
      case 'AssignmentPattern':
        if (TEXT_ATTRS.has(nameOf(n.left))) { visible(n.right, { ...ctx, label: `Default ${nameOf(n.left)}` }); return; }
        break;
      case 'NewExpression':
        if (nameOf(n.callee) === 'Error') { n.arguments.forEach((a) => visible(a, { ...ctx, label: 'Error message' })); return; }
        break;
      case 'MemberExpression':
        // ['A', 'B'].map(…) in the markup
        if (n.object.type === 'ArrayExpression' && n.object.elements.length && n.object.elements.every(isStr)) { visible(n.object, ctx); return; }
        break;
      case 'AssignmentExpression':
        if (n.operator === '+=' && isStr(n.right)) { visible(n.right, ctx); return; }
        if (/error/i.test(code.slice(n.left.start, n.left.end))) { visible(n.right, ctx); return; }
        break;
      case 'StringLiteral':
        if (!ctx.quiet && !taken.has(n.start) && /[A-Za-z]/.test(n.value) && (/[A-Z]| /.test(n.value) || IMAGE.test(n.value))) leftovers.push({ why: 'other', v: n.value, line: n.loc.start.line });
        return;
      case 'TemplateLiteral': {
        const t = templateText(n);
        if (!ctx.quiet && / /.test(t)) leftovers.push({ why: 'template', v: t, line: n.loc.start.line });
        break;
      }
    }
    for (const k in n) if (k !== 'loc' && k !== 'extra' && !k.endsWith('Comments')) walk(n[k], ctx);
  }

  const trans = file.endsWith('translations.js');
  walk(ast.program, trans ? { top: true, component: 'translations', trans: true, path: '' } : { top: true, component: 'Page' });
  entries.sort((a, b) => a.start - b.start);
  for (const e of entries) {
    const base = [file, e.component, e.kind, e.text].join('\0');
    const nth = seen.get(base) || 0;
    seen.set(base, nth + 1);
    e.attr = attrs.has(e.start);
    e.id = hash(nth ? `${base}\0${nth}` : base);
  }
  return { entries, leftovers, ast };
}

// index.html: the title and description shown when a link to the site is
// shared (WhatsApp, LinkedIn…), read before any JavaScript runs.
export function extractHtml(html) {
  const wanted = [
    [/<title>([^<]*)<\/title>/, 'Browser title before the page loads'],
    [/<meta property="og:title" content="([^"]*)"/, 'Title on WhatsApp / LinkedIn / Facebook'],
    [/<meta property="og:description" content="([^"]*)"/, 'Description on WhatsApp / LinkedIn / Facebook'],
    [/<meta name="twitter:title" content="([^"]*)"/, 'Title on X (Twitter)'],
    [/<meta name="twitter:description" content="([^"]*)"/, 'Description on X (Twitter)'],
  ];
  return wanted.flatMap(([re, label]) => {
    const m = re.exec(html);
    if (!m) return [];
    const start = m.index + m[0].indexOf(m[1], m[0].indexOf(label.startsWith('Browser') ? '>' : 'content="'));
    return [{ id: hash(`index.html\0${label}`), kind: 'text', text: m[1], component: 'LinkPreview', label, start, end: start + m[1].length }];
  }).sort((x, y) => x.start - y.start);
}
