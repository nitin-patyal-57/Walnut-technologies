import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { FiSearch } from 'react-icons/fi';
import { api } from '../lib/api';
import { sectionLabel, whereIs } from '../lib/siteMap';
import { Alert } from './ui';

function placeOf(r) {
  const place = whereIs(r.key, r.section);
  const section = r.kind === 'pageText' && r.section ? sectionLabel(r.key, r.section) : r.section;
  const trail = place ? [place.page.title, place.step?.title, place.step?.sections ? '' : section] : [r.group, r.label, section];
  return trail.filter(Boolean).join(' › ');
}

// "Where do I change this?" — finds wording across every editable section.
export default function ContentSearch({ children }) {
  const [q, setQ] = useState('');
  const [term, setTerm] = useState('');
  useEffect(() => {
    const t = setTimeout(() => setTerm(q.trim()), 250);
    return () => clearTimeout(t);
  }, [q]);
  const active = term.length >= 2;
  const { data, error, isFetching } = useQuery({
    queryKey: ['content-search', term],
    queryFn: () => api(`/content/search?q=${encodeURIComponent(term)}`),
    enabled: active,
    gcTime: 0,
  });

  return (
    <>
      <label className="relative mb-6 block">
        <span className="sr-only">Search the whole website</span>
        <FiSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
        <input type="search" className="input py-3 pl-9" placeholder="What do you want to change? Type any words you see on the website…" value={q} onChange={(e) => setQ(e.target.value)} />
      </label>
      {!active ? children : error ? <Alert>{error.message}</Alert> : !data ? <p className="text-muted">Searching…</p> : (
        <div aria-live="polite" className={isFetching ? 'opacity-60' : ''}>
          <p className="mb-3 text-muted">
            {data.total === 0 ? 'No matching text. Try fewer words — a heading in two colours is stored as two pieces.'
              : data.total > data.results.length ? `Showing the first ${data.results.length} of ${data.total} matches` : `${data.total} match${data.total === 1 ? '' : 'es'}`}
          </p>
          <ul className="card divide-y divide-line overflow-hidden">
            {data.results.map((r, i) => (
              <li key={`${r.key}-${i}`}>
                <Link to={r.kind === 'pageText' ? `/content/${r.key}?q=${encodeURIComponent(term)}` : `/content/${r.key}`} className="block px-4 py-3 hover:bg-subtle/60">
                  <span className="block break-words font-medium">{r.text}</span>
                  <span className="mt-0.5 block text-xs text-muted">{placeOf(r)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
