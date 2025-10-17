// pet-grooming-front-end src/services/socketService.js
import { io } from 'socket.io-client';

class SocketService {
  constructor() {
    this.socket = null;
    this.isConnected = false;
  }

  connect() {
    try {
      const token = localStorage.getItem('authToken');
      
      if (!token) {
        console.error('No auth token found');
        return null;
      }

      // Connect with authentication
      this.socket = io('http://localhost:3000', {
        auth: {
          token: token
        },
        transports: ['websocket', 'polling']
      });

      // Set up event listeners
      this.socket.on('connect', () => {
        console.log('Socket.io connected');
        this.isConnected = true;
        window.dispatchEvent(new Event('socket-connected'));
      });

      this.socket.on('disconnect', () => {
        console.log('Socket.io disconnected');
        this.isConnected = false;
        window.dispatchEvent(new Event('socket-disconnected'));
      });

      this.socket.on('connect_error', (error) => {
        console.error('Socket connection error:', error);
      });

      return this.socket;

    } catch (error) {
      console.error('Error connecting socket:', error);
      return null;
    }
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
    }
  }

  on(event, callback) {
    if (this.socket) {
      this.socket.on(event, callback);
    }
  }

  off(event, callback) {
    if (this.socket) {
      this.socket.off(event, callback);
    }
  }

  emit(event, data) {
    if (this.socket) {
      this.socket.emit(event, data);
    }
  }

  getSocket() {
    return this.socket;
  }
}

// Export as singleton instance
export default new SocketService();