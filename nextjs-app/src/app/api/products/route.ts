import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

type VariantSummary = { id: number; name?: string | null; sku?: string | null; price: number; stock: number; };
type ProductWithRelations = {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  basePrice: number;
  currency: string;
  images?: string | null;
  variants: VariantSummary[];
  category?: { id: number; name: string; slug: string } | null;
};

export async function GET(request: Request) {
  const url = new URL(request.url);
  const q = url.searchParams.get('q') || undefined;
  const category = url.searchParams.get('category') || undefined;

  const where: any = { active: true };
  if (q) {
    where.OR = [
      { name: { contains: q, mode: 'insensitive' } },
      { description: { contains: q, mode: 'insensitive' } },
    ];
  }
  if (category) where.category = { slug: category };

  const products = await prisma.product.findMany({
    where,
    include: { variants: true, category: true },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });

  // Convert some DB fields for client
  const out = products.map((p: ProductWithRelations) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    description: p.description,
    basePrice: p.basePrice,
    currency: p.currency,
    images: p.images ? JSON.parse(p.images as string) : [],
    variants: p.variants.map((v: VariantSummary) => ({ id: v.id, name: v.name, sku: v.sku, price: v.price, stock: v.stock })),
    category: p.category ? { id: p.category.id, name: p.category.name, slug: p.category.slug } : null,
  }));

  return NextResponse.json(out);
}
