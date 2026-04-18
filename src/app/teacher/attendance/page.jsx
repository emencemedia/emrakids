import { redirect } from 'next/navigation';
import AppShell from '@/components/AppShell';
import { getSupabaseServer } from '@/lib/supabase';
import { getSession, initials, statusLabel } from '@/lib/session';

async function saveAttendance(formData) {
  'use server';
  const sb = getSupabaseServer();
  const session = getSession();
  const tid = session?.id;

  const kgId = formData.get('kg');
  const grId = formData.get('gr');
  const date = formData.get('date');

  // Get teacher's course
  const { data: teacher } = await sb.from('teachers').select('course_id').eq('id', tid).single();
  const courseId = teacher?.course_id;

  // Collect all marks from form
  const entries = [];
  for (const [key, value] of formData.entries()) {
    const match = key.match(/^mark_(.+)$/);
    if (match && ['present', 'absent', 'excused'].includes(value)) {
      entries.push({ child_id: match[1], status: value });
    }
  }

  // Upsert attendance records
  for (const entry of entries) {
    await sb.from('attendance').upsert({
      child_id: entry.child_id,
      group_id: grId,
      course_id: courseId,
      teacher_id: tid,
      kindergarten_id: kgId,
      date: date,
      status: entry.status,
    }, { onConflict: 'child_id,course_id,date' });
  }

  redirect(`/teacher/attendance?kg=${kgId}&gr=${grId}&date=${date}&saved=1`);
}

export default async function AttendancePage({ searchParams }) {
  const sb = getSupabaseServer();
  const session = getSession();
  const tid = session?.id;
  const saved = searchParams?.saved === '1';

  // Teacher's course
  const { data: teacher } = await sb.from('teachers').select('course:courses(name, id)').eq('id', tid).single();

  // Teacher's kindergartens
  const { data: tkData } = await sb
    .from('teacher_kindergartens')
    .select('kindergarten:kindergartens(id, name)')
    .eq('teacher_id', tid);
  const kgs = (tkData || []).map(t => t.kindergarten).filter(Boolean);

  const selKg = searchParams?.kg || kgs[0]?.id || '';

  // Groups in selected kindergarten
  let groups = [];
  if (selKg) {
    const { data } = await sb.from('child_groups').select('*').eq('kindergarten_id', selKg).eq('active', true).order('name');
    groups = data || [];
  }

  const selGr = searchParams?.gr || groups[0]?.id || '';
  const today = searchParams?.date || new Date().toISOString().split('T')[0];

  // Children in selected group
  let kids = [];
  let existing = {};
  if (selGr) {
    const { data } = await sb.from('children').select('*').eq('group_id', selGr).eq('active', true).order('last_name').order('first_name');
    kids = data || [];

    if (kids.length > 0) {
      const ids = kids.map(k => k.id);
      const { data: attData } = await sb
        .from('attendance')
        .select('child_id, status')
        .eq('date', today)
        .eq('teacher_id', tid)
        .in('child_id', ids);
      (attData || []).forEach(a => { existing[a.child_id] = a.status; });
    }
  }

  const marked = Object.keys(existing).length;

  return (
    <AppShell role="teacher" title="Marchează prezența">
      <div className="banner banner-blue">📚 {teacher?.course?.name}</div>

      {saved && <div className="banner banner-green">✓ Prezența a fost salvată cu succes!</div>}

      {/* Filters */}
      <form style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 20, flexWrap: 'wrap' }}>
        <select name="kg" className="select" defaultValue={selKg} onChange="this.form.submit()">
          {kgs.map(k => <option key={k.id} value={k.id}>{k.name}</option>)}
        </select>
        <select name="gr" className="select" defaultValue={selGr} onChange="this.form.submit()">
          {groups.map(g => <option key={g.id} value={g.id}>{g.name} ({g.age_min}-{g.age_max} ani)</option>)}
        </select>
        <input type="date" name="date" className="input" defaultValue={today} style={{ width: 'auto' }} onChange="this.form.submit()" />
        <noscript><button type="submit" className="btn btn-primary btn-sm">Actualizează</button></noscript>
        <span className={`badge badge-${marked === kids.length && kids.length > 0 ? 'gn' : 'yl'}`}>
          {marked}/{kids.length} marcați
        </span>
      </form>

      {kids.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 48, color: 'var(--tx3)' }}>
          <div style={{ fontSize: 36 }}>📋</div>
          <h3 style={{ fontFamily: 'var(--fd)', fontSize: 16, color: 'var(--tx2)', marginTop: 8 }}>Niciun copil în această grupă</h3>
        </div>
      ) : (
        <form action={saveAttendance}>
          <input type="hidden" name="kg" value={selKg} />
          <input type="hidden" name="gr" value={selGr} />
          <input type="hidden" name="date" value={today} />

          {kids.map(ch => {
            const cur = existing[ch.id] || '';
            return (
              <div className="att-row" key={ch.id}>
                <div className="att-avatar">{initials(ch.first_name + ' ' + ch.last_name)}</div>
                <div className="att-name">{ch.first_name} {ch.last_name}</div>
                <div className="att-btns">
                  <label className={`att-btn present ${cur === 'present' ? 'on' : ''}`}>
                    <input type="radio" name={`mark_${ch.id}`} value="present" defaultChecked={cur === 'present'} hidden />
                    ✓ Prezent
                  </label>
                  <label className={`att-btn absent ${cur === 'absent' ? 'on' : ''}`}>
                    <input type="radio" name={`mark_${ch.id}`} value="absent" defaultChecked={cur === 'absent'} hidden />
                    ✗ Absent
                  </label>
                  <label className={`att-btn excused ${cur === 'excused' ? 'on' : ''}`}>
                    <input type="radio" name={`mark_${ch.id}`} value="excused" defaultChecked={cur === 'excused'} hidden />
                    ⊘ Motivat
                  </label>
                </div>
              </div>
            );
          })}

          <div style={{ marginTop: 18, display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary" style={{ padding: '10px 24px' }}>Salvează prezența</button>
          </div>
        </form>
      )}

      <script dangerouslySetInnerHTML={{ __html: `
        document.querySelectorAll('.att-row').forEach(row => {
          row.querySelectorAll('label.att-btn').forEach(lbl => {
            lbl.addEventListener('click', () => {
              row.querySelectorAll('label.att-btn').forEach(l => l.classList.remove('on'));
              lbl.classList.add('on');
            });
          });
        });
      `}} />
    </AppShell>
  );
}
