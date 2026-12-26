'use client';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useRef, useState } from 'react';

type Photo = { id: number; title: string; image: string; w: number; h: number; category: string; wide: boolean };
export default function Gallery({ photos, categories }: { photos: Photo[]; categories: { id: string; label: string }[] }) {
  const [cat, setCat] = useState('all'), [i, set] = useState(0), dlg = useRef<HTMLDialogElement>(null);
  const vis = photos.filter(p => cat === 'all' || p.category === cat), cur = vis[i] ?? vis[0], go = (n: number) => set((i + n + vis.length) % vis.length);
  return <><div className="wrap"><div className="fl" role="group" aria-label="Filter photos">{[{ id: 'all', label: 'All' }, ...categories].map(c => <button key={c.id} aria-pressed={cat === c.id} onClick={() => { setCat(c.id); set(0); }}>{c.label}</button>)}</div>
    <div className="gal">{vis.map((p, n) => <button key={cat + p.id} className={p.wide ? 'wd' : undefined} onClick={() => { set(n); dlg.current?.showModal(); }}><Image src={p.image} alt={p.title} width={p.w} height={p.h} sizes={p.wide ? '(max-width:600px) 100vw, 880px' : '(max-width:600px) 100vw, 440px'} /><span>{p.title}</span></button>)}</div></div>
    <dialog ref={dlg} aria-label="Photo" onClick={e => e.target === dlg.current && dlg.current.close()} onKeyDown={e => { if (e.key === 'ArrowLeft') go(-1); if (e.key === 'ArrowRight') go(1); }}>
      {cur && <Image key={cur.id} src={cur.image} alt={cur.title} width={cur.w} height={cur.h} sizes="94vw" />}
      <div className="cp"><p>{cur?.title}</p><div><button aria-label="Previous" onClick={() => go(-1)}><ChevronLeft className="i" /></button><button aria-label="Next" onClick={() => go(1)}><ChevronRight className="i" /></button><button aria-label="Close" onClick={() => dlg.current?.close()}><X className="i" /></button></div></div></dialog></>;
}
