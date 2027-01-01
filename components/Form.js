'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Block } from './CV';
import { cvData } from '../lib/cv';
import { list, src } from '../lib/content';
import { KINDS, MONTHS, adds, apply, errors, nameOf } from '../lib/forms';

const KEY = 'portfolio-form';
function Input({ f, v, set, bad, take, groups }) {
  const id = `f-${f.k}`, p = { id, value: v ?? '', 'aria-invalid': !!bad, 'aria-describedby': bad ? `${id}-e` : undefined, placeholder: f.eg, onChange: (e) => set(e.target.value) }, [busy, setBusy] = useState(false), [other, setOther] = useState(false);
  if (f.type === 'area') return <textarea {...p} rows={Math.max(3, String(f.eg || '').split('\n').length + 1)} />;
  if (f.type === 'select') return <select {...p}>{f.options.map(([x, n]) => <option key={x} value={x}>{n}</option>)}</select>;
  if (f.type === 'group') return <><select {...p} value={other ? '+' : v ?? ''} onChange={(e) => { setOther(e.target.value === '+'); set(e.target.value === '+' ? '' : e.target.value); }}><option value="">Choose a group</option>{groups.map((g) => <option key={g}>{g}</option>)}<option value="+">New group…</option></select>{other && <input aria-label="Name of the new group" placeholder="Name of the new group" value={v} onChange={(e) => set(e.target.value)} autoFocus />}</>;
  if (f.type === 'month') return <div className="mo"><select id={id} aria-label={`${f.label}, month`} aria-invalid={!!bad} value={v?.m || ''} onChange={(e) => set({ y: '', ...v, m: Number(e.target.value) || '' })}><option value="">Month</option>{MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}</select><input aria-label={`${f.label}, year`} aria-invalid={!!bad} inputMode="numeric" maxLength={4} placeholder="Year" value={v?.y || ''} onChange={(e) => set({ m: '', ...v, y: e.target.value.replace(/\D/g, '') })} /></div>;
  if (f.type === 'file') return <div className="fi">{v && <img src={src(v)} alt="" />}<input id={id} type="file" accept="image/*" onChange={async (e) => { const x = e.target.files[0]; if (!x) return; setBusy(true); set(await take(x) || v || ''); setBusy(false); }} />{busy && <small>Preparing the picture…</small>}{v && <button type="button" onClick={() => set('')}>Remove picture</button>}</div>;
  return <input {...p} type={f.type === 'url' ? 'url' : 'text'} inputMode={f.type === 'year' ? 'numeric' : undefined} maxLength={f.type === 'year' ? 4 : undefined} placeholder={f.eg || (f.type === 'url' ? 'https://' : undefined)} />;
}

// A page of its own for adding or changing one entry, with the CV beside it.
export default function Form({ c, f, take, done, close }) {
  const K = KINDS[f.kind], s = f.si === 'profile' ? { type: 'links', items: [] } : c.sections[f.si], editing = f.i != null, fields = editing && K.single ? K.single : K.fields, id = [f.kind, f.si, f.sub, f.i].join(), old = editing ? (s.type === 'lists' ? s.items[f.sub].items[f.i] : s.items[f.i]) : null;
  const [v, setV] = useState(() => { try { const d = JSON.parse(sessionStorage.getItem(KEY)); if (d?.id === id) return d.v; } catch {} return editing ? K.read(old) : {}; }), [tried, setTried] = useState(false), top = useRef(null);
  const bad = errors(fields, v, K), seen = tried ? bad : {}, title = editing ? `Edit ${nameOf(old)}` : K.type === 'lists' && f.kind === 'entry' ? `Add to ${s.items[f.sub].title}` : K.title;
  const put = (k, x) => setV((o) => { const n = { ...o, [k]: x }; try { sessionStorage.setItem(KEY, JSON.stringify({ id, v: n })); } catch {} return n; });
  const out = () => { if (editing) try { sessionStorage.removeItem(KEY); } catch {} close(); };
  useEffect(() => { top.current?.focus(); const esc = (e) => e.key === 'Escape' && out(); addEventListener('keydown', esc); document.documentElement.style.overflow = 'hidden'; return () => { removeEventListener('keydown', esc); document.documentElement.style.overflow = ''; }; }, []);
  const next = useMemo(() => { try { return apply(c, f, v); } catch { return null; } }, [c, f, v]);
  const mark = (e) => next && (typeof next.item === 'string' ? next.item.length > 1 && e.text?.includes(next.item) : e.ref === next.item || (s.type === 'skills' && e.label === next.item.title)), block = next && cvData(next.content).blocks.find((b) => b.entries.some(mark));
  const send = (again) => (e) => { e?.preventDefault(); setTried(true); const wrong = Object.keys(bad)[0]; if (wrong) { document.getElementById(`f-${wrong}`)?.focus(); return; } try { sessionStorage.removeItem(KEY); } catch {} done(next.content, editing ? 'Changed.' : 'Added.', again ? { ...f } : null, f.si, nameOf(next.item)); if (again) { setV({}); setTried(false); top.current?.focus(); } };
  return <div className="fp light" role="dialog" aria-modal="true" aria-label={title}><form onSubmit={send(false)} noValidate>
    <div className="fl"><button type="button" onClick={out}>Back</button><h2 ref={top} tabIndex={-1}>{title}</h2>
      {K.place && !editing && s.items.length > 0 && <label>Position<select id="f-place" value={v.place ?? '0'} onChange={(e) => put('place', e.target.value)}><option value="0">First</option>{s.items.slice(0, -1).map((x, i) => <option key={i} value={i + 1}>After {x.title}</option>)}<option value="last">Last</option></select></label>}
      <div className="fg">{fields.filter((x) => !(x.unless && v[x.unless])).map((x) => x.type === 'check' ? <label key={x.k} className="ck"><input id={`f-${x.k}`} type="checkbox" checked={!!v[x.k]} onChange={(e) => put(x.k, e.target.checked)} />{x.label}</label>
        : <div key={x.k} className={`fd${x.half || x.type === 'month' || x.type === 'year' ? ' half' : ''}`}><label htmlFor={`f-${x.k}`}>{x.label}{!x.need && <small> optional</small>}</label>{x.hint && x.hint !== 'optional' && <small>{x.hint}</small>}<Input f={x} v={v[x.k]} set={(n) => put(x.k, n)} bad={seen[x.k]} take={take} groups={s.type === 'skills' ? s.items.map((g) => g.title) : []} />{seen[x.k] && <p className="er" id={`f-${x.k}-e`}>{seen[x.k]}</p>}</div>)}</div>
      <div className="fb"><button className="pri" type="submit">{editing ? 'Save changes' : K.button}</button>{!editing && <button type="button" onClick={send(true)}>{K.button} and write another</button>}</div></div>
    <aside className="fr"><h3>In your CV</h3><div className="sheet">{block ? <Block b={block} mark={mark} /> : <p className="soft">{v.show === 'site' ? 'This entry is on the website only.' : s.type === 'links' ? 'The link goes under your name at the top of the CV, and in the contact part of the website.' : ['gallery', 'story', 'certs'].includes(s.type) || s.cv === false ? 'This section is on the website only.' : 'Your entry shows here as you write, in the place it will take.'}</p>}</div></aside>
  </form></div>;
}

const PICK = [['job', 'Job', 'A past or present job, or an internship'], ['study', 'Education', 'A degree, course or school'], ['project', 'Project', 'Something you built, with links'], ['skill', 'Skills', 'New tools or languages you use'], ['scan', 'Certificate with picture', 'A scan for the gallery, with details'], ['certificate', 'Certificate in the CV', 'One line of text, on the site and in the CV'], ['award', 'Award in the CV', 'One line of text, on the site and in the CV'], ['paper', 'Publication', 'A paper, article or thesis'], ['club', 'Club or volunteering', 'A role outside work'], ['language', 'Language', 'A language and your level'], ['photo', 'Photo', 'A picture for the gallery']];
export function Pick({ choose, section, close, types }) {
  useEffect(() => { const esc = (e) => e.key === 'Escape' && close(); addEventListener('keydown', esc); document.documentElement.style.overflow = 'hidden'; return () => { removeEventListener('keydown', esc); document.documentElement.style.overflow = ''; }; }, []);
  return <div className="fp light" role="dialog" aria-modal="true" aria-label="Add something"><div className="pk"><button onClick={close}>Back</button><h2>What do you want to add?</h2><div className="tiles">{PICK.map(([k, n, d]) => <button key={k} onClick={() => choose(k)}><b>{n}</b><span>{d}</span></button>)}</div>
    <h3>Or a new section on the page</h3><div className="tiles sm">{Object.entries(types).map(([k, t]) => <button key={k} onClick={() => section(k)}><b>{t.name}</b><span>{t.hint}</span></button>)}</div></div></div>;
}

// The controls that sit on the page itself in edit mode.
export const Tools = ({ s, si, n, e }) => <div className="tools light"><div>{adds(s).map((a, i) => <button key={i} className="pri" onClick={() => e.add(si, a)}>+ {a.label || KINDS[a.kind].button}</button>)}{s.type === 'lists' && <button onClick={() => e.newList(si)}>+ New list</button>}</div>
  <div><button onClick={() => e.open(si)}>Settings</button>{si > 0 && <button onClick={() => e.move(si, -1)}>Up</button>}{si < n - 1 && <button onClick={() => e.move(si, 1)}>Down</button>}<button onClick={() => e.hide(si)}>{s.hidden ? 'Show' : 'Hide'}</button><button className="del" onClick={() => e.drop(si)}>Delete section</button></div></div>;
export const Own = ({ e, si, i, sub, x, up }) => <span className="own light">{x?.show === 'cv' && <em>CV only</em>}{x?.show === 'site' && <em>Website only</em>}<button onClick={() => e.edit(si, i, sub)} aria-label={`Edit ${nameOf(x)}`}>Edit</button>{up && i > 0 && <button onClick={() => e.up(si, i, sub)} aria-label={`Move ${nameOf(x)} up`}>Up</button>}<button className="del" onClick={() => e.del(si, i, sub)} aria-label={`Delete ${nameOf(x)}`}>Delete</button></span>;
