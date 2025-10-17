<!-- src\components\owner\OwnerSidebar.vue -->
<template>
  <div>
      <button class="hamburger" @click="toggleSidebar">
          <i class="fas fa-bars"></i>
      </button>

      <aside :class="['sidebar', { 'sidebar-open': isOpen }]">
          <div class="sidebar-header">
              <img src="/logo.png" alt="Mimi's Pet Grooming" class="sidebar-logo" />
              <span class="sidebar-title">Mimi's Pet Grooming</span>
              <button class="close-btn" @click="toggleSidebar">
                  <i class="fas fa-times"></i>
              </button>
          </div>
          <div class="sidebar-divider"></div>

          <div class="sidebar-content">
              <nav>
                  <router-link to="/owner/home" active-class="active-link" @click="closeSidebar">
                      <i class="fa-solid fa-compass"></i> <span class="nav-text">Dashboard</span>
                  </router-link>

                  <router-link to="/owner/appointments" active-class="active-link" @click="closeSidebar">
                      <i class="fas fa-calendar-alt"></i> <span class="nav-text">Appointments</span>
                  </router-link>
                  <router-link to="/owner/walk-ins" active-class="active-link" @click="closeSidebar">
                      <i class="fa-solid fa-person-walking"></i> <span class="nav-text">Walk-Ins</span>
                  </router-link>

                  <router-link to="/owner/customers" active-class="active-link" @click="closeSidebar">
                      <i class="fa-solid fa-people-group"></i> <span class="nav-text">Customers</span>
                  </router-link>
                  <router-link to="/owner/pet-records" active-class="active-link" @click="closeSidebar">
                      <i class="fa-solid fa-paw"></i> <span class="nav-text">Pets</span>
                  </router-link>
                  <router-link to="/owner/groomingservices" active-class="active-link" @click="closeSidebar">
                      <i class="fa-solid fa-scissors"></i> <span class="nav-text">Grooming Services</span>
                  </router-link>
                  <router-link to="/owner/staffs" active-class="active-link" @click="closeSidebar">
                      <i class="fa-solid fa-user-tie"></i> <span class="nav-text">Staff</span>
                  </router-link>

                  <router-link to="/owner/gallery" active-class="active-link" @click="closeSidebar">
                      <i class="fa-solid fa-image"></i> <span class="nav-text">Gallery</span>
                  </router-link>
                  <router-link to="/owner/transactions" active-class="active-link" @click="closeSidebar">
                      <i class="fas fa-file-invoice"></i> <span class="nav-text">Transactions</span>
                  </router-link>

                  <router-link to="/owner/reports" active-class="active-link" @click="closeSidebar">
                      <i class="fa-solid fa-chart-line"></i> <span class="nav-text">Reports</span>
                  </router-link>
                  <router-link to="/owner/activity-log" active-class="active-link" @click="closeSidebar">
                      <i class="fa-solid fa-clock-rotate-left"></i> <span class="nav-text">Activity Log</span>
                  </router-link>

                  <router-link to="/owner/faqs" active-class="active-link" @click="closeSidebar">
                      <i class="fa-solid fa-circle-question"></i> <span class="nav-text">FAQs</span>
                  </router-link>
                  <router-link to="/owner/settings" active-class="active-link" @click="closeSidebar">
                      <i class="fa-solid fa-gear"></i> <span class="nav-text">Settings</span>
                  </router-link>
                  <button class="logout-link" @click="logout">
                      <i class="fas fa-sign-out-alt"></i> <span class="nav-text">Logout</span>
                  </button>
              </nav>

              <div class="admin-account" @click="showAccountModal = true">
                  <img :src="currentUserAvatar" @error="handleImageError" class="admin-avatar" :key="avatarKey">
                  <div class="admin-info">
                      <div class="admin-name">{{ user.name || 'Owner' }}</div>
                      <div class="admin-role">Owner</div>
                  </div>
              </div>
          </div>
      </aside>

      <AccountModal
      :show="showAccountModal"
      :user="user"
      @modal-close="showAccountModal = false"
      @user-updated="handleUserUpdate"
    />

      <div class="overlay" v-if="isOpen && windowWidth <= 900" @click="closeSidebar"></div>
  </div>
</template>

<script>
import Swal from 'sweetalert2';
import axios from 'axios';
import AccountModal from './AccountModal.vue';

export default {
  name: 'OwnerSidebar',
  components: {
    AccountModal,
  },
  data() {
    return {
      isOpen: false,
      windowWidth: window.innerWidth,
      showAccountModal: false,
      avatarKey: 0, // Add this to force re-render of the image
      user: {
        id: null,
        name: '',
        profile_photo_url: '',
      },
    };
  },
  computed: {
    currentUserAvatar() {
      if (!this.user || !this.user.profile_photo_url) {
        return '/default-picz.webp';
      }

      if (this.user.profile_photo_url.startsWith('http')) {
        return this.user.profile_photo_url;
      }
      
      // Use a more aggressive cache-busting approach with random number + timestamp
      const cacheBuster = `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const imageUrl = `http://localhost:3000${this.user.profile_photo_url}?v=${cacheBuster}`;
      
      console.log('Generated avatar URL:', imageUrl);
      return imageUrl;
    },
  },
  created() {
    window.addEventListener('resize', this.handleResize);
    this.handleResize();
    this.loadUserData();
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.handleResize);
  },
  methods: {
    handleUserUpdate(updatedUserData) {
      console.log('Received updated user data:', updatedUserData);
      
      // Update the user data
      this.user = { ...updatedUserData };
      
      // Force the image to re-render by updating the key
      this.avatarKey = Date.now();
      
      // Update localStorage
      localStorage.setItem('user', JSON.stringify(this.user));
      
      // Force Vue to re-evaluate computed properties
      this.$nextTick(() => {
        this.$forceUpdate();
      });
      
      console.log('User data updated in sidebar:', this.user);
      console.log('New avatar URL will be:', this.currentUserAvatar);
    },

    loadUserData() {
      const userString = localStorage.getItem('user');
      if (userString) {
        this.user = JSON.parse(userString);
        this.avatarKey = Date.now(); // Set initial key
      }
    },
    
    handleResize() {
    this.windowWidth = window.innerWidth;
    // On desktop, always show sidebar (unless modal is open)
    if (this.windowWidth > 900) {
      this.isOpen = true;
    } else {
      this.isOpen = false; // Add this line
    }
  },
    
    toggleSidebar() {
      this.isOpen = !this.isOpen;
    },
    
    closeSidebar() {
      if (this.windowWidth <= 900) {
        this.isOpen = false;
      }
    },
    
    handleImageError(e) {
      console.log('Image error for URL:', e.target.src);
      e.target.src = '/default-picz.webp';
    },

    async logout() {
      this.showAccountModal = false;
      const result = await Swal.fire({
        title: 'Are you sure?',
        text: 'You will be logged out of your account.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: 'var(--primary)',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes, logout',
      });

      if (result.isConfirmed) {
        try {
          await axios.get('http://localhost:3000/api/auth/logout', { withCredentials: true });
        } catch (err) {
          console.warn('Logout error:', err);
        }

        localStorage.clear();
        this.$router.push('/login');
        Swal.fire('Logged Out!', 'You have been logged out successfully.', 'success');
      }
    },
  },
};
</script>

<style scoped>
/* Hamburger Button - hidden on desktop */
.hamburger {
  position: fixed;
  top: 15px;
  left: 15px;
  background: var(--primary);
  color: #fff;
  border: none;
  padding: 10px 12px;
  border-radius: 6px;
  z-index: 1050;
  cursor: pointer;
  display: none;
  transition: opacity 0.3s ease;
}

/* Close Button inside Sidebar - hidden on desktop */
.close-btn {
  margin-left: auto;
  background: transparent;
  border: none;
  color: #fff;
  font-size: 1.2rem;
  cursor: pointer;
  display: none;
  padding: 5px;
  border-radius: 4px;
  transition: background-color 0.2s;
}

.close-btn:hover {
  background-color: rgba(255, 255, 255, 0.1);
}

.sidebar {
  width: 250px;
  min-width: 250px;
  background-color: var(--primary);
  color: #fff;
  display: flex;
  flex-direction: column;
  padding: 0.5rem 1rem;
  height: 100vh;
  box-sizing: border-box;
  position: fixed;
  top: 0;
  left: 0;
  z-index: 1020;
  overflow-y: auto;
  transition: transform 0.3s ease-in-out;
}

.sidebar-content {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.sidebar-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0;
  margin: 0;
  width: 100%;
  min-height: 60px;
}

.sidebar-logo {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
  flex-shrink: 0;
}

.sidebar-title {
  font-size: 0.9rem;
  font-weight: 400;
  color: #fff;
  white-space: nowrap;
  margin: 0;
  line-height: 1;
  text-overflow: ellipsis;
}

.sidebar-divider {
  height: 1px;
  background-color: rgba(255, 255, 255, 0.2);
  margin: 0.29rem 0 0.9rem 0;
  width: 100%;
}

nav {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  flex-grow: 1;
}

.sidebar nav a,
.logout-link {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  padding: 0.7rem 1rem;
  border-radius: 8px;
  text-decoration: none;
  color: #fff;
  background: transparent;
  border: none;
  font-size: 0.9rem;
  cursor: pointer;
  transition: background 0.2s;
  white-space: nowrap;
}

.sidebar nav a i,
.logout-link i {
  width: 18px;
  text-align: center;
  flex-shrink: 0;
}

.nav-text {
  overflow: hidden;
  text-overflow: ellipsis;
}

.sidebar nav a:hover,
.sidebar nav a.active-link,
.logout-link:hover {
  background-color: rgba(255, 255, 255, 0.25);
}

/* Admin Account Section */
.admin-account {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  padding: 1rem;
  margin-top: auto;
  border-radius: 8px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.admin-account:hover {
  background-color: rgba(255, 255, 255, 0.1);
}

.admin-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
}

.admin-info {
  display: flex;
  flex-direction: column;
}

.admin-name {
  font-weight: 500;
  font-size: 0.86rem;
  color: white;
}

.admin-role {
  font-size: 0.77rem;
  color: rgba(255, 255, 255, 0.7);
}

/* Overlay for Mobile */
.overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.4);
  z-index: 250;
}

/* Mobile-specific Styles */
@media (max-width: 900px) {
  .sidebar {
    transform: translateX(-100%);
    transition: transform 0.3s ease-in-out;
    z-index: 1020;
  }

  .sidebar-open {
    transform: translateX(0);
    box-shadow: 2px 0 10px rgba(0, 0, 0, 0.2);
  }

  .hamburger {
    display: block;
    z-index: 300;
  }

  .sidebar {
    z-index: 300;
  }

  .close-btn {
    display: block;
  }
}

/* Tablet devices */
@media (max-width: 1024px) and (min-width: 901px) {
  .sidebar {
    width: 220px;
    min-width: 220px;
  }
  
  .sidebar-title {
    font-size: 0.85rem;
  }
  
  .sidebar nav a,
  .logout-link {
    padding: 0.6rem 0.8rem;
    font-size: 0.85rem;
  }
  
  .admin-account {
    padding: 0.8rem;
  }
  
  .admin-name {
    font-size: 0.82rem;
  }
  
  .admin-role {
    font-size: 0.73rem;
  }
}

/* Medium mobile devices */
@media (max-width: 768px) {
  .hamburger {
    top: 12px;
    left: 12px;
    padding: 8px 10px;
  }
  
  .sidebar-header {
    min-height: 55px;
  }
}

/* Small mobile devices */
@media (max-width: 480px) {
  .sidebar {
    width: 100%;
    max-width: 280px;
    padding: 0.5rem 0.8rem 1rem;
  }
  
  .sidebar-header {
    padding: 0 0.5rem;
    min-height: 50px;
  }
  
  .sidebar-logo {
    width: 35px;
    height: 35px;
  }
  
  .sidebar-title {
    font-size: 0.8rem;
  }
  
  .sidebar nav a,
  .logout-link {
    padding: 0.6rem 0.8rem;
    font-size: 0.85rem;
    gap: 0.7rem;
  }
  
  .hamburger {
    top: 10px;
    left: 10px;
    padding: 7px 9px;
    font-size: 0.9rem;
  }
  
  .close-btn {
    font-size: 1.1rem;
  }
  
  .admin-account {
    padding: 0.8rem;
  }
  
  .admin-avatar {
    width: 35px;
    height: 35px;
  }
  
  .admin-name {
    font-size: 0.8rem;
  }
  
  .admin-role {
    font-size: 0.7rem;
  }
}

/* Extra small screens (Galaxy Fold, etc.) */
@media (max-width: 360px) {
  .sidebar {
    max-width: 260px;
    padding: 0.4rem 0.6rem 0.8rem;
  }
  
  .sidebar-header {
    min-height: 45px;
  }
  
  .sidebar-logo {
    width: 30px;
    height: 30px;
  }
  
  .sidebar-title {
    font-size: 0.75rem;
  }
  
  .sidebar nav a,
  .logout-link {
    padding: 0.5rem 0.7rem;
    font-size: 0.8rem;
    gap: 0.6rem;
  }
  
  .nav-text {
    font-size: 0.8rem;
  }
  
  .hamburger {
    top: 8px;
    left: 8px;
    padding: 6px 8px;
    font-size: 0.8rem;
  }
  
  .admin-account {
    padding: 0.6rem 0.7rem;
  }
  
  .admin-avatar {
    width: 30px;
    height: 30px;
  }
  
  .admin-name {
    font-size: 0.75rem;
  }
  
  .admin-role {
    font-size: 0.65rem;
  }
}

/* Landscape mode for mobile */
@media (max-height: 500px) and (max-width: 900px) {
  .sidebar {
    overflow-y: auto;
    padding-bottom: 1rem;
  }
  
  .sidebar-header {
    min-height: 45px;
    position: sticky;
    top: 0;
    background-color: var(--primary);
    z-index: 10;
    padding: 0.5rem 0;
  }
  
  .sidebar nav {
    gap: 0.3rem;
  }
  
  .sidebar nav a,
  .logout-link {
    padding: 0.5rem 0.8rem;
  }
  
  .admin-account {
    padding: 0.6rem 0.8rem;
    position: sticky;
    bottom: 0;
    background-color: var(--primary);
    margin-top: 0.5rem;
  }
}

/* High-resolution devices */
@media (min-resolution: 2dppx) {
  .sidebar-logo,
  .admin-avatar {
    image-rendering: -webkit-optimize-contrast;
    image-rendering: crisp-edges;
  }
}

/* Reduced motion for accessibility */
@media (prefers-reduced-motion: reduce) {
  .sidebar,
  .hamburger,
  .close-btn,
  .sidebar nav a,
  .logout-link,
  .admin-account {
    transition: none;
  }
}
</style>