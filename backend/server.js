const express = require('express');
const cors = require('cors');
const axios = require('axios');

const app = express();
const PORT = process.env.PORT || 3000;

// IMPORTANT: In production this must be the deployed Product Service URL
const PRODUCT_SERVICE_URL =
  process.env.PRODUCT_SERVICE_URL || 'http://localhost:3001';

app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => res.status(200).send('OK'));

// Fetch available products by calling System B (proxy endpoint — so the frontend can display them)
app.get('/api/products', async (req, res) => {
  try {
    const response = await axios.get(`${PRODUCT_SERVICE_URL}/api/products`);
    res.json(response.data);
  } catch (error) {
    console.error('Error calling Product Service:', error.message);
    res.status(502).json({ error: 'Product Service unavailable' });
  }
});

// Create an order — this CALLS SYSTEM B
app.post('/api/orders', async (req, res) => {
  const { productId, quantity } = req.body;

  if (!productId || !quantity) {
    return res.status(400).json({ error: 'productId and quantity are required' });
  }

  try {
    // 🔥 API-to-API communication
    const response = await axios.get(
      `${PRODUCT_SERVICE_URL}/api/products/${productId}`
    );
    const product = response.data;
    const total = product.price * quantity;

    res.json({
      message: 'Order created successfully',
      order: {
        productId: product.id,
        productName: product.name,
        unitPrice: product.price,
        quantity,
        totalPrice: total
      }
    });
  } catch (error) {
    console.error('Error calling Product Service:', error.message);
    res.status(502).json({
      error: 'Failed to create order: product service unreachable or product invalid'
    });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Order Service running on port ${PORT}`);
  console.log(`Will call Product Service at: ${PRODUCT_SERVICE_URL}`);
});