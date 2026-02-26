import React, { useEffect, useState } from "react";
import { useParams, Link, useLocation } from "react-router-dom";
import RoomService from "../services/RoomService";
import RoomImageCarousel from "../components/RoomImageCarousel";
import { getRoleFromStorage, isAdminRole } from "../utils/auth";
import { getRoomThumbnail } from "../data/images";

function Rooms() {
  const { hotelId } = useParams();
  const location = useLocation();
  // Treat explicit '/rooms/all' path as hotelId = 'all'
  const effectiveHotelId = hotelId ?? (location.pathname.includes('/rooms/all') ? 'all' : undefined);
  const [rooms, setRooms] = useState([]);
  const [ratingMap, setRatingMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredRooms, setFilteredRooms] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ name: '', type: '', price: '' });
  const [error, setError] = useState('');
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const storedRole = getRoleFromStorage();
  const isAdmin = isAdminRole(storedRole || user?.role);

  useEffect(() => {
    // Use effectiveHotelId to support both '/rooms/all' and '/rooms/:hotelId'
    if (!effectiveHotelId) {
      setRooms([]);
      setFilteredRooms([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    if (effectiveHotelId === "all") {
      // Show only available rooms from all hotels
      RoomService.getAllRooms()
        .then((res) => {
          const data = Array.isArray(res.data) ? res.data : [];
          const available = data.filter(r => r.available !== false);
          setRooms(available);
          setFilteredRooms(available);
          // fetch averages for visible rooms
          Promise.all(available.map(r =>
            RoomService.getAverageRating(r.id).then(res => ({ id: r.id, avg: res.data.average || 0, count: res.data.count || 0 })).catch(()=>({ id: r.id, avg:0, count:0 }))
          )).then(results => {
            const map = {};
            results.forEach(it => map[it.id] = { average: it.avg, count: it.count });
            setRatingMap(map);
          }).catch(()=>{});
          setLoading(false);
        })
        .catch(() => {
          setRooms([]);
          setFilteredRooms([]);
          setLoading(false);
        });
    } else {
      // Show only available rooms for a specific hotel
      RoomService.getRoomsByHotel(effectiveHotelId)
        .then((res) => {
          const data = Array.isArray(res.data) ? res.data : [];
          const available = data.filter(r => r.available !== false);
          setRooms(available);
          setFilteredRooms(available);
          Promise.all(available.map(r =>
            RoomService.getAverageRating(r.id).then(res => ({ id: r.id, avg: res.data.average || 0, count: res.data.count || 0 })).catch(()=>({ id: r.id, avg:0, count:0 }))
          )).then(results => {
            const map = {};
            results.forEach(it => map[it.id] = { average: it.avg, count: it.count });
            setRatingMap(map);
          }).catch(()=>{});
          setLoading(false);
        })
        .catch(() => {
          setRooms([]);
          setFilteredRooms([]);
          setLoading(false);
        });
    }
  }, [effectiveHotelId, location.pathname]);

  // Search/Filter rooms
  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredRooms(rooms);
    } else {
      const query = searchQuery.toLowerCase();
      const filtered = rooms.filter(room => {
        const name = room.name?.toLowerCase() || '';
        const type = room.type?.toLowerCase() || '';
        const price = room.price?.toString() || '';
        
        return name.includes(query) || type.includes(query) || price.includes(query);
      });
      setFilteredRooms(filtered);
    }
  }, [searchQuery, rooms]);

  const handleAddRoom = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.type || !formData.price) {
      setError('All fields are required');
      return;
    }

    try {
      const roomData = {
        name: formData.name,
        type: formData.type,
        price: parseFloat(formData.price),
        hotel: hotelId !== 'all' ? { id: parseInt(hotelId) } : null
      };
      await RoomService.createRoom(roomData);
      setRooms([...rooms, { ...roomData, id: Date.now() }]);
      setFormData({ name: '', type: '', price: '' });
      setShowForm(false);
      setError('');
    } catch (err) {
      setError('Failed to add room');
    }
  };

  const handleDeleteRoom = async (roomId) => {
    if (!window.confirm('Are you sure you want to delete this room?')) return;

    try {
      await RoomService.deleteRoom(roomId);
      setRooms(rooms.filter(r => r.id !== roomId));
    } catch (err) {
      setError('Failed to delete room');
    }
  };

  return (
    <div className="page">
      <div style={{ background: 'linear-gradient(135deg, #f8fafc 0%, #eef2ff 100%)', padding: '22px', borderRadius: '10px', marginBottom: '20px', textAlign: 'center' }}>
        <h1 style={{ margin: 0, fontSize: '1.8em', color: '#000', fontWeight: 800 }}>Available Rooms</h1>
        <p style={{ margin: '8px 0 0 0', color: '#111', fontSize: '1.05em' }}>Choose your perfect room and complete the booking</p>
      </div>

      {/* Admin Section */}
      {isAdmin && hotelId !== 'all' && (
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
              {showForm ? '✕ Cancel' : '+ Add Room'}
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
            <form onSubmit={handleAddRoom} style={{ display: 'grid', gap: '12px' }}>
              <input
                type="text"
                placeholder="Room Name"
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
                placeholder="Room Type (e.g., Deluxe, Suite)"
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                style={{
                  padding: '10px',
                  border: '1px solid #cbd5e1',
                  borderRadius: '6px',
                  fontSize: '14px'
                }}
              />
              <input
                type="number"
                placeholder="Price per Night"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                step="0.01"
                min="0"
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
                ✓ Save Room
              </button>
            </form>
          )}
        </div>
      )}

      {/* Search Box */}
      <div style={{ maxWidth: '600px', marginLeft: 'auto', marginRight: 'auto', marginBottom: '30px' }}>
        <input
          type="text"
          placeholder="🔍 Search by room name, type, or price..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{
            width: '100%',
            padding: '12px 15px',
            fontSize: '1em',
            border: '2px solid #e2e8f0',
            borderRadius: '8px',
            boxSizing: 'border-box',
            transition: 'border-color 0.3s',
          }}
          onFocus={(e) => e.target.style.borderColor = '#5b4eff'}
          onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
        />
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', fontSize: '1.2em', color: '#5b4eff' }}>
          ⏳ Loading rooms...
        </div>
      ) : filteredRooms.length === 0 ? (
        <div style={{ textAlign: 'center', fontSize: '1.1em', color: '#64748b', padding: '40px' }}>
          {searchQuery ? `No rooms match "${searchQuery}"` : "No rooms available"}
        </div>
      ) : (
        <div>
          <p style={{ textAlign: 'center', color: '#94a3b8', marginBottom: '20px' }}>
            Showing {filteredRooms.length} of {rooms.length} room(s)
          </p>
          <div className="grid">
            {filteredRooms.map((room) => (
              <div key={room.id} className="card" style={{ position: 'relative' }}>
                <div style={{ padding: 0 }}>
                  <RoomImageCarousel roomId={room.id} />
                </div>

                {isAdmin && (
                  <button
                    onClick={() => handleDeleteRoom(room.id)}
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
                  <h3>{room.name}</h3>
                  <div style={{ marginBottom: 6, color: '#334155' }}>
                    <strong style={{ marginRight: 8 }}>{(ratingMap[room.id]?.average || 0).toFixed(1)}</strong>
                    <span style={{ color: '#f59e0b' }}>{'★'.repeat(Math.round(ratingMap[room.id]?.average || 0))}</span>
                    <span style={{ marginLeft: 8, color: '#64748b' }}>({ratingMap[room.id]?.count || 0})</span>
                  </div>
                  <p>🛏️ Type: <strong>{room.type}</strong></p>
                  <p className="price">₹{room.price} / night</p>

                  <Link to={`/book/${room.id}`} className="card-button success-btn">
                    Book Now →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default Rooms;
