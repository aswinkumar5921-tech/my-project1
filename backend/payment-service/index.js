const express = require('express');
const cors = require('cors');
const Stripe = require('stripe');

const app = express();
app.use(cors());
app.use(express.json());

const stripe = new Stripe('sk_test_your_stripe_secret_key_here'); // Use your Stripe test key

// Create payment intent
app.post('/payments/create-intent', async (req, res) => {
  try {
    const { amount, currency = 'usd', bookingId } = req.body;
    
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // Convert to cents
      currency,
      metadata: { bookingId },
      automatic_payment_methods: {
        enabled: true,
      },
    });
    
    res.json({
      success: true,
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id
    });
  } catch (error) {
    console.error('Payment error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Payment processing failed' 
    });
  }
});

// Confirm payment
app.post('/payments/confirm', async (req, res) => {
  try {
    const { paymentIntentId, bookingId } = req.body;
    
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
    
    if (paymentIntent.status === 'succeeded') {
      // Here you would update your booking status in the database
      res.json({
        success: true,
        message: 'Payment confirmed successfully',
        paymentIntent
      });
    } else {
      res.status(400).json({
        success: false,
        error: 'Payment not completed'
      });
    }
  } catch (error) {
    console.error('Payment confirmation error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Payment confirmation failed' 
    });
  }
});

// Mock payment for demo (without Stripe)
app.post('/payments/mock-payment', (req, res) => {
  const { amount, bookingId, paymentMethod } = req.body;
  
  // Simulate payment processing
  setTimeout(() => {
    res.json({
      success: true,
      message: 'Payment processed successfully',
      transactionId: `TXN${Date.now()}`,
      amount,
      bookingId,
      timestamp: new Date()
    });
  }, 2000);
});

const PORT = process.env.PORT || 3004;
app.listen(PORT, () => {
  console.log(`Payment service running on port ${PORT}`);
});