import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

function isAdmin(req: Request) {
  const key = req.headers.get('x-admin-key') || process.env.ADMIN_KEY;
  return key && key === process.env.ADMIN_KEY;
}

export async function GET(request: Request) {
  if (!isAdmin(request)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const orders = await prisma.order.findMany({ where: {}, orderBy: { createdAt: 'desc' } });

  const totalSales = orders.reduce((acc, o) => acc + o.total, 0);
  const ordersCount = orders.length;

  // sales by day
  const salesByDay: Record<string, number> = {};
  for (const o of orders) {
    const d = o.createdAt.toISOString().slice(0, 10);
    salesByDay[d] = (salesByDay[d] || 0) + o.total;
  }

  return NextResponse.json({ totalSales, ordersCount, salesByDay });
}
