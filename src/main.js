import { createApp } from 'vue'
import './assets/css/global/style.css'
import App from './App.vue'
import '@fortawesome/fontawesome-free/css/all.min.css'
import router from './router'
import axios from 'axios'   
import VCalendar from 'v-calendar'
import 'v-calendar/style.css'
// ADD THIS:
import { startTokenExpirationTimer, stopTokenExpirationTimer } from './utils/auth'
        
axios.interceptors.response.use(
    response => response,
    async error => {
      if (error.response?.status === 401) {
        localStorage.removeItem('authToken');
        localStorage.removeItem('user');
        stopTokenExpirationTimer(); // Stop timer on logout
        
        if (window.location.pathname !== '/login') {
          window.location.href = '/login';
        }
      }
      
      return Promise.reject(error);
    }
);

axios.defaults.withCredentials = true 

// START TIMER IF USER IS LOGGED IN
if (localStorage.getItem('authToken')) {
  startTokenExpirationTimer();
}

createApp(App).use(router).use(VCalendar, {}).mount('#app')