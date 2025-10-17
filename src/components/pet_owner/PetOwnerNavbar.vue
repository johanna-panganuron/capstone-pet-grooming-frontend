<!-- src\components\pet_owner\PetOwnerNavbar.vue -->
<template>
  <div class="navbar-wrapper">
    <header class="navbar">
      <div class="navbar-left">
        <!-- Optional Sidebar Toggle -->
      </div>

      <div class="navbar-right">
        <!-- Notification Dropdown -->
        <div class="notification-wrapper" ref="notificationWrapper">
         
          <button 
            class="notification" 
            aria-label="Notifications"
            @click="toggleNotifications"
            :class="{ 'has-unread': unreadCount > 0 }"
          >
            <i class="fas fa-bell"></i>
            <span class="badge" v-if="unreadCount > 0">{{ displayCount }}</span>       
              
          </button>

          <!-- Notification Dropdown -->
          <div v-if="showNotifications" class="notification-dropdown">
            <div class="dropdown-pointer"></div>
            <div class="dropdown-header">
              <h4>Notifications</h4>
              <div class="header-actions">
                <button 
                  v-if="unreadCount > 0" 
                  @click="markAllAsRead"
                  class="mark-all-btn"
                  :disabled="loading"
                >
                  Mark all read
                </button>
                <button 
                  @click="loadNotifications" 
                  class="refresh-btn"
                  :disabled="loading"
                  title="Refresh notifications"
                >
                  <i class="fas fa-sync" :class="{ 'fa-spin': loading }"></i>
                </button>
              </div>
            </div>

            <div class="notification-list">
              <!-- Loading State -->
              <div v-if="loading && (!notifications || notifications.length === 0)" class="loading-state">
                <i class="fas fa-spinner fa-spin"></i>
                <span>Loading notifications...</span>
              </div>

              <!-- Empty State -->
              <div v-else-if="!notifications || notifications.length === 0" class="empty-state">
                <i class="fas fa-bell-slash"></i>
                <p>No notifications yet</p>
                <small>You'll be notified here when you have new updates</small>
              </div>

              <!-- Notification Items -->
              <div v-else class="notification-items">
                <div 
                  v-for="notification in notifications" 
                  :key="notification.id"
                  class="notification-item"
                  :class="{ 'unread': !notification.is_read }"
                >
                  <div class="notification-content" @click="markAsRead(notification.id)">
                    <div class="notification-icon">
                      <i :class="getNotificationIcon(notification.type)"></i>
                    </div>
                    <div class="notification-text">
                      <h5>{{ notification.title || 'Notification' }}</h5>
                      <p>{{ notification.message || 'No message' }}</p>
                      <small>{{ formatDate(notification.created_at) }}</small>
                    </div>
                  </div>
                  <button 
                    class="delete-btn" 
                    @click="deleteNotification(notification.id)"
                    title="Delete"
                    :disabled="loading"
                  >
                    <i class="fas fa-times"></i>
                  </button>
                </div>
              </div>

              <!-- Load More -->
              <div v-if="hasMore && !loading" class="load-more">
                <button @click="loadMore" class="load-more-btn">Load more</button>
              </div>
            </div>
          </div>
        </div>

        <div class="user-info" @click="openModal" role="button" tabindex="0">
          <img :src="userPhoto" :alt="userName" class="profile-photo" @error="handleImageError" />
          <span class="user-name">{{ userName }}</span>
        </div>
      </div>
    </header>

    <UserProfileModal
      :userId="user?.id"
      :visible="showModal"
      @close="closeModal" 
      @updated="handleUserUpdated"
    />
  </div>
</template>

<script>
import UserProfileModal from './UserProfileModal.vue';
import socketService from '@/services/socketService';
import axios from 'axios';

export default {
  name: 'PetOwnerNavbar',
  components: {
    UserProfileModal
  },
  props: {
    user: {
      type: Object, 
      default: null
    }
  },
  data() {
    return {
      showModal: false,
      localUser: null,
      imageError: false,
      
      // Notification state
      showNotifications: false,
      notifications: [],
      unreadCount: 0,
      loading: false,
      currentPage: 1,
      hasMore: true,
      pageSize: 100,

      isSocketConnected: false,
      socketListenersSetup: false,

      reconnectAttempts: 0,
    maxReconnectAttempts: 5,
    connectionTimeout: null,
    };
  },
  computed: {
    currentUser() {
      return this.localUser || this.user;
    },
    userPhoto() {
      if (this.imageError) {
        return '/default-profile.png';
      }

      const photoUrl = this.currentUser?.profile_photo_url;
      
      if (!photoUrl) {
        return '/default-profile.png';
      }

      if (photoUrl.startsWith('http://') || photoUrl.startsWith('https://')) {
        return photoUrl;
      }

      if (photoUrl.startsWith('/uploads/')) {
        return `http://localhost:3000${photoUrl}`;
      }

      return '/default-profile.png';
    },
    userName() {
      return this.currentUser?.name || 'Guest';
    },
    displayCount() {
      return this.unreadCount > 99 ? '99+' : this.unreadCount.toString();
    }
  },
  watch: {
    user: {
      handler(newUser, oldUser) {
        if (newUser) {
          this.localUser = { ...newUser };
          this.imageError = false;
          
          // ✅ IMPORTANT: Re-initialize socket when user changes
          if (!oldUser || oldUser.id !== newUser.id) {
            this.$nextTick(() => {
              this.initializeSocket();
            });
          }
        }
      },
      immediate: true,
      deep: true
    },
    userPhoto() {
      this.imageError = false;
    }
  },

  mounted() {
    this.initializeSocket();
    this.loadUnreadCount();
    
    // Refresh unread count periodically as fallback
    this.notificationInterval = setInterval(() => {
      if (!this.isSocketConnected) {
        this.loadUnreadCount();
      }
    }, 30000);

    // Click outside to close dropdown
    document.addEventListener('click', this.handleClickOutside);
    
    // Reconnect on window focus
    window.addEventListener('focus', this.checkSocketConnection);
    
    // Request notification permission on mount
    this.requestNotificationPermission();
  },

  beforeDestroy() {
    // Clean up Socket.io
    if (this.socket) {
      this.socket.disconnect();
    }
    
    socketService.disconnect();
    
    if (this.notificationInterval) {
      clearInterval(this.notificationInterval);
    }
    
    document.removeEventListener('click', this.handleClickOutside);
    window.removeEventListener('focus', this.checkSocketConnection);
  },

  methods: {
    testSocketConnection() {
    if (this.socket && this.socket.connected) {
      console.log('🧪 Testing socket connection...');
      this.socket.emit('ping', { 
        message: 'Testing socket connection',
        timestamp: Date.now(),
        userId: this.user?.id 
      });
      
      this.socket.once('pong', (data) => {
        console.log('✅ Socket test successful:', data);
      });
      
      // Set timeout for test response
      setTimeout(() => {
        if (this.socket && this.socket.connected) {
          console.log('Socket connection status:', this.socket.connected);
          console.log('Socket ID:', this.socket.id);
        }
      }, 1000);
    } else {
      console.log('❌ Socket not connected for testing');
    }
  },
    // ✅ FIXED: Request notification permission
    requestNotificationPermission() {
      if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission().then(permission => {
          console.log('Notification permission:', permission);
        });
      }
    },

    checkSocketConnection() {
      if (!this.isSocketConnected) {
        console.log('🔄 Window focused, reconnecting socket...');
        setTimeout(() => {
          this.initializeSocket();
        }, 1000);
      }
    },

    openModal() {
      this.showModal = true;
    },

    closeModal() {
      this.showModal = false;
    },

    handleImageError() {
      console.warn('Profile image failed to load, using default');
      this.imageError = true;
    },

    async handleUserUpdated() {
      try {
        const token = localStorage.getItem('authToken');
        const response = await axios.get(`http://localhost:3000/api/users/${this.user.id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        this.localUser = response.data;
        localStorage.setItem('user', JSON.stringify(response.data));
        this.$emit('user-updated', response.data);
        this.$emit('refresh');
        
      } catch (error) {
        console.error('Error fetching updated user data:', error);
        this.$emit('refresh');
      }
    },

    // Notification Methods
    handleClickOutside(event) {
      if (this.$refs.notificationWrapper && !this.$refs.notificationWrapper.contains(event.target)) {
        this.showNotifications = false;
      }
    },

    async toggleNotifications() {
      this.showNotifications = !this.showNotifications;
      
      // ✅ FIXED: Always load fresh notifications when dropdown opens
      if (this.showNotifications) {
        this.currentPage = 1; // Reset to first page
        await this.loadNotifications();
      }
    },

    // ✅ FIXED: Enhanced socket initialization with better error handling
    initializeSocket() {
  try {
    console.log('🔄 Initializing socket connection...');
    
    // Clear any existing connection timeout
    if (this.connectionTimeout) {
      clearTimeout(this.connectionTimeout);
    }
    
    // Set connection timeout
    this.connectionTimeout = setTimeout(() => {
      if (!this.isSocketConnected) {
        console.error('❌ Socket connection timeout');
        this.isSocketConnected = false;
        this.reconnectAttempts++;
        
        // Attempt reconnection if needed
        if (this.reconnectAttempts <= this.maxReconnectAttempts) {
          const delay = Math.min(3000 * this.reconnectAttempts, 15000);
          console.log(`🔄 Will attempt reconnection in ${delay}ms`);
          setTimeout(() => this.initializeSocket(), delay);
        }
      }
    }, 5000);

    const token = localStorage.getItem('authToken');
    if (!token) {
      console.error('❌ No auth token available for socket connection');
      clearTimeout(this.connectionTimeout);
      return;
    }

    if (!this.user || !this.user.id) {
      console.warn('⚠️ No user available for socket connection, retrying...');
      clearTimeout(this.connectionTimeout);
      setTimeout(() => this.initializeSocket(), 2000);
      return;
    }

    // Prevent multiple socket connections
    if (this.socket && this.socket.connected && this.socketListenersSetup) {
      console.log('✅ Socket already connected and listeners set up');
      clearTimeout(this.connectionTimeout);
      return;
    }

    // Disconnect existing socket if any
    if (this.socket) {
      console.log('🔌 Disconnecting existing socket');
      this.socket.disconnect();
      this.socket = null;
      this.socketListenersSetup = false;
    }

    // Connect using the service
    this.socket = socketService.connect();
    
    if (!this.socket) {
      console.error('❌ Failed to initialize socket connection');
      clearTimeout(this.connectionTimeout);
      return;
    }

    // Set up listeners only once
    if (!this.socketListenersSetup) {
      this.setupSocketListeners();
      this.socketListenersSetup = true;
    }

    // Manual connect if not connected
    if (!this.socket.connected) {
      console.log('🔗 Manually connecting socket...');
      this.socket.connect();
    }

    // Test the connection
    setTimeout(() => {
      this.testSocketConnection();
    }, 1000);

  } catch (error) {
    console.error('❌ Error initializing socket in navbar:', error);
    this.isSocketConnected = false;
    
    // Clear timeout if it exists
    if (this.connectionTimeout) {
      clearTimeout(this.connectionTimeout);
    }
    
    // Retry connection after delay
    this.reconnectAttempts++;
    if (this.reconnectAttempts <= this.maxReconnectAttempts) {
      const delay = Math.min(3000 * this.reconnectAttempts, 15000);
      console.log(`🔄 Will retry connection in ${delay}ms (attempt ${this.reconnectAttempts})`);
      setTimeout(() => {
        this.initializeSocket();
      }, delay);
    }
  }
},

    // ✅ NEW: Separate method for setting up socket listeners
    setupSocketListeners() {
  if (!this.socket) return;

  // Connection events
  this.socket.on('connect', () => {
    // Clear connection timeout
    if (this.connectionTimeout) {
      clearTimeout(this.connectionTimeout);
      this.connectionTimeout = null;
    }
    
    this.isSocketConnected = true;
    this.reconnectAttempts = 0;
    console.log('✅ Socket.io connected in navbar');
    
    // Join user room after connection
    if (this.user && this.user.id) {
      console.log('🏠 Joining user room:', this.user.id);
      this.socket.emit('join-user-room', this.user.id);
    }
    
    // Test the connection
    this.testSocketConnection();
  });

  this.socket.on('disconnect', (reason) => {
    this.isSocketConnected = false;
    console.log('❌ Socket.io disconnected in navbar:', reason);
    
    // Clear connection timeout if it exists
    if (this.connectionTimeout) {
      clearTimeout(this.connectionTimeout);
      this.connectionTimeout = null;
    }
    
    // Auto-reconnect for certain disconnect reasons
    if (reason === 'io server disconnect' || reason === 'transport close') {
      this.reconnectAttempts++;
      if (this.reconnectAttempts <= this.maxReconnectAttempts) {
        const delay = Math.min(3000 * this.reconnectAttempts, 15000);
        console.log(`🔄 Auto-reconnecting in ${delay}ms (attempt ${this.reconnectAttempts})`);
        setTimeout(() => {
          if (!this.isSocketConnected) {
            console.log('🔄 Auto-reconnecting socket...');
            this.socket.connect();
          }
        }, delay);
      }
    }
  });

  // Handle pong responses
  this.socket.on('pong', (data) => {
    console.log('🏓 Received pong:', data);
  });

      // ✅ ENHANCED: Real-time notification handler
      this.socket.on('new-notification', (data) => {
  console.log('📨 Real-time notification received:', data);

  const notification = data.notification || data;

  // ✅ Force reactivity-safe update
  this.$set(this, 'unreadCount', (this.unreadCount || 0) + 1);

  // Add notification to list
  const exists = this.notifications.find(n => n.id === notification.id);
  if (!exists) {
    this.notifications = [{
      ...notification,
      is_read: false,
      created_at: notification.created_at || new Date().toISOString()
    }, ...this.notifications];
  }

  this.showDesktopNotification(notification);
  this.playNotificationSound();
});


      // ✅ NEW: Listen for notification read events from other tabs/windows
      this.socket.on('notification-read', (data) => {
        console.log('📖 Notification marked as read from another session:', data);
        
        // Update local state
        const notification = this.notifications.find(n => n.id === data.notificationId);
        if (notification && !notification.is_read) {
          notification.is_read = true;
          this.unreadCount = Math.max(0, this.unreadCount - 1);
          this.$forceUpdate();
        }
      });

      // ✅ NEW: Listen for all notifications read event
      this.socket.on('all-notifications-read', () => {
        console.log('📖 All notifications marked as read from another session');
        
        this.notifications.forEach(notification => {
          notification.is_read = true;
        });
        this.unreadCount = 0;
        this.$forceUpdate();
      });

      // Error handling
      this.socket.on('error', (error) => {
        console.error('❌ Socket error in navbar:', error);
        this.isSocketConnected = false;
      });

      this.socket.on('connect_error', (error) => {
        console.error('❌ Socket connection error:', error);
        this.isSocketConnected = false;
      });
    },

    // ✅ ENHANCED: Desktop notification with better error handling
    showDesktopNotification(notification) {
      if (!('Notification' in window)) return;
      
      if (Notification.permission === 'granted') {
        try {
          const desktopNotification = new Notification(
            notification.title || 'New Notification', 
            {
              body: notification.message || 'You have a new notification',
              icon: '/favicon.ico',
              badge: '/favicon.ico',
              tag: `notification-${notification.id}`, // Prevent duplicate notifications
              requireInteraction: false, // Auto-dismiss after a few seconds
              silent: false
            }
          );

          // Auto-close after 5 seconds
          setTimeout(() => {
            desktopNotification.close();
          }, 5000);

          // Handle click on desktop notification
          desktopNotification.onclick = () => {
            window.focus();
            this.showNotifications = true;
            desktopNotification.close();
          };

        } catch (error) {
          console.error('Error showing desktop notification:', error);
        }
      }
    },

    // Notification sound
    playNotificationSound() {
      try {
        const audio = new Audio('/notification-sound.mp3');
        audio.volume = 0.3;
        audio.play().catch(e => console.log('Audio play failed:', e));
      } catch (error) {
        console.log('Could not play notification sound:', error);
      }
    },
    updateNotifications(updatedNotifications) {
    this.notifications = [...updatedNotifications];
  },
    async loadNotifications() {
      try {
        this.loading = true;
        const token = localStorage.getItem('authToken');
        
        const response = await axios.get('http://localhost:3000/api/notifications', {
          headers: { Authorization: `Bearer ${token}` },
          params: {
            page: this.currentPage,
            limit: this.pageSize
          }
        });

        console.log('📋 Notifications API response:', response.data);

        let notificationsData = [];
        let totalPages = 1;
        
        if (response.data.success) {
          if (response.data.data && Array.isArray(response.data.data)) {
            notificationsData = response.data.data;
          } else if (response.data.data && Array.isArray(response.data.data.notifications)) {
            notificationsData = response.data.data.notifications;
            totalPages = response.data.data.totalPages || 1;
          } else if (Array.isArray(response.data)) {
            notificationsData = response.data;
          }
        } else if (Array.isArray(response.data)) {
          notificationsData = response.data;
        }

        // ✅ FIXED: Reset or append based on current page
        if (this.currentPage === 1) {
          this.notifications = notificationsData || [];
        } else {
          this.notifications = [...this.notifications, ...(notificationsData || [])];
        }
        
        this.hasMore = this.currentPage < totalPages;

        console.log(`✅ Loaded ${this.notifications.length} notifications`);

      } catch (error) {
        console.error('❌ Error loading notifications:', error);
        if (this.currentPage === 1) {
          this.notifications = [];
        }
      } finally {
        this.loading = false;
      }
    },

    async loadUnreadCount() {
      try {
        const token = localStorage.getItem('authToken');
        const response = await axios.get('http://localhost:3000/api/notifications/unread-count', {
          headers: { Authorization: `Bearer ${token}` }
        });

        console.log('🔢 Unread count response:', response.data);

        if (response.data.success) {
          if (typeof response.data.data === 'number') {
            this.unreadCount = response.data.data;
          } else if (response.data.data && typeof response.data.data.count === 'number') {
            this.unreadCount = response.data.data.count;
          }
        } else if (typeof response.data === 'number') {
          this.unreadCount = response.data;
        }

      } catch (error) {
        console.error('❌ Error loading unread count:', error);
        this.unreadCount = 0;
      }
    },

    async loadMore() {
      if (this.loading || !this.hasMore) return;
      
      this.currentPage++;
      await this.loadNotifications();
    },

    async markAsRead(notificationId) {
      try {
        const token = localStorage.getItem('authToken');
        await axios.patch(`http://localhost:3000/api/notifications/${notificationId}/read`, {}, {
          headers: { Authorization: `Bearer ${token}` }
        });

        // Update local state
        const notification = this.notifications.find(n => n.id === notificationId);
        if (notification && !notification.is_read) {
          notification.is_read = true;
          this.unreadCount = Math.max(0, this.unreadCount - 1);
        }

        // ✅ NEW: Emit socket event to update other sessions
        if (this.socket && this.socket.connected) {
          this.socket.emit('notification-read', { notificationId, userId: this.user.id });
        }

      } catch (error) {
        console.error('Error marking as read:', error);
      }
    },

    async markAllAsRead() {
      try {
        this.loading = true;
        const token = localStorage.getItem('authToken');
        await axios.patch('http://localhost:3000/api/notifications/read-all', {}, {
          headers: { Authorization: `Bearer ${token}` }
        });

        // Update local state
        this.notifications.forEach(notification => {
          notification.is_read = true;
        });
        this.unreadCount = 0;

        // ✅ NEW: Emit socket event to update other sessions
        if (this.socket && this.socket.connected) {
          this.socket.emit('all-notifications-read', { userId: this.user.id });
        }

      } catch (error) {
        console.error('Error marking all as read:', error);
      } finally {
        this.loading = false;
      }
    },

    async deleteNotification(notificationId) {
      try {
        const token = localStorage.getItem('authToken');
        await axios.delete(`http://localhost:3000/api/notifications/${notificationId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        // Update local state
        const index = this.notifications.findIndex(n => n.id === notificationId);
        if (index > -1) {
          const notification = this.notifications[index];
          if (!notification.is_read) {
            this.unreadCount = Math.max(0, this.unreadCount - 1);
          }
          this.notifications.splice(index, 1);
        }

      } catch (error) {
        console.error('Error deleting notification:', error);
      }
    },

    getNotificationIcon(type) {
      const icons = {
        appointment: 'fas fa-calendar-alt',
        walk_in: 'fa-solid fa-person-walking',
        payment: 'fas fa-credit-card',
        system: 'fas fa-info-circle',
        general: 'fas fa-bell'
      };
      return icons[type] || 'fas fa-bell';
    },

    formatDate(dateString) {
      const date = new Date(dateString);
      const now = new Date();
      const diffInHours = (now - date) / (1000 * 60 * 60);

      if (diffInHours < 1) {
        const diffInMinutes = Math.floor((now - date) / (1000 * 60));
        return diffInMinutes <= 1 ? 'Just now' : `${diffInMinutes}m ago`;
      } else if (diffInHours < 24) {
        return `${Math.floor(diffInHours)}h ago`;
      } else if (diffInHours < 48) {
        return 'Yesterday';
      } else {
        return date.toLocaleDateString();
      }
    }
  }
};
</script>

<style scoped>
.navbar-wrapper {
  position: relative;
  z-index: 1;
}

.navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 70px;
  background-color: #fff;
  border-bottom: 1px solid #eee;
  padding: 0 1rem;
}

.navbar-right {
  display: flex;
  align-items: center;
  gap: 1rem;
}

/* Notification Styles */
.notification-wrapper {
  position: relative;
}

.notification {
  background: none;
  border: none;
  color: var(--primary);
  position: relative;
  font-size: 1.2rem;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 50%;
  transition: background-color 0.2s ease;
  outline: none !important; 
}

.notification:hover {
  background-color: #f7f3f8;
}

.notification.has-unread {
  color: #d63672;
}

.badge {
  position: absolute;
  top: -4px;
  right: -6px;
  background: #d63672;
  color: #fff;
  font-size: 0.65rem;
  border-radius: 50%;
  padding: 2px 5px;
  min-width: 18px;
  height: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Dropdown Pointer */
.dropdown-pointer {
  position: absolute;
  top: -8px;
  right: 8px; /* Adjusted to align with bell icon */
  width: 0;
  height: 0;
  border-left: 8px solid transparent;
  border-right: 8px solid transparent;
  border-bottom: 8px solid white;
  z-index: 1001;
}

.dropdown-pointer::before {
  content: '';
  position: absolute;
  top: -1px;
  left: -9px;
  width: 0;
  height: 0;
  border-left: 9px solid transparent;
  border-right: 9px solid transparent;
  border-bottom: 9px solid #e0e0e0;
  z-index: -1;
}

.notification-dropdown {
  position: absolute;
  top: 100%;
  right: 0;
  width: 350px;
  max-width: calc(100vw - 20px); /* Responsive width */
  max-height: 400px;
  background: white;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  z-index: 1000;
  margin-top: 0.5rem;
}

.dropdown-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  border-bottom: 1px solid #eee;
}

.dropdown-header h4 {
  margin: 0;
  color: var(--primary);
  font-size: 1rem;
}

.header-actions {
  display: flex;
  gap: 0.5rem;
}

.mark-all-btn, .refresh-btn {
  background: none;
  border: none;
  color: #d63672;
  font-size: 0.85rem;
  cursor: pointer;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  transition: background-color 0.2s ease;
}

.mark-all-btn:hover, .refresh-btn:hover {
  background-color: #f7f3f8;
}

.mark-all-btn:disabled, .refresh-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.notification-list {
  max-height: 350px;
  overflow-y: auto;
}

.loading-state, .empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  color: #666;
}

.loading-state i {
  margin-bottom: 0.5rem;
  font-size: 1.5rem;
  color: var(--primary);
}

.empty-state i {
  margin-bottom: 0.5rem;
  font-size: 2rem;
  color: #ccc;
}

.notification-item {
  display: flex;
  align-items: flex-start;
  padding: 0.75rem;
  border-bottom: 1px solid #f0f0f0;
  transition: background-color 0.2s ease;
}

.notification-item:hover {
  background-color: #f9f9f9;
}

.notification-item.unread {
  background-color: #f7f3f8;
  border-left: 3px solid #d63672;
}

.notification-content {
  display: flex;
  flex: 1;
  cursor: pointer;
}

.notification-icon {
  margin-right: 0.75rem;
  color: var(--primary);
  font-size: 1rem;
  width: 20px;
  text-align: center;
  margin-top: 0.25rem;
}

.notification-text {
  flex: 1;
}

.notification-text h5 {
  margin: 0 0 0.25rem 0;
  font-size: 0.9rem;
  color: var(--primary);
  font-weight: 600;
}

.notification-text p {
  margin: 0 0 0.25rem 0;
  font-size: 0.85rem;
  color: #666;
  line-height: 1.3;
}

.notification-text small {
  font-size: 0.75rem;
  color: #999;
}

.delete-btn {
  background: none;
  border: none;
  color: #ccc;
  cursor: pointer;
  padding: 0.25rem;
  border-radius: 50%;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-left: 0.5rem;
  transition: all 0.2s ease;
}

.delete-btn:hover {
  color: #d63672;
  background-color: #f0f0f0;
}

.load-more {
  padding: 0.75rem;
  text-align: center;
  border-top: 1px solid #eee;
}

.load-more-btn {
  background: none;
  border: 1px solid var(--primary);
  color: var(--primary);
  padding: 0.5rem 1rem;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.85rem;
  transition: all 0.2s ease;
}

.load-more-btn:hover {
  background-color: var(--primary);
  color: white;
}

/* User Info Styles */
.user-info {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  user-select: none;
  padding: 0.25rem 0.5rem;
  border-radius: 6px;
  transition: background-color 0.2s ease;
}

.user-info:hover {
  background-color: #f7f3f8;
}

.profile-photo {
  width: 42px;
  height: 42px;
  border-radius: 50%;
  object-fit: cover;
  background: #f0f0f0;
}

.profile-photo:hover {
  border-color: var(--primary);
}

.user-name {
  font-size: 0.95rem;
  color: var(--primary);
  font-weight: 500;
}

/* Mobile Responsive Styles */

/* Large Desktop (1440px and up) */
@media (min-width: 1440px) {
  .navbar {
    padding: 0 2rem;
    height: 75px;
  }
  
  .notification-dropdown {
    width: 380px;
  }
  
  .user-name {
    font-size: 1rem;
  }
}

/* Desktop (1200px - 1439px) */
@media (max-width: 1439px) and (min-width: 1200px) {
  .navbar {
    padding: 0 1.5rem;
  }
  
  .notification-dropdown {
    width: 360px;
  }
}

/* Laptop (1024px - 1199px) */
@media (max-width: 1199px) and (min-width: 1024px) {
  .navbar {
    padding: 0 1rem;
    height: 65px;
  }
  
  .notification-dropdown {
    width: 340px;
  }
  
  .user-name {
    font-size: 0.9rem;
  }
  
  .profile-photo {
    width: 38px;
    height: 38px;
  }
}

/* Tablet Landscape (768px - 1023px) */
@media (max-width: 1023px) and (min-width: 768px) {
  .navbar {
    padding: 0 0.75rem;
    height: 60px;
  }
  
  .navbar-right {
    gap: 0.75rem;
  }
  
  .notification-dropdown {
    width: 320px;
    max-width: calc(100vw - 30px);
    right: -10px;
  }
  
  .dropdown-pointer {
    right: 25px;
  }
  
  .profile-photo {
    width: 36px;
    height: 36px;
  }
  
  .user-name {
    font-size: 0.85rem;
  }
  
  .notification {
    font-size: 1.1rem;
    padding: 0.4rem;
  }
}

/* Tablet Portrait (600px - 767px) */
@media (max-width: 767px) and (min-width: 600px) {
  .navbar {
    padding: 0 0.75rem;
    height: 58px;
  }
  
  .navbar-right {
    gap: 0.6rem;
  }
  
  .notification-dropdown {
    width: 300px;
    max-width: calc(100vw - 20px);
    right: -15px;
  }
  
  .dropdown-pointer {
    right: 30px;
  }
  
  .user-name {
    display: none;
  }
  
  .profile-photo {
    width: 35px;
    height: 35px;
  }
  
  .dropdown-header {
    padding: 0.8rem;
  }
  
  .dropdown-header h4 {
    font-size: 0.95rem;
  }
  
  .mark-all-btn {
    font-size: 0.8rem;
  }
}

/* Mobile Large (480px - 599px) */
@media (max-width: 599px) and (min-width: 480px) {
  .navbar {
    padding: 0 0.5rem;
    height: 55px;
  }
  
  .navbar-right {
    gap: 0.5rem;
  }
  
  .notification-dropdown {
    width: 280px;
    max-width: calc(100vw - 15px);
    right: -20px;
    max-height: 350px;
  }
  
  .dropdown-pointer {
    right: 35px;
  }
  
  .dropdown-header {
    padding: 0.7rem;
  }
  
  .dropdown-header h4 {
    font-size: 0.9rem;
  }
  
  .header-actions {
    gap: 0.3rem;
  }
  
  .mark-all-btn {
    font-size: 0.75rem;
    padding: 0.2rem 0.4rem;
  }
  
  .refresh-btn {
    padding: 0.2rem 0.4rem;
  }
  
  .notification-item {
    padding: 0.6rem;
  }
  
  .notification-text h5 {
    font-size: 0.85rem;
  }
  
  .notification-text p {
    font-size: 0.8rem;
  }
  
  .notification-text small {
    font-size: 0.7rem;
  }
  
  .user-name {
    display: none;
  }
  
  .profile-photo {
    width: 32px;
    height: 32px;
  }
  
  .notification {
    font-size: 1rem;
    padding: 0.35rem;
  }
  
  .badge {
    font-size: 0.6rem;
    min-width: 16px;
    height: 16px;
    top: -3px;
    right: -5px;
  }
}

/* Mobile Medium (360px - 479px) */
@media (max-width: 479px) and (min-width: 360px) {
  .navbar {
    padding: 0 0.4rem;
    height: 52px;
  }
  
  .navbar-right {
    gap: 0.4rem;
  }
  
  .notification-dropdown {
    width: 260px;
    max-width: calc(100vw - 10px);
    right: -25px;
    max-height: 320px;
  }
  
  .dropdown-pointer {
    right: 40px;
  }
  
  .dropdown-header {
    padding: 0.6rem;
    flex-wrap: wrap;
    gap: 0.3rem;
  }
  
  .dropdown-header h4 {
    font-size: 0.85rem;
    flex: 1;
  }
  
  .header-actions {
    gap: 0.25rem;
    flex-shrink: 0;
  }
  
  .mark-all-btn {
    font-size: 0.7rem;
    padding: 0.15rem 0.3rem;
  }
  
  .refresh-btn {
    padding: 0.15rem 0.3rem;
    font-size: 0.8rem;
  }
  
  .notification-item {
    padding: 0.5rem;
  }
  
  .notification-icon {
    margin-right: 0.5rem;
    font-size: 0.9rem;
    width: 18px;
  }
  
  .notification-text h5 {
    font-size: 0.8rem;
    line-height: 1.2;
  }
  
  .notification-text p {
    font-size: 0.75rem;
    line-height: 1.2;
  }
  
  .notification-text small {
    font-size: 0.65rem;
  }
  
  .delete-btn {
    width: 22px;
    height: 22px;
    font-size: 0.8rem;
  }
  
  .user-name {
    display: none;
  }
  
  .profile-photo {
    width: 30px;
    height: 30px;
  }
  
  .notification {
    font-size: 0.95rem;
    padding: 0.3rem;
  }
  
  .loading-state, .empty-state {
    padding: 1.5rem 1rem;
  }
  
  .load-more {
    padding: 0.5rem;
  }
  
  .load-more-btn {
    font-size: 0.8rem;
    padding: 0.4rem 0.8rem;
  }
}

/* Mobile Small (320px - 359px) */
@media (max-width: 359px) {
  .navbar {
    padding: 0 0.3rem;
    height: 50px;
  }
  
  .navbar-right {
    gap: 0.3rem;
  }
  
  .notification-dropdown {
    width: calc(100vw - 10px);
    right: -30px;
    max-height: 300px;
  }
  
  .dropdown-pointer {
    right: 45px;
  }
  
  .dropdown-header {
    padding: 0.5rem;
    flex-direction: column;
    align-items: stretch;
    gap: 0.4rem;
  }
  
  .dropdown-header h4 {
    font-size: 0.8rem;
    text-align: center;
  }
  
  .header-actions {
    justify-content: center;
    gap: 0.5rem;
  }
  
  .mark-all-btn {
    font-size: 0.65rem;
    padding: 0.1rem 0.25rem;
  }
  
  .refresh-btn {
    padding: 0.1rem 0.25rem;
    font-size: 0.75rem;
  }
  
  .notification-item {
    padding: 0.4rem;
    flex-direction: column;
    gap: 0.3rem;
  }
  
  .notification-content {
    width: 100%;
  }
  
  .notification-icon {
    margin-right: 0.4rem;
    font-size: 0.85rem;
    width: 16px;
  }
  
  .notification-text h5 {
    font-size: 0.75rem;
    line-height: 1.1;
  }
  
  .notification-text p {
    font-size: 0.7rem;
    line-height: 1.2;
  }
  
  .notification-text small {
    font-size: 0.6rem;
  }
  
  .delete-btn {
    width: 20px;
    height: 20px;
    font-size: 0.75rem;
    align-self: flex-end;
    margin-left: 0;
  }
  
  .user-name {
    display: none;
  }
  
  .profile-photo {
    width: 28px;
    height: 28px;
  }
  
  .notification {
    font-size: 0.9rem;
    padding: 0.25rem;
  }
  
  .badge {
    font-size: 0.55rem;
    min-width: 14px;
    height: 14px;
    top: -2px;
    right: -4px;
  }
  
  .loading-state, .empty-state {
    padding: 1rem 0.5rem;
  }
  
  .loading-state span,
  .empty-state p {
    font-size: 0.8rem;
  }
  
  .empty-state small {
    font-size: 0.7rem;
  }
  
  .load-more {
    padding: 0.4rem;
  }
  
  .load-more-btn {
    font-size: 0.75rem;
    padding: 0.3rem 0.6rem;
  }
}

/* Extra small screens (below 320px) */
@media (max-width: 319px) {
  .navbar {
    padding: 0 0.25rem;
    height: 48px;
  }
  
  .navbar-right {
    gap: 0.25rem;
  }
  
  .notification-dropdown {
    width: calc(100vw - 5px);
    right: -35px;
    max-height: 280px;
  }
  
  .dropdown-pointer {
    right: 50px;
  }
  
  .profile-photo {
    width: 26px;
    height: 26px;
  }
  
  .notification {
    font-size: 0.85rem;
    padding: 0.2rem;
  }
  
  .notification-text h5 {
    font-size: 0.7rem;
  }
  
  .notification-text p {
    font-size: 0.65rem;
  }
  
  .notification-text small {
    font-size: 0.55rem;
  }
}

/* Landscape orientation adjustments */
@media (max-height: 500px) and (orientation: landscape) {
  .notification-dropdown {
    max-height: 250px;
  }
  
  .navbar {
    height: 50px;
  }
  
  .notification-list {
    max-height: 180px;
  }
}

/* High DPI screens */
@media (-webkit-min-device-pixel-ratio: 2), (min-resolution: 192dpi) {
  .badge {
    font-weight: 500;
  }
  
  .notification-text {
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }
}

/* Accessibility improvements for small screens */
@media (max-width: 480px) {
  .notification,
  .delete-btn,
  .mark-all-btn,
  .refresh-btn,
  .load-more-btn {
    min-height: 44px;
    min-width: 44px;
  }
  
  .notification-item:hover,
  .notification-item:focus {
    background-color: #f0f0f0;
    outline: 2px solid var(--primary);
    outline-offset: -2px;
  }
}

/* Focus states for better accessibility */
.notification:focus,
.delete-btn:focus,
.mark-all-btn:focus,
.refresh-btn:focus,
.load-more-btn:focus {
  outline: 2px solid var(--primary);
  outline-offset: 2px;
}

/* Loading states optimized for mobile */
@media (max-width: 480px) {
  .loading-state i {
    font-size: 1.2rem;
  }
  
  .empty-state i {
    font-size: 1.5rem;
  }
}
</style>