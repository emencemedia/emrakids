import AppShell from '@/components/AppShell';
import { getSupabaseServer } from '@/lib/supabase';

export default async function GroupsPage({ searchParams }) {
  const sb = getSupabaseServer();
  const kgFilter = searchParams?.kg || '';

  const { data: kgs } = await sb.from('kindergartens').select('id, name').eq('active', true).order('name');

  let query = sb.from('child_groups')
    .select('*, kindergarten:kindergartens(name), child_count:children(count)')
    .eq('active', true)
    .order('name');

  if (kgFilter) query = query.eq('kindergarten_id', kgFilter);
  const { data: groups } = await query;

  return (
    <AppShell role="admin" title="Grupe">
      <div className="card">
        <div className="card-header">
          <h2>Grupe ({groups?.length || 0})</h2>
          <form>
            <select name="kg" className="select" onChange="this.form.submit()" defaultValue={kgFilter}>
              <option value="">Toate grădinițele</option>
              {kgs?.map(k => <option key={k.id} value={k.id}>{k.name}</option>)}
            </select>
            <noscript><button type="submit" className="btn btn-primary btn-sm" style={{ marginLeft: 4 }}>Filtrează</button></noscript>
          </form>
        </div>
        <div className="card-body">
          <table className="tbl">
            <thead><tr><th>Grupă</th><th>Grădiniță</th><th>Vârstă</th><th>Capacitate</th><th>Înscriși</th><th>Ocupare</th></tr></thead>
            <tbody>
              {groups?.map(g => {
                const cnt = g.child_count?.[0]?.count || 0;
                const pct = g.capacity ? Math.round(100 * cnt / g.capacity) : 0;
                const barColor = pct > 90 ? 'var(--rd)' : pct > 70 ? 'var(--yl)' : 'var(--gn)';
                return (
                  <tr key={g.id}>
                    <td style={{ fontWeight: 600 }}>{g.name}</td>
                    <td><span className="badge badge-gr">{g.kindergarten?.name}</span></td>
                    <td>{g.age_min}–{g.age_max} ani</td>
                    <td>{g.capacity}</td>
                    <td>{cnt}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div className="progress" style={{ width: 80 }}>
                          <div className="progress-fill" style={{ width: pct + '%', background: barColor }} />
                        </div>
                        <span style={{ fontSize: 12, fontWeight: 600 }}>{pct}%</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
