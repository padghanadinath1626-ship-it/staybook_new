import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import BookingService from '../services/BookingService';
import { getDisplayRole, getRoleFromStorage, isAdminRole } from '../utils/auth';

function Header() {
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  const storedRole = getRoleFromStorage();
  const roleLabel = user ? getDisplayRole(storedRole || user.role, "Guest") : "";
  const isAdmin = isAdminRole(storedRole || user?.role);
  const navigate = useNavigate();
  const [showDropdown, setShowDropdown] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [bookings, setBookings] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setShowDropdown(false);
    navigate('/login');
  };

  useEffect(() => {
    const currentUser = JSON.parse(localStorage.getItem('user') || 'null');
    if (!showHistory || !currentUser?.id) return;
    setLoadingHistory(true);
    BookingService.getUserBookings(currentUser.id)
      .then((res) => setBookings(res.data || []))
      .catch(() => setBookings([]))
      .finally(() => setLoadingHistory(false));
  }, [showHistory]);

  const handleCancel = async (bookingId) => {
    if (!window.confirm('Cancel this booking?')) return;
    try {
      await BookingService.cancelBooking(bookingId);
      setBookings(bookings.filter(b => b.id !== bookingId));
      alert('Booking cancelled');
    } catch (err) {
      console.error(err);
      alert('Failed to cancel booking');
    }
  };

  return (
    <header style={{
      padding: '14px 28px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      background: 'linear-gradient(135deg, #5b4eff 0%, #3a2ef1 100%)',
      boxShadow: '0 6px 20px rgba(91, 78, 255, 0.25)',
      color: 'white',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      flexWrap: 'wrap',
      gap: '20px'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
        <Link to="/dashboard" style={{ fontWeight: 700, fontSize: 22, color: 'white', textDecoration: 'none', whiteSpace: 'nowrap' }}>
          🏨 StayBook
        </Link>
        {user && (
          <nav style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
            <Link 
              to="/hotels" 
              style={{ 
                color: 'rgba(255,255,255,0.9)', 
                textDecoration: 'none', 
                fontSize: 14, 
                fontWeight: 500,
                padding: '6px 0',
                borderBottom: 'transparent 2px solid',
                transition: 'all 0.3s'
              }}
              onMouseEnter={(e) => {
                e.target.style.color = '#fff';
                e.target.style.borderBottomColor = '#fff';
              }}
              onMouseLeave={(e) => {
                e.target.style.color = 'rgba(255,255,255,0.9)';
                e.target.style.borderBottomColor = 'transparent';
              }}
            >
              Hotels
            </Link>
            <Link 
              to="/dashboard" 
              style={{ 
                color: 'rgba(255,255,255,0.9)', 
                textDecoration: 'none', 
                fontSize: 14, 
                fontWeight: 500,
                padding: '6px 0',
                borderBottom: 'transparent 2px solid',
                transition: 'all 0.3s'
              }}
              onMouseEnter={(e) => {
                e.target.style.color = '#fff';
                e.target.style.borderBottomColor = '#fff';
              }}
              onMouseLeave={(e) => {
                e.target.style.color = 'rgba(255,255,255,0.9)';
                e.target.style.borderBottomColor = 'transparent';
              }}
            >
              Dashboard
            </Link>
            <Link 
              to="/rooms/all" 
              style={{ 
                color: 'rgba(255,255,255,0.9)', 
                textDecoration: 'none', 
                fontSize: 14, 
                fontWeight: 500,
                padding: '6px 0',
                borderBottom: 'transparent 2px solid',
                transition: 'all 0.3s'
              }}
              onMouseEnter={(e) => {
                e.target.style.color = '#fff';
                e.target.style.borderBottomColor = '#fff';
              }}
              onMouseLeave={(e) => {
                e.target.style.color = 'rgba(255,255,255,0.9)';
                e.target.style.borderBottomColor = 'transparent';
              }}
            >
              Rooms
            </Link>
            <Link 
              to="/profile" 
              style={{ 
                color: 'rgba(255,255,255,0.9)', 
                textDecoration: 'none', 
                fontSize: 14, 
                fontWeight: 500,
                padding: '6px 0',
                borderBottom: 'transparent 2px solid',
                transition: 'all 0.3s'
              }}
              onMouseEnter={(e) => {
                e.target.style.color = '#fff';
                e.target.style.borderBottomColor = '#fff';
              }}
              onMouseLeave={(e) => {
                e.target.style.color = 'rgba(255,255,255,0.9)';
                e.target.style.borderBottomColor = 'transparent';
              }}
            >
              Profile
            </Link>
            {isAdmin && (
              <Link 
                to="/admin" 
                style={{ 
                  color: '#fbbf24', 
                  textDecoration: 'none', 
                  fontSize: 14, 
                  fontWeight: 600,
                  padding: '6px 0',
                  borderBottom: 'transparent 2px solid',
                  transition: 'all 0.3s'
                }}
                onMouseEnter={(e) => {
                  e.target.style.color = '#fff';
                  e.target.style.borderBottomColor = '#fff';
                }}
                onMouseLeave={(e) => {
                  e.target.style.color = '#fbbf24';
                  e.target.style.borderBottomColor = 'transparent';
                }}
              >
                🔐 Admin
              </Link>
            )}
          </nav>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 14, position: 'relative' }}>
        {user ? (
          <>
            <button 
              onClick={() => setShowDropdown(!showDropdown)}
              style={{ 
                background: 'none',
                border: 'none',
                color: 'rgba(255,255,255,0.9)',
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                transition: 'color 0.3s',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: '500'
              }}
              onMouseEnter={(e) => {
                e.target.style.color = '#fff';
              }}
              onMouseLeave={(e) => {
                if (!showDropdown) {
                  e.target.style.color = 'rgba(255,255,255,0.9)';
                }
              }}
            >
              👤 {user.name || 'User'} ▼
            </button>
            
            {showDropdown && (
              <div style={{
                position: 'absolute',
                top: '100%',
                right: 0,
                background: 'white',
                border: '1px solid #ddd',
                borderRadius: '6px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                minWidth: '220px',
                zIndex: 1000,
                marginTop: '8px'
              }}>
                <div style={{ padding: '10px 12px', borderBottom: '1px solid #eee' }}>
                  <div style={{ fontWeight: 700, color: '#333' }}>{user.name}</div>
                  <div style={{ fontSize: 12, color: '#666' }}>{user.email}</div>
                </div>
                <Link 
                  to="/profile" 
                  onClick={() => setShowDropdown(false)}
                  style={{ 
                    display: 'block',
                    padding: '12px 16px',
                    color: '#333',
                    textDecoration: 'none',
                    borderBottom: '1px solid #eee',
                    fontSize: '13px',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => { e.target.style.background = '#f5f5f5'; }}
                  onMouseLeave={(e) => { e.target.style.background = 'transparent'; }}
                >
                  👤 View Profile
                </Link>
                <button 
                  onClick={() => { setShowHistory(true); setShowDropdown(false); }}
                  style={{ 
                    display: 'block',
                    width: '100%',
                    padding: '12px 16px',
                    border: 'none',
                    background: 'transparent',
                    color: '#333',
                    textDecoration: 'none',
                    fontSize: '13px',
                    cursor: 'pointer',
                    textAlign: 'left'
                  }}
                  onMouseEnter={(e) => { e.target.style.background = '#f5f5f5'; }}
                  onMouseLeave={(e) => { e.target.style.background = 'transparent'; }}
                >
                  📋 Booking History
                </button>
                <button 
                  onClick={handleLogout}
                  style={{ 
                    display: 'block',
                    width: '100%',
                    padding: '12px 16px',
                    border: 'none',
                    background: 'transparent',
                    color: '#dc2626',
                    textDecoration: 'none',
                    fontSize: '13px',
                    cursor: 'pointer',
                    textAlign: 'left'
                  }}
                  onMouseEnter={(e) => { e.target.style.background = '#fee2e2'; }}
                  onMouseLeave={(e) => { e.target.style.background = 'transparent'; }}
                >
                  🚪 Logout
                </button>
              </div>
            )}
            
            <span style={{ color: 'rgba(255,255,255,0.6)' }}>•</span>
            <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: 12 }}>{roleLabel}</span>
          </>
        ) : (
          <Link to="/login" style={{ color: 'white', textDecoration: 'none', fontWeight: 600 }}>Sign In</Link>
        )}
      </div>
      {showHistory && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000 }}>
          <div style={{ width: '520px', maxWidth: '96%', background: 'white', borderRadius: '8px', padding: '18px', boxShadow: '0 6px 24px rgba(0,0,0,0.2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <h3 style={{ margin: 0 }}>📋 Your Bookings</h3>
              <div>
                <button onClick={() => setShowHistory(false)} style={{ border: 'none', background: 'transparent', fontSize: 18, cursor: 'pointer' }}>✕</button>
              </div>
            </div>
            {loadingHistory ? (
              <p>Loading...</p>
            ) : bookings.length === 0 ? (
              <p style={{ color: '#666' }}>No bookings found</p>
            ) : (
              <div style={{ display: 'grid', gap: 10, maxHeight: '60vh', overflowY: 'auto' }}>
                {bookings.map(b => {
                  const nights = Math.max(0, Math.round((new Date(b.endDate) - new Date(b.startDate)) / (1000*60*60*24)));
                  const rate = b.room?.price || 0;
                  const total = nights * rate;
                  return (
                    <div key={b.id} style={{ border: '1px solid #eee', borderRadius: 6, padding: 10 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <div style={{ fontWeight: 700 }}>{b.room?.name || 'Room'}</div>
                          <div style={{ fontSize: 12, color: '#666' }}>{new Date(b.startDate).toLocaleDateString()} → {new Date(b.endDate).toLocaleDateString()} • {nights} night(s)</div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontWeight: 700, color: '#5b4eff' }}>₹{Number(total || 0).toFixed(2)}</div>
                          <button onClick={() => handleCancel(b.id)} style={{ marginTop: 8, padding: '6px 10px', background: '#dc2626', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer' }}>Cancel</button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

export default Header;
