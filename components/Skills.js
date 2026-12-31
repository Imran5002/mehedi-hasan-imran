'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { forceCenter, forceCollide, forceLink, forceManyBody, forceSimulation, forceX, forceY } from 'd3-force';
import { list } from '../lib/content';

// Skills joined to the projects and jobs that used them. The links come from the "tech" lists, so the map updates itself.
export default function Skills({ groups, things, own }) {
  const box = useRef(null), els = useRef({}), lines = useRef([]), sim = useRef(null), [pick, setPick] = useState(null), [over, setOver] = useState(null), [ready, setReady] = useState(false);
  const { nodes, links, uses } = useMemo(() => {
    const names = [...new Set(groups.flatMap((g) => list(g.items)))], uses = {}, links = [];
    const T = things.map((t) => ({ name: t.title, tech: list(t.tech).filter((s) => names.includes(s)) })).filter((t) => t.tech.length);
    T.forEach((t) => t.tech.forEach((s) => { (uses[s] ||= []).push(t.name); links.push([`t:${t.name}`, `s:${s}`]); }));
    return { uses, links, nodes: [...T.map((t) => ({ id: `t:${t.name}`, name: t.name, th: 1 })), ...names.filter((s) => uses[s]).map((s) => ({ id: `s:${s}`, name: s }))] };
  }, [groups, things]);
  const most = Object.keys(uses).sort((a, b) => uses[b].length - uses[a].length)[0], sel = over ?? pick ?? (most ? `s:${most}` : null), name = sel?.slice(2), near = new Set(links.filter((l) => l.includes(sel)).flat()), found = sel?.startsWith('t:') ? [...near].filter((n) => n !== sel).map((n) => n.slice(2)) : uses[name] || [];

  useEffect(() => {
    const el = box.current; if (!el) return; let W = 0, s;
    const lay = () => {
      const w = el.clientWidth, H = el.clientHeight; if (!w || Math.abs(w - W) < 4) return; W = w; s?.stop();
      const N = nodes.map((n, i) => { const e = els.current[n.id]; return { ...n, w: e.offsetWidth / 2 + 7, h: e.offsetHeight / 2 + 7, x: W / 2 + Math.cos(i * 2.4) * W * .3, y: H / 2 + Math.sin(i * 2.4) * H * .3 }; }), L = links.map(([a, b]) => ({ source: a, target: b }));
      const fit = () => { for (let k = 0; k < 5; k++) for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) { const a = N[i], b = N[j], dx = b.x - a.x, dy = b.y - a.y, ox = a.w + b.w - Math.abs(dx), oy = a.h + b.h - Math.abs(dy); if (ox > 0 && oy > 0) { if (ox < oy * 1.6) { const m = Math.sign(dx || 1) * ox / 2; a.x -= m; b.x += m; } else { const m = Math.sign(dy || 1) * oy / 2; a.y -= m; b.y += m; } } }
        N.forEach((n) => { n.x = Math.max(n.w, Math.min(W - n.w, n.x)); n.y = Math.max(n.h, Math.min(H - n.h, n.y)); }); };
      const draw = () => { fit(); N.forEach((n) => { els.current[n.id].style.transform = `translate(${n.x - n.w + 7}px,${n.y - n.h + 7}px)`; }); L.forEach((l, i) => { const e = lines.current[i]; e?.setAttribute('x1', l.source.x); e?.setAttribute('y1', l.source.y); e?.setAttribute('x2', l.target.x); e?.setAttribute('y2', l.target.y); }); };
      s = forceSimulation(N).force('l', forceLink(L).id((d) => d.id).distance(90).strength(.35)).force('m', forceManyBody().strength(-430)).force('c', forceCenter(W / 2, H / 2)).force('x', forceX(W / 2).strength(.03)).force('y', forceY(H / 2).strength(.11)).force('k', forceCollide((d) => Math.min(d.w, 58))).stop();
      for (let i = 0; i < 260; i++) { s.tick(); if (i > 150) fit(); } draw(); s.on('tick', draw).alpha(0); sim.current = { s, N }; setReady(true);
    };
    const ro = new ResizeObserver(lay); ro.observe(el); return () => { ro.disconnect(); s?.stop(); };
  }, [nodes, links]);

  const grab = (id) => (e) => {
    const d = sim.current, n = d?.N.find((x) => x.id === id); setPick(id); if (!n || e.pointerType === 'touch') return;
    const el = e.currentTarget, x0 = e.clientX - n.x, y0 = e.clientY - n.y; el.setPointerCapture(e.pointerId);
    const move = (v) => { n.fx = v.clientX - x0; n.fy = v.clientY - y0; d.s.alphaTarget(.25).restart(); }, up = () => { n.fx = n.fy = null; d.s.alphaTarget(0); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); };
    el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  };
  return <>
    <p className="used" aria-live="polite">{name && <><b>{name}</b><span className="soft">{found.length ? `${sel.startsWith('t:') ? 'uses' : 'used in'} ${found.join(', ')}` : 'is part of my toolkit'}</span></>}</p>
    {nodes.length > 0 && <div className={`map${sel ? ' has' : ''}`} ref={box} style={{ visibility: ready ? 'visible' : 'hidden' }} onPointerLeave={() => setOver(null)}>
      <svg aria-hidden="true">{links.map((l, i) => <line key={i} ref={(e) => { lines.current[i] = e; }} className={l.includes(sel) ? 'on' : ''} />)}</svg>
      {nodes.map((n) => <button key={n.id} ref={(e) => { if (e) els.current[n.id] = e; }} className={`${n.th ? 'th' : 'sk'}${n.id === sel || near.has(n.id) ? ' on' : ''}`} onPointerDown={grab(n.id)} onPointerEnter={(e) => e.pointerType === 'mouse' && setOver(n.id)} onFocus={() => setPick(n.id)} onClick={() => setPick(n.id)}>{n.name}</button>)}
    </div>}
    <div className="gr">{groups.map((g, i) => <div key={i}><h3>{g.title}</h3>{own?.(g)}<div className="row">{list(g.items).map((s, j) => <button key={j} className={uses[s] ? 'lk' : ''} aria-pressed={sel === `s:${s}`} onClick={() => { setOver(null); setPick(`s:${s}`); }}>{s}</button>)}</div></div>)}</div>
  </>;
}
