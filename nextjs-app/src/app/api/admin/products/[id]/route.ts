import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

function isAdmin(req: Request) {
  const key = req.headers.get('x-admin-key') || process.env.ADMIN_KEY;
  return key && key === process.env.ADMIN_KEY;
}

export async function GET(request: Request, { params }: { params: { id: string } }) {
  if (!isAdmin(request)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const id = Number(params.id);
  const p = await prisma.product.findUnique({ where: { id }, include: { variants: true } });
  return NextResponse.json(p);
}

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  if (!isAdmin(request)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const id = Number(params.id);
  const body = await request.json();
  const { name, slug, description, basePrice, images } = body;
  const imagesString = images ? JSON.stringify(images) : undefined;
  const updated = await prisma.product.update({ where: { id }, data: { name, slug, description, basePrice, images: imagesString } });
  return NextResponse.json(updated);
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  if (!isAdmin(request)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const id = Number(params.id);
  await prisma.product.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
