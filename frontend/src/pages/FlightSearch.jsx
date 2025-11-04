import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, MapPin, Users } from 'lucide-react';

const FlightSearch = () => {
  const navigate = useNavigate();
  const [searchData, setSearchData] = useState({
    departure: '',
    arrival: '',
    date: '',
    passengers: 1,
    tripType: 'one-way'
  });

  const popularDestinations = [
    { code: 'JFK', name: 'New York (JFK)' },
    { code: 'LAX', name: 'Los Angeles (LAX)' },
    { code: 'LHR', name: 'London (LHR)' },
    { code: 'DXB', name: 'Dubai (DXB)' },
    { code: 'SIN', name: 'Singapore (SIN)' },
    { code: 'CDG', name: 'Paris (CDG)' }
  ];

  const handleSearch = (e) => {
    e.preventDefault();
    const queryParams = new URLSearchParams(searchData).toString();
    navigate(`/results?${queryParams}`);
  };

  return (
    <div className="min-h-screen pt-20">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-xl p-8">
          <h1 className="text-3xl font-bold text-center mb-8">Find Your Flight</h1>
          
          <form onSubmit={handleSearch} className="space-y-6">
            {/* Trip Type */}
            <div className="flex gap-4">
              {['one-way', 'round-trip'].map(type => (
                <label key={type} className="flex items-center">
                  <input
                    type="radio"
                    name="tripType"
                    value={type}
                    checked={searchData.tripType === type}
                    onChange={(e) => setSearchData({...searchData, tripType: e.target.value})}
                    className="mr-2"
                  />
                  {type === 'one-way' ? 'One Way' : 'Round Trip'}
                </label>
              ))}
            </div>

            {/* Airport Selection */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <MapPin className="w-4 h-4 inline mr-1" />
                  From
                </label>
                <select
                  value={searchData.departure}
                  onChange={(e) => setSearchData({...searchData, departure: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                >
                  <option value="">Select departure</option>
                  {popularDestinations.map(dest => (
                    <option key={dest.code} value={dest.code}>
                      {dest.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <MapPin className="w-4 h-4 inline mr-1" />
                  To
                </label>
                <select
                  value={searchData.arrival}
                  onChange={(e) => setSearchData({...searchData, arrival: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                >
                  <option value="">Select destination</option>
                  {popularDestinations.map(dest => (
                    <option key={dest.code} value={dest.code}>
                      {dest.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Date and Passengers */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Calendar className="w-4 h-4 inline mr-1" />
                  Departure Date
                </label>
                <input
                  type="date"
                  value={searchData.date}
                  onChange={(e) => setSearchData({...searchData, date: e.target.value})}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Users className="w-4 h-4 inline mr-1" />
                  Passengers
                </label>
                <select
                  value={searchData.passengers}
                  onChange={(e) => setSearchData({...searchData, passengers: parseInt(e.target.value)})}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  {[1, 2, 3, 4, 5, 6].map(num => (
                    <option key={num} value={num}>
                      {num} {num === 1 ? 'Passenger' : 'Passengers'}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Search Button */}
            <button
              type="submit"
              className="w-full bg-blue-600 text-white py-4 rounded-lg font-semibold text-lg hover:bg-blue-700 transition duration-300"
            >
              Search Flights
            </button>
          </form>

          {/* Quick Search Suggestions */}
          <div className="mt-12">
            <h3 className="text-xl font-semibold mb-6">Popular Routes</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {[
                { from: 'JFK', to: 'LAX', price: '$299' },
                { from: 'LHR', to: 'DXB', price: '$459' },
                { from: 'LAX', to: 'SIN', price: '$799' }
              ].map((route, index) => (
                <div
                  key={index}
                  className="border border-gray-200 rounded-lg p-4 hover:border-blue-500 hover:shadow-md transition duration-300 cursor-pointer"
                  onClick={() => {
                    setSearchData({
                      ...searchData,
                      departure: route.from,
                      arrival: route.to
                    });
                  }}
                >
                  <div className="flex justify-between items-center">
                    <span className="font-semibold">{route.from} → {route.to}</span>
                    <span className="text-green-600 font-bold">{route.price}</span>
                  </div>
                  <div className="text-sm text-gray-500 mt-1">Starting from</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FlightSearch;