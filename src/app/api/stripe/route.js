import { NextResponse } from 'next/server';
import Stripe from 'stripe';

// ============================================================
// POST /api/stripe/checkout
// Creează o sesiune de checkout Stripe pentru plata unei facturi
//
// Body: { childName, amount, parentEmail, statementMonth }
// Returns: { url } — redirect URL către Stripe Checkout
// ============================================================

export async function POST(request) {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key || key.startsWith('sk_test_...')) {
    return NextResponse.json(
      { error: 'Stripe nu este configurat. Adaugă STRIPE_SECRET_KEY în .env.local' },
      { status: 500 }
    );
  }

  const stripe = new Stripe(key);

  try {
    const { childName, amount, parentEmail, statementMonth } = await request.json();

    if (!amount || amount <= 0) {
      return NextResponse.json({ error: 'Suma trebuie să fie pozitivă' }, { status: 400 });
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      customer_email: parentEmail,
      line_items: [{
        price_data: {
          currency: 'ron',
          product_data: {
            name: `EmraKids — ${childName}`,
            description: `Plată pentru luna ${statementMonth}`,
          },
          unit_amount: Math.round(amount * 100), // Stripe uses cents
        },
        quantity: 1,
      }],
      mode: 'payment',
      success_url: `${request.nextUrl.origin}/parent?paid=1`,
      cancel_url: `${request.nextUrl.origin}/parent?cancelled=1`,
      metadata: {
        childName,
        statementMonth,
      },
    });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error('Stripe error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
