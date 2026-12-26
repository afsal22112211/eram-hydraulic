'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { deleteMedia } from '@/lib/actions';
import { Confirm } from './forms';

type M = { name: string; w: number; h: number; size: number; label: string };

/** Image library: upload, search, and either choose (picker) or delete (manager). */
export function Library({ onPick }: { onPick?: (src: string) => void }) {
  const [list, setList] = useState<M[] | null>(null), [q, setQ] = useState(''), [busy, setBusy] = useState(''), [err, setErr] = useState(''), [over, setOver] = useState(false), input = useRef<HTMLInputElement>(null);
  const load = useCallback(() => fetch('/api/admin/media').then(async r => { const j = await r.json(); if (r.ok) setList(j); else setErr(j.error); }).catch(() => setErr('Could not load the images. Check your connection.')), []);
  useEffect(() => { load(); }, [load]);
  const upload = async (files: Iterable<File>) => {
    const all = [...files], bad: string[] = []; setErr('');
    for (const [i, f] of all.entries()) {
      setBusy(`Uploading ${i + 1} of ${all.length}…`);
      const body = new FormData(); body.append('file', f);
      try { const r = await fetch('/api/admin/media', { method: 'POST', body }), j = await r.json(); if (!r.ok) bad.push(`${f.name}: ${j.error}`); } catch { bad.push(`${f.name}: upload failed.`); }
    }
    setBusy(''); setErr(bad.join(' ')); if (input.current) input.current.value = ''; await load();
  };
  const shown = list?.filter(m => (m.name + ' ' + m.label).toLowerCase().includes(q.toLowerCase()));
  return <><div className={over ? 'drop over' : 'drop'} onDragOver={e => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={e => { e.preventDefault(); setOver(false); upload(e.dataTransfer.files); }}>
      <p style={{ marginBottom: 10 }}>{busy || 'Drop images here, or choose them from your device. JPG, PNG, WebP, AVIF or GIF, up to 15 MB each.'}</p><button type="button" className="b p" disabled={!!busy} onClick={() => input.current?.click()}>Upload images</button><input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/gif" multiple hidden onChange={e => e.target.files && upload(e.target.files)} /></div>
    {err && <p className="msg-err" role="alert" style={{ marginBottom: 12 }}>{err}</p>}<input aria-label="Search images" placeholder="Search by file name" value={q} onChange={e => setQ(e.target.value)} style={{ marginBottom: 14 }} />
    {!shown ? <p>Loading…</p> : shown.length === 0 ? <p className="empty">No images found.</p> : <div className="mg">{shown.map(m => {
      const src = '/uploads/' + m.name, inner = <><img src={`/_next/image?url=${encodeURIComponent(src)}&w=384&q=75`} alt="" loading="lazy" /><span title={m.name}>{m.label || m.name}</span><small>{m.w} × {m.h}, {Math.max(1, Math.round(m.size / 1024))} KB</small></>;
      return onPick ? <button type="button" key={m.name} className="mi" onClick={() => onPick(src)}>{inner}</button> : <div key={m.name} className="mi">{inner}<div style={{ marginTop: 8 }}><Confirm onYes={async () => { const r = await deleteMedia(m.name); setErr(r.error ?? ''); load(); }} /></div></div>;
    })}</div>}</>;
}
export function ImagePick({ value, onChange, id }: { value: string; onChange: (v: string) => void; id: string }) {
  const [open, setOpen] = useState(false), dlg = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (open) dlg.current?.showModal(); }, [open]);
  return <div className="pick">{value ? <img className="th" src={`/_next/image?url=${encodeURIComponent(value)}&w=256&q=75`} alt="" /> : <span className="th no">No image</span>}
    <button type="button" id={id} className="b" onClick={() => setOpen(true)}>{value ? 'Change' : 'Choose or upload'}</button>{value && <button type="button" className="b" onClick={() => onChange('')}>Remove</button>}
    {open && <dialog className="lib" ref={dlg} aria-label="Choose an image" onClose={() => setOpen(false)}><div><header><h2>Choose an image</h2><button type="button" className="b" onClick={() => dlg.current?.close()}>Close</button></header><div className="sc"><Library onPick={v => { onChange(v); dlg.current?.close(); }} /></div></div></dialog>}</div>;
}
