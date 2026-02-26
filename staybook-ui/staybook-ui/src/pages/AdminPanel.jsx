import React, { useEffect, useState } from "react";
import HotelService from "../services/HotelService";
import RoomService from "../services/RoomService";
import { getRoleFromStorage, isAdminRole } from "../utils/auth";

function AdminPanel() {
  const [hotels, setHotels] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [activeTab, setActiveTab] = useState("hotels");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Hotel form state
  const [hotelForm, setHotelForm] = useState({ name: "", city: "", address: "" });
  const [showHotelForm, setShowHotelForm] = useState(false);

  // Room form state
  const [roomForm, setRoomForm] = useState({ name: "", type: "", price: "", hotelId: "" });
  const [showRoomForm, setShowRoomForm] = useState(false);

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const storedRole = getRoleFromStorage();
  const isAdmin = isAdminRole(storedRole || user?.role);

  useEffect(() => {
    if (!isAdmin) return;
    loadHotels();
    loadRooms();
  }, []);

  const loadHotels = async () => {
    try {
      const res = await HotelService.getAllHotels();
      setHotels(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError("Failed to load hotels");
      setHotels([]);
    }
  };

  const loadRooms = async () => {
    try {
      const res = await RoomService.getAllRooms();
      setRooms(Array.isArray(res.data) ? res.data : []);
      setLoading(false);
    } catch (err) {
      setError("Failed to load rooms");
      setRooms([]);
      setLoading(false);
    }
  };

  // Hotel handlers
  const handleAddHotel = async (e) => {
    e.preventDefault();
    if (!hotelForm.name.trim() || !hotelForm.city.trim()) {
      setError("Hotel name and city are required");
      return;
    }

    try {
      await HotelService.createHotel(hotelForm);
      setSuccess("Hotel added successfully");
      setHotelForm({ name: "", city: "", address: "" });
      setShowHotelForm(false);
      loadHotels();
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError("Failed to add hotel");
    }
  };

  const handleDeleteHotel = async (hotelId) => {
    if (!window.confirm("Are you sure you want to delete this hotel?")) return;

    try {
      await HotelService.deleteHotel(hotelId);
      setSuccess("Hotel deleted successfully");
      loadHotels();
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError("Failed to delete hotel");
    }
  };

  // Room handlers
  const handleAddRoom = async (e) => {
    e.preventDefault();
    if (!roomForm.name.trim() || !roomForm.type.trim() || !roomForm.price) {
      setError("All room fields are required");
      return;
    }

    if (!roomForm.hotelId) {
      setError("Please select a hotel");
      return;
    }

    try {
      const roomData = {
        name: roomForm.name,
        type: roomForm.type,
        price: parseFloat(roomForm.price),
        hotel: { id: parseInt(roomForm.hotelId) },
      };
      await RoomService.createRoom(roomData);
      setSuccess("Room added successfully");
      setRoomForm({ name: "", type: "", price: "", hotelId: "" });
      setShowRoomForm(false);
      loadRooms();
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError("Failed to add room");
    }
  };

  const handleDeleteRoom = async (roomId) => {
    if (!window.confirm("Are you sure you want to delete this room?")) return;

    try {
      await RoomService.deleteRoom(roomId);
      setSuccess("Room deleted successfully");
      loadRooms();
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError("Failed to delete room");
    }
  };

  const clearMessages = () => {
    setError("");
    setSuccess("");
  };

  return (
    <div className="page" style={{ maxWidth: "1200px", margin: "0 auto" }}>
      <div style={{ marginBottom: "20px" }}>
        <div style={{ background: 'linear-gradient(135deg, #f8fafc 0%, #eef2ff 100%)', padding: '18px', borderRadius: '10px', textAlign: 'center' }}>
          <h1 style={{ margin: 0, fontSize: '1.6em', color: '#000', fontWeight: 800 }}>🔐 Admin Panel</h1>
          <p style={{ margin: '6px 0 0 0', color: '#111', fontSize: '0.98em' }}>Manage hotels and rooms</p>
        </div>
      </div>

      {/* Messages */}
      {error && (
        <div
          style={{
            padding: "12px",
            background: "#fee",
            color: "#c33",
            borderRadius: "6px",
            marginBottom: "20px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span>{error}</span>
          <button
            onClick={clearMessages}
            style={{
              background: "none",
              border: "none",
              color: "#c33",
              cursor: "pointer",
              fontSize: "18px",
            }}
          >
            ✕
          </button>
        </div>
      )}

      {success && (
        <div
          style={{
            padding: "12px",
            background: "#efe",
            color: "#3c3",
            borderRadius: "6px",
            marginBottom: "20px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span>✓ {success}</span>
          <button
            onClick={clearMessages}
            style={{
              background: "none",
              border: "none",
              color: "#3c3",
              cursor: "pointer",
              fontSize: "18px",
            }}
          >
            ✕
          </button>
        </div>
      )}

      {/* Tabs */}
      <div
        style={{
          display: "flex",
          gap: "10px",
          borderBottom: "2px solid #e2e8f0",
          marginBottom: "30px",
        }}
      >
        <button
          onClick={() => {
            setActiveTab("hotels");
            clearMessages();
          }}
          style={{
            padding: "12px 24px",
            background: activeTab === "hotels" ? "#5b4eff" : "transparent",
            color: activeTab === "hotels" ? "white" : "#64748b",
            border: "none",
            cursor: "pointer",
            fontWeight: "600",
            borderBottom:
              activeTab === "hotels" ? "3px solid #5b4eff" : "none",
            fontSize: "15px",
          }}
        >
          🏨 Hotels
        </button>
        <button
          onClick={() => {
            setActiveTab("rooms");
            clearMessages();
          }}
          style={{
            padding: "12px 24px",
            background: activeTab === "rooms" ? "#5b4eff" : "transparent",
            color: activeTab === "rooms" ? "white" : "#64748b",
            border: "none",
            cursor: "pointer",
            fontWeight: "600",
            borderBottom: activeTab === "rooms" ? "3px solid #5b4eff" : "none",
            fontSize: "15px",
          }}
        >
          🛏️ Rooms
        </button>
      </div>

      {/* Hotels Tab */}
      {activeTab === "hotels" && (
        <div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "25px",
            }}
          >
            <h2 style={{ margin: "0" }}>Hotels</h2>
            <button
              onClick={() => {
                setShowHotelForm(!showHotelForm);
                clearMessages();
              }}
              style={{
                padding: "10px 20px",
                background: "#5b4eff",
                color: "white",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
                fontWeight: "600",
                fontSize: "14px",
              }}
            >
              {showHotelForm ? "✕ Cancel" : "+ Add Hotel"}
            </button>
          </div>

          {showHotelForm && (
            <div
              style={{
                background: "#f8f9fb",
                padding: "20px",
                borderRadius: "12px",
                marginBottom: "25px",
                border: "1px solid #e2e8f0",
              }}
            >
              <form onSubmit={handleAddHotel} style={{ display: "grid", gap: "15px" }}>
                <div>
                  <label
                    style={{
                      display: "block",
                      marginBottom: "6px",
                      fontWeight: "600",
                      color: "#334155",
                      fontSize: "14px",
                    }}
                  >
                    Hotel Name *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., Grand Plaza Hotel"
                    value={hotelForm.name}
                    onChange={(e) =>
                      setHotelForm({ ...hotelForm, name: e.target.value })
                    }
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      border: "1px solid #cbd5e1",
                      borderRadius: "6px",
                      fontSize: "14px",
                      boxSizing: "border-box",
                    }}
                  />
                </div>
                <div>
                  <label
                    style={{
                      display: "block",
                      marginBottom: "6px",
                      fontWeight: "600",
                      color: "#334155",
                      fontSize: "14px",
                    }}
                  >
                    City *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., New York"
                    value={hotelForm.city}
                    onChange={(e) =>
                      setHotelForm({ ...hotelForm, city: e.target.value })
                    }
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      border: "1px solid #cbd5e1",
                      borderRadius: "6px",
                      fontSize: "14px",
                      boxSizing: "border-box",
                    }}
                  />
                </div>
                <div>
                  <label
                    style={{
                      display: "block",
                      marginBottom: "6px",
                      fontWeight: "600",
                      color: "#334155",
                      fontSize: "14px",
                    }}
                  >
                    Address (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., 123 Main Street"
                    value={hotelForm.address}
                    onChange={(e) =>
                      setHotelForm({ ...hotelForm, address: e.target.value })
                    }
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      border: "1px solid #cbd5e1",
                      borderRadius: "6px",
                      fontSize: "14px",
                      boxSizing: "border-box",
                    }}
                  />
                </div>
                <button
                  type="submit"
                  style={{
                    padding: "10px 20px",
                    background: "#059669",
                    color: "white",
                    border: "none",
                    borderRadius: "6px",
                    cursor: "pointer",
                    fontWeight: "600",
                    fontSize: "14px",
                  }}
                >
                  ✓ Add Hotel
                </button>
              </form>
            </div>
          )}

          {loading ? (
            <p style={{ textAlign: "center", color: "#94a3b8" }}>Loading...</p>
          ) : hotels.length === 0 ? (
            <p
              style={{
                textAlign: "center",
                color: "#94a3b8",
                padding: "40px 20px",
                background: "#f8f9fb",
                borderRadius: "12px",
              }}
            >
              No hotels yet. Add one to get started!
            </p>
          ) : (
            <div
              style={{
                display: "grid",
                gap: "15px",
                gridTemplateColumns:
                  "repeat(auto-fill, minmax(300px, 1fr))",
              }}
            >
              {Array.isArray(hotels) && hotels.map((hotel) => (
                <div
                  key={hotel.id}
                  style={{
                    background: "white",
                    border: "1px solid #e2e8f0",
                    borderRadius: "12px",
                    padding: "20px",
                    boxShadow: "0 2px 6px rgba(0,0,0,0.08)",
                  }}
                >
                  <h3 style={{ margin: "0 0 8px 0", color: "#1e293b" }}>
                    {hotel.name}
                  </h3>
                  <p style={{ margin: "0 0 4px 0", color: "#64748b" }}>
                    📍 {hotel.city}
                  </p>
                  {hotel.address && (
                    <p style={{ margin: "0 0 4px 0", color: "#94a3b8", fontSize: "13px" }}>
                      {hotel.address}
                    </p>
                  )}
                  <p style={{ margin: "0 0 15px 0", color: "#94a3b8", fontSize: "13px" }}>
                    ID: {hotel.id}
                  </p>
                  <div style={{ display: "flex", gap: "10px" }}>
                    <button
                      onClick={() => handleDeleteHotel(hotel.id)}
                      style={{
                        flex: 1,
                        padding: "8px 12px",
                        background: "#dc2626",
                        color: "white",
                        border: "none",
                        borderRadius: "6px",
                        cursor: "pointer",
                        fontWeight: "600",
                        fontSize: "13px",
                      }}
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Rooms Tab */}
      {activeTab === "rooms" && (
        <div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "25px",
            }}
          >
            <h2 style={{ margin: "0" }}>Rooms</h2>
            <button
              onClick={() => {
                setShowRoomForm(!showRoomForm);
                clearMessages();
              }}
              style={{
                padding: "10px 20px",
                background: "#5b4eff",
                color: "white",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
                fontWeight: "600",
                fontSize: "14px",
              }}
            >
              {showRoomForm ? "✕ Cancel" : "+ Add Room"}
            </button>
          </div>

          {showRoomForm && (
            <div
              style={{
                background: "#f8f9fb",
                padding: "20px",
                borderRadius: "12px",
                marginBottom: "25px",
                border: "1px solid #e2e8f0",
              }}
            >
              <form onSubmit={handleAddRoom} style={{ display: "grid", gap: "15px" }}>
                <div>
                  <label
                    style={{
                      display: "block",
                      marginBottom: "6px",
                      fontWeight: "600",
                      color: "#334155",
                      fontSize: "14px",
                    }}
                  >
                    Select Hotel *
                  </label>
                  <select
                    value={roomForm.hotelId}
                    onChange={(e) =>
                      setRoomForm({ ...roomForm, hotelId: e.target.value })
                    }
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      border: "1px solid #cbd5e1",
                      borderRadius: "6px",
                      fontSize: "14px",
                      boxSizing: "border-box",
                    }}
                  >
                    <option value="">-- Choose a hotel --</option>
                    {hotels.map((hotel) => (
                      <option key={hotel.id} value={hotel.id}>
                        {hotel.name} ({hotel.city})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    style={{
                      display: "block",
                      marginBottom: "6px",
                      fontWeight: "600",
                      color: "#334155",
                      fontSize: "14px",
                    }}
                  >
                    Room Name *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., Deluxe Room 101"
                    value={roomForm.name}
                    onChange={(e) =>
                      setRoomForm({ ...roomForm, name: e.target.value })
                    }
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      border: "1px solid #cbd5e1",
                      borderRadius: "6px",
                      fontSize: "14px",
                      boxSizing: "border-box",
                    }}
                  />
                </div>
                <div>
                  <label
                    style={{
                      display: "block",
                      marginBottom: "6px",
                      fontWeight: "600",
                      color: "#334155",
                      fontSize: "14px",
                    }}
                  >
                    Room Type *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., Deluxe, Suite, Standard"
                    value={roomForm.type}
                    onChange={(e) =>
                      setRoomForm({ ...roomForm, type: e.target.value })
                    }
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      border: "1px solid #cbd5e1",
                      borderRadius: "6px",
                      fontSize: "14px",
                      boxSizing: "border-box",
                    }}
                  />
                </div>
                <div>
                  <label
                    style={{
                      display: "block",
                      marginBottom: "6px",
                      fontWeight: "600",
                      color: "#334155",
                      fontSize: "14px",
                    }}
                  >
                    Price Per Night *
                  </label>
                  <input
                    type="number"
                    placeholder="e.g., 150"
                    value={roomForm.price}
                    onChange={(e) =>
                      setRoomForm({ ...roomForm, price: e.target.value })
                    }
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      border: "1px solid #cbd5e1",
                      borderRadius: "6px",
                      fontSize: "14px",
                      boxSizing: "border-box",
                    }}
                  />
                </div>
                <button
                  type="submit"
                  style={{
                    padding: "10px 20px",
                    background: "#059669",
                    color: "white",
                    border: "none",
                    borderRadius: "6px",
                    cursor: "pointer",
                    fontWeight: "600",
                    fontSize: "14px",
                  }}
                >
                  ✓ Add Room
                </button>
              </form>
            </div>
          )}

          {loading ? (
            <p style={{ textAlign: "center", color: "#94a3b8" }}>Loading...</p>
          ) : rooms.length === 0 ? (
            <p
              style={{
                textAlign: "center",
                color: "#94a3b8",
                padding: "40px 20px",
                background: "#f8f9fb",
                borderRadius: "12px",
              }}
            >
              No rooms yet. Add one to get started!
            </p>
          ) : (
            <div
              style={{
                display: "grid",
                gap: "15px",
                gridTemplateColumns:
                  "repeat(auto-fill, minmax(300px, 1fr))",
              }}
            >
              {Array.isArray(rooms) && rooms.map((room) => (
                <div
                  key={room.id}
                  style={{
                    background: "white",
                    border: "1px solid #e2e8f0",
                    borderRadius: "12px",
                    padding: "20px",
                    boxShadow: "0 2px 6px rgba(0,0,0,0.08)",
                  }}
                >
                  <h3 style={{ margin: "0 0 8px 0", color: "#1e293b" }}>
                    {room.name}
                  </h3>
                  <p style={{ margin: "0 0 4px 0", color: "#64748b" }}>
                    {room.type}
                  </p>
                  <p style={{ margin: "0 0 4px 0", color: "#059669", fontWeight: "600" }}>
                    ${room.price}/night
                  </p>
                  {room.hotel && (
                    <p style={{ margin: "0 0 15px 0", color: "#94a3b8", fontSize: "13px" }}>
                      Hotel: {room.hotel.name}
                    </p>
                  )}
                  <p style={{ margin: "0 0 15px 0", color: "#94a3b8", fontSize: "13px" }}>
                    ID: {room.id}
                  </p>
                  <div style={{ display: "flex", gap: "10px" }}>
                    <button
                      onClick={() => handleDeleteRoom(room.id)}
                      style={{
                        flex: 1,
                        padding: "8px 12px",
                        background: "#dc2626",
                        color: "white",
                        border: "none",
                        borderRadius: "6px",
                        cursor: "pointer",
                        fontWeight: "600",
                        fontSize: "13px",
                      }}
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default AdminPanel;
