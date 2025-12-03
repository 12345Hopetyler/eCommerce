import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const sessionId = url.searchParams.get('sessionId');
  if (!sessionId) return NextResponse.json({ error: 'sessionId required' }, { status: 400 });

  const cart = await prisma.cart.findUnique({
    where: { sessionId },
    include: { items: { include: { product: true } } },
  });

  if (!cart) return NextResponse.json({ items: [], sessionId });
  return NextResponse.json(cart);
}

export async function POST(request: Request) {
  const data = await request.json();
  const { sessionId, productId, variantId, quantity } = data;
  if (!sessionId || !productId || !quantity) return NextResponse.json({ error: 'missing required' }, { status: 400 });

  // ensure cart exists
  let cart = await prisma.cart.findUnique({ where: { sessionId } });
  if (!cart) {
    cart = await prisma.cart.create({ data: { sessionId } });
  }

  // upsert cart item
  const existing = await prisma.cartItem.findFirst({ where: { cartId: cart.id, productId, variantId } });
  if (existing) {
    await prisma.cartItem.update({ where: { id: existing.id }, data: { quantity: existing.quantity + quantity } });
  } else {
    await prisma.cartItem.create({ data: { cartId: cart.id, productId, variantId, quantity } });
  }

  const updated = await prisma.cart.findUnique({ where: { sessionId }, include: { items: { include: { product: true } } } });
  return NextResponse.json(updated);
}
