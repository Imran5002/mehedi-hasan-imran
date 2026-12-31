'use client';
import { useId, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useScroll, useSpring, useTransform } from 'motion/react';
import Chart from './Chart';
import { Tags } from './ui';
import { list, safe, src } from '../lib/content';

function Device({ image, phone, title }) {
  const x = useMotionValue(0), y = useMotionValue(0), rx = useSpring(useTransform(y, [-1, 1], [5, -5]), { stiffness: 120, damping: 18 }), ry = useSpring(useTransform(x, [-1, 1], [-8, 8]), { stiffness: 120, damping: 18 });
  const move = (e) => { if (e.pointerType !== 'mouse') return; const r = e.currentTarget.getBoundingClientRect(); x.set((e.clientX - r.left) / r.width * 2 - 1); y.set((e.clientY - r.top) / r.height * 2 - 1); };
  return <div onPointerMove={move} onPointerLeave={() => { x.set(0); y.set(0); }} style={{ padding: '0 5% 14px' }}><motion.div className="dev" style={{ rotateX: rx, rotateY: ry }}>
    <div className="lap"><div className="scr"><img src={src(image)} alt={`Screenshot of ${title}`} loading="lazy" width="1360" height="850" /></div></div><div className="base" />
    {safe(phone) && <div className="pho"><img src={src(phone)} alt="" loading="lazy" /></div>}
  </motion.div></div>;
}

function Project({ p, i, n, progress, own }) {
  const id = useId(), pic = safe(p.image), chart = list(p.chart?.views).length > 0, [tab, setTab] = useState(pic ? 'Product' : 'Results');
  const scale = useTransform(progress, [i / n, 1], [1, 1 - (n - 1 - i) * .022]), show = pic && tab === 'Product';
  return <motion.article className="pc" style={{ '--i': i, scale }}>
    <div><h3>{p.title}</h3><p className="sum">{p.summary}</p><ul className="pts">{list(p.points).map((x, j) => <li key={j}>{x}</li>)}</ul><Tags items={p.tech} />
      <div className="row">{list(p.links).map((l, j) => safe(l.url) && <a key={j} className={`b${j ? '' : ' pri'}`} href={l.url} target="_blank" rel="noopener noreferrer">{l.label}</a>)}</div>{own?.(p)}</div>
    {(pic || chart) && <div className="vis">
      {pic && chart && <div className="swi" role="group" aria-label={`Show for ${p.title}`}>{['Product', 'Results'].map((t) => <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)}>{tab === t && <motion.i layoutId={id} transition={{ type: 'spring', stiffness: 420, damping: 36 }} />}<span>{t}</span></button>)}</div>}
      <AnimatePresence mode="wait" initial={false}><motion.div key={show ? 'a' : 'b'} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: .22 }}>
        {show ? <Device image={p.image} phone={p.phone} title={p.title} /> : chart && <div className="res"><Chart chart={p.chart} /></div>}
      </motion.div></AnimatePresence></div>}
  </motion.article>;
}

export default function Projects({ items, own }) {
  const box = useRef(null), { scrollYProgress } = useScroll({ target: box, offset: ['start start', 'end end'] });
  return <div className="stack" ref={box}>{items.map((p, i) => <Project key={i} p={p} i={i} n={items.length} progress={scrollYProgress} own={own} />)}</div>;
}
