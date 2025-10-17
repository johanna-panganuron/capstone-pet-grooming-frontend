import axios from 'axios';

const API_URL = 'http://localhost:3000/api/auth';

export default {
  login(email, password) {
    return axios.post(`${API_URL}/login`, { email, password });
  },

  googleLogin() {
    return new Promise((resolve) => {
      const popup = window.open(
        `${API_URL}/google`,
        'googleAuth',
        'width=500,height=600'
      );

      const checkPopup = setInterval(() => {
        try {
          if (popup.closed) {
            clearInterval(checkPopup);
            resolve();
          }
        } catch (e) {
          console.error('Popup check error', e);
        }
      }, 500);
    });
  },

  getMe() {
    return axios.get(`${API_URL}/me`);
  },

  logout() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    delete axios.defaults.headers.common['Authorization'];
  },

  initialize() {
    const token = localStorage.getItem('authToken');
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
  }
};