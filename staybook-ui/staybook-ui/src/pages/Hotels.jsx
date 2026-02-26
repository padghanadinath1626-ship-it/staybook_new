import React, { useEffect, useState } from "react";
import HotelService from "../services/HotelService";
import RoomService from "../services/RoomService";
import { Link } from "react-router-dom";
import { getRoleFromStorage, isAdminRole } from "../utils/auth";
import { getHotelThumbnail } from "../data/images";

function Hotels() {
  const [hotels, setHotels] = useState([]);
  const [hotelRatings, setHotelRatings] = useState({});
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ name: '', city: '', address: '' });
  const [error, setError] = useState('');
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const storedRole = getRoleFromStorage();
  const isAdmin = isAdminRole(storedRole || user?.role);

  useEffect(() => {
    HotelService.getAllHotels()
      .then((res) => {
        setHotels(res.data || []);
        setLoading(false);
      })
      .catch(() => {
        setHotels([]);
        setLoading(false);
      });
  }, []);

  // compute hotel-level averages by aggregating room averages
  useEffect(() => {
    if (!hotels || hotels.length === 0) return;
    hotels.forEach(hotel => {
      RoomService.getRoomsByHotel(hotel.id)
        .then(res => {
          const rooms = Array.isArray(res.data) ? res.data : [];
          if (rooms.length === 0) {
            setHotelRatings(prev => ({ ...prev, [hotel.id]: { average: 0, count: 0 } }));
            return;
          }

          // fetch averages for rooms
          Promise.all(rooms.map(r => RoomService.getAverageRating(r.id).then(rr => rr.data).catch(()=>({ average:0, count:0 }))))
            .then(results => {
              let total = 0; let totalCount = 0;
              results.forEach(it => {
                const avg = Number(it.average || 0);
                const cnt = Number(it.count || 0);
                total += avg * (cnt || 1); // weight by count, fallback 1
                totalCount += (cnt || 1);
              });
              const hotelAvg = totalCount === 0 ? 0 : (total / totalCount);
              setHotelRatings(prev => ({ ...prev, [hotel.id]: { average: hotelAvg, count: totalCount } }));
            }).catch(()=>{});
        }).catch(()=>{});
    });
  }, [hotels]);

  const handleAddHotel = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.city) {
      setError('Hotel name and city are required');
      return;
    }

    try {
      await HotelService.createHotel(formData);
      setHotels([...hotels, { ...formData, id: Date.now() }]);
      setFormData({ name: '', city: '', address: '' });
      setShowForm(false);
      setError('');
    } catch (err) {
      setError('Failed to add hotel');
    }
  };

  const handleDeleteHotel = async (hotelId) => {
    if (!window.confirm('Are you sure you want to delete this hotel?')) return;

    try {
      await HotelService.deleteHotel(hotelId);
      setHotels(hotels.filter(h => h.id !== hotelId));
    } catch (err) {
      setError('Failed to delete hotel');
    }
  };

  return (
    <div className="page">
      <div style={{ background: 'linear-gradient(135deg, #f8fafc 0%, #eef2ff 100%)', padding: '24px', borderRadius: '10px', marginBottom: '20px', textAlign: 'center' }}>
        <h1 style={{ margin: 0, fontSize: '1.8em', color: '#000', fontWeight: 800 }}>Discover Our Hotels</h1>
        <p style={{ margin: '8px 0 0 0', color: '#111', fontSize: '1.05em' }}>Find the perfect accommodation for your next getaway</p>
      </div>

      {/* Admin Section */}
      {isAdmin && (
        <div style={{
          maxWidth: '600px',
          marginLeft: 'auto',
          marginRight: 'auto',
          marginBottom: '30px',
          padding: '20px',
          background: '#f0f4ff',
          borderRadius: '12px',
          border: '2px solid #5b4eff'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
            <h3 style={{ margin: 0, color: '#5b4eff' }}>🔐 Admin Controls</h3>
            <button
              onClick={() => setShowForm(!showForm)}
              style={{
                padding: '8px 16px',
                background: '#5b4eff',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: '14px'
              }}
            >
              {showForm ? '✕ Cancel' : '+ Add Hotel'}
            </button>
          </div>

          {error && (
            <div style={{
              padding: '10px',
              background: '#fee',
              color: '#c33',
              borderRadius: '6px',
              marginBottom: '10px',
              fontSize: '14px'
            }}>
              ⚠️ {error}
            </div>
          )}

          {showForm && (
            <form onSubmit={handleAddHotel} style={{ display: 'grid', gap: '12px' }}>
              <input
                type="text"
                placeholder="Hotel Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                style={{
                  padding: '10px',
                  border: '1px solid #cbd5e1',
                  borderRadius: '6px',
                  fontSize: '14px'
                }}
              />
              <input
                type="text"
                placeholder="City"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                style={{
                  padding: '10px',
                  border: '1px solid #cbd5e1',
                  borderRadius: '6px',
                  fontSize: '14px'
                }}
              />
              <input
                type="text"
                placeholder="Address (Optional)"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                style={{
                  padding: '10px',
                  border: '1px solid #cbd5e1',
                  borderRadius: '6px',
                  fontSize: '14px'
                }}
              />
              <button
                type="submit"
                style={{
                  padding: '10px',
                  background: '#059669',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: 600
                }}
              >
                ✓ Save Hotel
              </button>
            </form>
          )}
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: 'center', fontSize: '1.2em', color: '#5b4eff' }}>
          ⏳ Loading hotels...
        </div>
      ) : hotels.length === 0 ? (
        <div style={{ textAlign: 'center', color: '#94a3b8', padding: '40px' }}>
          <p>No hotels available</p>
        </div>
      ) : (
        <div className="grid">
          {hotels.map((hotel) => (
            <div key={hotel.id} className="card" style={{ position: 'relative' }}>
              <img
                src={getHotelThumbnail(hotel.id)}
                className="card-image"
                alt={hotel.name}
              />

              {isAdmin && (
                <button
                  onClick={() => handleDeleteHotel(hotel.id)}
                  style={{
                    position: 'absolute',
                    top: '10px',
                    right: '10px',
                    background: '#dc2626',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    padding: '6px 12px',
                    cursor: 'pointer',
                    fontWeight: 600,
                    fontSize: '12px'
                  }}
                >
                  🗑️ Delete
                </button>
              )}

              <div className="card-content">
                <h3>{hotel.name}</h3>
                <p>📍 {hotel.city || hotel.address}</p>

                <Link to={`/rooms/${hotel.id}`} className="card-button">
                  View Rooms →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Hotels;
