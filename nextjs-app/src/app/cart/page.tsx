"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';

type CartItem = { id: number; product: { id: number; name: string; basePrice: number }; quantity: number };
type Cart = { id: number; sessionId: string; items: CartItem[] };

export default function CartPage() {
  const [cart, setCart] = useState<Cart | null>(null);

  function getSessionId() {
    let sid = typeof window !== 'undefined' ? localStorage.getItem('sid') : null;
    if (!sid && typeof window !== 'undefined') {
      sid = Math.random().toString(36).slice(2, 10);
      localStorage.setItem('sid', sid);
    }
    return sid as string;
  }

  useEffect(() => {
    const sid = getSessionId();
    fetch(`/api/cart?sessionId=${sid}`).then((r) => r.json()).then(setCart).catch(console.error);
  }, []);

  if (!cart) return <div className="p-6">Loading cart...</div>;

  const total = cart.items.reduce((acc, it) => acc + it.quantity * it.product.basePrice, 0);

  async function checkout() {
    if (!cart) return;
    const resp = await fetch('/api/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sessionId: cart.sessionId }) });
    const json = await resp.json();
    if (json.checkoutUrl) {
      window.location.href = json.checkoutUrl;
    } else {
      alert('Order created! Order id: ' + json.orderId);
      // navigate to simple success page or order dashboard
    }
  }

  return (
    <div className="min-h-screen bg-zinc-50 py-12 px-6">
      <main className="mx-auto max-w-4xl bg-white p-6 rounded">
        <h1 className="text-2xl font-semibold mb-4">Shopping cart</h1>
        {cart.items.length === 0 ? (
          <div>Your cart is empty — <Link href="/">continue shopping</Link></div>
        ) : (
          <div>
            <ul className="space-y-3">
              {cart.items.map((it) => (
                <li key={it.id} className="flex justify-between items-center border p-3 rounded">
                  <div>
                    <div className="font-semibold">{it.product.name}</div>
                    <div className="text-sm text-zinc-500">Qty: {it.quantity}</div>
                  </div>
                  <div className="font-bold">${(it.product.basePrice * it.quantity / 100).toFixed(2)}</div>
                </li>
              ))}
            </ul>

            <div className="mt-4 flex justify-between items-center">
              <div className="text-lg font-semibold">Total: ${(total/100).toFixed(2)}</div>
              <div className="flex gap-3">
                <button onClick={checkout} className="px-4 py-2 bg-green-600 text-white rounded">Checkout</button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
