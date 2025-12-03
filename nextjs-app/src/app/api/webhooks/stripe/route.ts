import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// NOTE: For production you MUST verify the signature using stripe.webhooks.constructEvent
// and the STRIPE_WEBHOOK_SECRET. This simple endpoint trusts the incoming payload for demo only.

export async function POST(request: Request) {
  const body = await request.json();
  const event = body;

  if (event.type === 'checkout.session.completed') {
    try {
      const session = event.data.object;
      const stripeId = session.id;
      const orderId = session.metadata?.orderId ? Number(session.metadata.orderId) : null;

      if (orderId) {
        await prisma.order.update({ where: { id: orderId }, data: { status: 'PAID', stripePaymentId: stripeId } });
        // In real app send email/notifications here
        console.log(`Order ${orderId} marked as PAID (stripe: ${stripeId})`);
      } else {
        // fallback: find order by stripePaymentId
        const ord = await prisma.order.findFirst({ where: { stripePaymentId: stripeId } });
        if (ord) {
          await prisma.order.update({ where: { id: ord.id }, data: { status: 'PAID' } });
        }
      }
    } catch (err) {
      console.error('webhook processing error', err);
      return NextResponse.json({ ok: false }, { status: 500 });
    }
  }

  return NextResponse.json({ received: true });
}
