import { redirect } from 'next/navigation';
import { sessionClient } from '../../lib/supabase/server';
import { PasswordForm } from '../../components/password-form';
import { PageChrome } from '../../components/page-chrome';
export const dynamic = 'force-dynamic';
export default async function ResetPassword() { const db = await sessionClient(); const user = db ? (await db.auth.getUser()).data.user : null; if (!user)
    redirect('/account?authError=1'); return <PageChrome><PasswordForm /></PageChrome>; }
