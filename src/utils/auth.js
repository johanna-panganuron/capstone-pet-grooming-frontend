// src/utils/auth.js

export function logout() {
  localStorage.removeItem('authToken');
  localStorage.removeItem('user');
  window.location.href = '/login';
}

// Decode JWT to get expiration time (without verification)
function parseJwt(token) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (e) {
    return null;
  }
}

// Start a timer that checks token expiration
export function startTokenExpirationTimer() {
  // Clear any existing timer
  if (window.tokenExpirationTimer) {
    clearInterval(window.tokenExpirationTimer);
  }

  // Check every second
  window.tokenExpirationTimer = setInterval(() => {
    const token = localStorage.getItem('authToken');
    
    if (!token) {
      clearInterval(window.tokenExpirationTimer);
      return;
    }

    const decoded = parseJwt(token);
    if (!decoded || !decoded.exp) {
      return;
    }

    // Check if token has expired (exp is in seconds, Date.now() is in ms)
    const currentTime = Math.floor(Date.now() / 1000);
    if (currentTime >= decoded.exp) {
      console.log('Token expired - logging out');
      clearInterval(window.tokenExpirationTimer);
      logout();
    }
  }, 1000); // Check every second
}

// Stop the timer (call this on logout)
export function stopTokenExpirationTimer() {
  if (window.tokenExpirationTimer) {
    clearInterval(window.tokenExpirationTimer);
    window.tokenExpirationTimer = null;
  }
}