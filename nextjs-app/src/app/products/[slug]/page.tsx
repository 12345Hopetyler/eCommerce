"use client";

import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';

type Variant = { id: number; name?: string | null; price: number; stock: number };
type Product = { id: number; name: string; slug: string; description?: string; basePrice: number; images: string[]; variants: Variant[] };

export default function ProductPage() {
  const params = useSearchParams();
  const router = useRouter();
  const slug = params?.get('slug') || (typeof window !== 'undefined' ? window.location.pathname.split('/').pop() : '');

  const [product, setProduct] = useState<Product | null>(null);
  const [selectedVariantId, setSelectedVariantId] = useState<number | null>(null);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (!slug) return;
    fetch(`/api/products/${slug}`).then((r) => r.json()).then(setProduct).catch(console.error);
  }, [slug]);

  useEffect(() => {
    if (product && product.variants.length > 0) setSelectedVariantId(product.variants[0].id);
  }, [product]);

  function getSessionId() {
    let sid = typeof window !== 'undefined' ? localStorage.getItem('sid') : null;
    if (!sid && typeof window !== 'undefined') {
      sid = Math.random().toString(36).slice(2, 10);
      localStorage.setItem('sid', sid);
    }
    return sid;
  }

  async function addToCart() {
    const sid = getSessionId();
    await fetch('/api/cart', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId: sid, productId: product?.id, variantId: selectedVariantId, quantity: qty }),
    });
    router.push('/cart');
  }

  if (!product) return <div className="p-8">Loading...</div>;

  return (
    <div className="min-h-screen py-12 px-6 bg-zinc-50 dark:bg-black">
      <main className="mx-auto max-w-4xl bg-white p-6 rounded">
        <div className="flex gap-6">
          <div className="w-1/2">
            <img src={product.images?.[0] || '/placeholder.png'} alt={product.name} />
          </div>
          <div className="w-1/2">
            <h1 className="text-2xl font-bold">{product.name}</h1>
            <p className="mt-2 text-sm text-zinc-600">{product.description}</p>
            <div className="mt-4 text-xl font-semibold">${(product.basePrice / 100).toFixed(2)}</div>

            <div className="mt-4">
              <label className="block text-sm font-medium">Variant</label>
              <select value={selectedVariantId ?? undefined} onChange={(e) => setSelectedVariantId(Number(e.target.value))} className="mt-1 border p-2 rounded w-full">
                {product.variants.map((v) => (
                  <option key={v.id} value={v.id}>{v.name ?? `Variant ${v.id}`} — ${(v.price / 100).toFixed(2)} — stock: {v.stock}</option>
                ))}
              </select>
            </div>

            <div className="mt-4 flex gap-2 items-center">
              <label className="text-sm">Qty</label>
              <input type="number" value={qty} onChange={(e) => setQty(Number(e.target.value))} min={1} className="border p-1 w-24 rounded" />
            </div>

            <div className="mt-6 flex gap-3">
              <button onClick={addToCart} className="px-4 py-2 bg-black text-white rounded">Add to cart</button>
              <button onClick={() => router.push('/cart')} className="px-4 py-2 border rounded">View cart</button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
