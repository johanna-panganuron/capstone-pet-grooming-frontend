<!-- src\components\pet_owner\PetOwnerSidebar.vue -->
<template>
  <div>
    <!-- Toggle Button for mobile -->
    <button class="hamburger" @click="toggleSidebar" :class="{ 'modal-disabled': isModalOpen }" aria-label="Toggle menu">
      <i class="fas fa-bars"></i>
    </button>

    <!-- Sidebar -->
    <aside :class="['sidebar', { 'sidebar-open': isOpen, 'modal-disabled': isModalOpen }]">
      <div class="sidebar-header">
        <img src="/logo.png" alt="Mimi's Pet Grooming" class="sidebar-logo" />
        <span class="sidebar-title">Mimi's Pet Grooming</span>
        <button class="close-btn" @click="toggleSidebar" aria-label="Close menu">
          <i class="fas fa-times"></i>
        </button>
      </div>
      <div class="sidebar-divider"></div>

      <nav>
        <router-link to="/pet-owner/home" active-class="active-link" @click="closeSidebar">
          <i class="fas fa-home"></i> <span class="nav-text">Home</span>
        </router-link>
        <router-link to="/pet-owner/mypets" active-class="active-link" @click="closeSidebar">
          <i class="fas fa-paw"></i> <span class="nav-text">My Pets</span>
        </router-link>
        <router-link to="/pet-owner/myappointments" active-class="active-link" @click="closeSidebar">
          <i class="fas fa-calendar-alt"></i> <span class="nav-text">My Appointments</span>
        </router-link>
        <router-link to="/pet-owner/mywalk-ins" active-class="active-link" @click="closeSidebar">
          <i class="fa-solid fa-person-walking"></i> <span class="nav-text">My Walk-Ins</span>
        </router-link>
        <router-link to="/pet-owner/groomingservices" active-class="active-link" @click="closeSidebar">
          <i class="fas fa-cut"></i> <span class="nav-text">Grooming Services</span>
        </router-link>
        <router-link to="/pet-owner/help&support" active-class="active-link" @click="closeSidebar">
          <i class="fas fa-question-circle"></i> <span class="nav-text">Help & Support</span>
        </router-link>
        <button class="logout-link" @click="logout">
          <i class="fas fa-power-off"></i> <span class="nav-text">Logout</span>
        </button>
      </nav>
    </aside>

    <!-- Optional Overlay when open on mobile -->
    <div class="overlay" v-if="isOpen && windowWidth <= 900" @click="closeSidebar"></div>
  </div>
</template>

<script>
import Swal from 'sweetalert2'
import axios from 'axios'

export default {
  name: 'PetOwnerSidebar',
  data() {
    return {
      isOpen: false, // Default to open on desktop
      windowWidth: window.innerWidth,
      isModalOpen: false // Track modal state
    }
  },
  created() {
    window.addEventListener('resize', this.handleResize);
    this.handleResize(); // Initialize on creation
    
    // Listen for modal events
    document.addEventListener('modal-opened', this.handleModalOpened);
    document.addEventListener('modal-closed', this.handleModalClosed);
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.handleResize);
    
    // Clean up modal event listeners
    document.removeEventListener('modal-opened', this.handleModalOpened);
    document.removeEventListener('modal-closed', this.handleModalClosed);
  },
  methods: {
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
      // Don't allow toggle when modal is open
      if (this.isModalOpen) {
        return;
      }
      this.isOpen = !this.isOpen;
    },
    closeSidebar() {
      if (this.windowWidth <= 900) {
        this.isOpen = false;
      }
    },
    handleModalOpened() {
     
      this.isModalOpen = true;
    },
    handleModalClosed() {
      
      this.isModalOpen = false;
    },
    async logout() {
      this.closeSidebar();

      const result = await Swal.fire({
        title: 'Are you sure?',
        text: "You will be logged out of your account.",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: 'var(--primary)',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes, logout'
      })

      if (result.isConfirmed) {
        try {
          await axios.get('http://localhost:3000/api/auth/logout', { withCredentials: true });
        } catch (err) {
          console.warn('Logout error:', err);
        }

        // Clear ALL locally stored user info
        localStorage.clear();

        this.$router.push('/login');
        Swal.fire('Logged Out!', 'You have been logged out successfully.', 'success');
      }
    }
  }
}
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
  z-index: 300;
  cursor: pointer;
  display: none;
  transition: opacity 0.3s ease;
}

/* Disable hamburger when modal is open */
.hamburger.modal-disabled {
  pointer-events: none;
  opacity: 0.5;
  z-index: 1; /* Lower than modal */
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

/* Sidebar */
.sidebar {
  width: 250px;
  min-width: 250px;
  background-color: var(--primary);
  color: #fff;
  display: flex;
  flex-direction: column;
  padding: 0.5rem 1rem 1.5rem;
  height: 100vh;
  box-sizing: border-box;
  position: fixed;
  top: 0;
  left: 0;
  z-index: 200;
  overflow-y: auto;
  transition: transform 0.3s ease-in-out;
}

/* Disable sidebar when modal is open */
.sidebar.modal-disabled {
  pointer-events: none;
  opacity: 0.5;
  z-index: 1; /* Much lower than modal */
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
  /* overflow: hidden; */
  text-overflow: ellipsis;
}

.sidebar-divider {
  height: 1px;
  background-color: rgba(255, 255, 255, 0.2);
  margin: 0.29rem 0 0.9rem 0;
  width: 100%;
}

.sidebar nav {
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

/* Disable hover effects when modal is open */
.sidebar.modal-disabled nav a:hover,
.sidebar.modal-disabled .logout-link:hover {
  background-color: transparent;
}

.logout-link {
  margin-top: auto;
  text-align: left;
}

/* Overlay for Mobile */
.overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.4);
  z-index: 150;
}

/* Mobile-specific Styles */
@media (max-width: 900px) {
  .sidebar {
    transform: translateX(-100%);
    transition: transform 0.3s ease-in-out;
  }

  .sidebar-open {
    transform: translateX(0);
    box-shadow: 2px 0 10px rgba(0, 0, 0, 0.2);
  }

  .hamburger {
    display: block;
    z-index: 250;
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
}

/* High-resolution devices */
@media (min-resolution: 2dppx) {
  .sidebar-logo {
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
  .logout-link {
    transition: none;
  }
}
</style>