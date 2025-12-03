"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';

type Variant = { id: number; name?: string | null; price: number; stock: number };
type Product = { id: number; name: string; slug: string; description?: string; basePrice: number; images: string[]; variants: Variant[] };

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetch('/api/products')
      .then((r) => r.json())
      .then(setProducts)
      .catch((e) => console.error(e));
  }, []);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black py-12 px-6">
      <main className="mx-auto max-w-6xl">
        <header className="mb-8 flex items-center justify-between">
          <h1 className="text-3xl font-semibold">My Store</h1>
          <nav className="flex gap-4 items-center">
            <Link href="/cart" className="px-3 py-2 rounded-md border">Cart</Link>
            <Link href="/admin">Admin</Link>
          </nav>
        </header>

        <div className="mb-6 flex gap-4">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products..." className="border p-2 rounded w-full" />
          <button className="px-4 py-2 bg-black text-white rounded" onClick={() => { if (search) { fetch(`/api/products?q=${encodeURIComponent(search)}`).then((r) => r.json()).then(setProducts); } }}>Search</button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((p) => (
            <article key={p.id} className="border rounded p-4 bg-white">
              <div className="h-48 bg-zinc-100 rounded mb-3 flex items-center justify-center">
                <img src={p.images?.[0] || '/placeholder.png'} alt={p.name} className="max-h-full" />
              </div>
              <h2 className="font-semibold text-lg"><Link href={`/products/${p.slug}`}>{p.name}</Link></h2>
              <p className="text-sm text-zinc-600">{p.description}</p>
              <div className="mt-3 flex items-center justify-between">
                <div className="text-lg font-bold">${(p.basePrice / 100).toFixed(2)}</div>
                <Link href={`/products/${p.slug}`} className="px-3 py-1 border rounded">View</Link>
              </div>
            </article>
          ))}
        </div>
      </main>
    </div>
  );
}
