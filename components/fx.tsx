'use client';
// Motion for the public site: reveals, counters, particles, globe, slides. Ported from the original site.js.
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const every = (fn: () => void, ms: number) => { const t = setInterval(() => document.hidden || fn(), ms); return () => clearInterval(t); };
/** Runs draw() each frame, only while the element is on screen. */
function loop(el: Element, draw: (t: number) => void) {
  let on = false, raf = 0;
  const tick = (t: number) => { if (on) { draw(t); raf = requestAnimationFrame(tick); } };
  const io = new IntersectionObserver(e => { const v = e[e.length - 1].isIntersecting; if (v && !on) { if (calm()) draw(0); else { on = true; raf = requestAnimationFrame(tick); } } else if (!v) { on = false; cancelAnimationFrame(raf); } });
  io.observe(el); return () => { on = false; cancelAnimationFrame(raf); io.disconnect(); };
}

export function Fx() {
  const path = usePathname();
  useEffect(() => {
    const $$ = <T extends HTMLElement>(s: string) => [...document.querySelectorAll<T>(s)], stops: (() => void)[] = [], still = calm();
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('v'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -7% 0px' });
    $$('[data-r]').forEach(e => io.observe(e)); stops.push(() => io.disconnect());
    const T = $$('.mos .tile'); if (T.length && !still) { let i = 0; T[0].classList.add('on'); stops.push(every(() => { T[i].classList.remove('on'); i = (i + 1) % T.length; T[i].classList.add('on'); }, 2200), () => T.forEach(t => t.classList.remove('on'))); }
    const sec = $$('.blk[id]'); if (sec.length) { const so = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) $$<HTMLAnchorElement>('.sn a[href^="#"]').forEach(a => a.classList.toggle('on', a.hash === '#' + e.target.id)); }), { rootMargin: '-25% 0px -65%' }); sec.forEach(s => so.observe(s)); stops.push(() => so.disconnect()); }
    return () => stops.forEach(f => f());
  }, [path]);
  return null;
}

export function Count({ value }: { value: string }) {
  const ref = useRef<HTMLElement>(null), [n, set] = useState(value);
  useEffect(() => {
    const el = ref.current, end = Number(value); if (!el || !/^\d+$/.test(value) || calm()) return;
    let raf = 0;
    const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; io.disconnect(); const t0 = performance.now(); const st = (t: number) => { const k = Math.min(1, Math.max(0, (t - t0) / 1400)); set(String(Math.round(end * (1 - (1 - k) ** 3)))); if (k < 1) raf = requestAnimationFrame(st); }; raf = requestAnimationFrame(st); });
    io.observe(el); return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [value]);
  return <b ref={ref}>{n}</b>;
}

export function Slides({ images }: { images: string[] }) {
  const [i, set] = useState(0), [ready, setReady] = useState(false);
  useEffect(() => { if (images.length < 2 || calm()) return; const t = setTimeout(() => setReady(true), 2500), stop = every(() => set(x => (x + 1) % images.length), 6500); return () => { clearTimeout(t); stop(); }; }, [images.length]);
  // Only the first slide is sent with the page; the rest load afterwards so the page appears quickly.
  return <div className="sl" aria-hidden="true">{images.slice(0, ready ? undefined : 1).map((s, n) => <Image key={s} src={s} alt="" fill sizes="100vw" className={n === i ? 'on' : undefined} {...(n ? { loading: 'eager' as const, fetchPriority: 'low' as const } : { preload: true, fetchPriority: 'high' as const })} />)}</div>;
}

export function Rotate({ lines }: { lines: string[] }) {
  const [i, set] = useState(0), [out, setOut] = useState(false);
  useEffect(() => { if (lines.length < 2 || calm()) return; let t: ReturnType<typeof setTimeout>; const stop = every(() => { setOut(true); t = setTimeout(() => { set(x => (x + 1) % lines.length); setOut(false); }, 450); }, 4000); return () => { stop(); clearTimeout(t); }; }, [lines.length]);
  return <span className={out ? 'rot out' : 'rot'}>{lines[i]}</span>;
}

export function Triangles({ dark }: { dark?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!, c = cv.getContext('2d')!, host = cv.parentElement!;
    let w = 0, h = 0, mx = -999, my = -999, P: { x: number; y: number; vx: number; vy: number; s: number; a: number; va: number; o: number; r: boolean }[] = [];
    const draw = () => {
      c.clearRect(0, 0, w, h);
      for (const p of P) {
        const dx = p.x - mx, dy = p.y - my, q = Math.hypot(dx, dy);
        if (q < 130 && q > 0) { p.x += dx / q * (130 - q) * .02; p.y += dy / q * (130 - q) * .02; }
        p.x += p.vx; p.y += p.vy; p.a += p.va;
        if (p.y < -12) { p.y = h + 12; p.x = Math.random() * w; } if (p.x < -12) p.x = w + 12; if (p.x > w + 12) p.x = -12;
        c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.globalAlpha = p.o; c.fillStyle = p.r ? '#ec1c24' : dark ? '#5a5a5a' : '#ff8a8f';
        c.beginPath(); c.moveTo(-p.s, -p.s * .7); c.lineTo(p.s, -p.s * .5); c.lineTo(-p.s * .3, p.s); c.fill(); c.restore();
      }
    };
    const size = () => {
      const k = Math.min(devicePixelRatio || 1, 2); w = host.clientWidth; h = host.clientHeight; cv.width = w * k; cv.height = h * k; c.setTransform(k, 0, 0, k, 0, 0);
      P = Array.from({ length: Math.round(Math.min(70, w * h / 15000)) }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .28, vy: -.08 - Math.random() * .22, s: 3 + Math.random() * 6, a: Math.random() * 6.3, va: (Math.random() - .5) * .012, o: .18 + Math.random() * .5, r: Math.random() < (dark ? .6 : .85) }));
      if (calm()) draw();
    };
    const mv = (e: PointerEvent) => { const b = cv.getBoundingClientRect(); mx = e.clientX - b.left; my = e.clientY - b.top; }, lv = () => { mx = my = -999; };
    host.addEventListener('pointermove', mv); host.addEventListener('pointerleave', lv);
    const ro = new ResizeObserver(size); ro.observe(host); const stop = loop(cv, draw);
    return () => { host.removeEventListener('pointermove', mv); host.removeEventListener('pointerleave', lv); ro.disconnect(); stop(); };
  }, [dark]);
  return <canvas ref={ref} className="tri" aria-hidden="true" />;
}

export function Globe() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!; let dead = false, stop = () => {};
    // The map data is only downloaded when the globe is about to be seen.
    const near = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting) return; near.disconnect();
      const [d3, W] = await Promise.all([import('d3-geo'), import('@/lib/world.json').then(m => m.default as any)]); if (dead) return;
      const c = cv.getContext('2d')!, HOME = [-46, -20]; let rot = [35, -8], S = 0, drag: number[] | null = null, idle = 0;
      const pr = d3.geoOrthographic().clipAngle(90), path = d3.geoPath(pr, c), grat = d3.geoGraticule10();
      const fill = (g: any, f: string | null, s?: string) => { c.beginPath(); path(g); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.stroke(); } };
      const draw = (t: number) => {
        if (!drag && !calm() && ++idle > 0) { const sway = Math.sin(t / 5200) * 16; rot[0] += (HOME[0] + sway - rot[0]) * .03; rot[1] += (HOME[1] - rot[1]) * .03; }
        pr.rotate(rot as [number, number]); c.clearRect(0, 0, S, S); c.lineWidth = .6;
        fill({ type: 'Sphere' }, '#0d1018', '#ffffff2e'); fill(grat, null, '#ffffff0d'); fill(W.land, '#2a2d38', '#ffffff1f'); fill(W.sa, '#ec1c24', '#ff6b74');
        const D: [number, number] = [50.1, 26.4];
        if (d3.geoDistance(D, [-rot[0], -rot[1]]) < 1.5) { const [x, y] = pr(D)!, k = (t / 1800) % 1; c.beginPath(); c.arc(x, y, 4 + k * 20, 0, 7); c.strokeStyle = `rgba(255,255,255,${.7 * (1 - k)})`; c.lineWidth = 1.5; c.stroke(); c.beginPath(); c.arc(x, y, 3.5, 0, 7); c.fillStyle = '#fff'; c.fill(); }
      };
      const size = () => { const k = Math.min(devicePixelRatio || 1, 2); S = cv.clientWidth; cv.width = cv.height = S * k; c.setTransform(k, 0, 0, k, 0, 0); pr.translate([S / 2, S / 2]).scale(Math.max(1, S / 2 - 6)); if (calm()) { rot = [...HOME]; draw(0); } };
      cv.onpointerdown = e => { drag = [e.clientX, e.clientY, ...rot]; cv.setPointerCapture(e.pointerId); };
      cv.onpointermove = e => { if (drag) { rot = [drag[2] + (e.clientX - drag[0]) * .4, Math.max(-60, Math.min(60, drag[3] - (e.clientY - drag[1]) * .3))]; if (calm()) draw(0); } };
      cv.onpointerup = cv.onpointercancel = () => { drag = null; idle = -90; };
      const ro = new ResizeObserver(size); ro.observe(cv); size(); const end = loop(cv, draw); stop = () => { ro.disconnect(); end(); };
    }, { rootMargin: '400px' });
    near.observe(cv); return () => { dead = true; near.disconnect(); stop(); };
  }, []);
  return <canvas ref={ref} role="img" aria-label="Rotating globe with Saudi Arabia highlighted" />;
}
