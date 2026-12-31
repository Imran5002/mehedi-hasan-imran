'use client';
import { useCallback, useId, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Tags } from './ui';
import { short } from '../lib/content';

const num = (v, or) => (v === '' || v == null || isNaN(Number(v)) ? or : Number(v));

export default function Timeline({ items, own }) {
  const id = useId(), [lane, setLane] = useState('All'), [cur, setCur] = useState(-1), today = new Date().getFullYear() + new Date().getMonth() / 12;
  const E = items.map((e, i) => { const from = num(e.from, null); return { ...e, i, from, to: from === null ? null : num(e.to, Math.max(from, today)) }; }), lanes = [...new Set(items.map((e) => e.lane).filter(Boolean))], dated = E.filter((e) => e.from !== null);
  const lo = dated.length ? Math.floor(Math.min(...dated.map((e) => e.from))) : 0, hi = dated.length ? Math.max(lo + 1, Math.ceil(Math.max(...dated.map((e) => e.to)))) : 1, at = (y) => (y - lo) / (hi - lo) * 100;
  const end = useCallback((n) => { if (n) n.scrollLeft = n.scrollWidth; }, []); // small screens start at the latest years
  const pick = (e) => { setCur(e.i); if (lane !== 'All' && lane !== e.lane) setLane('All'); setTimeout(() => document.getElementById(`${id}${e.i}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60); };
  const shown = E.filter((e) => lane === 'All' || e.lane === lane);
  return <>
    {dated.length > 1 && <div className="gx" ref={end} role="group" aria-label="Career by year"><div>
      {lanes.map((l, k) => [<b key={`${l}b`}>{l}</b>, <div key={l} className={`lane l${k % 3}`}>{dated.filter((e) => e.lane === l).map((e, _, all) => { const wide = (e.to - e.from) / (hi - lo) * 100, dot = wide < 4, right = at(e.to) > 88, name = /\(([^)]{2,8})\)/.exec(e.title)?.[1] || e.title.split(' in ')[0], fits = !all.some((o) => o !== e && (right ? at(e.from) - at(o.to) : at(o.from) - at(e.to)) > -1 && (right ? at(e.from) - at(o.to) : at(o.from) - at(e.to)) < name.length * .85 + 3);
        return <motion.button key={e.i} title={`${e.title}, ${e.when}`} aria-label={`${e.title}, ${e.when}`} className={`${dot ? 'dot' : ''}${lane !== 'All' && lane !== l ? ' off' : ''}${cur === e.i ? ' cur' : ''}`} onClick={() => pick(e)} style={dot ? { left: `${(at(e.from) + at(e.to)) / 2}%` } : { left: `${at(e.from)}%`, width: `calc(${wide}% - 4px)` }} initial={{ scaleX: dot ? 1 : .15 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: .9, delay: (e.from - lo) * .05, ease: [.2, .8, .2, 1] }}>{dot ? fits && <em style={right ? { right: 24 } : { left: 24 }}>{name}</em> : <em>{short(e.place) || e.title}</em>}</motion.button>; })}</div>])}
      <span /><div className="yrs">{Array.from({ length: hi - lo }, (_, i) => <span key={i} style={{ left: `${i / (hi - lo) * 100}%` }}>{lo + i}</span>)}</div>
    </div></div>}
    {lanes.length > 1 && <div className="fil" role="group" aria-label="Show">{['All', ...lanes].map((l) => <button key={l} aria-pressed={lane === l} onClick={() => setLane(l)}>{lane === l && <motion.i layoutId={id} transition={{ type: 'spring', stiffness: 420, damping: 36 }} />}<span>{l}</span></button>)}</div>}
    <div><AnimatePresence initial={false} mode="popLayout">{shown.map((e) => <motion.article layout="position" key={e.i} id={`${id}${e.i}`} className={`en${cur === e.i ? ' cur' : ''}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .28 }}>
      <time>{e.when}</time><div><h3>{e.title}</h3><p className="at">{e.place}</p>{e.text?.includes('\n') ? <ul className="pts">{e.text.split('\n').map((x, j) => x.trim() && <li key={j}>{x}</li>)}</ul> : e.text && <p>{e.text}</p>}<Tags items={e.tech} />{own?.(items[e.i])}</div></motion.article>)}</AnimatePresence></div>
  </>;
}
