import { mails, list, safe } from './content';

// Turns the website content into a CV in the usual order. The PDF and the "Read CV here" page both use this.
const LANES = { Work: 'Work Experience', Study: 'Education', Clubs: 'Leadership and Activities' }, ORDER = ['Summary', 'skills', 'Work', 'projects', 'cards', 'Study', 'papers', 'Clubs', 'lane', 'lists', 'text'];
const inCv = (x) => x.show !== 'site', lines = (t) => String(t || '').split('\n').map((x) => x.trim()).filter(Boolean), bare = (u) => u.replace(/^https?:\/\/(www\.)?|\/$/g, '');

export function cvData(c, { phone = '', site = '', points = 99 } = {}) {
  const p = c.profile, out = [], add = (key, title, entries) => { if (entries.length) out.push({ key, title, entries }); };
  add('Summary', 'Professional Summary', lines(p.summary || p.intro).map((text) => ({ text })));
  c.sections.filter((s) => !s.hidden && (s.cv ?? !['cards', 'text', 'story', 'gallery', 'certs'].includes(s.type))).forEach((s) => {
    const items = s.items.filter(inCv);
    if (s.type === 'skills') add('skills', 'Technical Skills', items.filter((g) => list(g.items).length).map((g) => ({ label: g.title, text: g.items.join(', ') })));
    if (s.type === 'projects') add('projects', /select/i.test(s.title) ? 'Projects' : s.title, items.map((x, i) => ({ title: x.title, meta: list(x.tech).slice(0, 5).join(', '), ref: x, links: list(x.links).filter((l) => safe(l.url)), points: (list(x.points).length ? x.points : lines(x.summary)).slice(0, points?.[i] ?? (points.length ? points.at(-1) : points)) })));
    if (s.type === 'cards') add('cards', s.title, items.map((x) => ({ label: x.title + (list(x.tech).length ? ` (${x.tech.join(', ')})` : ''), text: x.text, dot: true, ref: x })));
    if (s.type === 'papers') add('papers', s.title, items.map((x) => ({ text: [x.authors && `${x.authors.replace(/\.$/, '')}.`, `${x.title.replace(/\.$/, '')}.`, [x.venue, x.year].filter(Boolean).join(', ') + '.'].filter(Boolean).join(' '), links: safe(x.url) ? [{ label: bare(x.url), url: x.url }] : [], dot: true, ref: x })));
    if (s.type === 'lists') items.forEach((l) => add('lists', l.title, list(l.items).length && l.items.every((t) => t.length < 34) ? [{ text: l.items.join(' | ') }] : list(l.items).map((text) => ({ text, dot: true }))));
    if (s.type === 'text') add('text', s.title, lines(s.text).map((text) => ({ text })));
    if (s.type === 'timeline') [...new Set(items.map((e) => e.lane || 'Work'))].forEach((l) => add(LANES[l] ? l : 'lane', LANES[l] || l, items.filter((e) => (e.lane || 'Work') === l).map((e) => ({ ref: e, title: e.title, date: e.when, sub: l === 'Study' ? [e.place, ...lines(e.text)].filter(Boolean).join(' | ') : e.place, points: l === 'Study' ? [] : lines(e.text) }))));
  });
  const blocks = out.map((b, i) => [ORDER.indexOf(b.key), i, b]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((x) => x[2]);
  const contact = [p.location && { label: p.location }, (phone || p.tel) && { label: phone || p.tel, url: `tel:${(phone || p.tel).replace(/[^+\d]/g, '')}` }, ...mails(p.email).map((m) => ({ label: m, url: `mailto:${m}` }))].filter(Boolean);
  const links = [...list(p.links).filter((l) => safe(l.url)).map((l) => ({ label: bare(l.url), url: l.url })), ...(site ? [{ label: bare(site), url: site }] : [])];
  return { name: p.name, headline: p.headline || p.role, contact, links, blocks };
}
