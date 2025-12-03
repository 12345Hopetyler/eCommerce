import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import Stripe from 'stripe';

const stripeSecret = process.env.STRIPE_SECRET_KEY;
const stripe = stripeSecret ? new Stripe(stripeSecret, { apiVersion: '2022-11-15' }) : null;

export async function POST(request: Request) {
  const data = await request.json();
  const { sessionId, customer, discountCode } = data;
  if (!sessionId) return NextResponse.json({ error: 'sessionId required' }, { status: 400 });

  const cart = await prisma.cart.findUnique({ where: { sessionId }, include: { items: { include: { product: true, } } } });
  if (!cart || cart.items.length === 0) return NextResponse.json({ error: 'Cart empty' }, { status: 400 });

  type CartProduct = { id: number; name: string; basePrice: number };
  type CartItemType = { id: number; productId: number; variantId?: number | null; quantity: number; product: CartProduct };

  let total = cart.items.reduce((acc: number, it: CartItemType) => acc + (it.quantity * ((it.product.basePrice) || 0)), 0);

  // apply discount if provided
  if (discountCode) {
    const d = await prisma.discount.findUnique({ where: { code: discountCode } });
    if (d && d.active) {
      if (d.amount) total = Math.max(0, total - d.amount);
      if (d.percent) total = Math.max(0, Math.round(total * (100 - d.percent) / 100));
    }
  }

  // Save an order (PENDING)
  const order = await prisma.order.create({
    data: {
      total,
      currency: 'USD',
      status: 'PENDING',
      items: {
        create: cart.items.map((it: CartItemType) => ({ productId: it.productId, variantId: it.variantId ?? undefined, quantity: it.quantity, unitPrice: it.product.basePrice })),
      },
      shippingAddress: customer?.shipping ? JSON.stringify(customer.shipping) : undefined,
    },
    include: { items: true },
  });

  // If Stripe key set, create a Checkout Session and return the url
  if (stripe) {
    const line_items = cart.items.map((it: CartItemType) => ({
      price_data: {
        currency: 'usd',
        product_data: { name: it.product.name },
        unit_amount: it.product.basePrice,
      },
      quantity: it.quantity,
    }));

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card'],
      line_items,
      success_url: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/cart`,
      metadata: { orderId: String(order.id) },
    });

    // attach stripe session id to order
    await prisma.order.update({ where: { id: order.id }, data: { stripePaymentId: session.id } });

    return NextResponse.json({ checkoutUrl: session.url, orderId: order.id });
  }

  // no stripe, simply return created order id
  return NextResponse.json({ orderId: order.id });
}
