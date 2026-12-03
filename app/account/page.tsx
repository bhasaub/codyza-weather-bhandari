import { sessionClient, serviceClient } from '../../lib/supabase/server';
import { AuthForm } from '../../components/auth-form';
import { AccountDashboard } from '../../components/account-dashboard';
import { PageChrome } from '../../components/page-chrome';
export const dynamic = 'force-dynamic';
export default async function Account({ searchParams }: {
    searchParams: Promise<{
        authError?: string;
    }>;
}) { const params = await searchParams; const db = await sessionClient(); const user = db ? (await db.auth.getUser()).data.user : null; if (!db)
    return <PageChrome><p>Account service not configured. See the setup instructions.</p></PageChrome>; if (!user)
    return <PageChrome>{params.authError && <p role="alert">The email link expired or could not be verified. Request a new link in the same browser.</p>}<AuthForm /></PageChrome>; const service = serviceClient(); const admin = service ? (await service.from('admin_users').select('user_id').eq('user_id', user.id).maybeSingle()).data : null; return <PageChrome><AccountDashboard userId={user.id} email={user.email ?? ''} isAdmin={Boolean(admin)}/></PageChrome>; }
