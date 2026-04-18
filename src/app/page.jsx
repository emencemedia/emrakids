import { redirect } from 'next/navigation';
import { setSession, getSession } from '@/lib/session';
import { getSupabaseServer } from '@/lib/supabase';

async function loginAs(formData) {
  'use server';
  const role = formData.get('role');
  const user = setSession(role);

  // For parent demo, get first parent ID from DB
  if (role === 'parent') {
    const sb = getSupabaseServer();
    const { data } = await sb.from('parents').select('id, first_name, last_name').limit(1).single();
    if (data) {
      const { cookies } = await import('next/headers');
      const store = cookies();
      store.set('emrakids_session', JSON.stringify({
        ...user,
        id: data.id,
        name: data.first_name + ' ' + data.last_name,
      }), { path: '/', httpOnly: true, maxAge: 86400, sameSite: 'lax' });
    }
  }

  redirect(`/${role}`);
}

export default async function LoginPage() {
  const session = getSession();
  if (session?.role) redirect(`/${session.role}`);

  const roles = [
    { key: 'admin',   icon: '📊', title: 'Administrator',              desc: 'Acces complet la sistem',     bg: '#FFF2EB', color: '#E66D2E' },
    { key: 'teacher', icon: '📚', title: 'Profesor — Ana Marinescu',   desc: 'Dans · 3 grădinițe',          bg: '#EDF2FC', color: '#3D6BB5' },
    { key: 'parent',  icon: '👨‍👩‍👧', title: 'Părinte (demo)',              desc: 'Vezi copiii primului părinte', bg: '#EBF7F0', color: '#2E8B57' },
  ];

  return (
    <div className="login-wrap">
      <div className="login-card">
        <div style={{ fontSize: 42, marginBottom: 6 }}>🧒</div>
        <h1>EmraKids</h1>
        <p>Management grădinițe · Node.js + Supabase</p>
        {roles.map(r => (
          <form key={r.key} action={loginAs}>
            <input type="hidden" name="role" value={r.key} />
            <button type="submit" className="login-role">
              <div className="login-role-icon" style={{ background: r.bg, color: r.color }}>{r.icon}</div>
              <div>
                <div className="login-role-title">{r.title}</div>
                <div className="login-role-desc">{r.desc}</div>
              </div>
            </button>
          </form>
        ))}
        <p style={{ fontSize: 11, color: 'var(--tx3)', marginTop: 20 }}>
          v2.0 · Next.js + Supabase + Stripe + Resend + Twilio
        </p>
      </div>
    </div>
  );
}
