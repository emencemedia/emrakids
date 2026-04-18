import { cookies } from 'next/headers';

const COOKIE = 'emrakids_session';

// Demo users — in production, replace with Supabase Auth
const USERS = {
  admin:   { id: 0,  name: 'Admin EmraKids', role: 'admin' },
  teacher: { id: 1,  name: 'Ana Marinescu',  role: 'teacher', course: 'Dans' },
  parent:  { id: null, name: 'Părinte Demo', role: 'parent' }, // id filled from DB
};

export function getSession() {
  const store = cookies();
  const val = store.get(COOKIE)?.value;
  if (!val) return null;
  try { return JSON.parse(val); } catch { return null; }
}

export function setSession(role) {
  const user = USERS[role];
  if (!user) return null;
  const store = cookies();
  store.set(COOKIE, JSON.stringify(user), {
    path: '/',
    httpOnly: true,
    maxAge: 60 * 60 * 24, // 1 day
    sameSite: 'lax',
  });
  return user;
}

export function clearSession() {
  const store = cookies();
  store.delete(COOKIE);
}

export function initials(name) {
  return name.split(/\s+/).map(w => w[0]).join('').toUpperCase().slice(0, 2);
}

export function statusLabel(s) {
  return { present: 'Prezent', absent: 'Absent', excused: 'Motivat' }[s] || s;
}

export function statusColor(s) {
  return { present: 'gn', absent: 'rd', excused: 'yl' }[s] || 'gr';
}
