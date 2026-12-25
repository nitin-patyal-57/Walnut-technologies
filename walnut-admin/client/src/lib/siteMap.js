// The order of the Website Content screen: the website's pages as a visitor
// meets them, and inside each page its parts from top to bottom.
//
// step.key      collection key from server/src/content/schemas.js
// step.sections (page text only) the parts of that collection the step opens
//
// A collection missing here is not lost - it shows under "Everything else".
// server/test/site-map.mjs checks the keys and sections against the schemas.
export const SITE_MAP = [
  {
    id: 'home', title: 'Home Page', path: '/', summary: 'The first page visitors see.',
    steps: [
      { title: 'Top banner', hint: 'Main headline, background picture, intro text and buttons', key: 'text_home', sections: ['Page text', 'Hero'] },
      { title: 'Numbers strip', hint: 'Headline numbers below the banner. The menu side panel shows them too', key: 'trustSignals' },
      { title: 'Solution cards', hint: 'WalkLab, BP monitor, Soundbox, Cluster and Smart Lock cards', key: 'text_home', sections: ['Solutions preview cards'] },
      { title: 'Production process and journey headings', hint: 'The 10 process pictures and the headings around the journey', key: 'text_home', sections: ['Production process & journey'] },
      { title: 'Our journey', hint: 'Year-by-year milestones: add, edit or reorder years', key: 'journey' },
      { title: 'Clients heading', hint: 'Heading, text and button above the logos', key: 'text_home', sections: ['Clients'] },
      { title: 'Certifications', hint: 'Certification stamps', key: 'certifications' },
      { title: 'Client logos', hint: 'The scrolling row of logos', key: 'clientLogos' },
      { title: 'Bottom call-to-action', hint: '"Ready to build your next product?" block', key: 'text_home', sections: ['Bottom call-to-action'] },
      { title: 'Google search title', hint: 'What Google and the browser tab show for this page', key: 'text_home', sections: ['Page title & Google search'] },
    ],
  },
  {
    id: 'about', title: 'About Page', path: '/about', summary: 'Who we are, our people and quality.',
    steps: [
      { title: 'All text and pictures', hint: 'Banner, numbers, our story, people, quality and bottom block', key: 'text_about' },
      { title: 'Evolution story pages', hint: 'Foundation, Innovation, Expansion and Today', key: 'text_evolution' },
      { title: 'Future story pages', hint: 'Global, Intelligent and Scalable', key: 'text_future' },
    ],
  },
  {
    id: 'solutions', title: 'Solutions Page', path: '/solutions', summary: 'All divisions, then one page for each division.',
    steps: [
      { title: 'Banner, headings and feature cards', hint: 'Text and pictures of the main Solutions page', key: 'text_solutions' },
      { title: 'Division cards', hint: 'Name, picture and description of each division', key: 'divisions' },
      { title: 'Neuro Rehab', hint: 'WalkLab, Weebo, tDCS, Repose, MedStim and Walkex', key: 'text_neuro' },
      { title: 'Medical', hint: 'Medical products, features and capabilities', key: 'text_medical' },
      { title: 'Fintech', hint: 'Soundbox models, features and services', key: 'text_fintech' },
      { title: 'Automotive', hint: 'Instrument clusters, features and capabilities', key: 'text_automotive' },
      { title: 'IoT', hint: 'GPS tracker, gateway and smart lock', key: 'text_iot' },
    ],
  },
  {
    id: 'process', title: 'Process Page', path: '/process', summary: 'How a product is made, step by step.',
    steps: [
      { title: 'Headings and pictures', hint: 'Page headings, step pictures and bottom block', key: 'text_process' },
      { title: 'Production steps', hint: 'Name and description of each of the 10 steps', key: 'process' },
      { title: 'Industry 4.0 cards', hint: 'Smart manufacturing technologies', key: 'industryFourTechnologies' },
      { title: 'Impact and benefits cards', hint: '"Delivering impact at every step"', key: 'impactBenefits' },
    ],
  },
  {
    id: 'expertise', title: 'Expertise Page', path: '/expertise', summary: 'The eight areas we work in.',
    steps: [
      { title: 'Banner and expertise cards', hint: 'Headings, card text and pictures', key: 'text_expertise' },
      { title: 'Detail page of each area', hint: 'The full page that opens from each card', key: 'text_expertiseDetail' },
    ],
  },
  {
    id: 'resources', title: 'Resources Page', path: '/resources', summary: 'Brochures and other downloads.',
    steps: [
      { title: 'Headings and request form', hint: 'Banner, filters and the document request form', key: 'text_resources' },
      { title: 'Brochures and documents', hint: 'Add, edit or remove PDFs and their descriptions', key: 'resources' },
    ],
  },
  {
    id: 'news', title: 'News Page', path: '/news', summary: 'Company news and announcements.',
    steps: [
      { title: 'Headings and buttons', hint: 'Banner, filters and bottom block', key: 'text_news' },
      { title: 'News articles', hint: 'Add, edit or remove articles', key: 'news' },
    ],
  },
  {
    id: 'career', title: 'Career Page', path: '/career', summary: 'Working at Walnut and open jobs.',
    steps: [
      { title: 'Banner, benefits and hiring steps', hint: 'Intro, why Walnut, life at Walnut and hiring process', key: 'careerPage' },
      { title: 'Team cards, numbers and job filters', hint: 'The remaining text and pictures on the page', key: 'text_career' },
      { title: 'Job openings', hint: 'Choose which jobs show on the website; add or edit jobs', key: 'careers' },
      { title: 'Job application form', hint: 'Questions and messages in the form', key: 'text_apply' },
    ],
  },
  {
    id: 'contact', title: 'Contact Page', path: '/contact', summary: 'Contact cards, enquiry form and map.',
    steps: [
      { title: 'All text and form labels', hint: 'Banner, contact cards, form and messages', key: 'text_contact' },
    ],
  },
  {
    id: 'every-page', title: 'On Every Page', summary: 'Parts that repeat across the whole website.',
    steps: [
      { title: 'Header and menus', hint: 'Menu names, dropdowns, side panel and mobile menu', key: 'text_header' },
      { title: 'Footer', hint: 'Footer columns, text and links', key: 'text_footer' },
      { title: 'Phone, email, address and social links', hint: 'Company details used across the website', key: 'brand' },
      { title: 'Pop-ups and messages', hint: 'Quote and call pop-ups, cookie notice and error pages', key: 'text_popups' },
    ],
  },
  {
    id: 'chat', title: 'Chat Assistant', summary: 'What the chat window says and the facts it answers from.',
    steps: [
      { title: 'Chat window and replies', hint: 'Greeting, quick replies and answers', key: 'text_chat' },
      { title: 'Chat greeting settings', hint: 'Not shown on the website at the moment. Use "Chat window and replies" instead', key: 'chatbot' },
      { title: 'Company story and numbers', hint: 'Used in answers. The About page itself is edited under About Page', key: 'about' },
      { title: 'Product details', hint: 'Used in answers and in links to a single product', key: 'products' },
      { title: 'Expertise list', hint: 'Used in answers. The page itself is edited under Expertise Page', key: 'expertise' },
      { title: 'Client sectors', hint: 'Industries and example clients used in answers', key: 'clientSectors' },
    ],
  },
  {
    id: 'legal', title: 'Legal Pages', summary: 'Linked at the bottom of every page.',
    steps: [
      { title: 'Privacy policy', hint: 'The full policy text', key: 'text_privacy' },
      { title: 'Terms of service', hint: 'The full terms text', key: 'text_terms' },
    ],
  },
  {
    id: 'settings', title: 'Page Settings', summary: 'Hide parts of the website or create new pages.',
    steps: [
      { title: 'Show or hide sections', hint: 'Turn any part of a page on or off without deleting it', key: 'sectionVisibility' },
      { title: 'Extra pages', hint: 'Create your own pages and add them to the menu', key: 'pages' },
    ],
  },
];

// Order of the parts inside a page-text editor where the source order differs
// from the page. Home takes its order from the steps above.
export const SECTION_ORDER = {
  text_home: SITE_MAP[0].steps.flatMap((s) => (s.key === 'text_home' ? s.sections : [])),
  text_header: ['Menu items', 'Header buttons', 'Header & company side panel', 'Social links', 'Mobile bottom menu'],
  text_solutions: ['Top banner', 'Page text', 'Division card', 'Feature cards', 'Stats strip'],
  text_neuro: [
    'Page text', 'Key features', ...['WalkLab', 'Weebo', 'tDCS', 'Repose', 'MedStim', 'Walkex'].flatMap((p) => [`${p} – features`, `${p} – numbers`]), 'Capabilities',
  ],
  text_medical: ['Page text', 'Key features', 'Products', 'Capabilities'],
  text_fintech: ['Page text', 'Soundbox models', 'Key features', 'Services'],
  text_automotive: ['Page text', 'Key features', 'Products', 'Capabilities'],
  text_iot: ['Page text', 'Key features', 'Products', 'Capabilities'],
  text_expertiseDetail: ['Page text'],
  text_evolution: ['Page text'],
  text_future: ['Page text'],
  text_resources: ['Page text', 'Resource card', 'Document request form'],
  text_news: ['Page text', 'Featured article', 'Article card', 'Timeline card', 'Article pop-up'],
  text_apply: ['Form steps', 'Application form', 'Form errors'],
  text_privacy: ['Page text', 'Policy text', 'Section card'],
  text_terms: ['Page text', 'Terms text', 'Section card'],
};

export function orderSections(key, sections) {
  const order = SECTION_ORDER[key] || [];
  const rank = (s) => { const i = order.indexOf(s.title); return i < 0 ? order.length : i; };
  return [...sections].sort((a, b) => rank(a) - rank(b)); // stable: unlisted ones keep their order
}

export function sectionLabel(key, title) {
  if (key === 'text_home' && title === 'Hero') return 'Banner intro and buttons';
  if (title !== 'Page text') return title;
  return key === 'text_home' ? 'Banner headline and picture' : 'Main headings, text and pictures';
}

export const stepLink = (step) =>
  `/content/${step.key}${step.sections ? `?${step.sections.map((s) => `section=${encodeURIComponent(s)}`).join('&')}` : ''}`;

// "Home Page › Solution cards" for a collection (and, for page text, a section).
export function whereIs(key, section) {
  for (const page of SITE_MAP) {
    const steps = page.steps.filter((s) => s.key === key);
    if (!steps.length) continue;
    const step = steps.find((s) => s.sections?.includes(section)) || (steps[0].sections ? null : steps[0]);
    return { page, step };
  }
  return null;
}
