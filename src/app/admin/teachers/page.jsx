import AppShell from '@/components/AppShell';
import { getSupabaseServer } from '@/lib/supabase';

export default async function TeachersPage() {
  const sb = getSupabaseServer();
  const { data } = await sb
    .from('teachers')
    .select('*, course:courses(name), kindergartens:teacher_kindergartens(kindergarten:kindergartens(id, name))')
    .eq('active', true)
    .order('last_name');

  return (
    <AppShell role="admin" title="Profesori">
      <div className="card">
        <div className="card-header"><h2>Profesori ({data?.length || 0})</h2></div>
        <div className="card-body">
          <table className="tbl">
            <thead><tr><th>Nume</th><th>Specializare</th><th>Email</th><th>Grădinițe</th></tr></thead>
            <tbody>
              {data?.map(t => (
                <tr key={t.id}>
                  <td style={{ fontWeight: 600 }}>{t.first_name} {t.last_name}</td>
                  <td><span className="badge badge-bl">{t.course?.name}</span></td>
                  <td style={{ fontSize: 12, color: 'var(--tx2)' }}>{t.email}</td>
                  <td style={{ fontSize: 12 }}>
                    {(t.kindergartens || []).map(tk => tk.kindergarten?.name).filter(Boolean).join(', ')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
