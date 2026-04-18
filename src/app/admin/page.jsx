import AppShell from '@/components/AppShell';
import { getSupabaseServer } from '@/lib/supabase';
import { statusLabel, statusColor } from '@/lib/session';

export default async function AdminDashboard() {
  const sb = getSupabaseServer();

  const [kgRes, chRes, tcRes, grRes, kgList, attRecent] = await Promise.all([
    sb.from('kindergartens').select('id', { count: 'exact', head: true }).eq('active', true),
    sb.from('children').select('id', { count: 'exact', head: true }).eq('active', true),
    sb.from('teachers').select('id', { count: 'exact', head: true }).eq('active', true),
    sb.from('child_groups').select('id', { count: 'exact', head: true }).eq('active', true),
    sb.from('kindergartens').select('*').eq('active', true).order('name'),
    sb.from('attendance').select('id, date, status, child:children(first_name, last_name), course:courses(name)').order('marked_at', { ascending: false }).limit(8),
  ]);

  // Get latest day attendance rate
  const { data: latestAtt } = await sb.from('attendance').select('status').order('date', { ascending: false }).limit(500);
  const latestDate = latestAtt?.[0]?.date;
  const dayAtt = latestAtt?.filter(a => a.date === latestDate) || [];
  const presentCount = dayAtt.filter(a => a.status === 'present').length;
  const attPct = dayAtt.length > 0 ? Math.round(100 * presentCount / dayAtt.length) : 0;

  const kpis = [
    { icon: '🏫', label: 'Grădinițe',       value: kgRes.count, bg: 'var(--acL)', color: 'var(--ac)' },
    { icon: '🧒', label: 'Copii înscriși',  value: chRes.count, bg: 'var(--blL)', color: 'var(--bl)' },
    { icon: '👥', label: 'Profesori',        value: tcRes.count, bg: 'var(--gnL)', color: 'var(--gn)' },
    { icon: '✓',  label: 'Prezență recentă', value: attPct + '%', bg: 'var(--ylL)', color: 'var(--yl)' },
  ];

  return (
    <AppShell role="admin" title="Panou principal">
      <div className="kpi-grid">
        {kpis.map((k, i) => (
          <div className="kpi" key={i}>
            <div className="kpi-icon" style={{ background: k.bg, color: k.color }}>{k.icon}</div>
            <div className="kpi-value">{k.value}</div>
            <div className="kpi-label">{k.label}</div>
          </div>
        ))}
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header"><h2>Grădinițe</h2></div>
          <div className="card-body">
            <table className="tbl">
              <thead><tr><th>Nume</th><th>Adresă</th><th>Telefon</th></tr></thead>
              <tbody>
                {kgList.data?.map(k => (
                  <tr key={k.id}>
                    <td style={{ fontWeight: 600 }}>{k.name}</td>
                    <td style={{ color: 'var(--tx2)', fontSize: 12 }}>{k.address}, {k.city}</td>
                    <td style={{ fontSize: 12 }}>{k.phone}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-header"><h2>Prezență recentă</h2></div>
          <div className="card-body">
            <table className="tbl">
              <thead><tr><th>Copil</th><th>Curs</th><th>Status</th></tr></thead>
              <tbody>
                {attRecent.data?.map(a => (
                  <tr key={a.id}>
                    <td style={{ fontWeight: 500 }}>{a.child?.first_name} {a.child?.last_name}</td>
                    <td style={{ fontSize: 12, color: 'var(--tx2)' }}>{a.course?.name}</td>
                    <td><span className={`badge badge-${statusColor(a.status)}`}>{statusLabel(a.status)}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
