import { jsPDF } from 'jspdf';
import { cvData } from './cv';

// Draws the CV as real, selectable text in one column, so hiring systems can read it.
const W = 595.28, H = 841.89, X = 52, R = W - 52, TOP = 48, END = H - 44, NAVY = [27, 48, 90], INK = [22, 26, 34], BLUE = [28, 78, 150];
const tidy = (t) => String(t ?? '').normalize('NFC').replace(/[‐‑]/g, '-').replace(/→/g, '->').replace(/\s+/g, ' ').replace(/[^\x20-\x7e\xa0-\xff–—‘’“”•…€™]/g, '');

function draw(data, size) {
  const d = new jsPDF({ unit: 'pt', format: 'a4', compress: true }), lh = size * 1.32; let y = TOP, dry = false, pages = 1;
  d.setProperties({ title: `${data.name} - CV`, author: data.name, subject: data.headline }); d.setLanguage?.('en-GB');
  const font = (b, s = size) => { d.setFont('helvetica', b ? 'bold' : 'normal'); d.setFontSize(s); };
  const width = (t) => d.getStringUnitWidth(t, { doKerning: false }) * d.getFontSize() * 1.0048; // the library rounds letter widths down a little
  const need = (h) => { if (!dry && y + h > END) { d.addPage(); pages++; y = TOP; } };
  // Flows styled pieces of text over as many lines as they need.
  function flow(runs, { x = X, right = R, s = size, center = false, step = s * 1.32, bullet = false } = {}) {
    const words = []; runs.forEach((r) => { const t = tidy(r.t); if (!t) return; t.split(/(?<= )/).forEach((w) => { font(r.b, s); words.push({ w, r, n: width(w), e: width(w.trimEnd()) }); }); });
    const rows = [[]]; let at = 0; words.forEach((k) => { if (at + k.e > right - x && rows.at(-1).length) { rows.push([]); at = 0; } rows.at(-1).push(k); at += k.n; });
    rows.forEach((row, i) => {
      need(step); y += step; if (dry || !row.length) return; const total = row.reduce((a, k) => a + k.n, 0) - (row.at(-1).n - row.at(-1).e); let cx = center ? x + (right - x - total) / 2 : x;
      if (bullet && !i) { d.setFillColor(...INK); d.circle(x - 8, y - s * .3, 1.45, 'F'); }
      for (let j = 0; j < row.length;) { let k = j, t = ''; while (k < row.length && row[k].r === row[j].r) t += row[k++].w; const r = row[j].r; font(r.b, s); d.setTextColor(...(r.c || (r.url ? BLUE : INK))); const w = width(k === row.length ? t.trimEnd() : t); d.text(k === row.length ? t.trimEnd() : t, cx, y); if (r.url) d.link(cx, y - s * .85, width(t.trimEnd()), s * 1.15, { url: r.url }); cx += w; j = k; }
    });
  }
  const join = (a) => a.flatMap((l, i) => [...(i ? [{ t: ' | ' }] : []), { t: l.label, url: l.url }]);
  function entry(e) {
    if (e.title) {
      y += size * .32; const y0 = y; let right = R;
      if (e.date) { font(false); right = R - width(tidy(e.date)) - 14; }
      flow([{ t: e.title, b: true }, ...(e.meta ? [{ t: ` | ${e.meta}` }] : []), ...(e.links?.length ? [{ t: ' | ' }, ...join(e.links)] : [])], { right });
      if (e.date && !dry) { font(false); d.setTextColor(...INK); d.text(tidy(e.date), R - width(tidy(e.date)), (y0 + lh > END ? TOP : y0) + lh); }
      if (e.sub) flow([{ t: e.sub }]);
      e.points?.forEach((t) => flow([{ t }], { x: X + 14, bullet: true }));
    } else flow([...(e.label ? [{ t: `${e.label}: `, b: true }] : []), { t: e.text }, ...(e.links?.length ? [{ t: ' ' }, ...e.links.map((l) => ({ t: l.label, url: l.url }))] : [])], e.dot ? { x: X + 14, bullet: true } : {});
  }
  const height = (f) => { const y0 = y, was = dry; dry = true; f(); const h = y - y0; y = y0; dry = was; return h; };

  y -= 8; flow([{ t: data.name, b: true, c: NAVY }], { s: 22, center: true }); y += 1; flow([{ t: data.headline, b: true }], { s: size + .5, center: true });
  flow(join(data.contact), { center: true }); if (data.links.length) flow(join(data.links), { center: true });
  data.blocks.forEach((b) => {
    const head = size + 2.5, first = height(() => entry(b.entries[0])); y += size * .72; need(head * 1.9 + Math.min(first, 120));
    y += head; font(true, head); d.setTextColor(...NAVY); d.text(tidy(b.title), X, y); y += 4.5; d.setDrawColor(...NAVY); d.setLineWidth(.8); d.line(X, y, R, y); y += size * .1;
    b.entries.forEach((e) => { need(Math.min(height(() => entry(e)), 170)); entry(e); });
  });
  return { doc: d, pages };
}

// Keeps the CV to two pages where it can: slightly smaller type first, then fewer points for each project, the first projects last.
export function makeCv(content, options) {
  let r;
  for (const [size, points] of [[10.5, 99], [10, 99], [10, 2], [10, [2, 2, 2, 1]], [10, [2, 1]], [10, 1]]) { r = { ...draw(cvData(content, { ...options, points }), size), points }; if (r.pages <= 2) break; }
  return { bytes: r.doc.output('arraybuffer'), pages: r.pages, points: r.points };
}
