import { createApp } from 'vue'
import './assets/css/global/style.css'
import App from './App.vue'
import '@fortawesome/fontawesome-free/css/all.min.css'
import router from './router'
import axios from 'axios'   
import { refreshAuthToken } from './utils/auth';
        
axios.interceptors.response.use(
    response => response,
    async error => {
      const originalRequest = error.config;
      
      if (error.response.status === 401 && !originalRequest._retry) {
        originalRequest._retry = true;
        
        const newToken = await refreshAuthToken();
        if (newToken) {
          originalRequest.headers['Authorization'] = `Bearer ${newToken}`;
          return axios(originalRequest);
        }
      }
      
      return Promise.reject(error);
    }
  );
axios.defaults.withCredentials = true 

createApp(App).use(router).mount('#app')
