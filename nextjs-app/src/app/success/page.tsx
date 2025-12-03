"use client";

import { useEffect, useState } from 'react';

export default function SuccessPage() {
  const [order, setOrder] = useState<any | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const session = params.get('session_id');
    if (!session) return;

    fetch(`/api/orders?sessionId=${session}`).then((r) => r.json()).then(setOrder).catch(console.error);
  }, []);

  return (
    <div className="min-h-screen bg-zinc-50 py-12 px-6">
      <main className="mx-auto max-w-4xl bg-white p-6 rounded">
        <h1 className="text-2xl font-semibold mb-4">Order Confirmation</h1>

        {order ? (
          <div>
            <div className="mb-4">Thank you — your order #{order.id} is {order.status}.</div>
            <div>Total: ${(order.total/100).toFixed(2)}</div>
          </div>
        ) : (
          <div>Looking up your order — this may take a second.</div>
        )}
      </main>
    </div>
  );
}
