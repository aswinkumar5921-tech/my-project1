const express = require('express');
const cors = require('cors');
const axios = require('axios');

const app = express();
app.use(cors());
app.use(express.json());

// Mock database for flights
let flights = [];

// Get real flight data from AviationStack API or mock data
app.get('/flights/search', async (req, res) => {
  try {
    const { departure, arrival, date } = req.query;
    
    // For demo, we'll use mock data but structure it for real API integration
    const mockFlights = generateMockFlights(departure, arrival, date);
    
    res.json({
      success: true,
      flights: mockFlights,
      count: mockFlights.length
    });
  } catch (error) {
    console.error('Flight search error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to search flights',
      flights: generateMockFlights(req.query.departure, req.query.arrival, req.query.date)
    });
  }
});

// Get flight by ID
app.get('/flights/:id', (req, res) => {
  const flight = flights.find(f => f.id === req.params.id);
  if (!flight) {
    return res.status(404).json({ error: 'Flight not found' });
  }
  res.json(flight);
});

// Generate mock flight data (replace with real API data)
function generateMockFlights(departure, arrival, date) {
  const airlines = ['American Airlines', 'Delta Air Lines', 'United Airlines', 'Emirates', 'British Airways'];
  const aircrafts = ['Boeing 737', 'Airbus A320', 'Boeing 787', 'Airbus A350'];
  
  return Array.from({ length: 8 }, (_, i) => {
    const basePrice = Math.floor(Math.random() * 300) + 100;
    const departureTime = new Date(date);
    departureTime.setHours(6 + i * 2);
    
    const arrivalTime = new Date(departureTime);
    arrivalTime.setHours(departureTime.getHours() + Math.floor(Math.random() * 4) + 2);
    
    return {
      id: `FL${1000 + i}`,
      flightNumber: `SK${800 + i}`,
      airline: airlines[i % airlines.length],
      aircraft: aircrafts[i % aircrafts.length],
      departure: {
        airport: departure,
        iata: departure,
        time: departureTime.toISOString()
      },
      arrival: {
        airport: arrival,
        iata: arrival,
        time: arrivalTime.toISOString()
      },
      duration: Math.floor((arrivalTime - departureTime) / (1000 * 60)),
      price: {
        economy: basePrice,
        business: basePrice * 2.5,
        first: basePrice * 4
      },
      seats: {
        available: Math.floor(Math.random() * 50) + 10,
        total: 180
      },
      status: 'Scheduled'
    };
  });
}

const PORT = process.env.PORT || 3002;
app.listen(PORT, () => {
  console.log(`Inventory service running on port ${PORT}`);
  // Initialize with some flights
  flights = generateMockFlights('JFK', 'LAX', new Date().toISOString().split('T')[0]);
});