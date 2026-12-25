import { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useBlocker, useParams } from 'react-router-dom';
import { FiArrowLeft, FiChevronDown, FiChevronRight, FiExternalLink, FiRotateCcw, FiSave } from 'react-icons/fi';
import { useAuth } from '../auth/AuthContext';
import ContentSearch from '../components/ContentSearch';
import { FieldGroup, ListEditor } from '../components/fields';
import PageTextEditor from '../components/PageTextEditor';
import { Alert, Badge, Button, ConfirmModal, PageHeader, PageLoader, cx, useToast } from '../components/ui';
import { api } from '../lib/api';
import { SITE_MAP, stepLink, whereIs } from '../lib/siteMap';

// Which pages are unfolded, kept for the tab so that coming back from an
// editor does not lose your place.
const OPEN_PAGES = 'wa-content-open';
function readOpenPages() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(OPEN_PAGES));
    if (Array.isArray(saved)) return saved;
  } catch { /* storage blocked or unreadable */ }
  return ['home'];
}

export function ContentIndex() {
  const { data, isLoading, error } = useQuery({ queryKey: ['content'], queryFn: () => api('/content') });

  const [open, setOpen] = useState(readOpenPages);

  const pages = useMemo(() => {
    const byKey = new Map((data?.collections || []).map((c) => [c.key, c]));
    const placed = SITE_MAP.map((page) => ({
      ...page,
      steps: page.steps.filter((s) => byKey.has(s.key)).map((s) => ({ ...s, collection: byKey.get(s.key) })),
    }));
    const listed = new Set(SITE_MAP.flatMap((p) => p.steps.map((s) => s.key)));
    const rest = [...byKey.values()].filter((c) => !listed.has(c.key));
    placed.push({
      id: 'other', title: 'Everything Else', summary: 'Parts not filed under a page yet.',
      steps: rest.map((c) => ({ title: c.label, hint: c.description, key: c.key, collection: c })),
    });
    return placed.filter((p) => p.steps.length);
  }, [data]);

  const toggle = (id) => {
    const next = open.includes(id) ? open.filter((x) => x !== id) : [...open, id];
    setOpen(next);
    try { sessionStorage.setItem(OPEN_PAGES, JSON.stringify(next)); } catch { /* storage blocked */ }
  };

  if (isLoading) return <PageLoader />;
  if (error) return <Alert>{error.message}</Alert>;
  const changed = data.collections.filter((c) => c.changed).length;

  return (
    <>
      <PageHeader
        title="Website Content"
        description="Edit text, lists and images used on www.walnutai.tech. Changes are saved as drafts until you publish."
        actions={changed > 0 && <Link to="/publish" className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-accent-ink hover:opacity-90">Publish {changed} change{changed > 1 ? 's' : ''}</Link>}
      />
      <ContentSearch>
        <p className="mb-3 text-sm text-muted">Or pick a page. Pages follow the website's order, and each page lists its parts from top to bottom.</p>
        <ol className="space-y-3">
          {pages.map((page, i) => {
            const isOpen = open.includes(page.id);
            const drafts = new Set(page.steps.filter((s) => s.collection.changed).map((s) => s.key)).size;
            return (
              <li key={page.id} className="card overflow-hidden">
                <div className="flex items-center gap-2 pr-4">
                  <h2 className="min-w-0 flex-1">
                    <button type="button" onClick={() => toggle(page.id)} aria-expanded={isOpen} aria-controls={`page-${page.id}`} className="flex w-full items-center gap-3 px-4 py-4 text-left hover:bg-subtle/60">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-semibold text-accent-ink">{i + 1}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold">{page.title}</span>
                        <span className="block text-xs text-muted">{page.summary}</span>
                      </span>
                      {drafts > 0 && <Badge tone="warn">{drafts} draft{drafts > 1 ? 's' : ''}</Badge>}
                      <FiChevronDown className={cx('h-4 w-4 shrink-0 text-muted transition-transform', isOpen && 'rotate-180')} aria-hidden />
                    </button>
                  </h2>
                  {page.path && (
                    <a href={`https://www.walnutai.tech${page.path}`} target="_blank" rel="noopener noreferrer" aria-label={`View ${page.title} on the website`} className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-accent hover:underline">
                      <FiExternalLink className="h-3.5 w-3.5" aria-hidden /> <span className="hidden sm:inline">View on website</span>
                    </a>
                  )}
                </div>
                {isOpen && (
                  <ol id={`page-${page.id}`} className="divide-y divide-line border-t border-line">
                    {page.steps.map((s, n) => (
                      <li key={`${s.key}-${s.title}`}>
                        <Link to={stepLink(s)} className="flex items-center gap-3 px-4 py-3 hover:bg-subtle/60">
                          <span className="w-8 shrink-0 text-center text-xs font-semibold text-muted">{i + 1}.{n + 1}</span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-sm font-medium">{s.title}</span>
                            <span className="block text-xs text-muted">{s.hint}</span>
                          </span>
                          {/* Drafts are tracked per collection, so a step showing only part of one can't tell whether the draft is its own. */}
                          {!s.sections && s.collection.changed && <Badge tone="warn">Draft</Badge>}
                          {s.collection.kind === 'list' && <span className="shrink-0 text-xs text-muted">{s.collection.count} item{s.collection.count === 1 ? '' : 's'}</span>}
                          <FiChevronRight className="h-4 w-4 shrink-0 text-muted" aria-hidden />
                        </Link>
                      </li>
                    ))}
                  </ol>
                )}
              </li>
            );
          })}
        </ol>
      </ContentSearch>
    </>
  );
}

export function ContentEdit() {
  const { key } = useParams();
  const { can } = useAuth();
  const toast = useToast();
  const qc = useQueryClient();
  const readOnly = !can('content:edit') && !can(`content:edit:${key}`);

  const { data, isLoading, error } = useQuery({ queryKey: ['content', key], queryFn: () => api(`/content/${key}`) });
  const [value, setValue] = useState(null);
  const [baseline, setBaseline] = useState('');
  const [saveError, setSaveError] = useState('');
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  // 409 from the server: someone else saved this section while we were editing.
  // Holds { draftUpdatedBy, draftUpdatedAt } and blocks saving until resolved.
  const [conflict, setConflict] = useState(null);

  useEffect(() => {
    if (data) {
      setValue(structuredClone(data.draft));
      setBaseline(JSON.stringify(data.draft));
    }
  }, [data]);

  const dirty = value !== null && JSON.stringify(value) !== baseline;

  // Warn before leaving with unsaved edits (tab close and in-app navigation).
  useEffect(() => {
    if (!dirty) return undefined;
    const handler = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [dirty]);
  const blocker = useBlocker(({ currentLocation, nextLocation }) => dirty && currentLocation.pathname !== nextLocation.pathname);

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ['content'] });
    qc.invalidateQueries({ queryKey: ['dashboard'] });
  };

  const save = useMutation({
    // Echo the version we loaded (draftUpdatedAt) so the server can reject a
    // stale write with 409 instead of clobbering a colleague's save.
    mutationFn: (opts = {}) =>
      api(`/content/${key}`, {
        method: 'PUT',
        body: {
          data: value,
          baseUpdatedAt: opts.baseUpdatedAt !== undefined ? opts.baseUpdatedAt : (data?.draftUpdatedAt ?? null),
        },
      }),
    onSuccess: (d) => {
      setValue(structuredClone(d.draft));
      setBaseline(JSON.stringify(d.draft));
      setSaveError('');
      setConflict(null);
      qc.setQueryData(['content', key], (old) => ({ ...old, draft: d.draft, changed: d.changed, draftUpdatedAt: d.draftUpdatedAt }));
      invalidate();
      toast('Draft saved — publish to make it live');
    },
    onError: (e) => {
      if (e.code === 'CONFLICT') {
        setSaveError('');
        setConflict(e.meta || {});
      } else {
        setSaveError(e.message);
      }
    },
  });

  // Conflict, choice 1: throw our local edits away and load the colleague's version.
  const loadTheirs = async () => {
    setSaveError('');
    try {
      const fresh = await api(`/content/${key}`);
      setConflict(null);
      qc.setQueryData(['content', key], fresh);
      setValue(structuredClone(fresh.draft));
      setBaseline(JSON.stringify(fresh.draft));
      toast('Loaded the latest version — your local edits were replaced');
    } catch (e) {
      setSaveError(e.message);
    }
  };

  // Conflict, choice 2: keep our edits and write them over their version. The
  // base is their save's timestamp from the 409 response, so this only succeeds
  // if nobody has saved yet another time since (then we 409 again → new choice).
  const overwriteWithMine = () => save.mutate({ baseUpdatedAt: conflict?.draftUpdatedAt ?? null });

  const discard = useMutation({
    mutationFn: () => api(`/content/${key}/discard`, { method: 'POST' }),
    onSuccess: (d) => {
      setValue(structuredClone(d.draft));
      setBaseline(JSON.stringify(d.draft));
      setConfirmDiscard(false);
      qc.setQueryData(['content', key], (old) => ({ ...old, draft: d.draft, changed: false }));
      invalidate();
      toast('Draft discarded');
    },
  });

  // Ctrl/Cmd+S saves.
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        if (dirty && !save.isPending && !readOnly && !conflict) save.mutate();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dirty, save, readOnly, conflict]);

  if (isLoading || value === null) return error ? <Alert>{error.message}</Alert> : <PageLoader />;
  const def = data.definition;
  const place = whereIs(key);
  const title = place?.step?.title || def.label;

  return (
    <div className="pb-24">
      {can('content:read') && (
        <Link to="/content" className="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-ink"><FiArrowLeft /> Website Content{place && ` › ${place.page.title}`}</Link>
      )}
      <PageHeader
        title={<span className="flex flex-wrap items-center gap-2">{title} {data.changed && <Badge tone="warn">Unpublished draft</Badge>}</span>}
        description={place?.step?.hint || def.description}
      />

      {readOnly && <Alert tone="info" className="mb-4">You have view-only access.</Alert>}

      {data.sectionHidden && (
        <Alert tone="warn" className="mb-4">
          The whole “{def.shownIn.label}” section is hidden on the website, so nothing in this list is visible to visitors.{' '}
          {can('content:edit')
            ? <>Set it to Visible in <Link to="/content/sectionVisibility" className="font-semibold underline">Show or hide sections</Link>.</>
            : 'Ask an admin to set it to Visible under Show or hide sections.'}
        </Alert>
      )}

      {conflict && (
        <Alert tone="warn" className="mb-4">
          <p>
            <strong>{conflict.draftUpdatedBy || 'Someone else'}</strong> saved this section while you were editing.
            Your changes are not saved yet — pick how to continue.
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Button size="sm" onClick={loadTheirs}>Load their version</Button>
            <Button size="sm" variant="ghost" onClick={overwriteWithMine} disabled={save.isPending}>Overwrite with mine</Button>
          </div>
        </Alert>
      )}

      <div className="card p-4 sm:p-6">
        {def.kind === 'pageText' ? (
          <PageTextEditor key={key} definition={def} value={value} onChange={setValue} readOnly={readOnly} />
        ) : def.kind === 'list' ? (
          <ListEditor field={def} value={value} onChange={setValue} idPrefix={key} readOnly={readOnly} />
        ) : (
          <FieldGroup fields={def.fields} value={value} onChange={setValue} idPrefix={key} readOnly={readOnly} />
        )}
      </div>

      {!readOnly && (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface/95 backdrop-blur lg:left-64">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
            <div className="min-w-0 flex-1 text-sm">
              {saveError ? <span className="text-danger">{saveError}</span>
                : conflict ? <span className="font-medium text-danger">Save blocked — someone else changed this section</span>
                : dirty ? <span className="font-medium text-warn">Unsaved changes</span>
                : data.changed ? <span className="text-muted">Draft saved · not yet live</span>
                : <span className="text-muted">Matches the live website</span>}
            </div>
            {data.changed && !dirty && <Button variant="ghost" icon={FiRotateCcw} onClick={() => setConfirmDiscard(true)}>Discard draft</Button>}
            {dirty && <Button variant="ghost" onClick={() => { setValue(JSON.parse(baseline)); setSaveError(''); }}>Undo edits</Button>}
            {data.changed && !dirty && (can('content:publish') || can(`content:publish:${key}`)) && <Link to="/publish" className="inline-flex items-center rounded-lg border border-line px-4 py-2 text-sm font-semibold hover:bg-subtle">Go to publish</Link>}
            <Button icon={FiSave} loading={save.isPending} disabled={!dirty || !!conflict} onClick={() => save.mutate()}>Save draft</Button>
          </div>
        </div>
      )}

      <ConfirmModal open={confirmDiscard} title="Discard draft?" confirmLabel="Discard" loading={discard.isPending} onConfirm={() => discard.mutate()} onClose={() => setConfirmDiscard(false)}>
        This section will go back to what's currently live on the website.
      </ConfirmModal>

      <ConfirmModal open={blocker.state === 'blocked'} title="Leave without saving?" confirmLabel="Leave" onConfirm={() => blocker.proceed?.()} onClose={() => blocker.reset?.()}>
        Your unsaved edits to {title} will be lost.
      </ConfirmModal>
    </div>
  );
}
