<template>
  <div>
    <!-- Toggle Button for mobile -->
    <button
      class="hamburger"
      @click="toggleSidebar"
      :class="{ 'modal-disabled': isModalOpen }"
      aria-label="Toggle menu"
    >
      <i class="fas fa-bars"></i>
    </button>

    <!-- Sidebar -->
    <aside :class="['sidebar', { 'sidebar-open': isOpen, 'modal-disabled': isModalOpen }]">
      <div class="sidebar-header">
        <img :src="logoUrl" alt="Mimi's Pet Grooming" class="sidebar-logo" />
        <span class="sidebar-title">{{ shopName }}</span>
        <button class="close-btn" @click="toggleSidebar" aria-label="Close menu">
          <i class="fas fa-times"></i>
        </button>
      </div>
      <div class="sidebar-divider"></div>

      <nav>
        <router-link to="/home" active-class="active-link" @click="closeSidebar">
          <i class="fas fa-home"></i> <span class="nav-text">Home</span>
        </router-link>
        <router-link to="/mypets" active-class="active-link" @click="closeSidebar">
          <i class="fas fa-paw"></i> <span class="nav-text">My Pets</span>
        </router-link>
        <router-link to="/myappointments" active-class="active-link" @click="closeSidebar">
          <i class="fas fa-calendar-alt"></i> <span class="nav-text">My Appointments</span>
        </router-link>
        <router-link to="/mywalk-ins" active-class="active-link" @click="closeSidebar">
          <i class="fa-solid fa-person-walking"></i> <span class="nav-text">My Walk-Ins</span>
        </router-link>
        <router-link to="/groomingservices" active-class="active-link" @click="closeSidebar">
          <i class="fas fa-cut"></i> <span class="nav-text">Grooming Services</span>
        </router-link>
        <router-link to="/help-support" active-class="active-link" @click="closeSidebar">
          <i class="fas fa-question-circle"></i> <span class="nav-text">Help & Support</span>
        </router-link>
        <button class="logout-link" @click="logout">
          <i class="fas fa-power-off"></i> <span class="nav-text">Logout</span>
        </button>
      </nav>
    </aside>

    <!-- Overlay when open on mobile -->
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
      isOpen: false,
      windowWidth: window.innerWidth,
      isModalOpen: false,
      logoUrl: '/logo.png',
      shopName: "Mimi's Pet Grooming"
    }
  },
  async created() {
    window.addEventListener('resize', this.handleResize)
    this.handleResize()

    // Listen for modal events
    document.addEventListener('modal-opened', this.handleModalOpened)
    document.addEventListener('modal-closed', this.handleModalClosed)

    // Fetch contact info
    await this.fetchContactInfo()
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.handleResize)
    document.removeEventListener('modal-opened', this.handleModalOpened)
    document.removeEventListener('modal-closed', this.handleModalClosed)
  },
  methods: {
    async fetchContactInfo() {
      try {
        const response = await axios.get('http://localhost:3000/api/contact-info')
        if (response.data.success && response.data.data) {
          if (response.data.data.logo_url) {
            this.logoUrl = this.getLogoUrl(response.data.data.logo_url)
          }
          if (response.data.data.shop_name) {
            this.shopName = response.data.data.shop_name
          }
        }
      } catch (error) {
        console.error('Error fetching contact info:', error)
      }
    },

    getLogoUrl(logoPath) {
  if (!logoPath) return '/logo.png';
  // Remove leading slash if present to avoid double slashes
  const cleanPath = logoPath.startsWith('/') ? logoPath.slice(1) : logoPath;
  return logoPath.startsWith('http') ? logoPath : `http://localhost:3000/${cleanPath}`;
},

    handleResize() {
      this.windowWidth = window.innerWidth
      this.isOpen = this.windowWidth > 900
    },
    toggleSidebar() {
      if (this.isModalOpen) return
      this.isOpen = !this.isOpen
    },
    closeSidebar() {
      if (this.windowWidth <= 900) this.isOpen = false
    },
    handleModalOpened() {
      this.isModalOpen = true
    },
    handleModalClosed() {
      this.isModalOpen = false
    },
    async logout() {
      this.closeSidebar()
      const result = await Swal.fire({
        title: 'Are you sure?',
        text: 'You will be logged out of your account.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: 'var(--primary)',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes, logout'
      })

      if (result.isConfirmed) {
        try {
          await axios.get('http://localhost:3000/api/auth/logout', { withCredentials: true })
        } catch (err) {
          console.warn('Logout error:', err)
        }

        localStorage.clear()
        this.$router.push('/login')
        Swal.fire({
          title: 'Logged Out!',
          text: 'You have been logged out successfully.',
          icon: 'success',
          confirmButtonColor: 'var(--primary)'
        })
      }
    }
  }
}
</script>

<style scoped>
@import "@/assets/css/pet_owner/components/sidebar.css";
</style>