import React, { useState } from 'react';
import { QrCode, User, Plane, MapPin, Calendar } from 'lucide-react';
import axios from 'axios';

const CheckIn = () => {
  const [pnr, setPnr] = useState('');
  const [passengerName, setPassengerName] = useState('');
  const [checkInData, setCheckInData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [seatPreference, setSeatPreference] = useState('window');

  const handleCheckIn = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Mock check-in API call
      const response = await axios.post('/api/checkin', {
        pnr,
        passengerName,
        flightId: `FL${Math.floor(1000 + Math.random() * 9000)}`,
        seatPreference
      });

      setCheckInData(response.data.checkIn);
    } catch (error) {
      console.error('Check-in error:', error);
      // Fallback to mock data
      setCheckInData({
        pnr,
        passengerName,
        flightId: `FL${Math.floor(1000 + Math.random() * 9000)}`,
        seat: `${Math.floor(Math.random() * 30) + 1}${['A', 'B', 'C', 'D', 'E', 'F'][Math.floor(Math.random() * 6)]}`,
        gate: `G${Math.floor(Math.random() * 30) + 1}`,
        boardingTime: new Date(Date.now() + 2 * 60 * 60 * 1000),
        status: 'checked-in'
      });
    } finally {
      setLoading(false);
    }
  };

  const generateMockBoardingPass = () => {
    return {
      passengerName: checkInData.passengerName,
      pnr: checkInData.pnr,
      flightId: checkInData.flightId,
      seat: checkInData.seat,
      gate: checkInData.gate,
      boardingTime: checkInData.boardingTime,
      barcode: `BP${Date.now()}`
    };
  };

  return (
    <div className="min-h-screen pt-20 bg-gradient-to-br from-blue-50 to-green-50">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold text-center mb-2">Online Check-In</h1>
          <p className="text-gray-600 text-center mb-8">
            Check in for your flight and get your boarding pass
          </p>

          {!checkInData ? (
            /* Check-in Form */
            <div className="bg-white rounded-2xl shadow-xl p-8">
              <form onSubmit={handleCheckIn} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Booking Reference (PNR)
                  </label>
                  <input
                    type="text"
                    value={pnr}
                    onChange={(e) => setPnr(e.target.value.toUpperCase())}
                    placeholder="Enter your 6-character PNR"
                    className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-lg font-mono uppercase"
                    required
                    maxLength={6}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Passenger Last Name
                  </label>
                  <input
                    type="text"
                    value={passengerName}
                    onChange={(e) => setPassengerName(e.target.value)}
                    placeholder="As it appears on your booking"
                    className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-lg"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Seat Preference
                  </label>
                  <div className="grid grid-cols-3 gap-4">
                    {[
                      { id: 'window', name: 'Window', emoji: '🪟' },
                      { id: 'aisle', name: 'Aisle', emoji: '🚶' },
                      { id: 'middle', name: 'Middle', emoji: '🔄' }
                    ].map(pref => (
                      <button
                        key={pref.id}
                        type="button"
                        onClick={() => setSeatPreference(pref.id)}
                        className={`p-4 border rounded-lg text-center transition duration-300 ${
                          seatPreference === pref.id
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-300 hover:border-blue-300'
                        }`}
                      >
                        <div className="text-2xl mb-2">{pref.emoji}</div>
                        <div className="font-medium">{pref.name}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-green-600 text-white py-4 rounded-lg font-semibold text-lg hover:bg-green-700 transition duration-300 disabled:opacity-50"
                >
                  {loading ? 'Checking In...' : 'Check In Now'}
                </button>
              </form>

              {/* Help Section */}
              <div className="mt-8 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <h3 className="font-semibold text-blue-800 mb-2">Need Help?</h3>
                <ul className="text-sm text-blue-700 space-y-1">
                  <li>• Find your PNR in your booking confirmation email</li>
                  <li>• Check-in available 24 hours to 1 hour before departure</li>
                  <li>• Have your travel documents ready</li>
                </ul>
              </div>
            </div>
          ) : (
            /* Boarding Pass */
            <div className="space-y-6">
              {/* Success Message */}
              <div className="bg-green-50 border border-green-200 rounded-xl p-6 text-center">
                <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-green-800 mb-2">Check-in Successful!</h2>
                <p className="text-green-600">
                  Your boarding pass is ready. You can save it or print it for your flight.
                </p>
              </div>

              {/* Boarding Pass */}
              <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
                {/* Airline Header */}
                <div className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white p-6">
                  <div className="flex justify-between items-center">
                    <div>
                      <h2 className="text-2xl font-bold">SKYLINK AIRLINES</h2>
                      <p className="opacity-90">Digital Boarding Pass</p>
                    </div>
                    <Plane className="w-12 h-12" />
                  </div>
                </div>

                {/* Passenger and Flight Info */}
                <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <User className="w-5 h-5 text-gray-500" />
                      <h3 className="font-semibold">Passenger</h3>
                    </div>
                    <p className="text-2xl font-bold mb-2">{checkInData.passengerName}</p>
                    <p className="text-gray-600">PNR: {checkInData.pnr}</p>
                  </div>

                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <Plane className="w-5 h-5 text-gray-500" />
                      <h3 className="font-semibold">Flight</h3>
                    </div>
                    <p className="text-2xl font-bold mb-2">{checkInData.flightId}</p>
                    <p className="text-gray-600">Seat: {checkInData.seat}</p>
                  </div>

                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <MapPin className="w-5 h-5 text-gray-500" />
                      <h3 className="font-semibold">Gate</h3>
                    </div>
                    <p className="text-3xl font-bold text-blue-600">{checkInData.gate}</p>
                  </div>

                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <Calendar className="w-5 h-5 text-gray-500" />
                      <h3 className="font-semibold">Boarding Time</h3>
                    </div>
                    <p className="text-xl font-bold">
                      {new Date(checkInData.boardingTime).toLocaleTimeString('en-US', {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                </div>

                {/* QR Code Area */}
                <div className="border-t border-gray-200 p-6">
                  <div className="text-center">
                    <div className="w-48 h-48 bg-gray-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                      <QrCode className="w-24 h-24 text-gray-400" />
                    </div>
                    <p className="text-sm text-gray-600">Scan at boarding gate</p>
                    <p className="text-xs text-gray-500 mt-2">Boarding Pass ID: {generateMockBoardingPass().barcode}</p>
                  </div>
                </div>

                {/* Instructions */}
                <div className="bg-gray-50 p-6 border-t border-gray-200">
                  <h4 className="font-semibold mb-3">Boarding Instructions:</h4>
                  <ul className="text-sm text-gray-600 space-y-2">
                    <li>• Arrive at the gate at least 45 minutes before departure</li>
                    <li>• Have your boarding pass and ID ready</li>
                    <li>• Boarding begins 30 minutes before departure</li>
                    <li>• Follow crew instructions for orderly boarding</li>
                  </ul>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4 justify-center">
                <button
                  onClick={() => window.print()}
                  className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition duration-300"
                >
                  Print Boarding Pass
                </button>
                <button
                  onClick={() => setCheckInData(null)}
                  className="bg-gray-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-gray-700 transition duration-300"
                >
                  Check In Another
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CheckIn;