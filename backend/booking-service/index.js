const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');

const app = express();
app.use(cors());
app.use(express.json());

let bookings = [];
let seats = generateSeatMap();

// Create new booking
app.post('/bookings', (req, res) => {
  try {
    const { flightId, passengers, contactInfo, seatClass, totalAmount } = req.body;
    
    const booking = {
      id: uuidv4(),
      flightId,
      passengers,
      contactInfo,
      seatClass,
      totalAmount,
      status: 'confirmed',
      bookingDate: new Date(),
      pnr: generatePNR(),
      seatAssignments: assignSeats(passengers.length, seatClass)
    };
    
    bookings.push(booking);
    
    res.status(201).json({
      success: true,
      booking,
      message: 'Booking confirmed successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Booking failed' });
  }
});

// Get user bookings
app.get('/bookings/user/:userId', (req, res) => {
  const userBookings = bookings.filter(booking => 
    booking.contactInfo.email === req.params.userId
  );
  
  res.json({
    success: true,
    bookings: userBookings
  });
});

// Get booking by PNR
app.get('/bookings/pnr/:pnr', (req, res) => {
  const booking = bookings.find(b => b.pnr === req.params.pnr);
  if (!booking) {
    return res.status(404).json({ success: false, error: 'Booking not found' });
  }
  
  res.json({
    success: true,
    booking
  });
});

// Cancel booking
app.put('/bookings/:id/cancel', (req, res) => {
  const booking = bookings.find(b => b.id === req.params.id);
  if (!booking) {
    return res.status(404).json({ success: false, error: 'Booking not found' });
  }
  
  booking.status = 'cancelled';
  booking.cancelledAt = new Date();
  
  res.json({
    success: true,
    message: 'Booking cancelled successfully',
    booking
  });
});

// Helper functions
function generatePNR() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let pnr = '';
  for (let i = 0; i < 6; i++) {
    pnr += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return pnr;
}

function generateSeatMap() {
  const rows = 30;
  const seatsPerRow = 6;
  const seatMap = [];
  
  for (let row = 1; row <= rows; row++) {
    const seatLetters = ['A', 'B', 'C', 'D', 'E', 'F'];
    for (let seat = 0; seat < seatsPerRow; seat++) {
      seatMap.push({
        id: `${row}${seatLetters[seat]}`,
        row,
        letter: seatLetters[seat],
        class: row <= 5 ? 'first' : row <= 10 ? 'business' : 'economy',
        available: Math.random() > 0.3 // 70% available
      });
    }
  }
  return seatMap;
}

function assignSeats(passengerCount, seatClass) {
  const availableSeats = seats.filter(seat => 
    seat.class === seatClass && seat.available
  ).slice(0, passengerCount);
  
  availableSeats.forEach(seat => {
    seat.available = false;
  });
  
  return availableSeats.map(seat => seat.id);
}

const PORT = process.env.PORT || 3003;
app.listen(PORT, () => {
  console.log(`Booking service running on port ${PORT}`);
});