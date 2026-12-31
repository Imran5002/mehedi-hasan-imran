'use client';
import { useRef, useState } from 'react';
import { motion, useMotionValueEvent, useScroll, useTransform } from 'motion/react';
import Particles from './Particles';

export default function Story({ title, items, own }) {
  const box = useRef(null), [n, setN] = useState(0), last = Math.max(1, items.length - 1);
  const { scrollYProgress } = useScroll({ target: box, offset: ['start start', 'end end'] });
  const step = useTransform(scrollYProgress, [.04, .92], [0, last]), shape = useTransform(step, (v) => v / last * 3);
  useMotionValueEvent(step, 'change', (v) => setN(Math.min(last, Math.max(0, Math.round(v)))));
  const go = (i) => { const r = box.current, top = r.getBoundingClientRect().top + scrollY; scrollTo({ top: top + (r.offsetHeight - innerHeight) * (.04 + i / last * .88), behavior: 'smooth' }); };
  return <div className="story" ref={box} style={{ '--h': `${100 + items.length * 62}vh` }}><div className="pin"><div className="w">
    <div><h2>{title}</h2><ol className="st"><motion.i className="ln" style={{ scaleY: useTransform(step, (v) => Math.min(1, (v + .5) / (last + 1))) }} />
      {items.map((s, i) => <li key={i}><button aria-current={i === n || undefined} onClick={() => go(i)}><strong>{s.title}</strong><span>{s.text}</span></button>{own?.(s)}</li>)}</ol></div>
    <Particles progress={shape} />
  </div></div></div>;
}
