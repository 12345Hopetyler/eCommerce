import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const sessionId = url.searchParams.get('sessionId');
  if (sessionId) {
    // find by Stripe checkout session id (stripePaymentId)
    const order = await prisma.order.findFirst({ where: { stripePaymentId: sessionId }, include: { items: true } });
    if (!order) return NextResponse.json({ error: 'not found' }, { status: 404 });
    return NextResponse.json(order);
  }

  const orders = await prisma.order.findMany({ include: { items: true }, orderBy: { createdAt: 'desc' } });
  return NextResponse.json(orders);
}

export async function PATCH(request: Request) {
  const data = await request.json();
  const { orderId, status } = data;
  if (!orderId || !status) return NextResponse.json({ error: 'orderId and status required' }, { status: 400 });

  const updated = await prisma.order.update({ where: { id: orderId }, data: { status } });
  return NextResponse.json(updated);
}
