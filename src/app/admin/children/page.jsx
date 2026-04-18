import AppShell from '@/components/AppShell';
import { getSupabaseServer } from '@/lib/supabase';

const PER = 30;

export default async function ChildrenPage({ searchParams }) {
  const sb = getSupabaseServer();
  const page = Math.max(1, parseInt(searchParams?.p || '1'));
  const search = (searchParams?.q || '').trim();
  const kgF = searchParams?.kg || '';
  const from = (page - 1) * PER;
  const to = from + PER - 1;

  const { data: kgs } = await sb.from('kindergartens').select('id, name').eq('active', true).order('name');

  let query = sb
    .from('children')
    .select('*, group:child_groups(name, kindergarten:kindergartens(id, name))', { count: 'exact' })
    .eq('active', true)
    .order('last_name')
    .order('first_name')
    .range(from, to);

  if (search) {
    query = query.or(`first_name.ilike.%${search}%,last_name.ilike.%${search}%`);
  }

  const { data, count } = await query;

  // Client-side filter for kindergarten (Supabase nested filter limitation)
  let filtered = data || [];
  let total = count || 0;
  if (kgF) {
    filtered = filtered.filter(c => c.group?.kindergarten?.id === kgF);
  }

  const pages = Math.max(1, Math.ceil(total / PER));

  function buildUrl(params) {
    const p = new URLSearchParams({ ...searchParams, ...params });
    return '?' + p.toString();
  }

  return (
    <AppShell role="admin" title="Copii">
      <div className="card">
        <div className="card-header">
          <h2>Copii ({total.toLocaleString()})</h2>
          <form style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <div className="search-box">
              <span style={{ color: 'var(--tx3)' }}>🔍</span>
              <input type="text" name="q" placeholder="Caută copii…" defaultValue={search} />
            </div>
            <select name="kg" className="select" defaultValue={kgF}>
              <option value="">Toate grădinițele</option>
              {kgs?.map(k => <option key={k.id} value={k.id}>{k.name}</option>)}
            </select>
            <button type="submit" className="btn btn-primary btn-sm">Caută</button>
          </form>
        </div>
        <div className="card-body">
          {filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 48, color: 'var(--tx3)' }}>
              <div style={{ fontSize: 36 }}>🔍</div>
              <h3 style={{ fontFamily: 'var(--fd)', fontSize: 16, color: 'var(--tx2)', marginTop: 8 }}>Niciun copil găsit</h3>
            </div>
          ) : (
            <>
              <table className="tbl">
                <thead><tr><th>Nume</th><th>Grupă</th><th>Grădiniță</th><th>Data nașterii</th><th>Înscris</th></tr></thead>
                <tbody>
                  {filtered.map(c => (
                    <tr key={c.id}>
                      <td style={{ fontWeight: 600 }}>{c.first_name} {c.last_name}</td>
                      <td><span className="badge badge-bl">{c.group?.name || '—'}</span></td>
                      <td style={{ fontSize: 12, color: 'var(--tx2)' }}>{c.group?.kindergarten?.name || ''}</td>
                      <td style={{ fontSize: 12 }}>{c.date_of_birth}</td>
                      <td style={{ fontSize: 12 }}>{c.enrolled_at}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {pages > 1 && (
                <div className="pager">
                  <a href={buildUrl({ p: Math.max(1, page - 1) })} className={`pager-btn ${page <= 1 ? 'disabled' : ''}`} style={page <= 1 ? { pointerEvents: 'none', opacity: .4 } : {}}>←</a>
                  <span style={{ color: 'var(--tx2)' }}>Pagina {page} din {pages} · {total.toLocaleString()} total</span>
                  <a href={buildUrl({ p: Math.min(pages, page + 1) })} className={`pager-btn ${page >= pages ? 'disabled' : ''}`} style={page >= pages ? { pointerEvents: 'none', opacity: .4 } : {}}>→</a>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </AppShell>
  );
}
