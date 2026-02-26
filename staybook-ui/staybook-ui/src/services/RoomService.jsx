import axios from "./api";

const API_URL = "http://localhost:8080/api/rooms";
const RATING_API_URL = "http://localhost:8080/api/ratings";

class RoomService {

  // ✅ Get rooms by hotel
  getRoomsByHotel(hotelId) {
    return axios.get(`${API_URL}/hotel/${hotelId}`);
  }

  // ✅ Get all rooms
  getAllRooms() {
    return axios.get(API_URL);
  }

  // ✅ Create room
  createRoom(room) {
    return axios.post(API_URL, room);
  }

  // ✅ Delete room
  deleteRoom(roomId) {
    return axios.delete(`${API_URL}/${roomId}`);
  }

  // ✅ Update room
  updateRoom(roomId, room) {
    return axios.put(`${API_URL}/${roomId}`, room);
  }

  // Ratings
  getRoomRatings(roomId) {
    return axios.get(`${RATING_API_URL}/room/${roomId}`);
  }

  getAverageRating(roomId) {
    return axios.get(`${RATING_API_URL}/room/${roomId}/average`);
  }

  addRating(rating) {
    return axios.post(RATING_API_URL, rating);
  }
}

export default new RoomService();
