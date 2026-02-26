import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import HotelService from "../services/HotelService";
import RoomService from "../services/RoomService";
import BookingService from "../services/BookingService";
import EmailService from "../services/EmailService";
import { getRoleFromStorage, isAdminRole } from "../utils/auth";

// Star rating display component
  function StarRating({ rating = 0, count = 0 }) {
  const safeRating = Number(rating) || 0;
  const fullStars = Math.floor(safeRating);
  const hasHalfStar = safeRating % 1 !== 0;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
      <div style={{ display: 'flex', gap: '2px' }}>
        {[...Array(5)].map((_, i) => (
          <span key={i} style={{ fontSize: '14px', color: i < fullStars ? '#fbbf24' : hasHalfStar && i === fullStars ? '#fbbf24' : '#e5e7eb' }}>
            ★
          </span>
        ))}
      </div>
      <span style={{ fontSize: '12px', color: '#888', marginLeft: '4px' }}>
        {safeRating.toFixed(1)} ({count})
      </span>
    </div>
  );
}

function Dashboard() {
  const [hotelCount, setHotelCount] = useState(0);
  const [roomCount, setRoomCount] = useState(0);
  const [bookings, setBookings] = useState([]);
  const [hotels, setHotels] = useState([]);
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const storedRole = getRoleFromStorage();
  const isAdmin = isAdminRole(storedRole || user?.role);

  useEffect(() => {
    try {
      HotelService.getAllHotels()
        .then((res) => {
          const data = Array.isArray(res.data) ? res.data : [];
          setHotels(data);
          setHotelCount(data.length);
        })
        .catch(() => setHotelCount(0));
    } catch (e) {
      setHotelCount(0);
    }

    try {
      RoomService.getAllRooms()
        .then((res) => {
          const count = Array.isArray(res.data) ? res.data.length : 0;
          setRoomCount(count);
        })
        .catch(() => setRoomCount(0));
    } catch (e) {
      setRoomCount(0);
    }

    if (user?.id) {
      try {
        BookingService.getUserBookings(user.id)
          .then((res) => {
            setBookings(Array.isArray(res.data) ? res.data : []);
          })
          .catch(() => setBookings([]));
      } catch (e) {
        setBookings([]);
      }
    }
  }, [user?.id]);

  // Helpers for local reminders stored in localStorage
  const remindersKey = 'bookingReminders';

  const loadReminders = () => {
    try {
      return JSON.parse(localStorage.getItem(remindersKey) || '[]');
    } catch (e) {
      return [];
    }
  };

  const saveReminders = (items) => {
    try {
      localStorage.setItem(remindersKey, JSON.stringify(items));
    } catch (e) {
      console.warn('Failed to save reminders', e);
    }
  };

  const showNotification = (title, body) => {
    try {
      if ('Notification' in window) {
        if (Notification.permission === 'granted') {
          new Notification(title, { body });
        } else if (Notification.permission !== 'denied') {
          Notification.requestPermission().then(permission => {
            if (permission === 'granted') new Notification(title, { body });
          });
        } else {
          alert(`${title}\n\n${body}`);
        }
      } else {
        alert(`${title}\n\n${body}`);
      }
    } catch (e) {
      console.warn('Notification failed', e);
    }
  };

  // Periodically check reminders and notify once per reminder
  useEffect(() => {
    let mounted = true;

    const checkReminders = () => {
      if (!mounted) return;
      const now = Date.now();
      const reminders = loadReminders();
      let changed = false;

      for (let r of reminders) {
        // check-in reminder (24 hours before check-in)
        if (!r.notifiedCheckIn && r.checkInReminderAt && now >= r.checkInReminderAt) {
          showNotification('Upcoming Check-in', `Your booking (${r.roomName || r.bookingId}) is coming up on ${new Date(r.startDate).toLocaleDateString()}`);
          
          // Send email notification
          if (r.userEmail) {
            try {
              EmailService.sendCheckInReminder(
                r.bookingId,
                r.userEmail,
                r.roomName,
                new Date(r.startDate).toLocaleDateString(),
                r.userName
              );
            } catch (err) {
              console.warn('Failed to send check-in email:', err);
            }
          }
          
          r.notifiedCheckIn = true;
          changed = true;
        }

        // check-out reminder (12 hours before checkout)
        if (!r.notifiedCheckOut && r.checkOutReminderAt && now >= r.checkOutReminderAt) {
          showNotification('Checkout Reminder', `Your booking (${r.roomName || r.bookingId}) has a checkout on ${new Date(r.endDate).toLocaleDateString()}`);
          
          // Send email notification
          if (r.userEmail) {
            try {
              EmailService.sendCheckOutReminder(
                r.bookingId,
                r.userEmail,
                r.roomName,
                new Date(r.endDate).toLocaleDateString(),
                r.userName
              );
            } catch (err) {
              console.warn('Failed to send check-out email:', err);
            }
          }
          
          r.notifiedCheckOut = true;
          changed = true;
        }
      }

      if (changed) saveReminders(reminders);
    };

    // Run immediately and then every minute
    checkReminders();
    const id = setInterval(checkReminders, 60 * 1000);
    return () => { mounted = false; clearInterval(id); };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    window.location.href = '/login';
  };

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    try {
      await BookingService.cancelBooking(bookingId);
      setBookings(bookings.filter(b => b.id !== bookingId));
      alert('Booking cancelled successfully!');
    } catch (err) {
      alert('Failed to cancel booking');
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)' }}>
      {/* Welcome Header */}
      <div style={{
        background: 'linear-gradient(135deg, #f8fafc 0%, #eef2ff 100%)',
        color: '#000',
        padding: '36px 20px',
        textAlign: 'center',
        boxShadow: '0 8px 30px rgba(15, 23, 42, 0.06)',
        borderRadius: '10px',
        margin: '20px 30px'
      }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <h1 style={{ 
            fontSize: '2.25em', 
            margin: '0 0 10px 0', 
            fontWeight: '800', 
            color: '#000',
            letterSpacing: '-0.5px'
          }}>Welcome back, {user?.name || 'Guest'}! 👋</h1>
          <p style={{ 
            fontSize: '1.05em', 
            margin: '0', 
            color: '#111', 
            fontWeight: '500',
            letterSpacing: '0.2px'
          }}>Manage your bookings and explore amazing stays</p>
        </div>
      </div>

      <div style={{ maxWidth: '1300px', margin: '0 auto', padding: '50px 30px' }}>
        {/* Stats Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '28px', marginBottom: '50px' }}>
          <div style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            padding: '32px',
            borderRadius: '20px',
            boxShadow: '0 10px 40px rgba(102, 126, 234, 0.3)',
            cursor: 'pointer',
            transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            color: 'white'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-12px) scale(1.02)';
            e.currentTarget.style.boxShadow = '0 20px 60px rgba(102, 126, 234, 0.5)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0) scale(1)';
            e.currentTarget.style.boxShadow = '0 10px 40px rgba(102, 126, 234, 0.3)';
          }}
          >
            <div style={{ fontSize: '42px', marginBottom: '16px', transform: 'scale(1)', transition: 'transform 0.3s' }}>🏨</div>
            <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.8)', margin: '0 0 8px 0', textTransform: 'uppercase', letterSpacing: '1.5px', fontWeight: '600' }}>HOTELS</p>
            <p style={{ fontSize: '40px', fontWeight: '900', color: '#ffffff', margin: '8px 0', letterSpacing: '-2px' }}>{hotelCount}</p>
            <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.7)', margin: 0 }}>Active properties worldwide</p>
          </div>

          <div style={{
            background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
            padding: '32px',
            borderRadius: '20px',
            boxShadow: '0 10px 40px rgba(245, 87, 108, 0.3)',
            cursor: 'pointer',
            transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            color: 'white'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-12px) scale(1.02)';
            e.currentTarget.style.boxShadow = '0 20px 60px rgba(245, 87, 108, 0.5)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0) scale(1)';
            e.currentTarget.style.boxShadow = '0 10px 40px rgba(245, 87, 108, 0.3)';
          }}
          >
            <div style={{ fontSize: '42px', marginBottom: '16px' }}>🛏️</div>
            <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.8)', margin: '0 0 8px 0', textTransform: 'uppercase', letterSpacing: '1.5px', fontWeight: '600' }}>AVAILABLE ROOMS</p>
            <p style={{ fontSize: '40px', fontWeight: '900', color: '#ffffff', margin: '8px 0', letterSpacing: '-2px' }}>{roomCount}</p>
            <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.7)', margin: 0 }}>Ready for your next stay</p>
          </div>

          <div style={{
            background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
            padding: '32px',
            borderRadius: '20px',
            boxShadow: '0 10px 40px rgba(79, 172, 254, 0.3)',
            cursor: 'pointer',
            transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            color: 'white'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-12px) scale(1.02)';
            e.currentTarget.style.boxShadow = '0 20px 60px rgba(79, 172, 254, 0.5)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0) scale(1)';
            e.currentTarget.style.boxShadow = '0 10px 40px rgba(79, 172, 254, 0.3)';
          }}
          >
            <div style={{ fontSize: '42px', marginBottom: '16px' }}>📅</div>
            <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.8)', margin: '0 0 8px 0', textTransform: 'uppercase', letterSpacing: '1.5px', fontWeight: '600' }}>BOOKINGS</p>
            <p style={{ fontSize: '40px', fontWeight: '900', color: '#ffffff', margin: '8px 0', letterSpacing: '-2px' }}>{bookings.length}</p>
            <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.7)', margin: 0 }}>Your upcoming adventures</p>
          </div>
        </div>

        {/* Quick Actions */}
        <div style={{ marginBottom: '50px' }}>
          <h2 style={{ fontSize: '1.8em', marginBottom: '28px', color: '#ffffff', fontWeight: '800', letterSpacing: '-0.5px' }}>Quick Actions</h2>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '18px'
          }}>
            <Link to="/hotels" style={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              padding: '20px 24px',
              borderRadius: '16px',
              textAlign: 'center',
              textDecoration: 'none',
              fontWeight: '700',
              boxShadow: '0 8px 25px rgba(102, 126, 234, 0.3)',
              transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
              cursor: 'pointer',
              fontSize: '15px',
              border: '2px solid transparent',
              letterSpacing: '0.5px'
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-6px)';
              e.target.style.boxShadow = '0 15px 40px rgba(102, 126, 234, 0.5)';
              e.target.style.border = '2px solid rgba(255,255,255,0.5)';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 8px 25px rgba(102, 126, 234, 0.3)';
              e.target.style.border = '2px solid transparent';
            }}
            >
              🏨 Browse Hotels
            </Link>
            <Link to="/rooms/all" style={{
              background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
              color: 'white',
              padding: '20px 24px',
              borderRadius: '16px',
              textAlign: 'center',
              textDecoration: 'none',
              fontWeight: '700',
              boxShadow: '0 8px 25px rgba(245, 87, 108, 0.3)',
              transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
              cursor: 'pointer',
              fontSize: '15px',
              border: '2px solid transparent',
              letterSpacing: '0.5px'
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-6px)';
              e.target.style.boxShadow = '0 15px 40px rgba(245, 87, 108, 0.5)';
              e.target.style.border = '2px solid rgba(255,255,255,0.5)';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 8px 25px rgba(245, 87, 108, 0.3)';
              e.target.style.border = '2px solid transparent';
            }}
            >
              🛏️ All Rooms
            </Link>
            <Link to="/profile" style={{
              background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
              color: 'white',
              padding: '20px 24px',
              borderRadius: '16px',
              textAlign: 'center',
              textDecoration: 'none',
              fontWeight: '700',
              boxShadow: '0 8px 25px rgba(79, 172, 254, 0.3)',
              transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
              cursor: 'pointer',
              fontSize: '15px',
              border: '2px solid transparent',
              letterSpacing: '0.5px'
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-6px)';
              e.target.style.boxShadow = '0 15px 40px rgba(79, 172, 254, 0.5)';
              e.target.style.border = '2px solid rgba(255,255,255,0.5)';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 8px 25px rgba(79, 172, 254, 0.3)';
              e.target.style.border = '2px solid transparent';
            }}
            >
              👤 My Profile
            </Link>
            {isAdmin && (
              <Link to="/admin" style={{
                background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
                color: 'white',
                padding: '20px 24px',
                borderRadius: '16px',
                textAlign: 'center',
                textDecoration: 'none',
                fontWeight: '700',
                boxShadow: '0 8px 25px rgba(250, 112, 154, 0.3)',
                transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                cursor: 'pointer',
                fontSize: '15px',
                border: '2px solid transparent',
                letterSpacing: '0.5px'
              }}
              onMouseEnter={(e) => {
                e.target.style.transform = 'translateY(-6px)';
                e.target.style.boxShadow = '0 15px 40px rgba(250, 112, 154, 0.5)';
                e.target.style.border = '2px solid rgba(255,255,255,0.5)';
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = '0 8px 25px rgba(250, 112, 154, 0.3)';
                e.target.style.border = '2px solid transparent';
              }}
              >
                🔐 Admin Panel
              </Link>
            )}
            <button onClick={handleLogout} style={{
              background: 'linear-gradient(135deg, #ff6b6b 0%, #ff5252 100%)',
              color: 'white',
              padding: '20px 24px',
              borderRadius: '16px',
              textAlign: 'center',
              textDecoration: 'none',
              fontWeight: '700',
              border: '2px solid transparent',
              cursor: 'pointer',
              boxShadow: '0 8px 25px rgba(255, 82, 82, 0.3)',
              transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
              fontSize: '15px',
              letterSpacing: '0.5px'
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-6px)';
              e.target.style.boxShadow = '0 15px 40px rgba(255, 82, 82, 0.5)';
              e.target.style.border = '2px solid rgba(255,255,255,0.5)';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 8px 25px rgba(255, 82, 82, 0.3)';
              e.target.style.border = '2px solid transparent';
            }}
            >
              🚪 Logout
            </button>
          </div>
        </div>

        {/* Your Bookings */}
        {Array.isArray(bookings) && bookings.length > 0 && (
          <div>
            <h2 style={{ fontSize: '1.8em', marginBottom: '28px', color: '#ffffff', fontWeight: '800', letterSpacing: '-0.5px' }}>Your Upcoming Bookings ✨</h2>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
              gap: '28px'
            }}>
              {bookings.map((booking) => {
                // Support multiple possible field names returned by backend
                const rawCheckIn = booking.checkInDate || booking.startDate || booking.start_date;
                const rawCheckOut = booking.checkOutDate || booking.endDate || booking.end_date;
                const checkIn = rawCheckIn ? new Date(rawCheckIn) : new Date(NaN);
                const checkOut = rawCheckOut ? new Date(rawCheckOut) : new Date(NaN);

                const validDates = !isNaN(checkIn.getTime()) && !isNaN(checkOut.getTime());
                const nights = validDates ? Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24)) : 0;
                const pricePerNight = Number(booking.room?.price || booking.room?.pricePerNight || 0) || 0;
                const total = Number(nights * pricePerNight) || 0;
                const daysUntil = !isNaN(checkIn.getTime()) ? Math.ceil((checkIn - new Date()) / (1000 * 60 * 60 * 24)) : null;
                
                return (
                  <div key={booking.id} style={{
                    background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
                    borderRadius: '20px',
                    overflow: 'hidden',
                    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.5)',
                    transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-12px)';
                    e.currentTarget.style.boxShadow = '0 20px 60px rgba(102, 126, 234, 0.3)';
                    e.currentTarget.style.borderColor = 'rgba(102, 126, 234, 0.5)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 10px 40px rgba(0, 0, 0, 0.5)';
                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)';
                  }}
                  >
                    <div style={{
                      background: `linear-gradient(135deg, #667eea 0%, #764ba2 100%)`,
                      height: '140px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      position: 'relative',
                      overflow: 'hidden'
                    }}>
                      <div style={{ fontSize: '56px', zIndex: 1 }}>🏨</div>
                      <div style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        opacity: 0.15,
                        backgroundImage: 'radial-gradient(circle at 30% 50%, white 1px, transparent 1px)',
                        backgroundSize: '40px 40px'
                      }}></div>
                    </div>
                    <div style={{ padding: '24px' }}>
                      <h3 style={{ margin: '0 0 8px 0', fontSize: '1.3em', color: '#ffffff', fontWeight: '700' }}>
                        {booking.room?.name || 'Room Booking'}
                      </h3>
                      <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.6)', margin: '0 0 16px 0', fontWeight: '500' }}>
                        {booking.room?.hotel?.name || 'Hotel'}
                      </p>
                      <div style={{ background: 'rgba(255, 255, 255, 0.08)', padding: '14px', borderRadius: '12px', marginBottom: '16px', backdropFilter: 'blur(10px)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '8px', color: 'rgba(255,255,255,0.7)' }}>
                          <span>📅 Check-in:</span>
                          <span style={{ fontWeight: '600', color: '#ffffff' }}>{!isNaN(checkIn.getTime()) ? checkIn.toLocaleDateString() : (rawCheckIn || '—')}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '8px', color: 'rgba(255,255,255,0.7)' }}>
                          <span>📅 Check-out:</span>
                          <span style={{ fontWeight: '600', color: '#ffffff' }}>{!isNaN(checkOut.getTime()) ? checkOut.toLocaleDateString() : (rawCheckOut || '—')}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: 'rgba(255,255,255,0.7)' }}>
                          <span>🌙 Duration:</span>
                          <span style={{ fontWeight: '600', color: '#fbbf24' }}>{nights} night(s)</span>
                        </div>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                        <div>
                          <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.6)', margin: 0 }}>Total Price</p>
                          <p style={{ fontSize: '1.5em', fontWeight: '900', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', backgroundClip: 'text', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', margin: 0 }}>₹{Number(total).toFixed(0)}</p>
                        </div>
                        {daysUntil !== null && daysUntil > 0 && (
                          <div style={{
                            background: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)',
                            color: '#000',
                            padding: '8px 12px',
                            borderRadius: '10px',
                            fontSize: '12px',
                            fontWeight: '700'
                          }}>
                            {daysUntil} days away
                          </div>
                        )}
                      </div>
                      <button 
                        onClick={() => handleCancelBooking(booking.id)}
                        style={{
                          width: '100%',
                          background: 'linear-gradient(135deg, #ff6b6b 0%, #ff5252 100%)',
                          color: 'white',
                          border: 'none',
                          padding: '12px',
                          borderRadius: '12px',
                          cursor: 'pointer',
                          fontWeight: '700',
                          fontSize: '14px',
                          transition: 'all 0.3s',
                          letterSpacing: '0.5px'
                        }}
                        onMouseEnter={(e) => {
                          e.target.style.transform = 'scale(1.02)';
                          e.target.style.boxShadow = '0 8px 20px rgba(255, 82, 82, 0.4)';
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.transform = 'scale(1)';
                          e.target.style.boxShadow = 'none';
                        }}
                      >
                        Cancel Booking
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Empty State */}
        {(!Array.isArray(bookings) || bookings.length === 0) && (
          <div style={{
            background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(240, 147, 251, 0.1) 100%)',
            padding: '80px 40px',
            borderRadius: '20px',
            textAlign: 'center',
            border: '2px dashed rgba(102, 126, 234, 0.3)',
            backdropFilter: 'blur(10px)'
          }}>
            <div style={{ fontSize: '64px', marginBottom: '20px', opacity: 0.8 }}>🎫</div>
            <h3 style={{ fontSize: '1.5em', color: '#ffffff', marginBottom: '12px', fontWeight: '800' }}>No Bookings Yet</h3>
            <p style={{ color: 'rgba(255,255,255,0.7)', marginBottom: '28px', fontSize: '16px', lineHeight: '1.6' }}>
              Start exploring and book your perfect stay today!
            </p>
            <Link to="/hotels" style={{
              display: 'inline-block',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              padding: '14px 36px',
              borderRadius: '14px',
              textDecoration: 'none',
              fontWeight: '700',
              boxShadow: '0 10px 35px rgba(102, 126, 234, 0.4)',
              transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
              cursor: 'pointer',
              fontSize: '15px',
              letterSpacing: '0.5px'
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-4px)';
              e.target.style.boxShadow = '0 15px 50px rgba(102, 126, 234, 0.6)';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 10px 35px rgba(102, 126, 234, 0.4)';
            }}
            >
              Explore Hotels →
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
