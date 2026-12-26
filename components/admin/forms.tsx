'use client';
import { useRouter } from 'next/navigation';
import { useActionState, useState, useTransition, type ReactNode } from 'react';
import { changePassword, deleteEnquiry, deleteItem, login, markEnquiry, moveItem, togglePublished } from '@/lib/actions';

export function LoginForm({ children, ready }: { children: ReactNode; ready: boolean }) {
  const [s, act, busy] = useActionState(login, {});
  return <form action={act}>{children}<h1>Website admin</h1>{!ready && <p>No admin user exists yet. On the server, run <code>npm run admin</code> to create one.</p>}
    <div className="fd"><label htmlFor="u">Username</label><input id="u" name="username" autoComplete="username" required autoFocus /></div>
    <div className="fd"><label htmlFor="p">Password</label><input id="p" name="password" type="password" autoComplete="current-password" required /></div>
    {s.error && <p className="msg-err" role="alert">{s.error}</p>}<button className="b p" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button></form>;
}
export function PasswordForm() {
  const [s, act, busy] = useActionState(changePassword, {});
  const F = (n: string, l: string, a: string) => <div className="fd"><label htmlFor={n}>{l}</label><input id={n} name={n} type="password" autoComplete={a} required minLength={n === 'current' ? undefined : 10} /></div>;
  return <form action={act} className="card form narrow"><h2>Change password</h2>{F('current', 'Current password', 'current-password')}{F('next', 'New password (at least 10 characters)', 'new-password')}{F('again', 'New password again', 'new-password')}
    {s.error && <p className="msg-err" role="alert">{s.error}</p>}{s.ok && <p className="msg-ok" role="status">{s.ok}</p>}<button className="b p" disabled={busy}>Change password</button></form>;
}
/** Runs a server action, then refreshes the page. */
function useRun() { const r = useRouter(), [busy, go] = useTransition(); return [busy, (fn: () => Promise<unknown>) => go(async () => { await fn(); r.refresh(); })] as const; }

/** Deleting takes two clicks, so nothing is lost by accident. */
export function Confirm({ onYes, disabled }: { onYes: () => void; disabled?: boolean }) {
  const [ask, set] = useState(false);
  return <button type="button" className="b s del" disabled={disabled} onBlur={() => set(false)} onClick={() => { if (ask) { set(false); onYes(); } else set(true); }}>{ask ? 'Really delete?' : 'Delete'}</button>;
}
export function RowTools({ id, published, first, last, name }: { id: number; published: boolean; first: boolean; last: boolean; name: string }) {
  const [busy, run] = useRun();
  return <div className="acts"><button className="b s" aria-label={`Move ${name} up`} disabled={busy || first} onClick={() => run(() => moveItem(id, -1))}>↑</button><button className="b s" aria-label={`Move ${name} down`} disabled={busy || last} onClick={() => run(() => moveItem(id, 1))}>↓</button>
    <button className="b s" disabled={busy} onClick={() => run(() => togglePublished(id))}>{published ? 'Hide' : 'Show'}</button><Confirm disabled={busy} onYes={() => run(() => deleteItem(id))} /></div>;
}
export function EnquiryTools({ id, seen }: { id: number; seen: boolean }) {
  const [busy, run] = useRun();
  return <><button className="b s" disabled={busy} onClick={() => run(() => markEnquiry(id, !seen))}>{seen ? 'Mark as new' : 'Mark as handled'}</button><Confirm disabled={busy} onYes={() => run(() => deleteEnquiry(id))} /></>;
}
