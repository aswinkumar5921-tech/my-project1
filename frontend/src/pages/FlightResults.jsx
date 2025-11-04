import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Clock, Plane, Shield, CheckCircle } from 'lucide-react';
import axios from 'axios';

const FlightResults = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [flights, setFlights] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedClass, setSelectedClass] = useState('economy');

  const searchParams = new URLSearchParams(location.search);
  const departure = searchParams.get('departure');
  const arrival = searchParams.get('arrival');
  const date = searchParams.get('date');
  const passengers = searchParams.get('passengers');

  useEffect(() => {
    fetchFlights();
  }, [location.search]);

  const fetchFlights = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/flights/search`, {
        params: { departure, arrival, date }
      });
      setFlights(response.data.flights || []);
    } catch (error) {
      console.error('Error fetching flights:', error);
      // Fallback to mock data
      setFlights(generateMockFlights());
    } finally {
      setLoading(false);
    }
  };

  const generateMockFlights = () => {
    // ... (same mock data generation as backend)
    return Array.from({ length: 6 }, (_, i) => ({
      id: `FL${1000 + i}`,
      flightNumber: `SK${800 + i}`,
      airline: ['American Airlines', 'Delta Air Lines', 'United Airlines'][i % 3],
      aircraft: ['Boeing 737', 'Airbus A320'][i % 2],
      departure: { airport: departure, time: new Date(date + 'T' + (6 + i * 2) + ':00:00').toISOString() },
      arrival: { airport: arrival, time: new Date(date + 'T' + (8 + i * 2) + ':00:00').toISOString() },
      duration: 120 + i * 30,
      price: { economy: 199 + i * 50, business: 499 + i * 50, first: 799 + i * 50 },
      seats: { available: 20 - i * 2, total: 180 }
    }));
  };

  const formatTime = (isoString) => {
    return new Date(isoString).toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const formatDuration = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  const handleBook = (flight) => {
    navigate('/booking', { 
      state: { 
        flight,
        passengers: parseInt(passengers),
        class: selectedClass
      }
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Searching for flights...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20 bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Search Summary */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <h1 className="text-2xl font-bold mb-4">Flights from {departure} to {arrival}</h1>
          <div className="flex flex-wrap gap-4 text-sm text-gray-600">
            <div>Date: {new Date(date).toLocaleDateString()}</div>
            <div>Passengers: {passengers}</div>
            <div>{flights.length} flights found</div>
          </div>
        </div>

        {/* Class Selection */}
        <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
          <div className="flex gap-4">
            {[
              { id: 'economy', name: 'Economy', emoji: '💺' },
              { id: 'business', name: 'Business', emoji: '🛋️' },
              { id: 'first', name: 'First Class', emoji: '🌟' }
            ].map(cls => (
              <button
                key={cls.id}
                onClick={() => setSelectedClass(cls.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition duration-300 ${
                  selectedClass === cls.id
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-gray-700 border-gray-300 hover:border-blue-500'
                }`}
              >
                <span>{cls.emoji}</span>
                <span>{cls.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Flight Results */}
        <div className="space-y-4">
          {flights.map((flight) => (
            <div key={flight.id} className="bg-white rounded-xl shadow-sm hover:shadow-md transition duration-300">
              <div className="p-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  {/* Flight Info */}
                  <div className="flex-1">
                    <div className="flex items-center gap-4 mb-3">
                      <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                        <Plane className="w-6 h-6 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg">{flight.airline}</h3>
                        <p className="text-gray-600 text-sm">{flight.flightNumber} • {flight.aircraft}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-6">
                      <div className="text-center">
                        <div className="text-2xl font-bold">{formatTime(flight.departure.time)}</div>
                        <div className="text-sm text-gray-600">{flight.departure.airport}</div>
                      </div>

                      <div className="flex-1 text-center">
                        <div className="text-sm text-gray-500 mb-1">
                          {formatDuration(flight.duration)}
                        </div>
                        <div className="h-px bg-gray-300 relative">
                          <div className="absolute inset-0 flex items-center justify-center">
                            <Plane className="w-4 h-4 text-blue-600 transform rotate-45" />
                          </div>
                        </div>
                        <div className="text-xs text-gray-500 mt-1">Direct</div>
                      </div>

                      <div className="text-center">
                        <div className="text-2xl font-bold">{formatTime(flight.arrival.time)}</div>
                        <div className="text-sm text-gray-600">{flight.arrival.airport}</div>
                      </div>
                    </div>
                  </div>

                  {/* Price and Book */}
                  <div className="lg:text-right">
                    <div className="mb-2">
                      <div className="text-3xl font-bold text-green-600">
                        ${flight.price[selectedClass]}
                      </div>
                      <div className="text-sm text-gray-600">per passenger</div>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-gray-600 mb-3">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span>{flight.seats.available} seats left</span>
                    </div>

                    <button
                      onClick={() => handleBook(flight)}
                      className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition duration-300 w-full lg:w-auto"
                    >
                      Select Flight
                    </button>
                  </div>
                </div>

                {/* Additional Info */}
                <div className="flex flex-wrap gap-4 mt-4 pt-4 border-t border-gray-100 text-sm">
                  <div className="flex items-center gap-1">
                    <Shield className="w-4 h-4 text-green-500" />
                    <span>Free cancellation</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="w-4 h-4 text-blue-500" />
                    <span>On-time performance: 95%</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {flights.length === 0 && (
          <div className="text-center py-12">
            <Plane className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-600 mb-2">No flights found</h3>
            <p className="text-gray-500">Try adjusting your search criteria</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default FlightResults;