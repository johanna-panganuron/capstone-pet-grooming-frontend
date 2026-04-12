<template>
  <div>
    <button class="hamburger" @click="toggleSidebar">
      <i class="fas fa-bars"></i>
    </button>

    <aside :class="['sidebar', { 'sidebar-open': isOpen }]">
      <div class="sidebar-header">
        <img :src="logoUrl" alt="Mimi's Pet Grooming" class="sidebar-logo" />
        <span class="sidebar-title">{{ shopName }}</span>
        <button class="close-btn" @click="toggleSidebar">
          <i class="fas fa-times"></i>
        </button>
      </div>
      <div class="sidebar-divider"></div>

      <div class="sidebar-content">
        <nav>
          <router-link to="/home" active-class="active-link" @click="closeSidebar">
            <i class="fa-solid fa-compass"></i> <span class="nav-text">Dashboard</span>
          </router-link>

          <router-link to="/appointments" active-class="active-link" @click="closeSidebar">
            <i class="fas fa-calendar-alt"></i> <span class="nav-text">Appointments</span>
          </router-link>

          <router-link to="/walk-ins" active-class="active-link" @click="closeSidebar">
            <i class="fa-solid fa-person-walking"></i> <span class="nav-text">Walk-Ins</span>
          </router-link>

          <router-link to="/customers" active-class="active-link" @click="closeSidebar">
            <i class="fa-solid fa-people-group"></i> <span class="nav-text">Customers</span>
          </router-link>

          <router-link to="/pet-records" active-class="active-link" @click="closeSidebar">
            <i class="fa-solid fa-paw"></i> <span class="nav-text">Pets</span>
          </router-link>

          <router-link to="/groomingservices" active-class="active-link" @click="closeSidebar">
            <i class="fa-solid fa-scissors"></i> <span class="nav-text">Grooming Services</span>
          </router-link>

          <router-link to="/staffs" active-class="active-link" @click="closeSidebar">
            <i class="fa-solid fa-user-tie"></i> <span class="nav-text">Staff</span>
          </router-link>

          <router-link to="/gallerys" active-class="active-link" @click="closeSidebar">
            <i class="fa-solid fa-image"></i> <span class="nav-text">Gallery</span>
          </router-link>

          <router-link to="/transactions" active-class="active-link" @click="closeSidebar">
            <i class="fas fa-file-invoice"></i> <span class="nav-text">Transactions</span>
          </router-link>

          <router-link to="/reports" active-class="active-link" @click="closeSidebar">
            <i class="fa-solid fa-chart-line"></i> <span class="nav-text">Reports</span>
          </router-link>

          <router-link to="/activity-log" active-class="active-link" @click="closeSidebar">
            <i class="fa-solid fa-clock-rotate-left"></i> <span class="nav-text">Activity Log</span>
          </router-link>

          <router-link to="/faq" active-class="active-link" @click="closeSidebar">
            <i class="fa-solid fa-circle-question"></i> <span class="nav-text">FAQs</span>
          </router-link>

          <router-link to="/settings" active-class="active-link" @click="closeSidebar">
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
import Swal from 'sweetalert2'
import axios from 'axios'
import AccountModal from './AccountModal.vue'

export default {
  name: 'OwnerSidebar',
  components: { AccountModal },
  data() {
    return {
      isOpen: false,
      windowWidth: window.innerWidth,
      showAccountModal: false,
      avatarKey: 0,
      logoUrl: '/logo.png',
      shopName: "Mimi's Pet Grooming",
      user: {
        id: null,
        name: '',
        profile_photo_url: '',
      },
    }
  },
  computed: {
    currentUserAvatar() {
      if (!this.user || !this.user.profile_photo_url) return '/default-profile.png'
      if (this.user.profile_photo_url.startsWith('http')) return this.user.profile_photo_url

      const cacheBuster = `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      return `http://localhost:3000${this.user.profile_photo_url}?v=${cacheBuster}`
    },
  },
  async created() {
    window.addEventListener('resize', this.handleResize)
    this.handleResize()
    this.loadUserData()
    await this.fetchContactInfo()
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.handleResize)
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

    handleUserUpdate(updatedUserData) {
      this.user = { ...updatedUserData }
      this.avatarKey = Date.now()
      localStorage.setItem('user', JSON.stringify(this.user))
      this.$nextTick(() => this.$forceUpdate())
    },
    loadUserData() {
      const userString = localStorage.getItem('user')
      if (userString) {
        this.user = JSON.parse(userString)
        this.avatarKey = Date.now()
      }
    },
    handleResize() {
      this.windowWidth = window.innerWidth
      this.isOpen = this.windowWidth > 900
    },
    toggleSidebar() {
      this.isOpen = !this.isOpen
    },
    closeSidebar() {
      if (this.windowWidth <= 900) this.isOpen = false
    },
    handleImageError(e) {
      e.target.src = '/default-profile.png'
    },
    async logout() {
      this.showAccountModal = false
      const result = await Swal.fire({
        title: 'Are you sure?',
        text: 'You will be logged out of your account.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: 'var(--primary)',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes, logout',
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
@import "@/assets/css/owner/components/sidebar.css";
</style>