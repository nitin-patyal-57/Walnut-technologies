import { Router } from 'express';
import { z } from 'zod';
import { audit } from '../lib/audit.js';
import { defaultContentValue, loadAllContent, publishedSnapshot, same, triggerDeploy } from '../lib/content.js';
import { badRequest, conflict, forbidden, notFound, parse, unauthorized } from '../lib/http.js';
import { can } from '../lib/permissions.js';
import { COLLECTIONS, getCollection, validateCollection } from '../content/schemas.js';
import { requirePermission } from '../middleware/auth.js';
import { Content, ContentVersion } from '../models/Content.js';

const router = Router();

function definitionOr404(key) {
  const def = getCollection(key);
  if (!def) throw notFound('Unknown content section');
  return def;
}

const countOf = (def, value) => {
  if (def.kind === 'list') return (value || []).length;
  if (def.kind === 'pageText') return Object.keys(value || {}).length;
  return null;
};

// content:read / content:edit cover every section; a section-scoped grant
// (content:read:<key>) covers only that one section. Runs after requireAuth,
// so req.user is always present.
const requireSection = (action) => (req, res, next) => {
  if (!req.user) throw unauthorized();
  const role = req.user.role;
  if (can(role, `content:${action}`)) return next();
  if (req.params.key && can(role, `content:${action}:${req.params.key}`)) return next();
  throw forbidden();
};

const canPublishSection = (role, key) => can(role, 'content:publish') || can(role, `content:publish:${key}`);
const hasAnyPublishPermission = (role) => can(role, 'content:publish') || COLLECTIONS.some((c) => can(role, `content:publish:${c.key}`));

const visibleTo = (role) => COLLECTIONS.filter((def) => can(role, 'content:read') || can(role, `content:read:${def.key}`));

// "Where do I change this?" - finds the wording an editor sees on the website,
// in every section they may open.
router.get('/search', async (req, res) => {
  const visible = visibleTo(req.user.role);
  if (!visible.length) throw forbidden();
  const q = String(req.query.q || '').trim().toLowerCase().slice(0, 200);
  if (q.length < 2) return res.json({ results: [], total: 0 });
  const docs = await loadAllContent();
  const results = [];
  const hit = (def, section, text) => {
    if (typeof text === 'string' && text.toLowerCase().includes(q)) {
      results.push({ key: def.key, group: def.group, label: def.label, kind: def.kind, section, text: text.slice(0, 200) });
    }
  };
  for (const def of visible) {
    const draft = docs.get(def.key)?.draft ?? defaultContentValue(def);
    if (def.kind === 'pageText') {
      for (const s of def.sections) for (const e of s.entries) hit(def, s.title, draft[e.id] ?? e.text);
    } else {
      (function walk(value, section) {
        if (Array.isArray(value)) value.forEach((v) => walk(v, (typeof v?.title === 'string' && v.title) || section));
        else if (value && typeof value === 'object') Object.values(value).forEach((v) => walk(v, section));
        else hit(def, section, value);
      })(draft, '');
    }
  }
  return res.json({ results: results.slice(0, 60), total: results.length });
});

router.get('/schemas', requirePermission('content:read'), (req, res) => {
  res.json({ collections: COLLECTIONS });
});

router.get('/', async (req, res) => {
  const role = req.user.role;
  // Scoped roles see only the sections they own — never the full index.
  const visible = visibleTo(role);
  if (!visible.length) throw forbidden();
  const docs = await loadAllContent();
  res.json({
    collections: visible.map((def) => {
      const doc = docs.get(def.key);
      return {
        key: def.key,
        label: def.label,
        group: def.group,
        kind: def.kind,
        description: def.description,
        count: countOf(def, doc?.draft),
        changed: doc ? !same(doc.draft, doc.published ?? defaultContentValue(def)) : false,
        draftUpdatedAt: doc?.draftUpdatedAt,
        publishedAt: doc?.publishedAt,
      };
    }),
  });
});

router.get('/versions', async (req, res) => {
  const role = req.user.role;
  const fullRead = can(role, 'content:read');
  if (!fullRead && !hasAnyPublishPermission(role)) throw forbidden();
  const scopedKeys = fullRead ? null : COLLECTIONS.filter((c) => canPublishSection(role, c.key)).map((c) => c.key);
  const filter = scopedKeys ? { changedKeys: { $in: scopedKeys } } : {};
  const versions = await ContentVersion.find(filter, { snapshot: 0 }).sort({ createdAt: -1 }).limit(50);
  res.json({ versions });
});

router.post('/publish', async (req, res) => {
  if (!hasAnyPublishPermission(req.user.role)) throw forbidden();
  const { note } = parse(z.object({ note: z.string().trim().max(300).optional() }), req.body || {});
  const docs = await loadAllContent();
  const changed = [...docs.values()].filter(
    (d) => canPublishSection(req.user.role, d.key) && !same(d.draft, d.published ?? defaultContentValue(definitionOr404(d.key))),
  );
  if (!changed.length) throw badRequest('There are no unpublished changes', 'NOTHING_TO_PUBLISH');

  const now = new Date();
  for (const doc of changed) {
    doc.published = doc.draft;
    doc.publishedAt = now;
    doc.markModified('published');
    await doc.save();
  }

  const deploy = await triggerDeploy();
  const version = await ContentVersion.create({
    snapshot: await publishedSnapshot(),
    changedKeys: changed.map((d) => d.key),
    note,
    publishedBy: req.user._id,
    publishedByName: req.user.name,
    deploy,
  });
  await audit(req, 'content.published', { target: version._id.toString(), meta: { changed: version.changedKeys, deploy: deploy.status } });
  res.json({ version: { ...version.toObject(), snapshot: undefined }, deploy });
});

router.post('/versions/:id/restore', requirePermission('content:publish'), async (req, res) => {
  const source = await ContentVersion.findById(req.params.id);
  if (!source) throw notFound('Version not found');

  const docs = await loadAllContent();
  const changedKeys = [];
  const now = new Date();
  for (const def of COLLECTIONS) {
    // Versions from before page text was editable showed the original wording.
    if (!(def.key in source.snapshot) && !(def.kind === 'pageText' && docs.has(def.key))) continue;
    const value = source.snapshot[def.key] ?? defaultContentValue(def);
    const doc = docs.get(def.key) || new Content({ key: def.key });
    if (!same(doc.published, value) || !same(doc.draft, value)) changedKeys.push(def.key);
    doc.published = value;
    doc.draft = value;
    doc.publishedAt = now;
    doc.draftUpdatedAt = now;
    doc.draftUpdatedBy = req.user._id;
    doc.markModified('published');
    doc.markModified('draft');
    await doc.save();
  }

  const deploy = await triggerDeploy();
  const version = await ContentVersion.create({
    snapshot: await publishedSnapshot(),
    changedKeys,
    note: `Restored version from ${source.createdAt.toISOString().slice(0, 16).replace('T', ' ')}`,
    publishedBy: req.user._id,
    publishedByName: req.user.name,
    restoredFrom: source._id,
    deploy,
  });
  await audit(req, 'content.restored', { target: source._id.toString(), meta: { changed: changedKeys, deploy: deploy.status } });
  res.json({ version: { ...version.toObject(), snapshot: undefined }, deploy });
});

router.get('/:key', requireSection('read'), async (req, res) => {
  const def = definitionOr404(req.params.key);
  const doc = await Content.findOne({ key: def.key });
  const fallback = defaultContentValue(def);
  const published = doc?.published ?? fallback;
  const draft = doc?.draft ?? fallback;
  // Tell the editor when Section Visibility hides this whole list, otherwise
  // switching single items on would seem to do nothing. `draft` is what the
  // next publish makes live.
  let sectionHidden = false;
  if (def.shownIn) {
    const visibility = await Content.findOne({ key: 'sectionVisibility' });
    sectionHidden = visibility?.draft?.[def.shownIn.page]?.[def.shownIn.section] === 'Hidden';
  }
  res.json({
    sectionHidden,
    definition: def,
    draft,
    published,
    changed: doc ? !same(draft, published) : false,
    draftUpdatedAt: doc?.draftUpdatedAt,
    publishedAt: doc?.publishedAt,
  });
});

router.put('/:key', requireSection('edit'), async (req, res) => {
  const def = definitionOr404(req.params.key);
  const { data, error } = validateCollection(def, req.body?.data);
  if (error) throw badRequest(error, 'VALIDATION');

  // Optimistic locking: the client echoes the draftUpdatedAt it loaded. If the
  // draft moved on underneath (another editor saved, published or restored),
  // answer 409 instead of silently overwriting their work. Every writer must
  // send the field — omitting it is a client bug, not "overwrite anything".
  if (!req.body || !('baseUpdatedAt' in req.body)) {
    throw badRequest('baseUpdatedAt is required — send the draftUpdatedAt you loaded, or null for a never-saved section', 'VALIDATION');
  }
  const base = req.body.baseUpdatedAt;
  if (base !== null && typeof base !== 'string') {
    throw badRequest('baseUpdatedAt must be an ISO date or null', 'VALIDATION');
  }
  const baseDate = base === null ? null : new Date(base);
  if (baseDate !== null && Number.isNaN(baseDate.getTime())) {
    throw badRequest('baseUpdatedAt must be an ISO date or null', 'VALIDATION');
  }

  let doc;
  try {
    // Compare-and-swap: the filter carries the version the editor loaded, so a
    // concurrent save can never be silently clobbered (duplicate key on `key`
    // means someone else holds a different version → 409 below).
    doc = await Content.findOneAndUpdate(
      { key: def.key, draftUpdatedAt: baseDate },
      { $set: { draft: data, draftUpdatedAt: new Date(), draftUpdatedBy: req.user._id } },
      { new: true, upsert: true },
    );
  } catch (err) {
    if (err?.code !== 11000) throw err;
    const current = await Content.findOne({ key: def.key }).populate('draftUpdatedBy', 'name');
    throw conflict(
      `${current?.draftUpdatedBy?.name || 'Someone else'} saved this section while you were editing. Reload to get their version, or overwrite with yours.`,
      { draftUpdatedAt: current?.draftUpdatedAt ?? null, draftUpdatedBy: current?.draftUpdatedBy?.name || null },
    );
  }

  await audit(req, 'content.saved', { target: def.key, meta: { count: countOf(def, data) } });
  res.json({ draft: doc.draft, changed: !same(doc.draft, doc.published ?? defaultContentValue(def)), draftUpdatedAt: doc.draftUpdatedAt });
});

router.post('/:key/discard', requireSection('edit'), async (req, res) => {
  const def = definitionOr404(req.params.key);
  const doc = await Content.findOne({ key: def.key });
  if (!doc) throw notFound();
  doc.draft = doc.published ?? defaultContentValue(def);
  doc.draftUpdatedAt = new Date();
  doc.draftUpdatedBy = req.user._id;
  doc.markModified('draft');
  await doc.save();
  await audit(req, 'content.discarded', { target: def.key });
  res.json({ draft: doc.draft, changed: false });
});

export default router;
