import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

const Flights = () => {
  const [flights, setFlights] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    fetch('/api/inventory/flights')
      .then(response => response.json())
      .then(data => {
        setFlights(data.flights || [])
        setLoading(false)
      })
      .catch(error => {
        console.error('Error fetching flights:', error)
        setLoading(false)
      })
  }, [])

  const handleBookNow = (flight) => {
    // Check if user is logged in
    const isLoggedIn = localStorage.getItem('token')
    
    if (!isLoggedIn) {
      alert('Please login to book a flight!')
      navigate('/login')
      return
    }

    // For demo, create a simple booking
    const bookingData = {
      userId: localStorage.getItem('userId') || 'demo-user',
      flightId: flight.flightNumber,
      passengerName: 'Demo User',
      passengerEmail: 'demo@example.com',
      passengerPhone: '+1234567890',
      seatNumber: '12A',
      totalAmount: flight.pricing.economy
    }

    fetch('/api/booking/book', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(bookingData)
    })
    .then(response => response.json())
    .then(data => {
      console.log('Booking response:', data)
      alert(Booking confirmed! Reference: )
      
      // Process payment
      return fetch('/api/payment/create-payment-intent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: flight.pricing.economy,
          currency: 'usd',
          bookingReference: data.booking?.bookingReference,
          customerEmail: 'demo@example.com'
        })
      })
    })
    .then(response => response.json())
    .then(paymentData => {
      console.log('Payment response:', paymentData)
      alert('Payment processed successfully! Booking complete.')
    })
    .catch(error => {
      console.error('Booking error:', error)
      alert('Booking failed. Please try again.')
    })
  }

  const formatTime = (timeString) => {
    return new Date(timeString).toLocaleString()
  }

  if (loading) {
    return (
      <div className="container mt-4">
        <div className="text-center">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="container mt-4">
      <h2>Available Flights</h2>
      
      {flights.length === 0 ? (
        <div className="alert alert-info">No flights available at the moment.</div>
      ) : (
        <div className="row">
          {flights.map(flight => (
            <div key={flight._id} className="col-md-6 mb-4">
              <div className="card flight-card h-100">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <h5 className="card-title">{flight.flightNumber}</h5>
                    <span className="badge bg-success">{flight.status}</span>
                  </div>
                  
                  <div className="row mb-3">
                    <div className="col">
                      <strong>{flight.departure.airport}</strong>
                      <br />
                      <small className="text-muted">
                        {formatTime(flight.departure.time)}
                      </small>
                    </div>
                    <div className="col text-center">
                      <i className="fas fa-plane text-muted"></i>
                      <br />
                      <small>{flight.duration}</small>
                    </div>
                    <div className="col text-end">
                      <strong>{flight.arrival.airport}</strong>
                      <br />
                      <small className="text-muted">
                        {formatTime(flight.arrival.time)}
                      </small>
                    </div>
                  </div>

                  <div className="row text-center mb-3">
                    <div className="col">
                      <small className="text-muted">Aircraft</small>
                      <br />
                      <strong>{flight.aircraft}</strong>
                    </div>
                    <div className="col">
                      <small className="text-muted">Available Seats</small>
                      <br />
                      <strong>{flight.availableSeats}</strong>
                    </div>
                    <div className="col">
                      <small className="text-muted">Airline</small>
                      <br />
                      <strong>{flight.airline}</strong>
                    </div>
                  </div>

                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <strong className="text-primary"></strong>
                      <small className="text-muted ms-2">Economy</small>
                    </div>
                    <button 
                      className="btn btn-primary btn-sm"
                      onClick={() => handleBookNow(flight)}
                    >
                      Book Now
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Flights
