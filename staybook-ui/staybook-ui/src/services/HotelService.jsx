import axios from "axios";

const API_URL = "http://localhost:8080/api/hotels";

class HotelService {
  getAllHotels() {
    return axios.get(API_URL);
  }

  createHotel(hotel) {
    return axios.post(API_URL, hotel);
  }

  deleteHotel(hotelId) {
    return axios.delete(`${API_URL}/${hotelId}`);
  }

  updateHotel(hotelId, hotel) {
    return axios.put(`${API_URL}/${hotelId}`, hotel);
  }
}

export default new HotelService();
