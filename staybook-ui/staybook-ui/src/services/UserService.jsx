import axios from "axios";

const API_URL = "http://localhost:8080/api/users";

class UserService {
  register(data) {
    return axios.post(`${API_URL}/register`, data);
  }

  sendOTP(email) {
    return axios.post(`${API_URL}/send-otp`, { email });
  }

  verifyOTPAndRegister(data) {
    return axios.post(`${API_URL}/verify-otp-register`, data);
  }

  login(data) {
    return axios.post(`${API_URL}/login`, data);
  }

  getUserCount() {
    return axios.get(`${API_URL}`);
  }

  getAll() {
    return axios.get(API_URL);
  }
}

export default new UserService();
