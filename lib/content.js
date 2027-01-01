// Shared rules for the content file: which sections exist and what a new one looks like.
export const TYPES = {
  projects: { name: 'Projects', hint: 'Large cards with a screenshot, links and results', item: { title: 'New project', summary: '', points: [], tech: [], image: '', phone: '', links: [] } },
  timeline: { name: 'Timeline', hint: 'Jobs, studies or activities with dates', item: { lane: 'Work', when: '', from: '', to: '', title: 'New entry', place: '', text: '', tech: [] } },
  skills: { name: 'Skill map', hint: 'Groups of skills, linked to where you used them', item: { title: 'New group', items: [] } },
  cards: { name: 'Cards', hint: 'Short cards with an optional picture and link', item: { title: 'New card', text: '', icon: '', tech: [], image: '', link: '' } },
  papers: { name: 'Publications', hint: 'Papers with year, venue and link', item: { title: 'New paper', authors: '', venue: '', year: '', url: '' } },
  lists: { name: 'Lists', hint: 'Certificates, awards, languages or anything else', item: { title: 'New list', items: [] } },
  certs: { name: 'Certificate gallery', hint: 'Scans with details, opened by a click', item: { title: 'New certificate', group: 'Certificate', org: '', when: '', text: '', tech: [], url: '', image: '' } },
  gallery: { name: 'Photo gallery', hint: 'Pictures with captions', item: { title: '', image: '' } },
  text: { name: 'Text', hint: 'A heading, a paragraph and links', item: { label: 'New link', url: 'https://' } },
  story: { name: 'Data story', hint: 'Four steps with a 3D animation', item: { title: 'New step', text: '' } },
};
export const newSection = (type) => ({ type, title: type === 'certs' ? 'Certificates and achievements' : TYPES[type].name, nav: type === 'certs' ? 'Certificates' : '', tone: 'dark', ...(type === 'text' ? { text: 'Write something here.' } : {}), ...(['cards', 'text'].includes(type) ? { cv: false } : {}), items: type === 'lists' ? [structuredClone(TYPES.lists.item)] : [] });

const kind = (v) => (Array.isArray(v) ? 'array' : v === null ? 'null' : typeof v);
// A save must keep the shape the page needs, so a bad save cannot break the site.
export function valid(c) {
  if (kind(c) !== 'object' || kind(c.profile) !== 'object' || kind(c.sections) !== 'array') return false;
  if (typeof c.profile.name !== 'string' || !['links', 'facts'].every((k) => kind(c.profile[k]) === 'array')) return false;
  return c.sections.every((s) => kind(s) === 'object' && Object.hasOwn(TYPES, s.type) && typeof s.title === 'string' && kind(s.items) === 'array' &&
    s.items.every((x) => kind(x) === 'object' && ['points', 'tech', 'links', 'items'].every((k) => x[k] === undefined || kind(x[k]) === 'array')));
}

export const list = (v) => (Array.isArray(v) ? v : []);
// Only web links and files on this site are allowed as link targets.
export const safe = (u) => (/^(https:\/\/.|\/(?!\/)|[\w./-]+\.\w+$)/.test(u || '') ? u : null);
export const slug = (s, i) => (s.nav || s.title || 'section').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `section-${i}`;
export const short = (place) => /\(([^)]{2,12})\)/.exec(place || '')?.[1] || (place || '').split(',')[0];
export const cvName = (name) => `${String(name).normalize('NFKD').replace(/[^\w ]+/g, '').trim().replace(/ +/g, '_') || 'My'}_CV.pdf`;
// Files chosen in the editor are shown from the browser until the site has been rebuilt.
export const local = {};
export const src = (u) => local[u] || u;

// The email box may hold more than one address, with a space or comma between them.
export const mails = (v) => String(v || '').split(/[\s,;]+/).filter(Boolean);
