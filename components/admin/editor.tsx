'use client';
import { useRouter } from 'next/navigation';
import { useEffect, useId, useState, useTransition } from 'react';
import { ICONS } from '@/components/icons';
import { saveDoc, saveItem } from '@/lib/actions';
import { clean, slugify, type Data, type Field } from '@/lib/schema';
import { ImagePick } from './media';

export type Refs = Record<'service' | 'category', { value: string; label: string }[]>;
type P = { f: Field; v: any; set: (v: any) => void; refs: Refs };

const move = <T,>(a: T[], i: number, by: number) => { const b = [...a]; [b[i], b[i + by]] = [b[i + by], b[i]]; return b; };
function Tools({ list, i, set, what }: { list: any[]; i: number; set: (v: any[]) => void; what: string }) {
  return <div className="tools"><button type="button" className="b s" aria-label={`Move ${what} up`} disabled={i === 0} onClick={() => set(move(list, i, -1))}>↑</button><button type="button" className="b s" aria-label={`Move ${what} down`} disabled={i === list.length - 1} onClick={() => set(move(list, i, 1))}>↓</button><button type="button" className="b s del" aria-label={`Remove ${what}`} onClick={() => set(list.filter((_, n) => n !== i))}>✕</button></div>;
}
function One({ f, v, set, refs }: P) {
  const id = useId();
  if (f.type === 'group') return <details className="grp"><summary>{f.label}</summary><div className="in">{f.help && <p className="hint">{f.help}</p>}<Fields fields={f.fields!} v={v} set={set} refs={refs} /></div></details>;
  if (f.type === 'boolean') return <div className="fd"><label className="ck"><input type="checkbox" checked={v} onChange={e => set(e.target.checked)} />{f.label}</label>{f.help && <p className="hint">{f.help}</p>}</div>;
  const plain = f.type === 'list' || f.type === 'strings' || f.type === 'paragraphs' || f.type === 'icon', opts = f.ref ? refs[f.ref] : f.options?.map(o => ({ value: o, label: o }));
  return <div className="fd">{plain ? <span className="lb">{f.label}</span> : <label htmlFor={id}>{f.label}</label>}
    {f.type === 'text' && <input id={id} value={v} maxLength={300} onChange={e => set(e.target.value)} />}
    {f.type === 'href' && <input id={id} value={v} placeholder="/contact or https://…" onChange={e => set(e.target.value)} />}
    {f.type === 'textarea' && <textarea id={id} value={v} maxLength={5000} onChange={e => set(e.target.value)} />}
    {f.type === 'image' && <ImagePick id={id} value={v} onChange={set} />}
    {f.type === 'select' && <select id={id} value={v} onChange={e => set(e.target.value)}>{f.ref && !opts!.some(o => o.value === v) && <option value={v}>Choose…</option>}{opts!.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}</select>}
    {f.type === 'icon' && <div className="icons">{Object.entries(ICONS).map(([n, C]) => <button type="button" key={n} title={n} aria-label={n} aria-pressed={v === n} onClick={() => set(n)}><C /></button>)}</div>}
    {(f.type === 'strings' || f.type === 'paragraphs') && <>{(v as string[]).map((s, i) => { const p = { value: s, 'aria-label': `${f.label} ${i + 1}`, onChange: (e: { target: { value: string } }) => set(v.map((x: string, n: number) => (n === i ? e.target.value : x))) }; return <div className="row mini" key={i}>{f.type === 'strings' ? <input {...p} /> : <textarea {...p} />}<Tools list={v} i={i} set={set} what={`line ${i + 1}`} /></div>; })}<button type="button" className="b s" onClick={() => set([...v, ''])}>Add {f.type === 'strings' ? 'line' : 'paragraph'}</button></>}
    {f.type === 'list' && <>{(v as Data[]).map((x, i) => <div className="row" key={i}><div className="flds"><Fields fields={f.fields!} v={x} set={n => set(v.map((y: Data, m: number) => (m === i ? n : y)))} refs={refs} /></div><Tools list={v} i={i} set={set} what={`${f.item} ${i + 1}`} /></div>)}<button type="button" className="b s" onClick={() => set([...v, clean(f.fields!, {})])}>Add {f.item}</button></>}
    {f.ideal && <p className={v.length > f.ideal ? 'hint warn' : 'hint'}>{v.length} characters. Google usually shows about {f.ideal}.</p>}{f.help && <p className="hint">{f.help}</p>}</div>;
}
function Fields({ fields, v, set, refs }: { fields: Field[]; v: Data; set: (v: Data) => void; refs: Refs }) {
  return <>{fields.map(f => <One key={f.name} f={f} v={v[f.name]} refs={refs} set={x => set({ ...v, [f.name]: x })} />)}</>;
}

type Item = { type: string; id: number | null; slug: string; published: boolean; path?: string };
export function Editor({ docKey, item, fields, initial, refs }: { docKey?: string; item?: Item; fields: Field[]; initial: Data; refs: Refs }) {
  const [v, setV] = useState(initial), [slug, setSlug] = useState(item?.slug ?? ''), [pub, setPub] = useState(item?.published ?? true), [dirty, setDirty] = useState(false), [msg, setMsg] = useState<{ ok?: string; error?: string }>({}), [busy, go] = useTransition(), r = useRouter();
  const touch = () => { setDirty(true); setMsg({}); };
  useEffect(() => { if (!dirty) return; const w = (e: BeforeUnloadEvent) => e.preventDefault(); addEventListener('beforeunload', w); return () => removeEventListener('beforeunload', w); }, [dirty]);
  const save = () => go(async () => {
    try {
      const res = item ? await saveItem(item.type, item.id, slug, pub, v) : await saveDoc(docKey!, v);
      setMsg(res); if (res.error) return;
      setDirty(false); if (res.slug) setSlug(res.slug);
      if (item && item.id == null && res.id) r.replace(`/admin/list/${item.type}/${res.id}`); else r.refresh();
    } catch { setMsg({ error: 'Could not save. Check your connection, or sign in again in another tab, then retry.' }); }
  });
  return <form onSubmit={e => { e.preventDefault(); save(); }}><div className="form">
    {item && <div className="card form"><label className="ck"><input type="checkbox" checked={pub} onChange={e => { setPub(e.target.checked); touch(); }} />Show on the website</label>
      {item.path && <div className="fd"><label htmlFor="slug">Web address</label><input id="slug" value={slug} placeholder={slugify(v.title || 'name')} onChange={e => { setSlug(e.target.value); touch(); }} /><p className="hint">{item.path}/{slugify(slug || v.title || 'name')}. If you change it, the old address forwards to the new one.</p></div>}</div>}
    <Fields fields={fields} v={v} set={x => { setV(x); touch(); }} refs={refs} /></div>
    <div className="save"><p className={msg.error ? 'msg-err' : 'msg-ok'} role="status">{msg.error ?? msg.ok ?? (dirty ? 'You have unsaved changes.' : '')}</p><button className="b p" disabled={busy || (!dirty && item?.id !== null)}>{busy ? 'Saving…' : 'Save'}</button></div></form>;
}
