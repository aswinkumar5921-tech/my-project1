const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const QRCode = require('qrcode');

const app = express();
app.use(cors());
app.use(express.json());

let checkIns = [];
let boardingPasses = [];

// Check in for flight
app.post('/checkin', async (req, res) => {
  try {
    const { pnr, passengerName, flightId, seatPreference } = req.body;
    
    const checkIn = {
      id: uuidv4(),
      pnr,
      passengerName,
      flightId,
      seat: assignSeat(seatPreference),
      checkInTime: new Date(),
      status: 'checked-in',
      gate: `G${Math.floor(Math.random() * 30) + 1}`,
      boardingTime: new Date(Date.now() + 2 * 60 * 60 * 1000) // 2 hours from now
    };
    
    checkIns.push(checkIn);
    
    // Generate boarding pass
    const boardingPass = await generateBoardingPass(checkIn);
    boardingPasses.push(boardingPass);
    
    res.json({
      success: true,
      checkIn,
      boardingPass,
      message: 'Check-in successful'
    });
  } catch (error) {
    console.error('Check-in error:', error);
    res.status(500).json({ success: false, error: 'Check-in failed' });
  }
});

// Get check-in status
app.get('/checkin/:pnr', (req, res) => {
  const checkIn = checkIns.find(c => c.pnr === req.params.pnr);
  if (!checkIn) {
    return res.status(404).json({ success: false, error: 'Check-in not found' });
  }
  
  res.json({
    success: true,
    checkIn
  });
});

// Generate boarding pass
async function generateBoardingPass(checkIn) {
  const boardingPassData = {
    passengerName: checkIn.passengerName,
    pnr: checkIn.pnr,
    flightId: checkIn.flightId,
    seat: checkIn.seat,
    gate: checkIn.gate,
    boardingTime: checkIn.boardingTime,
    barcode: `BP${Date.now()}`
  };
  
  // Generate QR code
  try {
    const qrCodeData = await QRCode.toDataURL(JSON.stringify(boardingPassData));
    boardingPassData.qrCode = qrCodeData;
  } catch (error) {
    console.error('QR code generation error:', error);
  }
  
  return boardingPassData;
}

// Assign seat
function assignSeat(preference) {
  const seats = {
    window: ['A', 'F'],
    aisle: ['C', 'D'],
    middle: ['B', 'E']
  };
  
  const preferredLetters = seats[preference] || ['A', 'B', 'C', 'D', 'E', 'F'];
  const row = Math.floor(Math.random() * 30) + 1;
  const letter = preferredLetters[Math.floor(Math.random() * preferredLetters.length)];
  
  return `${row}${letter}`;
}

const PORT = process.env.PORT || 3005;
app.listen(PORT, () => {
  console.log(`Check-in service running on port ${PORT}`);
});