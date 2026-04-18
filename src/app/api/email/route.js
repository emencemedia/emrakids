import { NextResponse } from 'next/server';
import { Resend } from 'resend';

// ============================================================
// POST /api/email
// Trimite notificări email părinților
//
// Body: { to, subject, childName, message, type }
// type: 'attendance' | 'payment' | 'general'
// ============================================================

export async function POST(request) {
  const key = process.env.RESEND_API_KEY;
  if (!key || key.startsWith('re_...')) {
    return NextResponse.json(
      { error: 'Resend nu este configurat. Adaugă RESEND_API_KEY în .env.local' },
      { status: 500 }
    );
  }

  const resend = new Resend(key);

  try {
    const { to, subject, childName, message, type } = await request.json();

    if (!to || !subject) {
      return NextResponse.json({ error: 'to și subject sunt obligatorii' }, { status: 400 });
    }

    // Email template
    const htmlBody = `
      <div style="font-family:'Outfit',Helvetica,Arial,sans-serif;max-width:560px;margin:0 auto;background:#FDFAF5;padding:32px">
        <div style="text-align:center;margin-bottom:24px">
          <span style="font-size:32px">🧒</span>
          <h1 style="font-family:Georgia,serif;font-size:24px;color:#2A1F0E;margin:8px 0 0">EmraKids</h1>
        </div>
        <div style="background:#FFF;border:1px solid #E8E0D4;border-radius:14px;padding:24px">
          ${childName ? `<p style="color:#7D705C;font-size:13px;margin-bottom:4px">Referitor la: <strong style="color:#2A1F0E">${childName}</strong></p>` : ''}
          <h2 style="font-family:Georgia,serif;font-size:18px;color:#2A1F0E;margin:0 0 12px">${subject}</h2>
          <p style="color:#2A1F0E;line-height:1.6;font-size:14px">${message}</p>
          ${type === 'attendance' ? `
            <div style="margin-top:16px;padding:12px 16px;background:#EBF7F0;border-radius:8px;color:#2E8B57;font-weight:600;font-size:13px">
              📋 Vezi detalii prezență în aplicația EmraKids
            </div>
          ` : ''}
          ${type === 'payment' ? `
            <div style="margin-top:16px;padding:12px 16px;background:#FFF2EB;border-radius:8px;color:#E66D2E;font-weight:600;font-size:13px">
              💳 Accesează aplicația pentru a efectua plata
            </div>
          ` : ''}
        </div>
        <p style="text-align:center;color:#B0A694;font-size:11px;margin-top:20px">
          Acest email a fost trimis automat de EmraKids · Management Grădinițe
        </p>
      </div>
    `;

    const { data, error } = await resend.emails.send({
      from: 'EmraKids <noreply@emrakids.ro>', // Trebuie verificat domeniul în Resend
      to: [to],
      subject: `EmraKids: ${subject}`,
      html: htmlBody,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, id: data?.id });
  } catch (err) {
    console.error('Email error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
