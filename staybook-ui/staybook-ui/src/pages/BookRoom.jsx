import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import BookingService from "../services/BookingService";
import RoomService from "../services/RoomService";
import HotelService from "../services/HotelService";
import RatingForm from "../components/RatingForm";
import RoomImageCarousel from "../components/RoomImageCarousel";
import { useCallback } from "react";

function BookRoom() {
  const { roomId } = useParams();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);
  const [bookingData, setBookingData] = useState(null);
  const [hotelId, setHotelId] = useState(null);
  const [phone, setPhone] = useState("");
  const [ratings, setRatings] = useState([]);
  const [average, setAverage] = useState(0);

  useEffect(() => {
    // Fetch room details to get the price and hotel ID
    if (roomId) {
      RoomService.getAllRooms()
        .then((res) => {
          const foundRoom = res.data?.find(r => r.id == roomId);
          if (foundRoom) {
            setRoom(foundRoom);
            setHotelId(foundRoom.hotel?.id || foundRoom.hotelId);
          } else {
            setError("Room not found. Please try again.");
          }
        })
        .catch(() => {
          setError("Failed to load room details. Please refresh.");
          setRoom(null);
        });
    }
    // fetch ratings and average
    if (roomId) {
      RoomService.getRoomRatings(roomId).then(r => setRatings(r.data)).catch(()=>{});
      RoomService.getAverageRating(roomId).then(r => setAverage(r.data.average || 0)).catch(()=>{});
    }
  }, [roomId]);

  const handleBooking = async () => {
    setError("");
    if (!startDate || !endDate) {
      setError("Please fill all fields!");
      return;
    }

    if (!user?.id) {
      setError("User not logged in");
      return;
    }

    if (!room?.price || !room?.id) {
      setError("Room data is still loading. Please wait a moment and try again.");
      return;
    }

    if (new Date(endDate) <= new Date(startDate)) {
      setError("End date must be after start date!");
      return;
    }

    const nights = Math.max(0, Math.round((new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24)));

    const bookingData = {
      user: { id: user.id },
      room: { id: room.id },
      startDate,
      endDate
    };

    setLoading(true);
    try {
      // 1. Create Booking (Pending Payment)
      const bookingRes = await BookingService.createBooking(bookingData);
      const bookingId = bookingRes.data.id;

      // Check if Razorpay is loaded
      const loadRazorpay = () => {
        return new Promise((resolve) => {
          if (window.Razorpay) {
            resolve(true);
            return;
          }
          const script = document.createElement("script");
          script.src = "https://checkout.razorpay.com/v1/checkout.js";
          script.onload = () => resolve(true);
          script.onerror = () => resolve(false);
          document.body.appendChild(script);
        });
      };

      const isLoaded = await loadRazorpay();
      if (!isLoaded) {
        setError("Razorpay SDK failed to load. Are you online?");
        setLoading(false);
        return;
      }

      // 2. Create Razorpay Order
      const orderRes = await BookingService.createOrder(bookingId);
      const { orderId, amount, key } = orderRes.data;

      const options = {
        key: key,
        amount: amount,
        currency: "INR",
        name: "StayBook",
        description: `Booking for ${room.name}`,
        order_id: orderId,
        handler: async function (response) {
          try {
            // 3. Verify Payment
            await BookingService.verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature
            });

            // 4. Show Success
            const totalAmount = nights * room.price;

            // Fetch hotel details for address
            let hotelAddress = "";
            if (hotelId) {
              try {
                const hotelRes = await HotelService.getAllHotels();
                const hotel = hotelRes.data?.find(h => h.id == hotelId);
                hotelAddress = hotel?.address || "";
              } catch (err) {
                console.error('Failed to fetch hotel:', err);
              }
            }

            const bookingInfo = {
              bookingId: bookingId,
              bookingDate: new Date().toLocaleDateString(),
              nights,
              nightlyRate: room.price,
              totalAmount,
              startDate,
              endDate,
              roomName: room.name,
              roomId: room.id,
              hotelAddress: hotelAddress
            };

            setBookingData(bookingInfo);
            setShowSuccess(true);

            // Save reminders to localStorage so the Dashboard can notify the user later
            try {
              const remindersKey = 'bookingReminders';
              const existing = JSON.parse(localStorage.getItem(remindersKey) || '[]');

              const start = new Date(startDate);
              const end = new Date(endDate);

              // reminder: 24 hours before check-in
              const checkInReminder = new Date(start);
              checkInReminder.setHours(checkInReminder.getHours() - 24);

              // reminder: 12 hours before checkout
              const checkOutReminder = new Date(end);
              checkOutReminder.setHours(checkOutReminder.getHours() - 12);

              existing.push({
                bookingId,
                startDate: start.toISOString(),
                endDate: end.toISOString(),
                checkInReminderAt: checkInReminder.getTime(),
                checkOutReminderAt: checkOutReminder.getTime(),
                notifiedCheckIn: false,
                notifiedCheckOut: false,
                roomName: room.name,
                userEmail: user.email,
                userName: user.name
              });

              localStorage.setItem(remindersKey, JSON.stringify(existing));
            } catch (err) {
              console.warn('Failed to save booking reminder', err);
            }

            // Open invoice automatically using the booking info directly
            setTimeout(() => generatePDF(bookingInfo), 400);

          } catch (err) {
            setError("Payment verification failed!");
            console.error(err);
          }
        },
        prefill: {
          name: user.name,
          email: user.email,
          contact: phone
        },
        theme: {
          color: "#5b4eff"
        }
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();

    } catch (error) {
      setError("Booking initiation failed! Please try again.");
      console.error('Booking error:', error);
    } finally {
      setLoading(false);
    }
  };

  const generatePDF = (dataArg) => {
    const data = dataArg || bookingData;
    const doc = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>StayBook - Booking Receipt</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 40px; }
          .header { text-align: center; margin-bottom: 40px; }
          .header h1 { color: #5b4eff; margin: 0; }
          .content { max-width: 600px; margin: 0 auto; }
          .row { display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid #e2e8f0; }
          .label { font-weight: 600; color: #374151; }
          .value { color: #64748b; }
          .footer { text-align: center; margin-top: 40px; color: #94a3b8; font-size: 12px; }
          .success-badge { color: #059669; font-weight: 700; font-size: 18px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>🏨 StayBook</h1>
          <p>Booking Confirmation Receipt</p>
        </div>
        <div class="content">
          <div class="row">
            <span class="label">Booking ID:</span>
            <span class="value">${data?.bookingId}</span>
          </div>
          <div class="row">
            <span class="label">Booking Date:</span>
            <span class="value">${data?.bookingDate}</span>
          </div>
          <div class="row">
            <span class="label">Room Name:</span>
            <span class="value">${data?.roomName}</span>
          </div>
          <div class="row">
            <span class="label">Room ID:</span>
            <span class="value">${data?.roomId}</span>
          </div>
          <div class="row">
            <span class="label">Hotel Address:</span>
            <span class="value">${data?.hotelAddress}</span>
          </div>
          <div class="row">
            <span class="label">Check-in Date:</span>
            <span class="value">${new Date(data?.startDate).toLocaleDateString()}</span>
          </div>
          <div class="row">
            <span class="label">Check-out Date:</span>
            <span class="value">${new Date(data?.endDate).toLocaleDateString()}</span>
          </div>
          <div class="row">
            <span class="label">Duration:</span>
            <span class="value">${data?.nights} night(s)</span>
          </div>
          <div class="row">
            <span class="label">Nightly Rate:</span>
            <span class="value">₹${Number(data?.nightlyRate || 0).toFixed(2)}</span>
          </div>
          <div class="row" style="font-weight: bold; font-size: 16px; border-top: 2px solid #5b4eff; padding-top: 15px;">
            <span class="label" style="color: #059669;">Total Amount:</span>
            <span class="value" style="color: #059669; font-size: 18px;">₹${Number(data?.totalAmount || 0).toFixed(2)}</span>
          </div>
        </div>
        <div class="footer">
          <p>Thank you for booking with StayBook! Have a wonderful stay.</p>
          <p>© ${new Date().getFullYear()} StayBook - All rights reserved</p>
        </div>
      </body>
      </html>
    `;

    const win = window.open('', '_blank');
    win.document.write(doc);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 500);
  };

  const sendWhatsApp = () => {
    if (!phone.trim()) {
      alert('Please enter your WhatsApp number');
      return;
    }

    let phoneNum = phone.replace(/\D/g, '');
    if (!phoneNum.startsWith('91') && phoneNum.length === 10) {
      phoneNum = '91' + phoneNum;
    }

    const message = `Booking Confirmation%0ABooking ID: ${bookingData?.bookingId}%0AGuest: ${user.name}%0ACheck-in: ${new Date(bookingData?.startDate).toLocaleDateString('en-IN')}%0ACheck-out: ${new Date(bookingData?.endDate).toLocaleDateString('en-IN')}%0ADuration: ${bookingData?.nights} night(s)%0ATotal: ₹${Number(bookingData?.totalAmount || 0).toFixed(2)}%0A%0AThank you for booking with us!`;

    const whatsappUrl = `https://wa.me/${phoneNum}?text=${message}`;
    window.open(whatsappUrl, '_blank');
  };

  const nights = startDate && endDate ? Math.max(0, Math.round((new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24))) : 0;

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking? Refund will be initiated.')) return;

    try {
      await BookingService.refundBooking(bookingId);
      alert(`✅ Booking Cancelled Successfully!\n\n💳 Refund initiated. Amount will be credited within 5-7 days.`);
      window.location.href = '/dashboard';
    } catch (error) {
      alert(`❌ Failed to cancel booking. Please try again.`);
      console.error('Cancel booking error:', error);
    }
  };

  if (showSuccess) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '15px' }}>
        <div style={{ background: 'white', padding: '25px', borderRadius: '8px', maxWidth: '400px', width: '100%', boxShadow: '0 2px 10px rgba(0,0,0,0.1)', textAlign: 'center' }}>
          <div style={{ fontSize: '40px', marginBottom: '15px' }}>✓</div>
          <h2 style={{ margin: '0 0 15px 0', color: '#333' }}>Booking Confirmed</h2>

          <div style={{ background: '#f5f5f5', padding: '15px', borderRadius: '6px', marginBottom: '15px', textAlign: 'left', fontSize: '14px' }}>
            <p style={{ margin: '5px 0' }}><strong>ID:</strong> {bookingData?.bookingId}</p>
            <p style={{ margin: '5px 0' }}><strong>Dates:</strong> {new Date(bookingData?.startDate).toLocaleDateString('en-IN')} → {new Date(bookingData?.endDate).toLocaleDateString('en-IN')}</p>
            <p style={{ margin: '5px 0' }}><strong>Duration:</strong> {bookingData?.nights} night(s)</p>
            <p style={{ margin: '5px 0' }}><strong>Amount:</strong> ₹{Number(bookingData?.totalAmount || 0).toFixed(2)}</p>
          </div>

          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontSize: '13px', textAlign: 'left', color: '#666' }}>WhatsApp Number (Optional)</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 9999999999"
              style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px', boxSizing: 'border-box', fontSize: '13px' }}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {phone.trim() && (
              <button onClick={sendWhatsApp} style={{ padding: '10px', background: '#25d366', color: 'white', border: 'none', borderRadius: '4px', fontWeight: 600, cursor: 'pointer', fontSize: '13px' }}>
                Send on WhatsApp
              </button>
            )}
            <button onClick={generatePDF} style={{ padding: '10px', background: '#5b4eff', color: 'white', border: 'none', borderRadius: '4px', fontWeight: 600, cursor: 'pointer', fontSize: '13px' }}>
              Download PDF
            </button>
            <button onClick={() => handleCancelBooking(bookingData?.bookingId)} style={{ padding: '10px', background: '#dc2626', color: 'white', border: 'none', borderRadius: '4px', fontWeight: 600, cursor: 'pointer', fontSize: '13px' }}>
              Cancel Booking
            </button>
            <button onClick={() => window.location.href = '/dashboard'} style={{ padding: '10px', background: '#ddd', color: '#333', border: 'none', borderRadius: '4px', fontWeight: 600, cursor: 'pointer', fontSize: '13px' }}>
              Go to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="form-container" style={{ maxWidth: '380px' }}>
      <div style={{ background: '#fff', padding: '14px', borderRadius: '10px', textAlign: 'center', marginBottom: '14px', boxShadow: '0 4px 18px rgba(2,6,23,0.06)' }}>
        <h2 style={{ margin: 0, fontSize: '18px', color: '#000', fontWeight: 800 }}>Book Room</h2>
      </div>

      {room && (
        <>
          <div style={{ marginBottom: 12 }}>
            <RoomImageCarousel roomId={room.id} />
          </div>
          <div style={{ padding: '10px', background: '#f5f5f5', borderRadius: '6px', marginBottom: '15px', fontSize: '13px', color: '#333' }}>
            {room.name} • {room.type} • ₹{room.price}/night
          </div>
        </>
      )}

      {error && (
        <div style={{ padding: '10px', background: '#fee', color: '#c33', borderRadius: '6px', marginBottom: '15px', fontSize: '13px' }}>
          ⚠️ {error}
        </div>
      )}

      {user?.name && (
        <div style={{ padding: '10px', background: '#f5f5f5', borderRadius: '6px', marginBottom: '15px', fontSize: '13px', color: '#333' }}>
          Booking as: <strong>{user.name}</strong>
        </div>
      )}

      {/* Ratings */}
      <div style={{ marginTop: 18, marginBottom: 8 }}>
        <strong>Average Rating:</strong> {Number(average || 0).toFixed(1)} / 5
        <div style={{ marginTop: 8 }}>
          {ratings.slice(0,3).map(r => (
            <div key={r.id} style={{ padding: 8, background: '#fff', borderRadius: 6, marginBottom: 8 }}>
              <div style={{ fontSize: 14, fontWeight: 600 }}>{r.user?.name || 'User'}</div>
              <div style={{ color: '#f59e0b' }}>{'★'.repeat(r.rating)}</div>
              {r.review && <div style={{ marginTop: 6 }}>{r.review}</div>}
            </div>
          ))}
        </div>
      </div>

      <label style={{ marginTop: '12px', color: '#666', fontSize: '12px', display: 'block' }}>
        Check-in Date
      </label>
      <input
        type="date"
        value={startDate}
        onChange={(e) => setStartDate(e.target.value)}
      />

      <label style={{ marginTop: '12px', color: '#666', fontSize: '12px', display: 'block' }}>
        Check-out Date
      </label>
      <input
        type="date"
        value={endDate}
        onChange={(e) => setEndDate(e.target.value)}
      />

      {nights > 0 && room?.price && (
        <div style={{ padding: '12px', background: '#f5f5f5', borderRadius: '6px', marginTop: '15px', textAlign: 'center', fontSize: '13px', color: '#333' }}>
          <p style={{ margin: '5px 0' }}>Duration: {nights} night{nights !== 1 ? 's' : ''}</p>
          <p style={{ margin: '5px 0', fontSize: '14px', fontWeight: '600', color: '#5b4eff' }}>Total: ₹{Number(nights * (room.price || 0)).toFixed(2)}</p>
        </div>
      )}

      <button
        onClick={handleBooking}
        disabled={loading}
        style={{ marginTop: '15px', width: '100%', padding: '10px', background: '#5b4eff', color: 'white', border: 'none', borderRadius: '6px', fontWeight: '600', cursor: 'pointer', opacity: loading ? 0.7 : 1, fontSize: '14px' }}
      >
        {loading ? 'Processing...' : 'Confirm Booking'}
      </button>
      {user?.id && (
        <RatingForm roomId={Number(roomId)} userId={user.id} onSubmitted={useCallback(()=>{
          RoomService.getRoomRatings(roomId).then(r => setRatings(r.data)).catch(()=>{});
          RoomService.getAverageRating(roomId).then(r => setAverage(r.data.average || 0)).catch(()=>{});
        }, [roomId])} />
      )}
    </div>
  );
}

export default BookRoom;
