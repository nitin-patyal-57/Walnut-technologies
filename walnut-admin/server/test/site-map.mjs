// The admin's Website Content screen is laid out by client/src/lib/siteMap.js.
// This keeps it in step with the sections that really exist.
import assert from 'node:assert/strict';
import { COLLECTIONS, getCollection } from '../src/content/schemas.js';
import { SECTION_ORDER, SITE_MAP, orderSections } from '../../client/src/lib/siteMap.js';

const steps = SITE_MAP.flatMap((p) => p.steps);
for (const { key, sections = [] } of steps) {
  const def = getCollection(key);
  assert.ok(def, `siteMap.js links to unknown section "${key}"`);
  for (const s of sections) assert.ok(def.sections.some((d) => d.title === s), `${key} has no part called "${s}"`);
}
for (const [key, titles] of Object.entries(SECTION_ORDER)) {
  for (const t of titles) assert.ok(getCollection(key)?.sections.some((d) => d.title === t), `${key} has no part called "${t}"`);
}
const listed = new Set(steps.map((s) => s.key));
assert.deepEqual(COLLECTIONS.filter((c) => !listed.has(c.key)).map((c) => c.key), [], 'sections missing from siteMap.js');

// A collection split over several steps must not leave any part out.
for (const key of new Set(steps.filter((s) => s.sections).map((s) => s.key))) {
  const covered = new Set(steps.filter((s) => s.key === key).flatMap((s) => s.sections));
  assert.deepEqual(getCollection(key).sections.map((s) => s.title).filter((t) => !covered.has(t)), [], `${key} parts missing from siteMap.js`);
}
for (const def of COLLECTIONS.filter((c) => c.sections)) {
  assert.equal(orderSections(def.key, def.sections).length, def.sections.length);
}
console.log('PASS  website content map matches the editable sections');
