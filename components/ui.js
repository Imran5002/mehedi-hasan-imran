'use client';
import { useState } from 'react';

export const Down = () => <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M10 3v10m-4-4 4 4 4-4M4 17h12" /></svg>;
export const Tags = ({ items }) => (items?.length ? <ul className="tags">{items.map((t, i) => <li key={i}>{t}</li>)}</ul> : null);
export function Card({ children }) {
  const light = (e) => { const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty('--x', `${e.clientX - r.left}px`); e.currentTarget.style.setProperty('--y', `${e.clientY - r.top}px`); };
  return <article className="card rs" onPointerMove={light}>{children}</article>;
}
export function Copy({ text }) {
  const [s, set] = useState('Copy email');
  const go = async () => { try { await navigator.clipboard.writeText(text); set('Copied'); } catch { set('Copy failed'); } setTimeout(() => set('Copy email'), 1600); };
  return <button onClick={go}>{s}</button>;
}
const I = {
  pipeline: <><rect x="4" y="7" width="15" height="11" rx="3" /><rect x="4" y="38" width="15" height="11" rx="3" /><rect x="38" y="22" width="15" height="12" rx="3" /><path className="flow" d="M19 12.500h5a5 5 0 0 1 5 5v5a5.500 5.500 0 0 0 5.500 5.500H38M19 43.500h5a5 5 0 0 0 5-5v-5a5.500 5.500 0 0 1 5.500-5.500" /></>,
  model: <><circle cx="9" cy="15" r="5" /><circle cx="9" cy="41" r="5" /><circle cx="29" cy="7" r="4.500" /><circle cx="29" cy="28" r="4.500" /><circle cx="29" cy="49" r="4.500" /><circle cx="49" cy="28" r="5" /><path className="flow" d="m14 13 10.500-4.500M13 18.500l12 7.500M13 37.500l12-7.500M14 43l10.500 4.500M33 10l12.500 14.500M33.500 28H44M33 46l12.500-14.500" /></>,
  network: <><path d="M28 5v9M28 42v9M7 28h8M41 28h8" /><rect x="15" y="14" width="26" height="28" rx="5" /><path className="flow" d="M21 23h14M21 33h14" /><circle cx="28" cy="4" r="2" /><circle cx="28" cy="52" r="2" /><circle cx="5" cy="28" r="2" /><circle cx="51" cy="28" r="2" /></>,
  chart: <><path d="M6 6v44h44" /><path className="flow" d="m14 39 10-13 9 6 15-20" /><circle cx="48" cy="12" r="3.500" /></>,
};
export const Icon = ({ name }) => (I[name] ? <svg className="ic" viewBox="0 0 56 56" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{I[name]}</svg> : null);
