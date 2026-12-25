import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiChevronDown, FiChevronRight, FiRotateCcw, FiSearch } from 'react-icons/fi';
import { orderSections, sectionLabel } from '../lib/siteMap';
import { ImageInput } from './fields';
import { Badge, EmptyState, cx } from './ui';

const KIND_LABEL = { text: 'Text', image: 'Image', link: 'Link' };

const Entry = memo(function Entry({ entry, value, edited, readOnly, onSet }) {
  const id = `pt-${entry.id}`;
  const set = (v) => onSet(entry, v);
  const tokens = entry.text.match(/\{\d+\}/g);
  let input;
  if (entry.kind === 'image') {
    input = readOnly ? <p className="font-mono text-xs">{value}</p> : <ImageInput id={id} value={value} onChange={set} />;
  } else if (entry.kind === 'link') {
    input = <input id={id} className="input font-mono text-xs" disabled={readOnly} value={value} maxLength={500} onChange={(e) => set(e.target.value)} />;
  } else if (value.length > 70 || entry.text.length > 70 || value.includes('\n')) {
    const rows = value.split('\n').reduce((n, line) => n + Math.max(1, Math.ceil(line.length / 90)), 0);
    input = <textarea id={id} className="input" rows={Math.min(14, rows + 1)} disabled={readOnly} value={value} maxLength={5000} onChange={(e) => set(e.target.value)} />;
  } else {
    input = <input id={id} className="input" disabled={readOnly} value={value} maxLength={5000} onChange={(e) => set(e.target.value)} />;
  }
  return (
    <li className={cx('px-4 py-3', edited && 'bg-warn/5')}>
      <div className="mb-1.5 flex items-start justify-between gap-3">
        <label htmlFor={id} className="min-w-0 text-xs font-medium text-muted">{entry.label || KIND_LABEL[entry.kind]}</label>
        {edited && (
          <span className="flex shrink-0 items-center gap-2">
            <Badge tone="warn">Edited</Badge>
            {!readOnly && (
              <button type="button" onClick={() => set(entry.text)} className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline">
                <FiRotateCcw className="h-3 w-3" aria-hidden /> Reset
              </button>
            )}
          </span>
        )}
      </div>
      {input}
      {tokens && <p className="mt-1 text-xs text-muted">Keep {[...new Set(tokens)].join(', ')} — the website fills {tokens.length > 1 ? 'these' : 'this'} in automatically.</p>}
      {edited && <p className="mt-1 break-words text-xs text-muted">Original: {entry.text}</p>}
    </li>
  );
});

// Editor for a "Page Text & Images" section. `value` holds only the edits
// ({ entryId: newValue }); everything else shows the website's original.
export default function PageTextEditor({ definition, value, onChange, readOnly }) {
  const [params] = useSearchParams();
  const [q, setQ] = useState(params.get('q') || '');
  const [filter, setFilter] = useState('all');
  const ordered = useMemo(() => orderSections(definition.key, definition.sections), [definition]);
  // ?section=… (from the Website Content list) opens those parts and scrolls to the first.
  const [wanted] = useState(() => params.getAll('section').filter((t) => ordered.some((s) => s.title === t)));
  const [open, setOpen] = useState(() => new Set(wanted.length ? wanted : [ordered[0]?.title]));
  const target = useRef(null);
  useEffect(() => { target.current?.scrollIntoView({ block: 'start' }); }, []);
  // While filtering, keep a row in place even if typing makes it stop matching.
  const touched = useRef(new Set());

  const latest = useRef(value);
  latest.current = value;
  const onSet = useCallback((entry, v) => {
    touched.current.add(entry.id);
    const next = { ...latest.current };
    if (v === entry.text) delete next[entry.id];
    else next[entry.id] = v;
    // Catalog order, so undoing an edit by hand reads as "no changes".
    const sorted = {};
    for (const s of definition.sections) for (const e of s.entries) if (e.id in next) sorted[e.id] = next[e.id];
    latest.current = sorted;
    onChange(sorted);
  }, [definition, onChange]);

  const needle = q.trim().toLowerCase();
  const filtering = needle !== '' || filter !== 'all';
  const sections = useMemo(() => ordered
    .map((s) => ({
      ...s,
      shown: s.entries.filter((e) => {
        if (filtering && touched.current.has(e.id)) return true;
        if (filter === 'edited' && !(e.id in value)) return false;
        if (KIND_LABEL[filter] && e.kind !== filter) return false;
        return !needle || (value[e.id] ?? e.text).toLowerCase().includes(needle) || e.text.toLowerCase().includes(needle);
      }),
    }))
    .filter((s) => s.shown.length), [ordered, value, needle, filter, filtering]);

  const toggle = (title) => setOpen((prev) => {
    const next = new Set(prev);
    if (!next.delete(title)) next.add(title);
    return next;
  });
  const search = (fn) => (v) => { touched.current.clear(); fn(v); };
  const editedCount = Object.keys(value).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row">
        <label className="relative flex-1">
          <span className="sr-only">Search this page</span>
          <FiSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
          <input type="search" className="input pl-9" placeholder="Type the words you see on the website…" value={q} onChange={(e) => search(setQ)(e.target.value)} />
        </label>
        <select className="input sm:w-44" aria-label="Show" value={filter} onChange={(e) => search(setFilter)(e.target.value)}>
          <option value="all">Everything</option>
          <option value="text">Text only</option>
          <option value="image">Images only</option>
          <option value="link">Links only</option>
          <option value="edited">Edited ({editedCount})</option>
        </select>
      </div>

      {!sections.length && <EmptyState icon={FiSearch} title="Nothing found">Try fewer words, or search the whole website from the Website Content page.</EmptyState>}

      {sections.map((s) => {
        const isOpen = filtering || open.has(s.title);
        const edits = s.entries.filter((e) => e.id in value).length;
        return (
          <section key={s.title} ref={s.title === wanted[0] ? target : undefined} className="scroll-mt-20 overflow-hidden rounded-lg border border-line">
            <h2>
              <button type="button" disabled={filtering} onClick={() => toggle(s.title)} aria-expanded={isOpen} className="flex w-full items-center gap-2 bg-subtle/60 px-4 py-3 text-left font-semibold enabled:hover:text-accent">
                {isOpen ? <FiChevronDown className="h-4 w-4 shrink-0" aria-hidden /> : <FiChevronRight className="h-4 w-4 shrink-0" aria-hidden />}
                <span className="min-w-0 flex-1 truncate">{sectionLabel(definition.key, s.title)}</span>
                {edits > 0 && <Badge tone="warn">{edits} edited</Badge>}
                <span className="text-xs font-normal text-muted">{s.shown.length} item{s.shown.length === 1 ? '' : 's'}</span>
              </button>
            </h2>
            {isOpen && (
              <ul className="divide-y divide-line border-t border-line">
                {s.shown.map((e) => (
                  <Entry key={e.id} entry={e} value={value[e.id] ?? e.text} edited={e.id in value} readOnly={readOnly} onSet={onSet} />
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}
