'use client';
import { useEffect, useState } from 'react';
import { motion, useScroll, useSpring } from 'motion/react';

export default function Header({ name, links, cv }) {
  const [open, setOpen] = useState(false), [here, setHere] = useState('');
  const { scrollYProgress } = useScroll(), x = useSpring(scrollYProgress, { stiffness: 140, damping: 30 }), key = links.map((l) => l.id).join();
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setHere(e.target.id); }), { rootMargin: '-25% 0px -70%' });
    document.querySelectorAll('main > [id], #contact').forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [key]);
  return <header className="hd dark"><div className="w">
    <a className="n" href="#top">{name}</a>
    <nav id="nav" className={open ? 'open' : ''}>{links.map((l) => <a key={l.id} href={`#${l.id}`} className={here === l.id ? 'on' : ''} onClick={() => setOpen(false)}>{here === l.id && <motion.i layoutId="nav" transition={{ type: 'spring', stiffness: 420, damping: 36 }} />}<span>{l.name}</span></a>)}</nav>
    {cv}
    <button id="menu" aria-label="Menu" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d={open ? 'm5 5 10 10M15 5 5 15' : 'M3 6h14M3 14h14'} /></svg></button>
    <motion.i className="bar" style={{ scaleX: x }} />
  </div></header>;
}
