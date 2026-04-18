import AppShell from '@/components/AppShell';
import { getSupabaseServer } from '@/lib/supabase';
import { getSession } from '@/lib/session';

export default async function TeacherDashboard() {
  const sb = getSupabaseServer();
  const session = getSession();
  const tid = session?.id;

  // Teacher info + course
  const { data: teacher } = await sb
    .from('teachers')
    .select('*, course:courses(name)')
    .eq('id', tid)
    .single();

  // Assigned kindergartens
  const { data: tkData } = await sb
    .from('teacher_kindergartens')
    .select('kindergarten:kindergartens(id, name, address, phone)')
    .eq('teacher_id', tid);

  const kgs = (tkData || []).map(t => t.kindergarten).filter(Boolean);
  const kgIds = kgs.map(k => k.id);

  // Stats
  let groupCount = 0;
  let attPct = 0;

  if (kgIds.length > 0) {
    const { count } = await sb
      .from('child_groups')
      .select('id', { count: 'exact', head: true })
      .in('kindergarten_id', kgIds)
      .eq('active', true);
    groupCount = count || 0;

    const { data: attData } = await sb
      .from('attendance')
      .select('status')
      .eq('teacher_id', tid)
      .order('date', { ascending: false })
      .limit(500);

    if (attData?.length > 0) {
      const latestDate = attData[0].date;
      const dayAtt = attData.filter(a => a.date === latestDate);
      const present = dayAtt.filter(a => a.status === 'present').length;
      attPct = dayAtt.length > 0 ? Math.round(100 * present / dayAtt.length) : 0;
    }
  }

  return (
    <AppShell role="teacher" title="Panou principal">
      <div className="banner banner-blue">📚 Specializare: {teacher?.course?.name}</div>

      <div className="kpi-grid">
        <div className="kpi"><div className="kpi-icon" style={{ background: 'var(--acL)', color: 'var(--ac)' }}>🏫</div><div className="kpi-value">{kgs.length}</div><div className="kpi-label">Grădinițele mele</div></div>
        <div className="kpi"><div className="kpi-icon" style={{ background: 'var(--blL)', color: 'var(--bl)' }}>👥</div><div className="kpi-value">{groupCount}</div><div className="kpi-label">Grupe</div></div>
        <div className="kpi"><div className="kpi-icon" style={{ background: 'var(--ylL)', color: 'var(--yl)' }}>✓</div><div className="kpi-value">{attPct}%</div><div className="kpi-label">Prezență recentă</div></div>
      </div>

      <div className="card">
        <div className="card-header"><h2>Grădinițele mele</h2></div>
        <div className="card-body">
          <table className="tbl">
            <thead><tr><th>Grădiniță</th><th>Adresă</th><th>Telefon</th></tr></thead>
            <tbody>
              {kgs.map(k => (
                <tr key={k.id}>
                  <td style={{ fontWeight: 600 }}>{k.name}</td>
                  <td style={{ color: 'var(--tx2)' }}>{k.address}</td>
                  <td style={{ fontSize: 12 }}>{k.phone}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
