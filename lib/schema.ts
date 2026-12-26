// One description of every editable field. The admin forms are drawn from it and saved data is checked against it.
export type Field = {
  name: string; label: string; help?: string;
  type: 'text' | 'textarea' | 'image' | 'boolean' | 'select' | 'icon' | 'href' | 'strings' | 'paragraphs' | 'list' | 'group';
  fields?: Field[]; options?: string[]; ref?: 'service' | 'category'; ideal?: number; item?: string; required?: boolean;
};
export type Data = Record<string, any>;

const f = (type: Field['type'], name: string, label: string, x: Partial<Field> = {}): Field => ({ type, name, label, ...x });
const T = (n: string, l: string, x?: Partial<Field>) => f('text', n, l, x);
const A = (n: string, l: string, x?: Partial<Field>) => f('textarea', n, l, x);
const I = (n: string, l = 'Image', x?: Partial<Field>) => f('image', n, l, x);
const L = (n: string, l: string, fields: Field[], item = 'item') => f('list', n, l, { fields, item });
const G = (n: string, l: string, fields: Field[], help?: string) => f('group', n, l, { fields, help });
const show = f('boolean', 'show', 'Show this section');
const label = T('label', 'Small label'), title = T('title', 'Heading'), text = A('text', 'Text');
const alt = T('imageAlt', 'Image description', { help: 'For search engines and screen readers' });
const btn = (n: string, l: string) => G(n, l, [T('label', 'Text'), f('href', 'href', 'Link')]);
const links = [T('label', 'Text'), f('href', 'href', 'Link')];
const facts = [T('value', 'Value'), T('label', 'Label')];
const hero = G('hero', 'Page banner', [label, title, text, I('image', 'Background image')]);
const seo = G('seo', 'Search engines (SEO)', [
  T('title', 'Search title', { ideal: 60, help: 'Shown as the blue link in Google. Your site name is added after it, except on the home page.' }),
  A('description', 'Search description', { ideal: 160 }),
  I('image', 'Sharing image', { help: 'Used when the page is shared on WhatsApp, LinkedIn and so on. Empty uses the page image.' }),
  f('boolean', 'noindex', 'Hide this page from search engines'),
]);
const cta = T('ctaTitle', 'Bottom banner heading');

export const DOCS: Record<string, { title: string; path?: string; fields: Field[] }> = {
  home: { title: 'Home', path: '/', fields: [
    G('hero', 'Top banner', [label, T('title', 'Main heading'), f('strings', 'rotating', 'Rotating lines'), text, L('slides', 'Background slides', [I('image')], 'slide'), btn('button1', 'First button'), btn('button2', 'Second button'), T('badgeTop', 'Badge, top line'), T('badgeText', 'Badge, text')]),
    L('metrics', 'Numbers under the banner', facts, 'number'),
    G('about', 'About section', [show, label, title, f('paragraphs', 'paragraphs', 'Paragraphs'), I('image'), alt, L('facts', 'Facts', facts, 'fact'), btn('button', 'Button'), btn('link', 'Text link')]),
    G('capabilities', 'Capabilities section', [show, label, title, text], 'The cards are under Shared content.'),
    G('facility', 'Facility section', [show, label, title, text, I('image'), alt, T('caption', 'Caption'), btn('button1', 'First button'), btn('button2', 'Second button')]),
    G('agencies', 'Agencies section', [show, label, title, text], 'The brands are under Shared content.'),
    G('sectors', 'Globe and sectors section', [show, label, title, text, T('globeSmall', 'Globe card, small text'), T('globeTitle', 'Globe card, title'), T('globeText', 'Globe card, city')], 'The sectors are under Shared content.'),
    G('work', 'Services and products section', [show, label, title, text, f('select', 'featured', 'Featured service', { ref: 'service' }), T('featuredTitle', 'Featured heading'), A('featuredText', 'Featured text'), L('side', 'Services beside it', [f('select', 'service', 'Service', { ref: 'service' })], 'service'), T('productsTitle', 'Products strip heading'), T('galleryTitle', 'Gallery strip heading')]),
    G('cta', 'Bottom banner', [show, T('watermark', 'Large faded text'), title, text, I('image', 'Background image'), T('button', 'Button text'), L('links', 'Quick links', links, 'link')]),
    seo ] },
  about: { title: 'About us', path: '/about', fields: [hero, L('kpis', 'Facts under the banner', facts, 'fact'),
    G('profile', 'Profile', [label, title, f('paragraphs', 'paragraphs', 'Paragraphs')]), G('capabilities', 'Capabilities', [label, title, L('items', 'List', links)]),
    G('facility', 'Facility', [label, title, text, I('image'), alt, btn('button', 'Button')]), G('disciplines', 'Disciplines heading', [label, title]), G('sectors', 'Sectors heading', [label, title]), G('agencies', 'Agencies heading', [label, title, text]), cta, seo] },
  products: { title: 'Products page', path: '/products', fields: [hero, G('core', 'Core products heading', [label, title]), G('ask', 'Dark "ask us" card', [label, title, text, T('button', 'Button text')]),
    G('equipment', 'Engineered equipment', [label, title, L('items', 'Equipment', [T('title', 'Name'), text, I('image')]), T('note', 'Note below'), T('noteLink', 'Note link text')]),
    G('supply', 'Supply range', [label, title, L('items', 'Items', [T('title', 'Name'), I('image'), f('boolean', 'home', 'Show on home page')])]), cta, seo] },
  services: { title: 'Services page', path: '/services', fields: [hero, L('kpis', 'Facts under the banner', facts, 'fact'), G('all', 'List heading', [label, title]), G('sectors', 'Sectors heading', [label, title]), cta, seo] },
  gallery: { title: 'Gallery page', path: '/gallery', fields: [hero, L('categories', 'Categories', [T('id', 'Code', { help: 'Lowercase, no spaces. Photos refer to it, so avoid changing it.' }), T('label', 'Name')], 'category'), cta, seo] },
  contact: { title: 'Contact page', path: '/contact', fields: [hero, G('help', 'Introduction', [label, title, text]), T('officeLabel', 'Office label'),
    G('form', 'Enquiry form', [label, title, f('strings', 'types', 'Enquiry types'), T('button', 'Button text'), A('note', 'Note under the form'), A('success', 'Message after sending')]), G('visit', 'Map section', [label, title, text, I('image'), alt]), seo] },
  shared: { title: 'Shared content', fields: [
    L('capabilities', 'Capability cards', [f('icon', 'icon', 'Icon'), T('title', 'Title'), text, f('href', 'href', 'Link')], 'card'), L('sectors', 'Sectors', [T('title', 'Name'), f('strings', 'items', 'Applications')], 'sector'),
    L('agencies', 'Agencies and brands', [T('name', 'Name'), I('logo', 'Logo'), f('href', 'url', 'Website (optional)')], 'brand'), G('stepsHead', 'How it works heading', [label, title]), L('steps', 'How it works steps', [T('title', 'Title'), text], 'step'),
    G('detail', 'Headings on service and product pages', [T('overviewLabel', 'Overview label'), T('scopeLabel', 'Scope label'), T('scopeTitle', 'Scope heading'), T('faqLabel', 'Questions label'), T('faqTitle', 'Questions heading'), T('relatedLabel', 'Related label'), T('relatedTitle', 'Related heading'), T('quoteButton', 'Quote button')]),
    T('ctaSmall', 'Bottom banner small text'), T('ctaButton', 'Bottom banner button')] },
  settings: { title: 'Business and menus', fields: [
    T('name', 'Company name', { required: true }), I('logo', 'Logo'), I('logoWhite', 'White logo (footer)'), I('icon', 'Browser tab icon'),
    f('strings', 'phones', 'Phone numbers', { help: 'The first is used on buttons.' }), T('email', 'Public email'), T('notifyEmail', 'Send enquiries to', { help: 'Empty uses the public email. Sending needs SMTP details on the server.' }), T('whatsapp', 'WhatsApp number (optional)', { help: 'With country code. Adds a chat button to every page.' }),
    A('address', 'Address, one line'), f('strings', 'addressLines', 'Address lines (contact page)'),
    G('postal', 'Address for Google', [T('street', 'Street'), T('city', 'City'), T('region', 'Region'), T('postalCode', 'Postal code'), T('country', 'Country code')]), T('hours', 'Opening hours for Google (optional)', { help: 'For example: Su-Th 08:00-17:00' }),
    f('href', 'mapUrl', 'Google Maps link'), f('href', 'mapEmbed', 'Google Maps embed address', { help: 'Must start with https://www.google.com/maps' }),
    L('socials', 'Social media', [f('select', 'platform', 'Platform', { options: ['instagram', 'facebook', 'linkedin', 'youtube', 'x'] }), f('href', 'url', 'Address')], 'account'),
    L('nav', 'Main menu', [...links, f('select', 'menu', 'Dropdown', { options: ['none', 'products', 'services'] })], 'link'), T('footerTitle', 'Footer heading'), A('footerText', 'Footer text'), L('footerLinks', 'Footer links', links, 'link'),
    T('copyright', 'Copyright line'), T('groupLabel', 'Group link text'), f('href', 'groupUrl', 'Group link')] },
  seo: { title: 'SEO and analytics', fields: [
    T('siteUrl', 'Website address', { required: true, help: 'With https:// and no slash at the end. Used in the sitemap and canonical links.' }), T('titleSuffix', 'Name after page titles'), A('description', 'Default description', { ideal: 160 }), I('ogImage', 'Default sharing image'),
    f('boolean', 'indexing', 'Let search engines list this website'), T('googleVerification', 'Google Search Console code'), T('bingVerification', 'Bing Webmaster code'), T('gaId', 'Google Analytics ID', { help: 'For example: G-XXXXXXXXXX' })] },
};

const detail: Field[] = [T('title', 'Name', { required: true }), A('summary', 'Short summary'), f('icon', 'icon', 'Icon'), I('image', 'Main image'), alt, I('heroImage', 'Banner image'), A('overview', 'Overview'),
  f('paragraphs', 'body', 'More text (optional)', { help: 'Longer, specific text helps this page rank.' }), f('strings', 'scope', 'What it covers'), L('faq', 'Questions and answers (optional)', [T('q', 'Question'), A('a', 'Answer')], 'question'), cta, seo];
export const TYPES: Record<string, { title: string; one: string; path?: string; fields: Field[] }> = {
  service: { title: 'Services', one: 'service', path: '/services', fields: detail },
  product: { title: 'Products', one: 'product', path: '/products', fields: detail },
  gallery: { title: 'Gallery photos', one: 'photo', fields: [T('title', 'Caption', { required: true }), I('image', 'Photo'), f('select', 'category', 'Category', { ref: 'category' }), f('boolean', 'wide', 'Double width'), f('boolean', 'home', 'Show on home page')] },
};

export const IMAGE = /^\/uploads\/[a-zA-Z0-9_-]+\.(jpg|png|webp)$/;
export const safeHref = (v: string) => /^(\/(?!\/)|#|https?:\/\/|mailto:|tel:)/i.test(v) && !/[\s\\<>"]/.test(v) ? v : '';
export const slugify = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);
const str = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/\r/g, '').trim().slice(0, max) : '');

/** Returns data holding exactly the fields described, each of the right type. */
export function clean(fields: Field[], input: unknown): Data {
  const src = (input && typeof input === 'object' ? input : {}) as Data, out: Data = {};
  for (const x of fields) {
    const v = src[x.name];
    switch (x.type) {
      case 'text': case 'icon': out[x.name] = str(v, 300).replace(/\n/g, ' '); break;
      case 'textarea': out[x.name] = str(v, 5000); break;
      case 'select': out[x.name] = x.options ? (x.options.includes(v) ? v : x.options[0]) : str(v, 100); break;
      case 'image': out[x.name] = IMAGE.test(v) ? v : ''; break;
      case 'href': out[x.name] = safeHref(str(v, 500)); break;
      case 'boolean': out[x.name] = v === true; break;
      case 'strings': case 'paragraphs': out[x.name] = Array.isArray(v) ? v.map(s => str(s, 5000)).filter(Boolean).slice(0, 100) : []; break;
      case 'list': out[x.name] = Array.isArray(v) ? v.slice(0, 100).map(i => clean(x.fields!, i)) : []; break;
      case 'group': out[x.name] = clean(x.fields!, v); break;
    }
  }
  return out;
}
