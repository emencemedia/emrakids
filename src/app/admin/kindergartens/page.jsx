import { redirect } from 'next/navigation';
import AppShell from '@/components/AppShell';
import { getSupabaseServer } from '@/lib/supabase';

async function createKg(formData) {
  'use server';
  const sb = getSupabaseServer();
  await sb.from('kindergartens').insert({
    name: formData.get('name'),
    address: formData.get('address'),
    city: formData.get('city') || 'Iași',
    phone: formData.get('phone'),
  });
  redirect('/admin/kindergartens');
}

async function updateKg(formData) {
  'use server';
  const sb = getSupabaseServer();
  await sb.from('kindergartens').update({
    name: formData.get('name'),
    address: formData.get('address'),
    city: formData.get('city'),
    phone: formData.get('phone'),
  }).eq('id', formData.get('id'));
  redirect('/admin/kindergartens');
}

async function deleteKg(formData) {
  'use server';
  const sb = getSupabaseServer();
  await sb.from('kindergartens').update({ active: false }).eq('id', formData.get('id'));
  redirect('/admin/kindergartens');
}

export default async function KindergartensPage({ searchParams }) {
  const sb = getSupabaseServer();
  const edit = searchParams?.edit;

  const { data: items } = await sb.from('kindergartens').select('*').eq('active', true).order('name');

  let editing = null;
  if (edit && edit !== 'new') {
    const { data } = await sb.from('kindergartens').select('*').eq('id', edit).single();
    editing = data;
  }

  const isNew = edit === 'new';
  const showModal = isNew || editing;

  return (
    <AppShell role="admin" title="Grădinițe">
      <div className="card">
        <div className="card-header">
          <h2>Grădinițe ({items?.length || 0})</h2>
          <a href="?edit=new" className="btn btn-primary">+ Adaugă grădiniță</a>
        </div>
        <div className="card-body">
          <table className="tbl">
            <thead><tr><th>Nume</th><th>Adresă</th><th>Oraș</th><th>Telefon</th><th style={{ width: 100 }}>Acțiuni</th></tr></thead>
            <tbody>
              {items?.map(k => (
                <tr key={k.id}>
                  <td style={{ fontWeight: 600 }}>{k.name}</td>
                  <td style={{ color: 'var(--tx2)' }}>{k.address}</td>
                  <td>{k.city}</td>
                  <td style={{ fontSize: 12 }}>{k.phone}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <a href={`?edit=${k.id}`} className="btn btn-ghost btn-sm">✎</a>
                      <form action={deleteKg} style={{ display: 'inline' }}>
                        <input type="hidden" name="id" value={k.id} />
                        <button type="submit" className="btn btn-danger btn-sm">🗑</button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>{isNew ? 'Adaugă grădiniță' : 'Editează grădiniță'}</h3>
              <a href="/admin/kindergartens" className="btn btn-ghost btn-sm">✕</a>
            </div>
            <form action={isNew ? createKg : updateKg}>
              <div className="modal-body">
                {!isNew && <input type="hidden" name="id" value={editing?.id} />}
                <div className="field"><label className="label">Nume</label><input className="input" name="name" required defaultValue={editing?.name || ''} /></div>
                <div className="field"><label className="label">Adresă</label><input className="input" name="address" defaultValue={editing?.address || ''} /></div>
                <div className="field"><label className="label">Oraș</label><input className="input" name="city" defaultValue={editing?.city || 'Iași'} /></div>
                <div className="field"><label className="label">Telefon</label><input className="input" name="phone" defaultValue={editing?.phone || ''} /></div>
              </div>
              <div className="modal-footer">
                <a href="/admin/kindergartens" className="btn btn-secondary">Anulează</a>
                <button type="submit" className="btn btn-primary">Salvează</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
