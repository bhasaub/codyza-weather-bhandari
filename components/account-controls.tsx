'use client';
import { useState } from 'react';
import { browserClient } from '../lib/supabase/browser';
import { useAccount } from '../hooks/use-account';
import Link from 'next/link';
export function AccountControls() {
    const { user, ready, configured } = useAccount();
    const [message, setMessage] = useState('');
    async function logout() { const db = browserClient(); const result = await db?.auth.signOut(); if (result?.error)
        setMessage(result.error.message);
    else
        window.location.assign('/'); }
    return <nav className="account-nav" aria-label="Account">{!configured ? <span>Guest mode · account database not configured</span> : !ready ? <span>Loading account…</span> : user ? <><Link href="/account">My dashboard</Link><button onClick={logout}>Log out</button></> : <Link href="/account">Sign in / Create account</Link>}{message && <span role="alert">{message}</span>}</nav>;
}
