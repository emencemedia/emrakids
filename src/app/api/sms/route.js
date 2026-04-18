import { NextResponse } from 'next/server';
import twilio from 'twilio';

// ============================================================
// POST /api/sms
// Trimite notificări SMS părinților prin Twilio
//
// Body: { to, message, childName }
// to: număr de telefon format internațional (+40...)
// ============================================================

export async function POST(request) {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_PHONE_NUMBER;

  if (!sid || !token || !from || sid.startsWith('AC...')) {
    return NextResponse.json(
      { error: 'Twilio nu este configurat. Adaugă TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN și TWILIO_PHONE_NUMBER în .env.local' },
      { status: 500 }
    );
  }

  try {
    const { to, message, childName } = await request.json();

    if (!to || !message) {
      return NextResponse.json({ error: 'to și message sunt obligatorii' }, { status: 400 });
    }

    // Format: ensure +40 prefix for Romania
    let phone = to.replace(/[\s-]/g, '');
    if (phone.startsWith('07')) phone = '+4' + phone;
    if (!phone.startsWith('+')) phone = '+40' + phone;

    const client = twilio(sid, token);

    const smsBody = childName
      ? `[EmraKids] ${childName}: ${message}`
      : `[EmraKids] ${message}`;

    const result = await client.messages.create({
      body: smsBody.slice(0, 160), // SMS limit
      from: from,
      to: phone,
    });

    return NextResponse.json({
      success: true,
      sid: result.sid,
      status: result.status,
    });
  } catch (err) {
    console.error('SMS error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
