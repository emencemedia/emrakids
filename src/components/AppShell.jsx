import Link from 'next/link';
import { getSession, initials, clearSession } from '@/lib/session';
import { redirect } from 'next/navigation';

const NAV = {
  admin: [
    { href: '/admin',              label: 'Panou principal', icon: '🏠' },
    { href: '/admin/kindergartens', label: 'Grădinițe',       icon: '🏫' },
    { href: '/admin/teachers',      label: 'Profesori',       icon: '👥' },
    { href: '/admin/groups',        label: 'Grupe',           icon: '👨‍👩‍👧' },
    { href: '/admin/children',      label: 'Copii',           icon: '🧒' },
  ],
  teacher: [
    { href: '/teacher',            label: 'Panou principal',    icon: '🏠' },
    { href: '/teacher/attendance', label: 'Marchează prezența', icon: '✓' },
  ],
  parent: [
    { href: '/parent', label: 'Copiii mei', icon: '🏠' },
  ],
};

async function doLogout() {
  'use server';
  clearSession();
  redirect('/');
}

export default function AppShell({ role, title, children }) {
  const session = getSession();
  if (!session) redirect('/');

  const nav = NAV[role] || [];
  const sec = role === 'admin' ? 'Administrare' : role === 'teacher' ? 'Profesor' : 'Familie';

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="sidebar-brand"><span>🧒</span> EmraKids</div>
        <div className="sidebar-sec">{sec}</div>
        {nav.map(n => (
          <Link key={n.href} href={n.href} className="nav-item">
            <span style={{ width: 18, textAlign: 'center', fontSize: 14 }}>{n.icon}</span>
            {n.label}
          </Link>
        ))}
        <div style={{ flex: 1 }} />
        <form action={doLogout}>
          <button type="submit" className="nav-item" style={{ color: 'rgba(255,255,255,.35)', width: '100%' }}>
            <span style={{ width: 18, textAlign: 'center', fontSize: 14 }}>⎋</span> Deconectare
          </button>
        </form>
      </aside>
      <div className="main">
        <div className="topbar">
          <h1>{title}</h1>
          <div className="topbar-user">
            <div className="topbar-avatar">{initials(session.name)}</div>
            <div>
              <div style={{ fontWeight: 600, fontSize: 13 }}>{session.name}</div>
              <div style={{ fontSize: 10, color: 'var(--tx2)' }}>
                {role === 'teacher' ? (session.course || '') : role.charAt(0).toUpperCase() + role.slice(1)}
              </div>
            </div>
          </div>
        </div>
        <div className="page">{children}</div>
      </div>
    </div>
  );
}
