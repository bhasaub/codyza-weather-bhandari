'use client';
import { useState } from 'react';
import { browserClient } from '../lib/supabase/browser';
export function PasswordForm() {
    const [password, setPassword] = useState(''), [message, setMessage] = useState(''), [busy, setBusy] = useState(false);
    return <section className="panel account-form"><h1>Set a new password</h1><form onSubmit={async (e) => { e.preventDefault(); setBusy(true); try {
        const db = browserClient();
        if (!db)
            throw new Error('Account service not configured.');
        const { error } = await db.auth.updateUser({ password });
        if (error)
            throw error;
        window.location.assign('/account');
    }
    catch (e) {
        setMessage(e instanceof Error ? e.message : 'Password update failed.');
    }
    finally {
        setBusy(false);
    } }}><label>New password<input type="password" autoComplete="new-password" minLength={8} required value={password} onChange={e => setPassword(e.target.value)}/></label><button disabled={busy}>Update password</button></form>{message && <p role="alert">{message}</p>}</section>;
}
