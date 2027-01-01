import { list } from './content';

// The "add" pages: which questions each one asks, and how the answers become an entry in the right place.
export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const none = { m: '', y: '' }, text = (d) => (d?.y ? `${d.m ? `${MONTHS[d.m - 1]} ` : ''}${d.y}` : ''), split = (v) => String(v || '').split(/[,\n]/).map((x) => x.trim()).filter(Boolean), clean = (v) => String(v || '').trim(), rows = (v) => String(v || '').split('\n').map((x) => x.trim().replace(/^[-•*]\s*/, '')).filter(Boolean);
const begin = (d) => +(Number(d.y) + (d.m ? (d.m - 1) / 12 : 0)).toFixed(2), finish = (d) => +(Number(d.y) + (d.m ? d.m / 12 : 0)).toFixed(2);
const dates = (when) => { const all = [...String(when || '').matchAll(/(?:(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\w* )?(\d{4})/g)].map((x) => ({ m: x[1] ? MONTHS.indexOf(x[1]) + 1 : '', y: Number(x[2]) })); return { all, now: /present/i.test(when || '') }; };
const SHOW = { k: 'show', label: 'Where it appears', type: 'select', options: [['', 'Website and CV'], ['cv', 'CV only'], ['site', 'Website only']] }, show = (v, item) => { if (v.show) item.show = v.show; else delete item.show; return item; };
const LINKS = [{ k: 'live', label: 'Link to the live site or demo', type: 'url' }, { k: 'code', label: 'Link to the code', type: 'url', hint: 'for example GitHub' }];

const period = (lane, w) => ({
  type: 'timeline', lane, title: w.title, button: w.button,
  fields: [
    { k: 'title', label: w.role, need: true, eg: w.roleEg }, { k: 'org', label: w.org, need: true, eg: w.orgEg }, { k: 'city', label: 'City or country', eg: 'Oulu, Finland', half: true }, { k: 'start', label: 'Started', type: 'month', need: lane !== 'Study' },
    { k: 'now', label: w.now, type: 'check' }, { k: 'end', label: 'Ended', type: 'month', need: true, unless: 'now' },
    { k: 'text', label: w.did, type: 'area', hint: 'one point per line', eg: w.didEg }, { k: 'tech', label: 'Skills or tools you used', hint: 'separate with commas; they also join the skill map', eg: w.techEg }, SHOW],
  read: (e) => { const d = dates(e.when), i = (e.place || '').lastIndexOf(', '), [a, b] = d.now ? [d.all[0], none] : d.all.length > 1 ? d.all : [lane === 'Study' ? none : d.all[0], d.all[0]]; return { title: e.title, org: i > 0 ? e.place.slice(0, i) : e.place, city: i > 0 ? e.place.slice(i + 2) : '', start: a || none, end: b || none, now: d.now, text: e.text || '', tech: list(e.tech).join(', '), show: e.show || '' }; },
  check: (v) => (!v.now && v.start?.y && v.end?.y && finish(v.end) + (v.end.m ? 0 : 1) < begin(v.start) ? { end: 'This is before the start date.' } : {}),
  write: (v, old = {}) => { const a = v.start?.y ? v.start : null, b = v.now ? null : v.end?.y ? v.end : null, ta = text(a), tb = v.now ? 'Present' : text(b); return show(v, { ...old, lane: old.lane || lane, when: [...new Set([ta, tb].filter(Boolean))].join(' – '), from: a ? begin(a) : b ? begin(b) : '', to: v.now ? '' : b ? finish(b) : '', title: clean(v.title), place: [clean(v.org), clean(v.city)].filter(Boolean).join(', '), text: rows(v.text).join('\n'), tech: split(v.tech) }); },
});
const line = (name, w) => ({ type: 'lists', match: w.match, heading: w.heading, title: `Add ${w.a} ${name}`, button: `Add ${name}`, fields: w.fields, top: w.top, read: (t) => ({ text: t }), write: w.write, single: [{ k: 'text', label: 'Text', type: 'area', need: true }] });

export const KINDS = {
  job: period('Work', { title: 'Add a job', button: 'Add job', role: 'Job title', roleEg: 'Network Engineer', org: 'Company', orgEg: 'SpeedNet', now: 'I still work here', did: 'What you did', didEg: 'Designed client links over GPON and MPLS\nResolved routing and switching faults', techEg: 'OSPF, BGP, Python' }),
  study: period('Study', { title: 'Add education', button: 'Add education', role: 'Degree or course', roleEg: "Master's in Business Analytics", org: 'School or university', orgEg: 'University of Oulu', now: 'I still study here', did: 'Result, department or thesis', didEg: 'CGPA 3.98 / 4.00', techEg: 'Python, Statistics' }),
  club: period('Clubs', { title: 'Add a club or volunteer role', button: 'Add activity', role: 'Your role', roleEg: 'Vice President, ICT Club', org: 'Club or organisation', orgEg: 'BAUET', now: 'I am still active here', did: 'What you did', didEg: 'Organised a tech fair', techEg: 'Event planning' }),
  project: { type: 'projects', title: 'Add a project', button: 'Add project', place: true,
    fields: [{ k: 'title', label: 'Project name', need: true, eg: 'Finland Electricity Price Forecast' }, { k: 'summary', label: 'What it is, in one sentence', need: true, eg: 'A live site that shows the cheapest hours to use electricity.' }, { k: 'points', label: 'What you built or achieved', type: 'area', need: true, hint: 'one point per line, strongest first', eg: 'Retrains twice a day on 35K+ hours of prices\nCuts next-day error by 29%' }, { k: 'tech', label: 'Technologies', need: true, hint: 'separate with commas', eg: 'Python, SQL, Next.js' }, ...LINKS, { k: 'image', label: 'Screenshot', type: 'file', hint: 'a wide picture works best' }, { k: 'phone', label: 'Phone screenshot', type: 'file', hint: 'optional' }, SHOW],
    read: (p) => { const L = list(p.links), code = L.find((l) => /code|github/i.test(l.label) || /^https:\/\/(www\.)?(github|gitlab)\.com/.test(l.url)), live = L.find((l) => l !== code); return { title: p.title, summary: p.summary, points: list(p.points).join('\n'), tech: list(p.tech).join(', '), live: live?.url || '', code: code?.url || '', image: p.image || '', phone: p.phone || '', show: p.show || '' }; },
    write: (v, old = {}) => { const L = list(old.links), code = L.find((l) => /code|github/i.test(l.label) || /^https:\/\/(www\.)?(github|gitlab)\.com/.test(l.url)), live = L.find((l) => l !== code), more = L.filter((l) => l !== code && l !== live); return show(v, { ...old, title: clean(v.title), summary: clean(v.summary), points: rows(v.points), tech: split(v.tech), image: v.image || '', phone: v.phone || '', links: [...(clean(v.live) ? [{ label: live?.label || 'Live site', url: clean(v.live) }] : []), ...(clean(v.code) ? [{ label: code?.label || 'Code', url: clean(v.code) }] : []), ...more] }); } },
  skill: { type: 'skills', title: 'Add skills', button: 'Add skills', group: true, fields: [{ k: 'group', label: 'Group', type: 'group', need: true }, { k: 'items', label: 'Skills', need: true, hint: 'separate with commas', eg: 'Kafka, Snowflake' }], single: [{ k: 'group', label: 'Group name', need: true }, { k: 'items', label: 'Skills', type: 'area', need: true, hint: 'separate with commas' }], read: (g) => ({ group: g.title, items: list(g.items).join(', ') }), write: (v, old) => ({ ...old, title: clean(v.group), items: split(v.items) }) },
  paper: { type: 'papers', title: 'Add a publication', button: 'Add publication', fields: [{ k: 'title', label: 'Title', type: 'area', need: true }, { k: 'authors', label: 'Authors', eg: 'Imran, M. H., Shill, P. C.' }, { k: 'venue', label: 'Journal or conference', need: true, eg: 'IEEE ICRASET' }, { k: 'year', label: 'Year', type: 'year', need: true }, { k: 'url', label: 'Link', type: 'url', hint: 'the DOI link is best' }, SHOW],
    read: (p) => ({ ...p, authors: p.authors || '', show: p.show || '' }), write: (v, old = {}) => show(v, { ...old, title: clean(v.title), authors: clean(v.authors), venue: clean(v.venue), year: String(v.year), url: clean(v.url) }) },
  certificate: line('certificate', { a: 'a', match: /certif|training|course/i, heading: 'Certificates and training', top: true, fields: [{ k: 'name', label: 'Certificate or course', need: true, eg: 'Google Analytics Certification' }, { k: 'org', label: 'Given by', eg: 'Google' }, { k: 'end', label: 'Date', type: 'month' }, { k: 'id', label: 'Certificate ID', hint: 'optional' }], write: (v) => v.text ? clean(v.text) : [clean(v.name), clean(v.org), text(v.end)].filter(Boolean).join(', ') + (clean(v.id) ? ` (Certificate ID ${clean(v.id)})` : '') }),
  award: line('award', { a: 'an', match: /award|honou?r|achiev/i, heading: 'Awards', top: true, fields: [{ k: 'name', label: 'Award', need: true, eg: "Dean's Award" }, { k: 'org', label: 'Given by or event', eg: 'BAUET Tech Fair' }, { k: 'year', label: 'Year', type: 'year' }], write: (v) => v.text ? clean(v.text) : [clean(v.name), clean(v.org), v.year].filter(Boolean).join(', ') }),
  language: line('language', { a: 'a', match: /language/i, heading: 'Languages', fields: [{ k: 'name', label: 'Language', need: true, eg: 'Swedish' }, { k: 'level', label: 'Level', type: 'select', options: ['native', 'fluent', 'good', 'basic', 'beginner'].map((x) => [x, x[0].toUpperCase() + x.slice(1)]) }], write: (v) => v.text ? clean(v.text) : `${clean(v.name)}, ${v.level || 'native'}` }),
  entry: line('entry', { a: 'an', match: /$^/, heading: 'New list', fields: [{ k: 'text', label: 'Text', type: 'area', need: true }], write: (v) => clean(v.text) }),
  card: { type: 'cards', title: 'Add a card', button: 'Add card', fields: [{ k: 'title', label: 'Title', need: true }, { k: 'text', label: 'Description', type: 'area', need: true }, { k: 'tech', label: 'Technologies', hint: 'separate with commas' }, { k: 'link', label: 'Link', type: 'url' }, { k: 'image', label: 'Picture', type: 'file' }, SHOW], read: (c) => ({ ...c, tech: list(c.tech).join(', '), show: c.show || '' }), write: (v, old = {}) => show(v, { icon: '', ...old, title: clean(v.title), text: clean(v.text), tech: split(v.tech), image: v.image || '', link: clean(v.link) }) },
  step: { type: 'story', title: 'Add a step', button: 'Add step', place: true, fields: [{ k: 'title', label: 'Name of the step', need: true, eg: 'Monitor' }, { k: 'text', label: 'What happens in it', type: 'area', eg: 'Alerts tell me when the data or the model changes.' }], read: (x) => ({ ...x }), write: (v, old) => ({ ...old, title: clean(v.title), text: clean(v.text) }) },
  link: { type: 'links', title: 'Add a link', button: 'Add link', fields: [{ k: 'label', label: 'Name', need: true, eg: 'Google Scholar' }, { k: 'url', label: 'Address', type: 'url', need: true }], read: (x) => ({ ...x }), write: (v, old) => ({ ...old, label: clean(v.label), url: clean(v.url) }) },
  scan: { type: 'certs', title: 'Add a certificate or award', button: 'Add certificate', place: true,
    fields: [{ k: 'image', label: 'Scan or photo', type: 'file', need: true, hint: 'JPG or PNG. Cover your birth date, ID and roll numbers first: everyone can see it.' }, { k: 'title', label: 'Name', need: true, eg: 'Google Analytics Certification' }, { k: 'group', label: 'Kind', type: 'select', options: ['Certificate', 'Training', 'Award'].map((x) => [x, x]) }, { k: 'org', label: 'Given by', eg: 'Google' }, { k: 'end', label: 'Date', type: 'month' }, { k: 'text', label: 'What you learned, or why you received it', type: 'area', hint: 'one point per line', eg: 'Tracking website visitors\nReading and explaining reports' }, { k: 'tech', label: 'Skills', hint: 'separate with commas', eg: 'Google Analytics, Web analytics' }, { k: 'url', label: 'Link to verify it', type: 'url' }],
    read: (x) => ({ ...x, end: dates(x.when).all[0] || none, tech: list(x.tech).join(', ') }), write: (v, old = {}) => ({ ...old, title: clean(v.title), group: v.group || 'Certificate', org: clean(v.org), when: text(v.end), text: rows(v.text).join('\n'), tech: split(v.tech), url: clean(v.url), image: v.image || '' }) },
  photo: { type: 'gallery', title: 'Add a photo', button: 'Add photo', fields: [{ k: 'image', label: 'Photo', type: 'file', need: true }, { k: 'title', label: 'Caption' }], read: (p) => ({ ...p }), write: (v, old) => ({ ...old, title: clean(v.title), image: v.image }) },
};
export const kindOf = (s, sub, item) => (s.type === 'timeline' ? { Work: 'job', Study: 'study', Clubs: 'club' }[item?.lane] || 'job' : s.type === 'lists' ? ['certificate', 'award', 'language'].find((k) => KINDS[k].match.test(s.items[sub]?.title || '')) || 'entry' : Object.keys(KINDS).find((k) => KINDS[k].type === s.type));
// The add buttons a section offers.
export const adds = (s) => (s.type === 'timeline' ? ['job', 'study', 'club'].map((k) => ({ kind: k })) : s.type === 'lists' ? s.items.map((l, sub) => ({ kind: kindOf(s, sub), sub, label: `Add to ${l.title}` })) : Object.keys(KINDS).filter((k) => KINDS[k].type === s.type).map((kind) => ({ kind })));

export function errors(fields, v, kind) {
  const e = {}; fields.forEach((f) => {
    const x = v[f.k], on = !(f.unless && v[f.unless]);
    if (f.need && on && (f.type === 'month' ? !x?.y : !clean(x))) e[f.k] = f.type === 'month' ? 'Choose at least the year.' : 'Fill this in.';
    if ((f.type === 'month' && on && x?.m && !x.y) || (f.type === 'month' && on && x?.y && (x.y < 1950 || x.y > 2100)) || (f.type === 'year' && x && !/^(19|20)\d\d$/.test(x))) e[f.k] = 'Write the year with four digits.';
    if (f.type === 'url' && clean(x) && !/^https:\/\/\S+\.\S+/.test(clean(x))) e[f.k] = 'The link must start with https://';
  }); return { ...e, ...(kind.check?.(v) || {}) };
}
const rank = (e) => { const { all, now } = dates(e.when), a = e.from === '' || e.from == null ? 0 : Number(e.from), b = now ? 9999 : e.to === '' || e.to == null ? a : Number(e.to); return [all.length || now ? b : -1, a]; };
const newer = (a, b) => { const x = rank(a), y = rank(b); return x[0] - y[0] || x[1] - y[1]; };
// Where a new or changed entry belongs: jobs and studies newest first within their kind, papers by year.
export function insert(items, item, type, at) {
  if (type === 'timeline') { const same = items.map((e, i) => [e, i]).filter(([e]) => e.lane === item.lane), older = same.find(([e]) => newer(item, e) > 0), i = older ? older[1] : same.length ? same.at(-1)[1] + 1 : items.length; return [i, [...items.slice(0, i), item, ...items.slice(i)]]; }
  if (type === 'papers') { const k = items.findIndex((p) => Number(p.year) <= Number(item.year)), i = k < 0 ? items.length : k; return [i, [...items.slice(0, i), item, ...items.slice(i)]]; }
  const i = at === undefined ? items.length : Math.min(at, items.length); return [i, [...items.slice(0, i), item, ...items.slice(i)]];
}
export const nameOf = (x) => (typeof x === 'string' ? x : x?.title || 'Entry');

// Puts the answers of a form into the content. Returns the new content and the entry itself.
export function apply(c, f, v) {
  if (f.si === 'profile') { const item = KINDS.link.write(v); return { content: { ...c, profile: { ...c.profile, links: [...c.profile.links, item] } }, item }; }
  const K = KINDS[f.kind], s = c.sections[f.si], set = (items, item) => ({ content: { ...c, sections: c.sections.map((x, i) => (i === f.si ? { ...s, items } : x)) }, item }), swap = (a, i, x) => a.map((o, j) => (j === i ? x : o));
  if (s.type === 'lists') { const L = s.items[f.sub], item = K.write(v), n = f.i != null ? swap(L.items, f.i, item) : K.top ? [item, ...L.items] : [...L.items, item]; return set(swap(s.items, f.sub, { ...L, items: n }), item); }
  if (f.i != null) { const old = s.items[f.i], item = K.write(v, old), same = s.type === 'timeline' ? item.when === old.when && item.lane === old.lane : s.type === 'papers' ? item.year === old.year : true; return set(same ? swap(s.items, f.i, item) : insert(s.items.filter((_, j) => j !== f.i), item, s.type)[1], item); }
  if (s.type === 'skills') { const more = split(v.items), k = s.items.findIndex((g) => g.title.toLowerCase() === clean(v.group).toLowerCase()), low = (x) => x.toLowerCase(); if (k < 0) { const item = { title: clean(v.group), items: more }; return set([...s.items, item], item); } const g = s.items[k], item = { ...g, items: [...g.items, ...more.filter((x) => !g.items.some((y) => low(y) === low(x)))] }; return set(swap(s.items, k, item), item); }
  const item = K.write(v), at = K.place ? (v.place === 'last' ? s.items.length : Number(v.place) || 0) : undefined; return set(insert(s.items, item, s.type, at)[1], item);
}
// Finds the section a new entry belongs to, or makes one.
export function home(c, kind, fresh) {
  const K = KINDS[kind];
  if (K.type === 'lists') {
    for (let si = 0; si < c.sections.length; si++) if (c.sections[si].type === 'lists') { const sub = c.sections[si].items.findIndex((l) => K.match.test(l.title)); if (sub >= 0) return { c, si, sub }; }
    let si = c.sections.findIndex((s) => s.type === 'lists'); const L = { title: K.heading, items: [] };
    if (si < 0) { si = c.sections.length; return { c: { ...c, sections: [...c.sections, { ...fresh('lists'), title: K.heading, items: [L] }] }, si, sub: 0 }; }
    return { c: { ...c, sections: c.sections.map((s, i) => (i === si ? { ...s, items: [...s.items, L] } : s)) }, si, sub: c.sections[si].items.length };
  }
  const si = c.sections.findIndex((s) => s.type === K.type && !(s.type === 'cards' && s.cv === false)); return si >= 0 ? { c, si } : { c: { ...c, sections: [...c.sections, fresh(K.type)] }, si: c.sections.length };
}
