import { useEffect, useState } from 'react';

function App() {
  const [products, setProducts] = useState([]);
  const [selectedId, setSelectedId] = useState(1);
  const [quantity, setQuantity] = useState(1);
  const [orderResult, setOrderResult] = useState(null);
  const [error, setError] = useState(null);

  const API_URL = import.meta.env.VITE_API_URL || '';

  // Load products (from Order Service, which proxies to Product Service)
  useEffect(() => {
    fetch(`${API_URL}/api/products`)
      .then(res => res.json())
      .then(setProducts)
      .catch(err => setError('Could not load products: ' + err.message));
  }, [API_URL]);

  const placeOrder = async () => {
    setError(null);
    setOrderResult(null);
    try {
      const res = await fetch(`${API_URL}/api/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: Number(selectedId), quantity: Number(quantity) })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Order failed');
      setOrderResult(data);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial' }}>
      <h1>📦 Order Service</h1>
      <p>This is <strong>System A</strong>. It calls System B when you place an order.</p>

      <h2>Place an Order</h2>
      <div style={{ marginBottom: '10px' }}>
        <label>
          Product:{' '}
          <select value={selectedId} onChange={e => setSelectedId(e.target.value)}>
            {products.map(p => (
              <option key={p.id} value={p.id}>
                {p.name} (${p.price})
              </option>
            ))}
          </select>
        </label>
      </div>
      <div style={{ marginBottom: '10px' }}>
        <label>
          Quantity:{' '}
          <input
            type="number"
            min="1"
            value={quantity}
            onChange={e => setQuantity(e.target.value)}
          />
        </label>
      </div>
      <button onClick={placeOrder}>Place Order</button>

      {error && <p style={{ color: 'red' }}>Error: {error}</p>}

      {orderResult && (
        <div style={{ marginTop: '20px', padding: '10px', border: '1px solid green', background: '#eaffea' }}>
          <h3>✅ {orderResult.message}</h3>
          <ul>
            <li>Product: {orderResult.order.productName}</li>
            <li>Unit Price: ${orderResult.order.unitPrice}</li>
            <li>Quantity: {orderResult.order.quantity}</li>
            <li><strong>Total: ${orderResult.order.totalPrice}</strong></li>
          </ul>
        </div>
      )}
    </div>
  );
}

export default App;