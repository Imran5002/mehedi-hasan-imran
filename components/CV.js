'use client';
import { forwardRef, useEffect, useMemo, useState } from 'react';
import { Down } from './ui';
import { cvData } from '../lib/cv';
import { cvName } from '../lib/content';
import { saveFile } from '../lib/files';

const Links = ({ of }) => of?.map((l, i) => <span key={i}>{i ? ' | ' : ''}{l.url ? <a href={l.url} target="_blank" rel="noopener noreferrer">{l.label}</a> : l.label}</span>);
// One heading of the CV with its entries. `mark` picks out an entry that is being added.
export const Block = ({ b, mark }) => <section><h3>{b.title}</h3>{b.entries.map((e, i) => <div key={i} className={`e${e.title ? '' : ' s'}${mark?.(e) ? ' new' : ''}${e.dot ? ' dot' : ''}`}>
  {e.title ? <><h4><span className="tt"><b>{e.title}</b>{e.meta && ` | ${e.meta}`}{e.links?.length > 0 && <> | <Links of={e.links} /></>}</span>{e.date && <span>{e.date}</span>}</h4>{e.sub && <p>{e.sub}</p>}{e.points?.length > 0 && <ul>{e.points.map((x, j) => <li key={j}>{x}</li>)}</ul>}</>
    : <p>{e.label && <b>{e.label}: </b>}{e.text} <Links of={e.links} /></p>}</div>)}</section>;

export async function downloadCv(c, phone = '') {
  const { makeCv } = await import('../lib/pdf'), site = /claude|localhost/.test(location.hostname) ? '' : location.origin, r = makeCv(c, { phone, site });
  await saveFile(new Blob([r.bytes], { type: 'application/pdf' }), cvName(c.profile.name)); return r;
}
export default forwardRef(function CV({ c, href, mine }, ref) {
  const ask = mine && !c.profile.tel; // no phone number on the site: offer to add it to this copy only
  const [phone, setPhone] = useState(''), [msg, setMsg] = useState(''), d = useMemo(() => cvData(c, { phone }), [c, phone]);
  useEffect(() => { try { setPhone((ask && localStorage.getItem('cv-phone')) || ''); } catch {} }, [ask]);
  const save = async () => { setMsg('Making the PDF…'); try { const r = await downloadCv(c, phone); setMsg(r.pages > 2 ? `Ready. It has ${r.pages} pages: set some entries to "Website only" to shorten it.` : r.points !== 99 ? `Ready, ${r.pages} pages. To fit two pages, the projects show only their first points.` : `Ready, ${r.pages === 1 ? '1 page' : `${r.pages} pages`}.`); } catch (e) { setMsg(e?.code === 'declined' ? 'Download cancelled.' : 'The download did not start here. Try it on your live website.'); } };
  return <dialog className="cv light" ref={ref} aria-label={`CV of ${c.profile.name}`} onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
    <div className="tb"><strong>CV</strong>{ask && <input id="cv-phone" aria-label="Phone number for this PDF" placeholder="Phone number (optional)" value={phone} onChange={(e) => { setPhone(e.target.value); try { localStorage.setItem('cv-phone', e.target.value); } catch {} }} />}
      {href ? <a className="b pri" href={href} download={cvName(c.profile.name)}><Down />Download PDF</a> : <button className="pri" onClick={save}><Down />Download PDF</button>}<button onClick={(e) => e.currentTarget.closest('dialog').close()}>Close</button>
      {(ask || msg) && <p role="status">{msg || 'The phone number goes only into the PDF you download here. It is never put on the website.'}</p>}</div>
    <div className="sheet"><h2>{d.name}</h2><p className="mid"><b>{d.headline}</b></p><p className="mid"><Links of={d.contact} /></p><p className="mid"><Links of={d.links} /></p>{d.blocks.map((b, i) => <Block key={i} b={b} />)}</div>
  </dialog>;
});
