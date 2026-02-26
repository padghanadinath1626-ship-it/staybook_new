import axios from "axios";

const API_URL = "http://localhost:8080/api/bookings";

class BookingService {
  createBooking(data) {
    return axios.post(`${API_URL}`, data);
  }

  getBookingsByUser(userId) {
    return axios.get(`${API_URL}/user/${userId}`);
  }

  // Alias for compatibility
  getUserBookings(userId) {
    return this.getBookingsByUser(userId);
  }

  cancelBooking(bookingId) {
    return axios.delete(`${API_URL}/${bookingId}`);
  }

  createOrder(bookingId) {
    return axios.post("http://localhost:8080/api/payment/create-order", { bookingId });
  }

  verifyPayment(paymentData) {
    return axios.post("http://localhost:8080/api/payment/verify", paymentData);
  }

  refundBooking(bookingId) {
    return axios.post(`http://localhost:8080/api/payment/refund/${bookingId}`);
  }
}

export default new BookingService();
