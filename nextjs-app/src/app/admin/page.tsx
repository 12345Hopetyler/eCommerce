"use client";

import { useEffect, useState } from 'react';

type Product = { id: number; name: string; slug: string; basePrice: number };

export default function AdminPage() {
  const [key, setKey] = useState('');
  const [auth, setAuth] = useState<string | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [newProduct, setNewProduct] = useState({ name: '', slug: '', basePrice: 0 });

  useEffect(() => {
    const k = typeof window !== 'undefined' ? sessionStorage.getItem('adminKey') : null;
    if (k) setAuth(k);
  }, []);

  useEffect(() => {
    if (!auth) return;
    fetch('/api/admin/products', { headers: { 'x-admin-key': auth } }).then((r) => r.json()).then((d) => setProducts(d)).catch(console.error);
    fetch('/api/admin/analytics', { headers: { 'x-admin-key': auth } }).then((r) => r.json()).then((d) => setAnalytics(d)).catch(console.error);
  }, [auth]);

  function login() {
    if (!key) return alert('enter admin key');
    sessionStorage.setItem('adminKey', key);
    setAuth(key);
  }

  async function createProduct() {
    if (!auth) return;
    const resp = await fetch('/api/admin/products', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-admin-key': auth }, body: JSON.stringify(newProduct) });
    const created = await resp.json();
    setProducts((p) => [created, ...p]);
    setNewProduct({ name: '', slug: '', basePrice: 0 });
  }

  async function del(id: number) {
    if (!auth) return;
    await fetch(`/api/admin/products/${id}`, { method: 'DELETE', headers: { 'x-admin-key': auth } });
    setProducts((p) => p.filter((x) => x.id !== id));
  }

  if (!auth) return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-50 p-6">
      <div className="bg-white p-6 rounded shadow w-full max-w-md">
        <h2 className="text-xl font-semibold mb-4">Admin Login</h2>
        <input className="w-full border p-2 rounded mb-2" placeholder="admin key" value={key} onChange={(e) => setKey(e.target.value)} />
        <div className="flex justify-end"><button onClick={login} className="px-4 py-2 bg-black text-white rounded">Login</button></div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-zinc-50 py-12 px-6">
      <main className="mx-auto max-w-6xl bg-white p-6 rounded">
        <h1 className="text-2xl font-semibold mb-4">Admin Dashboard</h1>

        <section className="mb-6">
          <h3 className="font-semibold mb-2">Create product</h3>
          <div className="flex gap-2">
            <input placeholder="name" value={newProduct.name} onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })} className="border p-2 rounded w-1/3" />
            <input placeholder="slug" value={newProduct.slug} onChange={(e) => setNewProduct({ ...newProduct, slug: e.target.value })} className="border p-2 rounded w-1/3" />
            <input placeholder="basePrice (cents)" value={String(newProduct.basePrice)} onChange={(e) => setNewProduct({ ...newProduct, basePrice: Number(e.target.value) })} className="border p-2 rounded w-1/3" />
            <button onClick={createProduct} className="px-3 py-2 bg-black text-white rounded">Create</button>
          </div>
        </section>

        <section>
          <h3 className="font-semibold mb-2">Products</h3>
          <ul className="space-y-2">
            {products.map((p) => (
              <li key={p.id} className="flex justify-between items-center border p-3 rounded">
                <div>
                  <div className="font-semibold">{p.name} <span className="ml-2 text-zinc-500">{p.slug}</span></div>
                  <div className="text-sm text-zinc-500">${(p.basePrice/100).toFixed(2)}</div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => del(p.id)} className="px-3 py-1 border rounded text-sm">Delete</button>
                </div>
              </li>
            ))}
          </ul>
        </section>
        <section className="mt-6">
          <h3 className="font-semibold mb-2">Sales analytics</h3>
          {analytics ? (
            <div className="space-y-2">
              <div>Total sales: ${(analytics.totalSales/100).toFixed(2)}</div>
              <div>Orders: {analytics.ordersCount}</div>
              <div className="text-sm mt-2">Sales by day:</div>
              <ul className="text-xs text-zinc-700">
                {Object.entries(analytics.salesByDay).map(([day, amount]) => (
                  <li key={day}>{day}: ${(amount as number/100).toFixed(2)}</li>
                ))}
              </ul>
            </div>
          ) : (
            <div>Loading analytics…</div>
          )}
        </section>
      </main>
    </div>
  );
}
