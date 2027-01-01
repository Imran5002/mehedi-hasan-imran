'use client';
import { useEffect, useRef, useState } from 'react';
import Site from './Site';
import CV from './CV';
import Form, { Own, Pick, Tools } from './Form';
import { TYPES, local, newSection, valid } from '../lib/content';
import { home } from '../lib/forms';
import { cvData } from '../lib/cv';
import { saveFile, takePicture } from '../lib/files';

const KEY = 'portfolio-draft-3', LONG = ['text', 'summary', 'intro', 'note'], FILES = ['photo', 'image', 'phone'];
const NAMES = { nav: 'Name in the top menu', tone: 'Background', cv: 'Show in the CV', phone: 'Phone screenshot', tel: 'Phone number', image: 'Picture', when: 'Dates shown', from: 'Start year', to: 'End year', lane: 'Row in the chart', points: 'Main points', tech: 'Technologies', items: 'Entries', url: 'Link', link: 'Link', rows: 'Bars', views: 'Chart tabs', facts: 'Key numbers', links: 'Buttons', intro: 'Introduction on the website', summary: 'Professional summary in the CV', headline: 'Headline in the CV', role: 'Role on the website', show: 'Where it appears' };
const HINTS = { nav: 'leave empty to hide it there', from: '2027.5 is mid-2027', to: 'empty means today', url: 'starts with https://', link: 'starts with https://', phone: 'optional', tel: 'on the website and in the CV; empty removes it', tech: 'also draws the skill map' };
const LINES = ['points', 'tech'], nice = (k) => NAMES[k] || String(k).replace(/([A-Z])/g, ' $1').replace(/^./, (x) => x.toUpperCase());
const blank = (v) => (Array.isArray(v) ? [] : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, blank(x)])) : typeof v === 'number' ? 0 : '');
const MORE = { links: { label: 'New link', url: 'https://' }, facts: { value: '10', label: 'new number' }, views: { name: 'New tab', rows: [{ label: 'First', value: 50 }] }, rows: { label: 'New bar', value: 50 } };
const nameOf = (v, i) => (v && typeof v === 'object' && (v.title || v.label || v.name || v.value)) || `Entry ${i + 1}`, swap = (a, i, j) => { const b = [...a]; [b[i], b[j]] = [b[j], b[i]]; return b; };

/* ---------- the "all settings" panel ---------- */
function Box({ title, note, off, ops, children, start = false }) {
  const [open, setOpen] = useState(start);
  return <details className={`bx${off ? ' off' : ''}`} open={open} onToggle={(e) => { if (e.target === e.currentTarget) setOpen(e.currentTarget.open); }}>
    <summary>{title}{note && <small>{note}</small>}</summary>{open && <div className="in">{children}</div>}{open && ops && <div className="ops">{ops}</div>}</details>;
}
const Move = ({ a, i, set }) => <>{i > 0 && <button onClick={() => set(swap(a, i, i - 1))}>Move up</button>}{i < a.length - 1 && <button onClick={() => set(swap(a, i, i + 1))}>Move down</button>}
  <button onClick={() => set([...a.slice(0, i + 1), structuredClone(a[i]), ...a.slice(i + 1)])}>Copy</button><button className="del" onClick={() => set(a.filter((_, j) => j !== i))}>Delete</button></>;
function Field({ k, v, set, up, make }) {
  if (Array.isArray(v) && (LINES.includes(k) || (k === 'items' && v.every((x) => typeof x === 'string'))) && !make)
    return <label>{nice(k)} <small>one per line</small><textarea rows={Math.min(9, Math.max(3, v.length + 1))} defaultValue={v.join('\n')} onChange={(e) => set(e.target.value.split('\n').map((x) => x.trim()).filter(Boolean))} /></label>;
  if (Array.isArray(v)) return <div><h4>{nice(k)}</h4>{v.map((x, i) => <Box key={i} title={nameOf(x, i)} ops={<Move a={v} i={i} set={set} />}><Fields o={x} set={(n) => set(v.map((o, j) => (j === i ? n : o)))} up={up} /></Box>)}
    <button onClick={() => set([...v, structuredClone(make || MORE[k] || blank(v[0] ?? ''))])}>Add {k === 'items' ? 'entry' : nice(k).toLowerCase()}</button></div>;
  if (v && typeof v === 'object') return <Box title={nice(k)}><Fields o={v} set={set} up={up} /></Box>;
  if (k === 'tone') return <label>{nice(k)}<select value={v} onChange={(e) => set(e.target.value)}><option value="dark">Dark</option><option value="light">White</option></select></label>;
  if (typeof v === 'boolean') return <label className="ck"><input type="checkbox" checked={v} onChange={(e) => set(e.target.checked)} />{nice(k)}</label>;
  if (k === 'show') return <label>{nice(k)}<select value={v || ''} onChange={(e) => set(e.target.value)}><option value="">Website and CV</option><option value="cv">CV only</option><option value="site">Website only</option></select></label>;
  const T = typeof v === 'string' && (v.length > 60 || LONG.includes(k)) ? 'textarea' : 'input', numeric = typeof v === 'number';
  return <><label>{nice(k)} {HINTS[k] && <small>{HINTS[k]}</small>}<T value={v ?? ''} rows={T === 'textarea' ? 4 : undefined} type={T === 'input' ? (numeric ? 'number' : 'text') : undefined} step={numeric ? 'any' : undefined} onChange={(e) => set(numeric && e.target.value !== '' ? Number(e.target.value) : e.target.value)} /></label>
    {FILES.includes(k) && <label><small>Choose a new picture</small><input type="file" accept="image/*" onChange={async (e) => { const f = e.target.files[0]; e.target.value = ''; const p = f && await up(f); if (p) set(p); }} /></label>}</>;
}
const Fields = ({ o, set, up, skip = [], make }) => (o && typeof o === 'object' ? Object.keys(o).filter((k) => !skip.includes(k)).map((k) => <Field key={k} k={k} v={o[k]} set={(n) => set({ ...o, [k]: n })} up={up} make={k === 'items' ? make : null} />) : <Field k="text" v={o} set={set} up={up} />);

/* ---------- the page with its controls ---------- */
export default function Editor({ saved, wrap = (c) => c, onClose }) {
  const base = JSON.stringify(saved), [c, setC] = useState(saved), [pw, setPw] = useState(''), [msg, setMsg] = useState('Every section has its own Add button. Save puts your changes live.'), [busy, setBusy] = useState(false), [ver, setVer] = useState(0), [panel, setPanel] = useState(null), [form, setForm] = useState(null), [pick, setPick] = useState(false), [dirty, setDirty] = useState(false);
  const past = useRef([]), last = useRef(0), now = useRef(c), files = useRef({}), live = useRef(saved), cv = useRef(null); now.current = c;
  const store = (n) => { const used = JSON.stringify(n), keepF = Object.fromEntries(Object.entries(files.current).filter(([p]) => used.includes(p))); try { localStorage.setItem(KEY, JSON.stringify({ base, now: n, files: keepF })); } catch { try { localStorage.setItem(KEY, JSON.stringify({ base, now: n, files: {} })); } catch {} } };
  useEffect(() => { try { const d = JSON.parse(localStorage.getItem(KEY)); if (d?.base === base && valid(d.now)) { files.current = d.files || {}; Object.entries(files.current).forEach(([p, x]) => { local[p] = `data:image/webp;base64,${x}`; }); setC(d.now); setDirty(JSON.stringify(d.now) !== base); setVer((v) => v + 1); } } catch {} }, [base]);
  const keep = (n) => { setC(n); setDirty(true); store(n); };
  const change = (n) => { const typing = /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName) && document.activeElement.type !== 'checkbox', t = Date.now(); if (!typing || t - last.current > 900) past.current = [...past.current.slice(-40), now.current]; last.current = typing ? t : 0; keep(n); };
  const undo = () => { const p = past.current.pop(); if (!p) return setMsg('Nothing left to undo.'); last.current = 0; keep(p); setVer((v) => v + 1); setMsg('Last change undone.'); };
  const reset = () => { past.current.push(now.current); setC(saved); setDirty(false); setVer((v) => v + 1); try { localStorage.removeItem(KEY); } catch {} setMsg('Back to the live version. Undo brings your changes back.'); };
  const setS = (n) => change({ ...now.current, sections: n }), one = (i, n) => setS(now.current.sections.map((s, j) => (j === i ? n : s))), gone = 'Deleted. Undo brings it back.';
  const take = async (file) => { try { const { path, data } = await takePicture(file); files.current[path] = data; return path; } catch { setMsg('That picture could not be opened. Use a JPG, PNG or WebP file.'); return null; } };
  const show = (si, name) => setTimeout(() => {
    const s = si === 'profile' ? document.querySelector('.adm #contact') : document.querySelectorAll('.adm main > section')[si], own = name && [...s.querySelectorAll('.own [aria-label^="Edit"]')].filter((b) => b.getAttribute('aria-label') === `Edit ${name}`).pop(), box = own?.closest('.en,.pc,.pa,li,figure,article') || own?.closest('.own')?.parentElement;
    if (!box) return s?.scrollIntoView({ behavior: 'smooth' });
    box.scrollIntoView({ behavior: 'smooth', block: 'center' }); box.classList.add('flash'); setTimeout(() => box.classList.remove('flash'), 2600);
  }, 160);
  const list = (si, i, sub, f) => { const s = now.current.sections[si]; one(si, sub == null ? { ...s, items: f(s.items, i) } : { ...s, items: s.items.map((l, k) => (k === sub ? { ...l, items: f(l.items, i) } : l)) }); };
  const edit = {
    Own, Tools, cv, add: (si, a) => setForm({ c: now.current, f: { kind: a.kind, si, sub: a.sub } }), edit: (si, i, sub) => { const s = now.current.sections[si], lane = s.items[i]?.lane; setForm({ c: now.current, f: { kind: s.type === 'timeline' ? { Work: 'job', Study: 'study', Clubs: 'club' }[lane] || 'job' : s.type === 'lists' ? 'entry' : { projects: 'project', skills: 'skill', papers: 'paper', cards: 'card', gallery: 'photo', certs: 'scan', story: 'step' }[s.type], si, sub, i } }); },
    del: (si, i, sub) => { list(si, i, sub, (a, k) => a.filter((_, j) => j !== k)); setMsg(gone); }, up: (si, i, sub) => list(si, i, sub, (a, k) => swap(a, k, k - 1)),
    move: (si, d) => { setS(swap(now.current.sections, si, si + d)); show(si + d); }, hide: (si) => one(si, { ...now.current.sections[si], hidden: !now.current.sections[si].hidden }), drop: (si) => { setS(now.current.sections.filter((_, j) => j !== si)); setMsg(gone); }, open: (x) => { setPanel(x); setVer((v) => v + 1); },
    newList: (si) => { const s = now.current.sections[si]; one(si, { ...s, items: [...s.items, { title: 'New list', items: ['First entry'] }] }); setPanel(si); setVer((v) => v + 1); },
  };
  const choose = (kind) => { const h = home(now.current, kind, newSection); setPick(false); setForm({ c: h.c, f: { kind, si: h.si, sub: h.sub } }); };
  const section = (k) => { setS([...now.current.sections, newSection(k)]); setPick(false); setMsg(`${TYPES[k].name} section added at the end of the page.`); show(now.current.sections.length); };
  const done = (content, what, again, si, name) => { const cvText = (x) => JSON.stringify(cvData(x).blocks.map((b) => b.entries.map(({ ref, ...o }) => o))) + JSON.stringify(cvData(x).links), inCv = cvText(content) !== cvText(now.current); document.activeElement?.blur?.(); change(content); setMsg(`${what}${inCv ? ' The CV is updated too.' : ''} Press Save to publish.`); setForm(again ? { c: content, f: again } : null); if (!again) show(si, name); };
  async function save() {
    setBusy(true); setMsg('Saving…'); const used = JSON.stringify(c), send = Object.fromEntries(Object.entries(files.current).filter(([p]) => used.includes(p)));
    const post = async (content, part) => { const r = await fetch('/api/save', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password: pw, content, files: part }) }); return { ok: r.ok, j: await r.json().catch(() => null) }; };
    // The server takes about 4 MB at a time, so many pictures go up in parts before the text that uses them.
    const parts = [{}]; let size = 0; for (const [p, x] of Object.entries(send)) { if (size && size + x.length > 3e6) { parts.push({}); size = 0; } parts.at(-1)[p] = x; size += x.length; }
    try {
      let r; for (let i = 0; i < parts.length; i++) { const end = i === parts.length - 1; if (parts.length > 1) setMsg(`Saving, part ${i + 1} of ${parts.length}…`); r = await post(end ? c : live.current, parts[i]); if (!r.ok || !r.j) break; }
      if (r.ok && r.j) { files.current = {}; live.current = c; setDirty(false); store(c); setMsg('Saved. The live site and the CV update in about a minute.'); } else setMsg(r.j?.error || 'Saving works on your live website, once it is set up. Your changes are kept in this browser.');
    } catch { setMsg('Could not reach the server. Your changes are kept in this browser.'); } finally { setBusy(false); }
  }
  const S = c.sections, bar = <><button className="pri" onClick={() => setPick(true)}>+ Add</button><button onClick={() => cv.current?.showModal()}>CV</button><button onClick={undo}>Undo</button><button onClick={() => { setPanel(panel === null ? 'all' : null); setVer((v) => v + 1); }}>{panel === null ? 'All settings' : 'Close settings'}</button></>;
  return <><div className={`adm${panel === null ? '' : ' side'}`}><Site c={wrap(c)} edit={edit} cv={null} /></div>
    <div className="dock light"><p role="status">{msg}</p><div className="row">{bar}<i />{onClose && <button onClick={onClose}>Leave editor</button>}<input id="pw" type="password" aria-label="Password" placeholder="Password" autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} /><button className="pri" disabled={busy || !pw} onClick={save}>{dirty ? 'Save changes' : 'Save'}</button></div></div>
    {panel !== null && <aside id="ed" className="light" aria-label="All settings"><div className="hdr"><strong>All settings</strong><button onClick={() => setPanel(null)}>Close</button></div>
      <div id="form" key={ver}><Box title="Profile" note="name, photo, CV text, contact" start={panel === 'profile'}><Fields o={c.profile} set={(n) => change({ ...now.current, profile: n })} up={take} /></Box>
        <h4>Sections</h4>{S.map((s, i) => <Box key={`${i}${s.type}${S.length}`} start={panel === i} title={s.title || TYPES[s.type]?.name} note={s.hidden ? 'hidden' : TYPES[s.type]?.name} off={s.hidden} ops={<><button onClick={() => edit.hide(i)}>{s.hidden ? 'Show' : 'Hide'}</button><Move a={S} i={i} set={setS} /></>}>
          <Fields o={s} set={(n) => one(i, n)} up={take} skip={['type', 'hidden']} make={TYPES[s.type]?.item} /></Box>)}
        <h4>More</h4><div className="row"><button onClick={() => saveFile(new Blob([JSON.stringify(c, null, 2) + '\n'], { type: 'application/json' }), 'site.json').catch(() => setMsg('The download did not start here.'))}>Download backup</button><button className="del" onClick={reset}>Discard all changes</button></div></div></aside>}
    {pick && <Pick choose={choose} section={section} close={() => setPick(false)} types={TYPES} />}
    {form && <Form key={[form.f.kind, form.f.si, form.f.sub, form.f.i].join()} c={form.c} f={form.f} take={take} done={done} close={() => setForm(null)} />}
    <CV ref={cv} c={c} mine /></>;
}
