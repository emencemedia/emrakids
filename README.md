# EmraKids — Node.js + Next.js

Aplicație de management grădinițe. Next.js 14 (App Router) + Supabase + Stripe + Resend + Twilio.

## Stack

| Componentă | Tehnologie |
|---|---|
| Frontend + Backend | Next.js 14 (React Server Components + API Routes) |
| Baza de date | Supabase (PostgreSQL) — deja populată cu 1050 copii |
| Plăți | Stripe Checkout |
| Email | Resend |
| SMS | Twilio |
| Hosting | Vercel (gratuit) |

## Instalare locală

```bash
# 1. Clonează repo-ul
git clone <repo-url>
cd emrakids

# 2. Instalează dependențele
npm install

# 3. Configurează variabilele de mediu
cp .env.local.example .env.local
# Editează .env.local cu cheile tale (vezi mai jos)

# 4. Pornește serverul
npm run dev
# → http://localhost:3000
```

## Deploy pe Vercel (3 minute)

1. **Push pe GitHub** — creează un repo și urcă codul
2. **vercel.com** → New Project → Import repo-ul GitHub
3. **Environment Variables** — în Vercel Dashboard → Settings → Environment Variables, adaugă:
   - `NEXT_PUBLIC_SUPABASE_URL` = `https://qqzycvbzqczuvzdjcpxl.supabase.co`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = (din .env.local.example)
   - `STRIPE_SECRET_KEY` = (de la Stripe)
   - `RESEND_API_KEY` = (de la Resend)
   - `TWILIO_ACCOUNT_SID` + `TWILIO_AUTH_TOKEN` + `TWILIO_PHONE_NUMBER` = (de la Twilio)
4. **Deploy** → gata, aplicația e live

## Configurare servicii 3rd party

### Supabase (✅ DEJA CONFIGURAT)
Baza de date este activă pe `qqzycvbzqczuvzdjcpxl.supabase.co` cu:
- 7 cursuri, 8 grădinițe, 25 profesori, 76 grupe, 650 părinți, 1050 copii, 2800 prezențe

### Stripe (plăți)
1. Mergi la **https://dashboard.stripe.com/register** → creează cont gratuit
2. Dashboard → Developers → API keys
3. Copiază `Publishable key` → `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
4. Copiază `Secret key` → `STRIPE_SECRET_KEY`
5. Poți testa cu cardul de test: `4242 4242 4242 4242`, exp: orice dată viitoare, CVC: orice

### Resend (email)
1. Mergi la **https://resend.com/signup** → creează cont (gratuit, 100 email/zi)
2. Dashboard → API Keys → Create API Key
3. Copiază cheia → `RESEND_API_KEY`
4. Opțional: adaugă domeniu propriu în Settings → Domains pentru a trimite de pe @emrakids.ro

### Twilio (SMS)
1. Mergi la **https://www.twilio.com/try-twilio** → creează cont trial (gratuit)
2. Console → vei primi un Account SID și Auth Token
3. Console → Phone Numbers → Get a trial number
4. Copiază în .env.local:
   - `TWILIO_ACCOUNT_SID` = AC...
   - `TWILIO_AUTH_TOKEN` = ...
   - `TWILIO_PHONE_NUMBER` = +1... (numărul trial)
5. Pe trial, poți trimite SMS doar la numere verificate (Verified Caller IDs)

## Structura proiectului

```
emrakids/
├── package.json
├── next.config.mjs
├── jsconfig.json
├── .env.local.example        ← copiază ca .env.local
├── .gitignore
│
├── src/
│   ├── middleware.js          ← auth guard pe rute protejate
│   ├── lib/
│   │   ├── supabase.js       ← client Supabase
│   │   └── session.js        ← cookie session helpers
│   ├── components/
│   │   └── AppShell.jsx      ← sidebar + topbar layout
│   ├── app/
│   │   ├── globals.css       ← design system EmraKids
│   │   ├── layout.jsx        ← root layout
│   │   ├── page.jsx          ← login (role picker)
│   │   │
│   │   ├── admin/
│   │   │   ├── page.jsx              ← dashboard KPI
│   │   │   ├── kindergartens/page.jsx ← CRUD grădinițe
│   │   │   ├── teachers/page.jsx      ← listă profesori
│   │   │   ├── groups/page.jsx        ← grupe + ocupare
│   │   │   └── children/page.jsx      ← search + paginare 1050 copii
│   │   │
│   │   ├── teacher/
│   │   │   ├── page.jsx              ← dashboard profesor
│   │   │   └── attendance/page.jsx   ← marchează prezența
│   │   │
│   │   ├── parent/
│   │   │   ├── page.jsx              ← copiii mei
│   │   │   └── child/page.jsx        ← detalii + istoric prezență
│   │   │
│   │   └── api/
│   │       ├── stripe/route.js       ← Stripe Checkout session
│   │       ├── email/route.js        ← Resend email notification
│   │       └── sms/route.js          ← Twilio SMS notification
```

## API Endpoints

| Endpoint | Metodă | Descriere |
|---|---|---|
| `/api/stripe` | POST | Creează sesiune Stripe Checkout |
| `/api/email` | POST | Trimite email notificare (Resend) |
| `/api/sms` | POST | Trimite SMS notificare (Twilio) |

### Exemplu apel email:
```javascript
await fetch('/api/email', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    to: 'parent@gmail.com',
    subject: 'Raport prezență aprilie',
    childName: 'Emma Popescu',
    message: 'Emma a avut o prezență de 92% luna aceasta.',
    type: 'attendance'
  })
});
```

### Exemplu apel SMS:
```javascript
await fetch('/api/sms', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    to: '0740-123-456',
    childName: 'Matei Ionescu',
    message: 'Matei a fost marcat absent azi.'
  })
});
```

## Diferențe față de versiunea PHP

| Aspect | PHP | Node.js |
|---|---|---|
| Server | Apache + mod_php | Next.js serverless |
| Rendering | Server-side PHP | React Server Components |
| Hosting | cPanel (orice) | Vercel (gratuit, auto-scale) |
| DB | MySQL local | Supabase (PostgreSQL cloud) |
| Plăți | — | Stripe integrat |
| Email | — | Resend integrat |
| SMS | — | Twilio integrat |
| Deploy | FTP upload | git push → auto deploy |
| Real-time | Manual refresh | Supabase Realtime (upgradabil) |

---

**v2.0** · Next.js 14 · Supabase · Stripe · Resend · Twilio
