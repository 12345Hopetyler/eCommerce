import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

type VariantType = { id: number; name?: string | null; sku?: string | null; price: number; stock: number; attributes?: string | null };

export async function GET(request: Request, { params }: { params: { slug: string } }) {
  const { slug } = params;

  const product = await prisma.product.findUnique({
    where: { slug },
    include: { variants: true, category: true },
  });

  if (!product) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  return NextResponse.json({
    id: product.id,
    name: product.name,
    slug: product.slug,
    description: product.description,
    basePrice: product.basePrice,
    currency: product.currency,
    images: product.images ? JSON.parse(product.images as string) : [],
    variants: product.variants.map((v: VariantType) => ({ id: v.id, name: v.name, sku: v.sku, price: v.price, stock: v.stock, attributes: v.attributes ? JSON.parse(v.attributes as string) : null })),
    category: product.category ? { id: product.category.id, name: product.category.name, slug: product.category.slug } : null,
  });
}
