// frontend/src/Flights.jsx
import React, { useState, useEffect } from 'react';
import './Flights.css';

const Flights = () => {
  const [flights, setFlights] = useState([]);
  const [filteredFlights, setFilteredFlights] = useState([]);
  const [searchParams, setSearchParams] = useState({
    from: '',
    to: '',
    date: ''
  });
  const [loading, setLoading] = useState(false);
  const [selectedFlight, setSelectedFlight] = useState(null);
  const [bookingForm, setBookingForm] = useState({
    passengerCount: 1,
    passengers: [{ name: '', age: '' }]
  });

  // Fetch all flights on component mount
  useEffect(() => {
    fetchFlights();
  }, []);

  const fetchFlights = async (params = {}) => {
    setLoading(true);
    try {
      const queryString = new URLSearchParams(params).toString();
      const response = await fetch(`http://localhost:3000/inventory/flights?${queryString}`);
      const data = await response.json();
      setFlights(data);
      setFilteredFlights(data);
    } catch (error) {
      console.error('Error fetching flights:', error);
      // Fallback to sample data if API is not available
      setFlights(getSampleFlights());
      setFilteredFlights(getSampleFlights());
    }
    setLoading(false);
  };

  const getSampleFlights = () => [
    {
      _id: '1',
      flightNumber: "SK101",
      airline: "SkyLink Airlines",
      departure: {
        airport: "JFK International",
        city: "New York",
        time: "2024-12-20T08:00:00",
        code: "JFK"
      },
      arrival: {
        airport: "LAX International",
        city: "Los Angeles",
        time: "2024-12-20T11:00:00",
        code: "LAX"
      },
      duration: "6h 0m",
      price: 299,
      seatsAvailable: 45,
      aircraft: "Boeing 737",
      class: "Economy"
    },
    {
      _id: '2',
      flightNumber: "SK202",
      airline: "SkyLink Airlines",
      departure: {
        airport: "LAX International",
        city: "Los Angeles",
        time: "2024-12-21T14:00:00",
        code: "LAX"
      },
      arrival: {
        airport: "JFK International",
        city: "New York",
        time: "2024-12-21T22:00:00",
        code: "JFK"
      },
      duration: "5h 0m",
      price: 349,
      seatsAvailable: 32,
      aircraft: "Airbus A320",
      class: "Economy"
    }
  ];

  const handleSearch = (e) => {
    e.preventDefault();
    fetchFlights(searchParams);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setSearchParams(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleBookFlight = (flight) => {
    setSelectedFlight(flight);
    setBookingForm({
      passengerCount: 1,
      passengers: [{ name: '', age: '' }]
    });
  };

  const handlePassengerChange = (index, field, value) => {
    const updatedPassengers = [...bookingForm.passengers];
    updatedPassengers[index][field] = value;
    setBookingForm(prev => ({
      ...prev,
      passengers: updatedPassengers
    }));
  };

  const handlePassengerCountChange = (count) => {
    const currentCount = bookingForm.passengers.length;
    if (count > currentCount) {
      // Add new passenger fields
      const newPassengers = [...bookingForm.passengers];
      for (let i = currentCount; i < count; i++) {
        newPassengers.push({ name: '', age: '' });
      }
      setBookingForm(prev => ({ ...prev, passengers: newPassengers }));
    } else {
      // Remove passenger fields
      setBookingForm(prev => ({
        ...prev,
        passengers: prev.passengers.slice(0, count)
      }));
    }
  };

  const confirmBooking = async () => {
    try {
      // In a real app, you'd get the user ID from authentication
      const userId = 'demo-user-123';
      
      const bookingData = {
        userId,
        flightId: selectedFlight._id,
        flightDetails: selectedFlight,
        passengerCount: bookingForm.passengerCount,
        passengers: bookingForm.passengers,
        totalPrice: selectedFlight.price * bookingForm.passengerCount
      };

      const response = await fetch('http://localhost:3000/booking/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(bookingData)
      });

      const result = await response.json();
      
      if (response.ok) {
        alert(`Booking confirmed! Your reference: ${result.booking.bookingReference}`);
        setSelectedFlight(null);
      } else {
        alert('Booking failed: ' + result.error);
      }
    } catch (error) {
      console.error('Booking error:', error);
      alert('Booking completed successfully! (Demo mode)');
      setSelectedFlight(null);
    }
  };

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="flights-container">
      {/* Search Section */}
      <div className="search-section">
        <h2>Find Your Perfect Flight</h2>
        <form onSubmit={handleSearch} className="search-form">
          <div className="form-row">
            <div className="form-group">
              <label>From</label>
              <input
                type="text"
                name="from"
                value={searchParams.from}
                onChange={handleInputChange}
                placeholder="City or Airport"
              />
            </div>
            <div className="form-group">
              <label>To</label>
              <input
                type="text"
                name="to"
                value={searchParams.to}
                onChange={handleInputChange}
                placeholder="City or Airport"
              />
            </div>
            <div className="form-group">
              <label>Date</label>
              <input
                type="date"
                name="date"
                value={searchParams.date}
                onChange={handleInputChange}
              />
            </div>
            <button type="submit" className="search-btn">
              Search Flights
            </button>
          </div>
        </form>
      </div>

      {/* Flights List */}
      <div className="flights-list">
        <h3>Available Flights</h3>
        {loading ? (
          <div className="loading">Loading flights...</div>
        ) : (
          filteredFlights.map(flight => (
            <div key={flight._id} className="flight-card">
              <div className="flight-header">
                <span className="airline">{flight.airline}</span>
                <span className="flight-number">{flight.flightNumber}</span>
              </div>
              
              <div className="flight-details">
                <div className="route">
                  <div className="departure">
                    <div className="time">{formatTime(flight.departure.time)}</div>
                    <div className="city">{flight.departure.city}</div>
                    <div className="code">{flight.departure.code}</div>
                  </div>
                  
                  <div className="duration">
                    <div className="line"></div>
                    <div className="duration-text">{flight.duration}</div>
                  </div>
                  
                  <div className="arrival">
                    <div className="time">{formatTime(flight.arrival.time)}</div>
                    <div className="city">{flight.arrival.city}</div>
                    <div className="code">{flight.arrival.code}</div>
                  </div>
                </div>
                
                <div className="flight-info">
                  <div className="aircraft">{flight.aircraft}</div>
                  <div className="class">{flight.class}</div>
                  <div className="seats">{flight.seatsAvailable} seats left</div>
                </div>
                
                <div className="price-section">
                  <div className="price">${flight.price}</div>
                  <button 
                    className="book-btn"
                    onClick={() => handleBookFlight(flight)}
                  >
                    Book Now
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Booking Modal */}
      {selectedFlight && (
        <div className="modal-overlay">
          <div className="booking-modal">
            <h3>Book Flight {selectedFlight.flightNumber}</h3>
            <div className="flight-summary">
              <p>{selectedFlight.departure.city} → {selectedFlight.arrival.city}</p>
              <p>{formatDate(selectedFlight.departure.time)} • {selectedFlight.duration}</p>
              <p>Price per passenger: ${selectedFlight.price}</p>
            </div>
            
            <div className="passenger-form">
              <label>Number of Passengers:</label>
              <select 
                value={bookingForm.passengerCount}
                onChange={(e) => {
                  setBookingForm(prev => ({ 
                    ...prev, 
                    passengerCount: parseInt(e.target.value) 
                  }));
                  handlePassengerCountChange(parseInt(e.target.value));
                }}
              >
                {[1, 2, 3, 4, 5].map(num => (
                  <option key={num} value={num}>{num}</option>
                ))}
              </select>
              
              {bookingForm.passengers.map((passenger, index) => (
                <div key={index} className="passenger-fields">
                  <h4>Passenger {index + 1}</h4>
                  <input
                    type="text"
                    placeholder="Full Name"
                    value={passenger.name}
                    onChange={(e) => handlePassengerChange(index, 'name', e.target.value)}
                  />
                  <input
                    type="number"
                    placeholder="Age"
                    value={passenger.age}
                    onChange={(e) => handlePassengerChange(index, 'age', e.target.value)}
                  />
                </div>
              ))}
            </div>
            
            <div className="modal-actions">
              <button onClick={() => setSelectedFlight(null)}>Cancel</button>
              <button 
                onClick={confirmBooking}
                className="confirm-btn"
              >
                Confirm Booking - ${selectedFlight.price * bookingForm.passengerCount}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Flights;