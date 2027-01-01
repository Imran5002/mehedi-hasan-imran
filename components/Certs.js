'use client';
import { useEffect, useRef, useState } from 'react';
import { Tags } from './ui';
import { safe, src } from '../lib/content';

const meta = (x) => [x.org, x.when].filter(Boolean).join(', ');

// Certificates as a picture gallery. A card opens the full scan with its details beside it.
export default function Certs({ items, own }) {
  const [group, setGroup] = useState(''), [at, setAt] = useState(null), box = useRef(null);
  const groups = [...new Set(items.map((x) => x.group).filter(Boolean))], on = groups.includes(group) ? group : '', shown = items.filter((x) => !on || x.group === on), x = at === null ? null : shown[at];
  const open = (i) => { setAt(i); box.current?.showModal(); }, step = (d) => setAt((i) => (i + d + shown.length) % shown.length);
  useEffect(() => { const d = box.current; if (!x && d?.open) d.close(); }, [x]);
  return <>
    {groups.length > 1 && <div className="row sg" role="group" aria-label="Show">{['', ...groups].map((g) => <button key={g} aria-pressed={on === g} onClick={() => { setGroup(g); setAt(null); }}>{g || 'All'}</button>)}</div>}
    <div className="certs">{shown.map((c, i) => <article key={`${c.title}${c.image}`}>
      <button className="ct" onClick={() => open(i)} aria-label={`Open ${c.title}`}>{safe(c.image) && <span className="mat"><img src={src(c.image)} alt="" loading="lazy" /></span>}<strong>{c.title}</strong>{meta(c) && <small>{meta(c)}</small>}</button>{own?.(c)}</article>)}</div>
    <dialog ref={box} className="look" aria-label={x?.title} onClose={() => setAt(null)} onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()} onKeyDown={(e) => { if (shown.length > 1 && e.key === 'ArrowRight') step(1); if (shown.length > 1 && e.key === 'ArrowLeft') step(-1); }}>{x && <div className="lk">
      <div className="pic">{safe(x.image) && <a href={src(x.image)} target="_blank" rel="noopener noreferrer" aria-label="Open the picture in a new tab"><img src={src(x.image)} alt={`Scan of ${x.title}`} /></a>}</div>
      <div className="inf light"><div className="row"><button autoFocus onClick={() => box.current.close()}>Close</button>{shown.length > 1 && <><button onClick={() => step(-1)}>Previous</button><button onClick={() => step(1)}>Next</button></>}</div>
        <h3>{x.title}</h3>{meta(x) && <p className="soft">{meta(x)}</p>}
        {x.text && <><h4>{x.group === 'Award' ? 'Why I received it' : 'What I learned'}</h4><ul>{x.text.split('\n').map((t) => t.trim()).filter(Boolean).map((t, i) => <li key={i}>{t}</li>)}</ul></>}
        {x.tech?.length > 0 && <><h4>Skills</h4><Tags items={x.tech} /></>}
        {safe(x.url) && <a className="b" href={x.url} target="_blank" rel="noopener noreferrer">Verify certificate</a>}</div></div>}</dialog>
  </>;
}
