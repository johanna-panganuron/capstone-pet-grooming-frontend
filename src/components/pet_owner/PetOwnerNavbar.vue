<template>
  <div class="navbar-wrapper">
    <header class="navbar">
      <div class="navbar-left">
        <!-- Optional Sidebar Toggle -->
      </div>

      <div class="navbar-right">
        <!-- Notification Dropdown -->
        <div class="notification-wrapper" ref="notificationWrapper">

          <button class="notification" aria-label="Notifications" @click="toggleNotifications"
            :class="{ 'has-unread': unreadCount > 0 }">
            <i class="fas fa-bell"></i>
            <span class="badge" v-if="unreadCount > 0">{{ displayCount }}</span>

          </button>

          <!-- Notification Dropdown -->
          <div v-if="showNotifications" class="notification-dropdown">
            <div class="dropdown-pointer"></div>
            <div class="dropdown-header">
              <h4>Notifications</h4>
              <div class="header-actions">
                <button v-if="unreadCount > 0" @click="markAllAsRead" class="mark-all-btn" :disabled="loading">
                  Mark all read
                </button>
                <button @click="loadNotifications" class="refresh-btn" :disabled="loading" title="Refresh notifications">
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
                <div v-for="notification in notifications" :key="notification.id" class="notification-item"
                  :class="{ 'unread': !notification.is_read }">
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
                  <button class="delete-btn" @click="deleteNotification(notification.id)" title="Delete"
                    :disabled="loading">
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

    <UserProfileModal :userId="user?.id" :visible="showModal" @close="closeModal" @updated="handleUserUpdated" />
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

          // Re-initialize socket when user changes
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
        // console.log('Testing socket connection...');
        this.socket.emit('ping', {
          message: 'Testing socket connection',
          timestamp: Date.now(),
          userId: this.user?.id
        });

        this.socket.once('pong', (data) => {
          // console.log('Socket test successful:', data);
        });

        // Set timeout for test response
        setTimeout(() => {
          if (this.socket && this.socket.connected) {
            // console.log('Socket connection status:', this.socket.connected);
            // console.log('Socket ID:', this.socket.id);
          }
        }, 1000);
      } else {
        console.log('Socket not connected for testing');
      }
    },
    // Request notification permission
    requestNotificationPermission() {
      if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission().then(permission => {
          console.log('Notification permission:', permission);
        });
      }
    },

    checkSocketConnection() {
      if (!this.isSocketConnected) {
        console.log('Window focused, reconnecting socket...');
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

      // Always load fresh notifications when dropdown opens
      if (this.showNotifications) {
        this.currentPage = 1; // Reset to first page
        await this.loadNotifications();
      }
    },

    initializeSocket() {
      try {
        // console.log('Initializing socket connection...');

        // Clear any existing connection timeout
        if (this.connectionTimeout) {
          clearTimeout(this.connectionTimeout);
        }

        // Set connection timeout
        this.connectionTimeout = setTimeout(() => {
          if (!this.isSocketConnected) {
            console.error('Socket connection timeout');
            this.isSocketConnected = false;
            this.reconnectAttempts++;

            // Attempt reconnection if needed
            if (this.reconnectAttempts <= this.maxReconnectAttempts) {
              const delay = Math.min(3000 * this.reconnectAttempts, 15000);
              console.log(`Will attempt reconnection in ${delay}ms`);
              setTimeout(() => this.initializeSocket(), delay);
            }
          }
        }, 5000);

        const token = localStorage.getItem('authToken');
        if (!token) {
          console.error('No auth token available for socket connection');
          clearTimeout(this.connectionTimeout);
          return;
        }

        if (!this.user || !this.user.id) {
          console.warn('No user available for socket connection, retrying...');
          clearTimeout(this.connectionTimeout);
          setTimeout(() => this.initializeSocket(), 2000);
          return;
        }

        // Prevent multiple socket connections
        if (this.socket && this.socket.connected && this.socketListenersSetup) {
          console.log('Socket already connected and listeners set up');
          clearTimeout(this.connectionTimeout);
          return;
        }

        // Disconnect existing socket if any
        if (this.socket) {
          console.log('Disconnecting existing socket');
          this.socket.disconnect();
          this.socket = null;
          this.socketListenersSetup = false;
        }

        // Connect using the service
        this.socket = socketService.connect();

        if (!this.socket) {
          console.error('Failed to initialize socket connection');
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
          // console.log('Manually connecting socket...');
          this.socket.connect();
        }

        // Test the connection
        setTimeout(() => {
          this.testSocketConnection();
        }, 1000);

      } catch (error) {
        console.error('Error initializing socket in navbar:', error);
        this.isSocketConnected = false;

        // Clear timeout if it exists
        if (this.connectionTimeout) {
          clearTimeout(this.connectionTimeout);
        }

        // Retry connection after delay
        this.reconnectAttempts++;
        if (this.reconnectAttempts <= this.maxReconnectAttempts) {
          const delay = Math.min(3000 * this.reconnectAttempts, 15000);
          console.log(`Will retry connection in ${delay}ms (attempt ${this.reconnectAttempts})`);
          setTimeout(() => {
            this.initializeSocket();
          }, delay);
        }
      }
    },

    // Separate method for setting up socket listeners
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
        console.log('Socket.io connected in navbar');

        // Join user room after connection
        if (this.user && this.user.id) {
          // console.log('Joining user room:', this.user.id);
          this.socket.emit('join-user-room', this.user.id);
        }

        // Test the connection
        this.testSocketConnection();
      });

      this.socket.on('disconnect', (reason) => {
        this.isSocketConnected = false;
        console.log('Socket.io disconnected in navbar:', reason);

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
            console.log(`Auto-reconnecting in ${delay}ms (attempt ${this.reconnectAttempts})`);
            setTimeout(() => {
              if (!this.isSocketConnected) {
                console.log('Auto-reconnecting socket...');
                this.socket.connect();
              }
            }, delay);
          }
        }
      });

      // Handle pong responses
      this.socket.on('pong', (data) => {
        console.log('Received pong:', data);
      });

      // Real-time notification handler
      this.socket.on('new-notification', (data) => {
        console.log('Real-time notification received:', data);

        const notification = data.notification || data;

        // Force reactivity-safe update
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


      // Listen for notification read events from other tabs/windows
      this.socket.on('notification-read', (data) => {
        console.log('Notification marked as read from another session:', data);

        // Update local state
        const notification = this.notifications.find(n => n.id === data.notificationId);
        if (notification && !notification.is_read) {
          notification.is_read = true;
          this.unreadCount = Math.max(0, this.unreadCount - 1);
          this.$forceUpdate();
        }
      });

      // Listen for all notifications read event
      this.socket.on('all-notifications-read', () => {
        console.log('All notifications marked as read from another session');

        this.notifications.forEach(notification => {
          notification.is_read = true;
        });
        this.unreadCount = 0;
        this.$forceUpdate();
      });

      // Error handling
      this.socket.on('error', (error) => {
        console.error('Socket error in navbar:', error);
        this.isSocketConnected = false;
      });

      this.socket.on('connect_error', (error) => {
        console.error('Socket connection error:', error);
        this.isSocketConnected = false;
      });
    },

    // Desktop notification with better error handling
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

        console.log('Notifications API response:', response.data);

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

        // Reset or append based on current page
        if (this.currentPage === 1) {
          this.notifications = notificationsData || [];
        } else {
          this.notifications = [...this.notifications, ...(notificationsData || [])];
        }

        this.hasMore = this.currentPage < totalPages;

        console.log(`Loaded ${this.notifications.length} notifications`);

      } catch (error) {
        console.error('Error loading notifications:', error);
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

        // console.log('Unread count response:', response.data);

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
        console.error('Error loading unread count:', error);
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

        // Emit socket event to update other sessions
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

        // Emit socket event to update other sessions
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
@import "@/assets/css/pet_owner/components/navbar.css";
</style>