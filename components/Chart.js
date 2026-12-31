'use client';
import { useEffect, useRef, useState } from 'react';

function Lines({ chart, n }) {
  const ref = useRef(null), [W, setW] = useState(420);
  useEffect(() => { const ro = new ResizeObserver(([e]) => e.contentRect.width && setW(e.contentRect.width)); ro.observe(ref.current); return () => ro.disconnect(); }, []);
  const all = chart.views.flatMap((v) => v.rows.map((r) => Number(r.value) || 0)), lo = Math.min(...all) - 6, hi = Math.max(...all) + 6;
  const X = (i, k) => 24 + i * (W - 48) / Math.max(1, k - 1), Y = (v) => 195 - (v - lo) / (hi - lo) * 175;
  const d = (v) => v.rows.map((r, i) => `${i ? 'L' : 'M'}${X(i, v.rows.length)} ${Y(r.value)}`).join('');
  const me = chart.views[n];
  return <svg ref={ref} role="img" aria-label={`${me.name}: ${me.rows.map((r) => `${r.label} ${r.value}${chart.unit}`).join(', ')}`}>
    {chart.views.map((v, i) => i !== n && <path key={i} d={d(v)} />)}
    <path className="on" d={d(me)} />
    {me.rows.map((r, i) => <g key={i}><circle cx={X(i, me.rows.length)} cy={Y(r.value)} r="5.5" />
      <text className="val" x={X(i, me.rows.length)} y={Y(r.value) - 14} textAnchor="middle">{r.value}{chart.unit}</text>
      <text x={X(i, me.rows.length)} y="224" textAnchor="middle">{r.label}</text></g>)}
  </svg>;
}

export default function Chart({ chart }) {
  const [pick, setN] = useState(0);
  const n = Math.min(pick, chart.views.length - 1), view = chart.views[n];
  const max = chart.unit === '%' ? 100 : Math.max(1, ...view.rows.map((r) => Number(r.value) || 0));
  return <div className="c">
    <h4>{chart.title}</h4>
    {chart.type === 'lines' ? <Lines chart={chart} n={n} /> : <div>{view.rows.map((r, i) => <div className="r" key={i}>
      <span>{r.label}</span><b>{r.value}{chart.unit}</b>
      <i style={{ '--x': `${Math.max(0, Math.min(100, (Number(r.value) || 0) / max * 100))}%` }} />
    </div>)}</div>}
    {chart.views.length > 1 && <div className="v" style={{ margin: '18px 0 0' }}>{chart.views.map((v, i) =>
      <button key={i} aria-pressed={i === n} onClick={() => setN(i)}>{v.name}</button>)}</div>}
    <small>{chart.note}</small>
  </div>;
}
