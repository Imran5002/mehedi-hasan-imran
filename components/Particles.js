'use client';
import { useEffect, useRef } from 'react';
import data from '../content/prices.json';

// One cloud of points that takes four shapes: raw noise, tidy tables, a neural network and a 24-hour price clock.
const N = 7000;
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, gauss = () => (rnd() + rnd() + rnd() + rnd() - 2) * 1.1;

function shapes() {
  seed = 7;
  const a = [], b = [], c = [], d = [];
  const L = [4, 7, 7, 3].map((n, l) => Array.from({ length: n }, (_, i) => [(l - 1.5) * 1.55, (i - (n - 1) / 2) * .66, Math.sin(i * 2.1 + l) * .35]));
  const links = L.slice(1).flatMap((to, l) => L[l].flatMap((p) => to.map((q) => [p, q]))), nodes = L.flat(), today = data.prices, top = Math.max(...today);
  const bars = today.map((p) => .22 + (p / top) ** 2 * 1.45), area = bars.map((h) => h * (1.5 + h)), all = area.reduce((x, y) => x + y, 0);
  for (let i = 0; i < N; i++) {
    a.push(gauss() * 2.5, gauss() * 1.75, gauss() * 1.7);
    const s = i % 5, k = Math.floor(i / 5), cols = 40; b.push((k % cols - (cols - 1) / 2) * .108, (Math.floor(k / cols) - 17) * .092, (s - 2) * .66);
    if (i % 5 < 2) { const n = nodes[i % nodes.length], u = rnd() * 2 - 1, f = rnd() * 6.283, r = .17 * Math.cbrt(rnd()), w = Math.sqrt(1 - u * u); c.push(n[0] + r * w * Math.cos(f), n[1] + r * w * Math.sin(f), n[2] + r * u); }
    else { const [p, q] = links[i % links.length], t = rnd(); c.push(...p.map((v, j) => v + (q[j] - v) * t)); }
    let pick = rnd() * all, h = 0; while (h < 23 && pick > area[h]) pick -= area[h++];
    const R = Math.sqrt(.56 + rnd() * ((.75 + bars[h]) ** 2 - .56)), g = (h + .1 + rnd() * .66) / 24 * 6.283; d.push(R * Math.sin(g), R * Math.cos(g), (rnd() - .5) * .1);
  }
  return [a, b, c, d].map((v) => new Float32Array(v));
}

export default function Particles({ progress }) {
  const canvas = useRef(null);
  useEffect(() => {
    let stop = () => {}, dead = false;
    import('three').then((T) => { if (!dead) stop = start(T, canvas.current, progress) || stop; }).catch(() => {});
    return () => { dead = true; stop(); };
  }, [progress]);
  return <canvas ref={canvas} aria-hidden="true" />;
}

function start(T, cv, progress) {
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let gl; try { gl = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: false, powerPreference: 'low-power' }); } catch { return; }
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(38, 1, .1, 50), geo = new T.BufferGeometry(), [a, b, c, d] = shapes();
  Object.entries({ position: a, b, c, d }).forEach(([k, v]) => geo.setAttribute(k, new T.BufferAttribute(v, 3)));
  geo.setAttribute('s', new T.BufferAttribute(new Float32Array(N).map(() => Math.random()), 1));
  const mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { p: { value: 0 }, t: { value: 0 }, z: { value: 1 } },
    vertexShader: `attribute vec3 b,c,d; attribute float s; uniform float p,t,z; varying float f; varying float k;
      float go(float i){ return smoothstep(i + s * .3, i + .66 + s * .3, p); }
      void main(){ float x = go(0.), y = go(1.), w = go(2.);
        vec3 q = mix(mix(mix(position, b, x), c, y), d, w);
        q += vec3(sin(t * .7 + s * 40.), cos(t * .6 + s * 70.), sin(t * .5 + s * 90.)) * (.16 * (1. - x) + .012);
        q += vec3(sin(s * 60.), cos(s * 80.), sin(s * 30.)) * .5 * (x * (1. - x) + y * (1. - y) + w * (1. - w)) * 4. * .35;
        vec4 e = modelViewMatrix * vec4(q, 1.); gl_Position = projectionMatrix * e; f = clamp((9.6 + e.z) / 4.4, 0., 1.); k = max(x * (1. - y) * .35, max(y * (1. - w) * .6, w));
        gl_PointSize = z * (.75 + s * .75) * 27. / -e.z; }`,
    fragmentShader: `varying float f; varying float k; void main(){ float r = length(gl_PointCoord - .5); if (r > .5) discard;
        vec3 col = mix(vec3(.62,.72,.86), vec3(.70,.90,.83), k); gl_FragColor = vec4(col, (.42 + .58 * f) * smoothstep(.5, .3, r)); }` });
  const pts = new T.Points(geo, mat); pts.frustumCulled = false; scene.add(pts); cam.position.z = 8.2;
  let on = false, raf = 0, p = progress.get(), mx = 0, my = 0, last = 0, seen = 0, late = 0, slow = false;
  const size = () => { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; const r = Math.min(devicePixelRatio || 1, 1.75); gl.setPixelRatio(r); gl.setSize(w, h, false); cam.aspect = w / h; cam.position.z = w / h < 1.1 ? 8.2 * 1.1 / (w / h) : 8.2; cam.updateProjectionMatrix(); mat.uniforms.z.value = r * Math.min(1.25, Math.max(.8, h / 560)); frame(performance.now(), true); };
  function frame(now, once) {
    if (!once && !slow && ++seen > 4 && now - last > 90 && ++late > 14) slow = true;
    last = now; if (slow && !once && Math.abs(progress.get() - p) < .004) { raf = requestAnimationFrame(frame); return; } // no graphics chip: draw only while scrolling
    p += (progress.get() - p) * (still ? 1 : .12); mat.uniforms.p.value = p; mat.uniforms.t.value = still ? 0 : now / 1000;
    const face = Math.min(1, Math.max(0, p - 2.1) * 1.6); pts.rotation.y = ((still ? .5 : Math.sin(now / 3600) * .55) + mx * .35) * (1 - face * .8); pts.rotation.x = (.2 + my * .15) * (1 - face);
    gl.render(scene, cam); if (on && !once) raf = requestAnimationFrame(frame);
  }
  const move = (e) => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; }; addEventListener('pointermove', move, { passive: true });
  const ro = new ResizeObserver(size); ro.observe(cv);
  const io = new IntersectionObserver((e) => { cancelAnimationFrame(raf); on = e.at(-1).isIntersecting; last = performance.now(); if (on) raf = requestAnimationFrame(frame); }); io.observe(cv);
  return () => { on = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); removeEventListener('pointermove', move); geo.dispose(); mat.dispose(); gl.dispose(); };
}
