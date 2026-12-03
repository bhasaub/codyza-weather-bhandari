'use client';
import { useState } from 'react';
import { browserClient } from '../lib/supabase/browser';
import type { FormEvent } from 'react';
export function AuthForm() {
    const [mode, setMode] = useState<'login' | 'signup' | 'reset'>('login');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState('');
    async function submit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const db = browserClient();
        if (!db) {
            setMessage('Account database is not configured.');
            return;
        }
        setBusy(true);
        setMessage('');
        try {
            if (mode === 'login') {
                const { error } = await db.auth.signInWithPassword({ email, password });
                if (error)
                    throw error;
                window.location.assign('/account');
            }
            else if (mode === 'signup') {
                const { data, error } = await db.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/auth/callback` } });
                if (error)
                    throw error;
                if (data.session)
                    window.location.assign('/account');
                else
                    setMessage('Check your email to confirm your account.');
            }
            else {
                const { error } = await db.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/auth/callback?next=/reset-password` });
                if (error)
                    throw error;
                setMessage('If this address is registered, check your email for a reset link.');
            }
        }
        catch (error) {
            setMessage(error instanceof Error ? error.message : 'Authentication failed.');
        }
        finally {
            setBusy(false);
        }
    }
    return <section className="panel account-form"><h1>{mode === 'login' ? 'Sign in' : mode === 'signup' ? 'Create an account' : 'Reset your password'}</h1><form onSubmit={submit}><label>Email<input type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)}/></label>{mode !== 'reset' && <label>Password<input type="password" required minLength={mode === 'signup' ? 8 : undefined} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} value={password} onChange={e => setPassword(e.target.value)}/></label>}<button disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : mode === 'signup' ? 'Sign up' : 'Send reset email'}</button></form><div className="chips">{(['login', 'signup', 'reset'] as const).filter(m => m !== mode).map(m => <button key={m} onClick={() => { setMode(m); setMessage(''); setPassword(''); }}>{m === 'login' ? 'Sign in' : m === 'signup' ? 'Create account' : 'Forgot password?'}</button>)}</div>{message && <p role="status">{message}</p>}</section>;
}
