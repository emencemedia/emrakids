import Link from 'next/link';
import AppShell from '@/components/AppShell';
import { getSupabaseServer } from '@/lib/supabase';
import { getSession } from '@/lib/session';

const COLORS = ['#E66D2E', '#3D6BB5', '#2E8B57', '#CC8F00'];

export default async function ParentDashboard() {
  const sb = getSupabaseServer();
  const session = getSession();
  const pid = session?.id;

  const { data: children } = await sb
    .from('children')
    .select('*, group:child_groups(name, kindergarten:kindergartens(name))')
    .eq('parent_id', pid)
    .eq('active', true)
    .order('first_name');

  // Get attendance stats per child
  const kids = await Promise.all((children || []).map(async (c) => {
    const { data: att } = await sb.from('attendance').select('status').eq('child_id', c.id);
    const total = att?.length || 0;
    const present = (att || []).filter(a => a.status === 'present').length;
    return { ...c, attTotal: total, attPresent: present, attPct: total > 0 ? Math.round(100 * present / total) : 0 };
  }));

  const avgPct = kids.length > 0
    ? Math.round(kids.reduce((s, k) => s + k.attPct, 0) / kids.length)
    : 0;

  return (
    <AppShell role="parent" title="Copiii mei">
      <div className="kpi-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)', maxWidth: 520 }}>
        <div className="kpi">
          <div className="kpi-icon" style={{ background: 'var(--acL)', color: 'var(--ac)' }}>🧒</div>
          <div className="kpi-value">{kids.length}</div>
          <div className="kpi-label">Copiii mei</div>
        </div>
        <div className="kpi">
          <div className="kpi-icon" style={{ background: 'var(--gnL)', color: 'var(--gn)' }}>✓</div>
          <div className="kpi-value">{avgPct}%</div>
          <div className="kpi-label">Prezență medie</div>
        </div>
      </div>

      <h2 style={{ fontFamily: 'var(--fd)', fontSize: 18, fontWeight: 600, marginBottom: 14 }}>Copiii mei</h2>

      {kids.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 48, color: 'var(--tx3)' }}>
          <div style={{ fontSize: 36 }}>🧒</div>
          <h3 style={{ fontFamily: 'var(--fd)', fontSize: 16, color: 'var(--tx2)', marginTop: 8 }}>Niciun copil înscris</h3>
        </div>
      ) : (
        kids.map((ch, i) => (
          <Link href={`/parent/child?id=${ch.id}`} key={ch.id}>
            <div className="child-card">
              <div className="child-avatar" style={{ background: COLORS[i % 4] }}>
                {ch.first_name?.[0] || '?'}
              </div>
              <div className="child-info">
                <h3>{ch.first_name} {ch.last_name}</h3>
                <p>{ch.group?.kindergarten?.name} · {ch.group?.name}</p>
              </div>
              <div className="child-stat">
                <div className="val" style={{ color: 'var(--gn)' }}>{ch.attPct}%</div>
                <div className="lbl">Prezență</div>
              </div>
              <div className="child-stat">
                <div className="val">{ch.attTotal}</div>
                <div className="lbl">Sesiuni</div>
              </div>
            </div>
          </Link>
        ))
      )}
    </AppShell>
  );
}
