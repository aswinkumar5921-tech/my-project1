const express = require('express');
const cors = require('cors');
const { createProxyMiddleware } = require('http-proxy-middleware');

const app = express();
app.use(cors());
app.use(express.json());

// Routes configuration
app.use('/auth', createProxyMiddleware({ 
  target: 'http://localhost:3001', 
  changeOrigin: true 
}));

app.use('/flights', createProxyMiddleware({ 
  target: 'http://localhost:3002', 
  changeOrigin: true 
}));

app.use('/bookings', createProxyMiddleware({ 
  target: 'http://localhost:3003', 
  changeOrigin: true 
}));

app.use('/payments', createProxyMiddleware({ 
  target: 'http://localhost:3004', 
  changeOrigin: true 
}));

app.use('/checkin', createProxyMiddleware({ 
  target: 'http://localhost:3005', 
  changeOrigin: true 
}));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`API Gateway running on port ${PORT}`);
});