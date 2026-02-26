import axios from "axios";

const API_URL = "http://localhost:8080/api";

const axiosInstance = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

class EmailService {
  /**
   * Send check-in reminder email (24 hours before)
   */
  sendCheckInReminder(bookingId, userEmail, roomName, checkInDate, userName) {
    try {
      return axiosInstance.post('/notifications/send-checkin-email', {
        bookingId,
        email: userEmail,
        roomName,
        checkInDate,
        userName
      }).catch(err => {
        console.warn('Check-in email failed:', err.response?.data || err.message);
        return null;
      });
    } catch (err) {
      console.warn('Check-in email error:', err);
      return null;
    }
  }

  /**
   * Send check-out reminder email (12 hours before)
   */
  sendCheckOutReminder(bookingId, userEmail, roomName, checkOutDate, userName) {
    try {
      return axiosInstance.post('/notifications/send-checkout-email', {
        bookingId,
        email: userEmail,
        roomName,
        checkOutDate,
        userName
      }).catch(err => {
        console.warn('Check-out email failed:', err.response?.data || err.message);
        return null;
      });
    } catch (err) {
      console.warn('Check-out email error:', err);
      return null;
    }
  }
}

export default new EmailService();
