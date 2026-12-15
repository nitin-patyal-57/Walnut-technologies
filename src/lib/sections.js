// Section visibility — driven by Admin > Content > Section Visibility.
//
// Each entry says whether a section of the site is shown to visitors. The
// admin sets it to Hidden and publishes; scripts/fetch-content.mjs then pulls
// the published value into src/data/content.json on the next build.
//
// Anything that is missing (an older content.json, a section added to the site
// before its toggle existed) counts as visible, so the site never blanks out
// just because a key is absent.
import { sectionVisibility } from '../data/content';

// isSectionVisible('career', 'openings') === false  -> the section is hidden
export function isSectionVisible(group, key) {
  return sectionVisibility?.[group]?.[key] !== 'Hidden';
}

// Shorthand for components that render <section hidden={...}> or return null.
export function sectionHidden(group, key) {
  return !isSectionVisible(group, key);
}
