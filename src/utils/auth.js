// src/utils/auth.js
export async function refreshAuthToken() {
    try {
      const response = await fetch('http://localhost:3000/api/auth/refresh-token', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
          'Content-Type': 'application/json'
        }
      });
  
      if (!response.ok) {
        throw new Error('Token refresh failed');
      }
  
      const data = await response.json();
      localStorage.setItem('authToken', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      return data.token;
    } catch (error) {
      console.error('Token refresh error:', error);
      // Clear auth data and redirect to login
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
      window.location.href = '/login';
      return null;
    }
  }