'use client';
import { useMemo, useRef } from 'react';
import { MotionConfig } from 'motion/react';
import Header from './Header';
import Network from './Network';
import Projects from './Projects';
import Skills from './Skills';
import Story from './Story';
import Timeline from './Timeline';
import CV from './CV';
import Certs from './Certs';
import { Card, Copy, Down, Icon, Tags } from './ui';
import { cvName, list, mails, safe, slug, src } from '../lib/content';

const A = ({ label, url, main }) => (safe(url) ? <a className={`b${main ? ' pri' : ''}`} href={url} target="_blank" rel="noopener noreferrer">{label}</a> : null);
const BODY = {
  projects: (s, t, own) => <Projects items={s.items} own={own} />,
  timeline: (s, t, own) => <Timeline items={s.items} own={own} />,
  skills: (s, things, own) => <Skills groups={s.items} things={things} own={own} />,
  cards: (s, t, own) => <div className={`cards n${s.items.length % 4 === 0 ? 4 : s.items.length % 3 === 0 ? 3 : 0}`}>{s.items.map((c, i) => <Card key={i}>{safe(c.image) && <img src={src(c.image)} alt={c.title} loading="lazy" />}<Icon name={c.icon} /><h3>{c.title}</h3><p>{c.text}</p><Tags items={c.tech} /><A label="Open" url={c.link} />{own?.(c)}</Card>)}</div>,
  papers: (s, t, own) => <div>{s.items.map((p, i) => <article className="pa rs" key={i}><b>{p.year}</b><div><h3>{p.title}</h3>{p.authors && <p>{p.authors}</p>}<p className="soft">{p.venue}</p>{own?.(p)}</div><A label="Read" url={p.url} /></article>)}</div>,
  lists: (s, t, own) => <div className="ls">{s.items.map((l, i) => <div key={i} className="rs"><h3>{l.title}</h3><ul>{list(l.items).map((x, j) => <li key={j}>{x}{own?.(x, j, l._i)}</li>)}</ul></div>)}</div>,
  certs: (s, t, own) => <Certs items={s.items} own={own} />,
  gallery: (s, t, own) => <div className="gal">{s.items.filter((g) => safe(g.image)).map((g, i) => <figure key={i} className="rs"><img src={src(g.image)} alt={g.title} loading="lazy" />{g.title && <figcaption>{g.title}</figcaption>}{own?.(g)}</figure>)}</div>,
  text: (s) => <><p style={{ maxWidth: '42em', fontSize: 19, whiteSpace: 'pre-line' }}>{s.text}</p><div className="row" style={{ marginTop: 24 }}>{s.items.map((l, i) => <A key={i} {...l} main={!i} />)}</div></>,
};

// `cv` is the address of the PDF, or null where the page makes the PDF itself. `edit` adds the owner's controls.
export default function Site({ c, cv: file = '/cv.pdf', edit }) {
  const { Own, Tools } = edit || {}, p = c.profile, own = useRef(null), cv = edit?.cv || own, read = () => cv.current?.showModal(), get = file ? { href: file, download: cvName(p.name) } : null;
  const Cv = ({ children, main }) => (get ? <a className={`b${main ? ' pri' : ''}`} {...get}><Down />{children}</a> : <button className={main ? 'pri' : ''} onClick={read}><Down />{children}</button>);
  const sections = useMemo(() => { const used = {}; return c.sections.map((s, _s) => ({ ...s, _s, items: s.items.map((x, _i) => ({ ...x, _i })).filter((x) => edit || x.show !== 'cv') })).filter((s) => edit || (!s.hidden && (s.items.length || s.text))).map((s, i) => { let id = slug(s, i); if (['top', 'contact', 'nav', 'menu'].includes(id) || used[id]) id += `-${i + 1}`; used[id] = 1; return { ...s, id }; }); }, [c.sections, !!edit]);
  const things = useMemo(() => sections.filter((s) => !['skills', 'certs'].includes(s.type)).flatMap((s) => s.items.filter((x) => list(x.tech).length)), [sections]);
  const links = [...sections.filter((s) => s.nav).map((s) => ({ id: s.id, name: s.nav })), { id: 'contact', name: 'Contact' }];
  return <MotionConfig reducedMotion="user"><Header name={p.name} links={links} cv={<Cv main>CV</Cv>} />
    <main>
      <div className="hero dark" id="top"><div className="w">
        <div className="txt"><h1 aria-label={p.name}>{p.name.split(' ').map((w, i) => <span key={i} aria-hidden="true"><i style={{ '--i': i }}>{w}</i></span>)}</h1><p className="role">{p.role}</p><p className="in">{p.intro}</p>
          <div className="row"><a className="b pri" href={`#${sections.find((s) => s.type === 'projects')?.id || 'contact'}`}>View my work</a><Cv>Download CV</Cv><button onClick={read}>Read CV here</button></div>{edit && <span className="own light"><button onClick={() => edit.open('profile')}>Edit name, photo and contact</button></span>}</div>
        <Network>{safe(p.photo) && <div className="me"><img src={src(p.photo)} alt={`Portrait of ${p.name}`} /></div>}</Network></div></div>
      {list(p.facts).length > 0 && <div className="w dark"><ul className="facts">{p.facts.map((f, i) => <li key={i}><b>{f.value}</b><span>{f.label}</span></li>)}</ul></div>}
      {sections.map((s) => { const tone = s.tone === 'light' ? 'light' : 'dark', tools = edit && <Tools s={c.sections[s._s]} si={s._s} n={c.sections.length} e={edit} />;
        const mine = edit && ((x, i = x._i, sub) => <Own e={edit} si={s._s} i={i} sub={sub} x={x} up={!['timeline', 'papers'].includes(s.type)} />);
        return s.type === 'story' ? <section key={s.id} id={s.id} className={`dark${s.hidden ? ' hid' : ''}`}>{tools && <div className="w">{tools}</div>}<Story title={s.title} items={s.items} own={mine} /></section> : <section key={s.id} id={s.id} className={`sec ${tone}${s.hidden ? ' hid' : ''}`}><div className="w">{tools}{s.title && <h2>{s.title}</h2>}{BODY[s.type]?.(s, things, mine)}</div></section>; })}
    </main>
    <div className="end dark" id="contact"><div className="w">{edit && <div className="tools light"><div><button className="pri" onClick={() => edit.add('profile', { kind: 'link' })}>+ Add link</button></div><div><button onClick={() => edit.open('profile')}>Edit contact and links</button></div></div>}<h2>Get in touch</h2>{p.location && <p className="soft">{p.location}</p>}{mails(p.email).map((m) => <a className="mail" key={m} href={`mailto:${m}`}>{m}</a>)}{p.tel && <a className="mail tel" href={`tel:${p.tel.replace(/[^+\d]/g, '')}`}>{p.tel}</a>}
      <div className="row"><Copy text={mails(p.email)[0] || ''} />{list(p.links).map((l, i) => <A key={i} {...l} />)}<Cv>Download CV</Cv></div>
      <footer><span>© {p.name}</span><a href="#top">Back to top</a></footer></div></div>
    {!edit && <CV ref={cv} c={c} href={file} />}
  </MotionConfig>;
}
