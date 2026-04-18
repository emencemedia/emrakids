import Link from 'next/link';
import AppShell from '@/components/AppShell';
import { getSupabaseServer } from '@/lib/supabase';
import { getSession, statusLabel, statusColor } from '@/lib/session';

export default async function ChildDetailPage({ searchParams }) {
  const sb = getSupabaseServer();
  const session = getSession();
  const pid = session?.id;
  const cid = searchParams?.id;

  if (!cid) return <AppShell role="parent" title="Eroare"><p>Copilul nu a fost găsit.</p></AppShell>;

  const { data: child } = await sb
    .from('children')
    .select('*, group:child_groups(name, kindergarten:kindergartens(name))')
    .eq('id', cid)
    .eq('parent_id', pid)
    .eq('active', true)
    .single();

  if (!child) return <AppShell role="parent" title="Eroare"><p>Copilul nu a fost găsit.</p></AppShell>;

  const { data: att } = await sb
    .from('attendance')
    .select('*, course:courses(name)')
    .eq('child_id', cid)
    .order('date', { ascending: false });

  const total = att?.length || 0;
  const present = (att || []).filter(a => a.status === 'present').length;
  const pct = total > 0 ? Math.round(100 * present / total) : 0;

  return (
    <AppShell role="parent" title={child.first_name + ' ' + child.last_name}>
      <Link href="/parent" className="btn btn-secondary" style={{ marginBottom: 14, display: 'inline-flex' }}>← Înapoi</Link>

      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 22 }}>
        <div className="child-avatar" style={{ background: 'var(--ac)', width: 54, height: 54, fontSize: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%', color: '#fff', fontWeight: 700 }}>
          {child.first_name?.[0]}
        </div>
        <div>
          <h2 style={{ fontFamily: 'var(--fd)', fontSize: 22, fontWeight: 700 }}>
            {child.first_name} {child.last_name}
          </h2>
          <p style={{ color: 'var(--tx2)', fontSize: 13 }}>
            {child.group?.kindergarten?.name} · {child.group?.name}
          </p>
        </div>
      </div>

      <div className="kpi-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', maxWidth: 680 }}>
        <div className="kpi">
          <div className="kpi-icon" style={{ background: 'var(--gnL)', color: 'var(--gn)' }}>✓</div>
          <div className="kpi-value">{pct}%</div>
          <div className="kpi-label">Prezență</div>
        </div>
        <div className="kpi">
          <div className="kpi-icon" style={{ background: 'var(--blL)', color: 'var(--bl)' }}>📅</div>
          <div className="kpi-value">{total}</div>
          <div className="kpi-label">Sesiuni totale</div>
        </div>
        <div className="kpi">
          <div className="kpi-icon" style={{ background: 'var(--gnL)', color: 'var(--gn)' }}>✓</div>
          <div className="kpi-value">{present}</div>
          <div className="kpi-label">Prezențe</div>
        </div>
      </div>

      <div className="card">
        <div className="card-header"><h2>Istoric prezență</h2></div>
        <div className="card-body">
          {total === 0 ? (
            <div style={{ textAlign: 'center', padding: 48, color: 'var(--tx3)' }}>
              <div style={{ fontSize: 36 }}>📋</div>
              <h3 style={{ fontFamily: 'var(--fd)', fontSize: 16, color: 'var(--tx2)', marginTop: 8 }}>Nicio înregistrare încă</h3>
            </div>
          ) : (
            <table className="tbl">
              <thead><tr><th>Dată</th><th>Curs</th><th>Status</th></tr></thead>
              <tbody>
                {att.map(a => (
                  <tr key={a.id}>
                    <td style={{ fontWeight: 500 }}>{a.date}</td>
                    <td style={{ fontSize: 12, color: 'var(--tx2)' }}>{a.course?.name}</td>
                    <td><span className={`badge badge-${statusColor(a.status)}`}>{statusLabel(a.status)}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </AppShell>
  );
}
