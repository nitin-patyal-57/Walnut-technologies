// How the extracted copy is presented in the admin: which page each source
// file belongs to, and a readable name for each section.
//
// A new component needs no entry here - it lands on "Other" under its own name
// until someone files it.

// key → admin section (collection key is `text_<key>`), in display order.
export const PAGES = [
  ['home', 'Home Page', 'Hero, process strip, journey headings, solution cards, stats, clients and call-to-action.'],
  ['header', 'Header & Menus', 'Menu names, dropdown pictures, company side panel, mobile menu and logo.'],
  ['footer', 'Footer', 'Footer text, columns, links and address.'],
  ['about', 'About Page', 'Every heading, paragraph, number and photo on the About page.'],
  ['evolution', 'About › Evolution Stories', 'The story pages opened from About (Foundation, Innovation, Expansion…).'],
  ['future', 'About › Future Stories', 'The future-vision pages (Global, Intelligent, Scalable).'],
  ['solutions', 'Solutions Page', 'Banner, feature cards, stats and headings of the main Solutions page.'],
  ['neuro', 'Solutions › Neuro Rehab', 'WalkLab, Weebo, tDCS, Repose, MedStim and Walkex tiles, features and photos.'],
  ['medical', 'Solutions › Medical', 'Medical product tiles, features and capabilities.'],
  ['fintech', 'Solutions › Fintech', 'Soundbox models, key features, services and the terminal management block.'],
  ['automotive', 'Solutions › Automotive', 'Cluster display tiles, features and capabilities.'],
  ['iot', 'Solutions › IoT', 'GPS tracker, gateway and smart lock tiles, features and capabilities.'],
  ['process', 'Process Page', 'Headings, step pictures and call-to-action of the Process page.'],
  ['expertise', 'Expertise Page', 'Banner, headings and pictures of the Expertise page.'],
  ['expertiseDetail', 'Expertise › Detail Pages', 'The full page behind each expertise area.'],
  ['resources', 'Resources Page', 'Headings, filters and the document request form.'],
  ['news', 'News Page', 'Headings, buttons and the article pop-up.'],
  ['career', 'Career Page', 'Headings, team cards, stats and job filters.'],
  ['apply', 'Job Application Form', 'Every label, option, hint and message in the application form.'],
  ['contact', 'Contact Page', 'Headings, form labels, options and messages.'],
  ['privacy', 'Privacy Policy', 'The full privacy policy text.'],
  ['terms', 'Terms of Service', 'The full terms text.'],
  ['chat', 'Chat Assistant Text', 'Quick replies and the answers the chat assistant gives.'],
  ['popups', 'Pop-ups & Site-wide', 'Quote and call pop-ups, cookie notice, shared call-to-action, error pages and link previews.'],
  ['other', 'Other', 'Text from parts of the site that have not been filed under a page yet.'],
];

const FILES = {
  'pages/HomePage.jsx': 'home', 'components/Hero.jsx': 'home',
  'components/Navbar.jsx': 'header', 'components/MobileBottomNav.jsx': 'header',
  'components/Footer.jsx': 'footer',
  'pages/AboutPage.jsx': 'about', 'pages/EvolutionDetailPage.jsx': 'evolution', 'pages/FutureDetailPage.jsx': 'future',
  'pages/SolutionsPage.jsx': 'solutions', 'components/Solutions.jsx': 'solutions',
  'components/NeuroShowcase.jsx': 'neuro', 'components/MedicalShowcase.jsx': 'medical', 'components/ProductShowcase.jsx': 'fintech',
  'components/AutomotiveShowcase.jsx': 'automotive', 'components/IoTShowcase.jsx': 'iot',
  'pages/ProcessPage.jsx': 'process', 'components/Process.jsx': 'process',
  'pages/ExpertisePage.jsx': 'expertise', 'components/Expertise.jsx': 'expertise', 'pages/ExpertiseDetailPage.jsx': 'expertiseDetail',
  'pages/ResourcesPage.jsx': 'resources', 'components/Resources.jsx': 'resources',
  'pages/NewsPage.jsx': 'news', 'components/News.jsx': 'news',
  'pages/CareerPage.jsx': 'career', 'pages/JobApplicationPage.jsx': 'apply', 'pages/ContactPage.jsx': 'contact',
  'pages/PrivacyPage.jsx': 'privacy', 'pages/TermsPage.jsx': 'terms',
  'components/ChatWidget.jsx': 'chat', 'data/chatKnowledge.js': 'chat',
  ...Object.fromEntries([
    'App', 'components/QuoteModal', 'components/ScheduleCallModal', 'components/Modal', 'components/ConsentBanner', 'components/InstallPrompt',
    'components/WhatsAppButton', 'components/CtaSection', 'components/ErrorBoundary', 'components/Skeleton', 'components/Preloader',
    'components/SEO', 'pages/NotFound', 'components/ProductTile', 'pages/DynamicPage',
  ].map((f) => [`${f}.jsx`, 'popups'])),
  'utils/sendEmail.js': 'popups', 'index.html': 'popups',
};

// translations.js namespaces that are not named after their page.
const NAMESPACES = {
  nav: 'header', mobile: 'header', hero: 'home', divisions: 'home', journey: 'home', clients: 'home', stats: 'home', cta: 'home',
  careerExtended: 'career', job: 'apply', quote: 'popups', schedule: 'popups', consent: 'popups', error: 'popups',
};

const SECTIONS = {
  JourneySection: 'Production process & journey', DivisionsPreview: 'Solutions preview cards', CTASection: 'Bottom call-to-action',
  HomePage: 'Page title & Google search', navLinks: 'Menu items', socialLinks: 'Social links', bottomNavItems: 'Mobile bottom menu',
  MobileBottomNav: 'Mobile bottom menu', Navbar: 'Header & company side panel',
  keyFeatures: 'Key features', capabilities: 'Capabilities', products: 'Products', services: 'Services',
  brandedSoundboxes: 'Soundbox models', stepImages: 'Step pictures', expertiseAreas: 'Expertise pictures', steps: 'Form steps',
  JobApplicationPage: 'Application form', RequestModal: 'Document request form', ResourceCard: 'Resource card', NewsModal: 'Article pop-up',
  FeaturedCard: 'Featured article', NewsCard: 'Article card', TimelineCard: 'Timeline card', SectionCard: 'Section card',
  HeroBanner: 'Top banner', CategoryCard: 'Division card', FeaturesSection: 'Feature cards', StatsSection: 'Stats strip',
  walklabFeatures: 'WalkLab – features', walklabStats: 'WalkLab – numbers', tiltFeatures: 'Weebo – features', tiltStats: 'Weebo – numbers',
  tdcsFeatures: 'tDCS – features', tdcsStats: 'tDCS – numbers', reposeFeatures: 'Repose – features', reposeStats: 'Repose – numbers',
  medstimFeatures: 'MedStim – features', medstimStats: 'MedStim – numbers', walkexFeatures: 'Walkex – features', walkexStats: 'Walkex – numbers',
  QuoteModal: 'Quote pop-up', ScheduleCallModal: 'Schedule a call pop-up', ConsentBanner: 'Cookie notice', InstallPrompt: 'Install app prompt',
  WhatsAppButton: 'WhatsApp button', CtaSection: 'Shared call-to-action', ErrorBoundary: 'Error message', NotFound: 'Page not found (404)',
  PageSkeleton: 'Loading screen', Block: 'Loading screen', Modal: 'Pop-up window', fileToBase64: 'Form errors', AppContent: 'Accessibility', ChatWidget: 'Chat window & replies', Preloader: 'Loading screen', LinkPreview: 'Link preview (when the site is shared)',
  quote: 'Quote pop-up', schedule: 'Schedule a call pop-up', consent: 'Cookie notice', error: 'Error message',
  nav: 'Header buttons', hero: 'Hero', divisions: 'Solutions preview cards', cta: 'Bottom call-to-action', job: 'Application form',
  careerExtended: 'Page text', chat: 'Chat window & replies', KB: 'Answers', Page: 'Answers', evolutionData: 'Story', futureData: 'Story',
  privacy: 'Policy text', terms: 'Terms text', submitForm: 'Form errors', post: 'Form errors',
};

const pretty = (s) => {
  const words = s.replace(/([a-z\d])([A-Z])/g, '$1 $2').replace(/[-_]/g, ' ').trim();
  return words[0].toUpperCase() + words.slice(1);
};

export function pageOf(file, component) {
  const rel = file.replace(/^src\//, '');
  if (rel === 'data/translations.js') return NAMESPACES[component] || (PAGES.some(([k]) => k === component) ? component : 'other');
  return FILES[rel] || 'other';
}

export function sectionOf(component) {
  const [name, sub] = component.split('/');
  if (sub) return pretty(sub);
  if (SECTIONS[name]) return SECTIONS[name];
  return /(Page|Showcase|Section)$/.test(name) || PAGES.some(([k]) => k === name) || ['Solutions', 'Process', 'Expertise', 'Resources', 'News', 'Hero', 'Footer'].includes(name)
    ? 'Page text' : pretty(name);
}

// Objects holding one whole page per key.
export const SPLIT = ['expertiseData', 'evolutionData', 'futureData'];

// Strings that look like copy but drive the code, or never reach a visitor.
const SKIP = [
  (e, f) => f.endsWith('chatKnowledge.js') && /_ALIASES$/.test(e.component),
  (e, f) => f.endsWith('HomePage.jsx') && e.component === 'RETIRED_JOURNEY_IMAGES',
  (e, f) => f.endsWith('CareerPage.jsx') && /^0\d$/.test(e.text), // hiring steps come from the Career collection
  (e, f) => f.endsWith('ChatWidget.jsx') && (e.component === 'findIntent' || (e.component === 'ChatWidget' && /^[a-z]+$/.test(e.text))),
  (e, f) => f.endsWith('News.jsx') && e.component === 'categories',
  (e, f) => f.endsWith('Resources.jsx') && (e.component === 'filters' || e.text.startsWith('Company: {1}') || e.text === 'Not provided'),
  (e, f) => f.endsWith('Picture.jsx') || f.endsWith('content.js') || f.endsWith('ui/Button.jsx') || /src\/(lib|hooks|context)\//.test(f),
  (e, f) => f.endsWith('SEO.jsx') && (e.text === 'noindex, nofollow' || e.text === 'summary_large_image'),
  (e, f) => f.endsWith('CareerPage.jsx') && (e.text.includes('Requirements: {2}') || e.text === 'Walnut Technologies Pvt. Ltd.' || /^Plot No\. 132|^(Full-time|Mohali|Punjab)$/.test(e.text)),
  (e, f) => f.endsWith('ErrorBoundary.jsx') && /development only/.test(e.text),
];
export const skip = (entry, file) => SKIP.some((rule) => rule(entry, file));
