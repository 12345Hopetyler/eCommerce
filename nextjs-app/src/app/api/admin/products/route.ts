import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

function isAdmin(req: Request) {
  const key = req.headers.get('x-admin-key') || process.env.ADMIN_KEY;
  return key && key === process.env.ADMIN_KEY;
}

export async function GET(request: Request) {
  if (!isAdmin(request)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const products = await prisma.product.findMany({ include: { variants: true } });
  return NextResponse.json(products);
}

export async function POST(request: Request) {
  if (!isAdmin(request)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const body = await request.json();
  const { name, slug, description, basePrice, currency = 'USD', images } = body;
  const imagesString = images ? JSON.stringify(images) : undefined;

  const created = await prisma.product.create({ data: { name, slug, description, basePrice, currency, images: imagesString } });
  return NextResponse.json(created);
}
