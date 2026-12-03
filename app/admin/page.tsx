import { adminAccess } from '../../lib/server/admin';
import { AdminDashboard } from '../../components/admin-dashboard';
import { PageChrome } from '../../components/page-chrome';
export const dynamic = 'force-dynamic';
export default async function Admin() { const { status } = await adminAccess(); return <PageChrome>{status === 200 ? <AdminDashboard /> : <section className="panel"><h1>Admin access required</h1><p>{status === 503 ? 'Database or administrator service unavailable.' : 'Sign in using an authorized administrator account.'}</p><a href="/account">My account</a></section>}</PageChrome>; }
