<template>
  <div class="dashboard">
    <PetOwnerSidebar />

    <div class="main-area">
      <PetOwnerNavbar :user="user" @refresh="refreshUser" @user-updated="handleUserUpdated" />

      <main class="content">
        <!-- Loading State -->
        <div v-if="loading" class="loading-state">
          <!-- <div class="spinner"></div> -->
          <!-- <p>Loading your dashboard...</p> -->
        </div>

        <!-- New User Content -->
        <div v-else-if="isNewUser" class="welcome-new-user">
          <div class="welcome">
            <h1>Welcome to Mimi's Pet Grooming, {{ user?.name }}! 🎉</h1>
            <p>
              Start your pet grooming journey with ease!<br>
              Let's make sure your furry friend gets the best care. Begin by registering their details below 🐾
            </p>
          </div>

          <div class="card-grid">
            <router-link to="/mypets" class="card">
              <div class="icon">
                <i class="fas fa-paw"></i>
              </div>
              <div class="card-content">
                <h3>Add Your Pet's Profile</h3>
                <p>Help us understand your pet's needs!</p>
              </div>
            </router-link>

            <router-link to="/groomingservices" class="card">
              <div class="icon">
                <i class="fas fa-cut"></i>
              </div>
              <div class="card-content">
                <h3>Browse Grooming Services</h3>
                <p>Schedule a grooming session</p>
              </div>
            </router-link>

            <router-link to="/help-support" class="card">
              <div class="icon">
                <i class="fas fa-question-circle"></i>
              </div>
              <div class="card-content">
                <h3>Help & Support</h3>
                <p>Get assistance and FAQs</p>
              </div>
            </router-link>
          </div>
        </div>

        <!-- Existing User Content -->
        <div v-else-if="!loading && !isNewUser" class="dashboard-content">
          <div class="welcome">
            <h1>Welcome back, {{ user?.name }}! 👋</h1>
            <p>Here's an overview of your pet care activities</p>
          </div>

          <!-- Stats Cards -->
          <div class="stats-grid">
            <div class="stat-card pets">
              <div class="stat-icon1">
                <i class="fas fa-paw"></i>
              </div>
              <div class="stat-info">
                <h3>{{ dashboardData?.user_stats?.pet_count || 0 }}</h3>
                <p>Registered Pets</p>
              </div>
            </div>

            <div class="stat-card appointments">
              <div class="stat-icon2">
                <i class="fas fa-calendar-alt"></i>
              </div>
              <div class="stat-info">
                <h3>{{ dashboardData?.user_stats?.appointment_count || 0 }}</h3>
                <p>Total Appointments</p>
                <small>Upcoming: {{ dashboardData?.user_stats?.upcoming_appointments_count || 0 }}</small>
              </div>
            </div>

            <div class="stat-card walk-ins">
              <div class="stat-icon3">
                <i class="fas fa-walking"></i>
              </div>
              <div class="stat-info">
                <h3>{{ dashboardData?.user_stats?.walk_in_count || 0 }}</h3>
                <p>Total Walk-Ins</p>
                <small>Waiting: {{ dashboardData?.user_stats?.pending_walk_ins_count || 0 }}</small>
              </div>
            </div>

            <div class="stat-card spending">
              <div class="stat-icon4">
                <i class="fas fa-money-bill-wave"></i>
              </div>
              <div class="stat-info">
                <h3>₱{{ formatCurrency(dashboardData?.user_stats?.total_spent) || '0.00' }}</h3>
                <p>Total Spent</p>
                <small>Appointments & Walk-ins</small>
              </div>
            </div>
          </div>

          <!-- Recent Activity -->
          <div class="activity-section">
            <div class="pets-section">
              <div class="section-header">

                <h2><i class="fas fa-paw"></i> Your Pets</h2>
                <router-link to="/mypets" class="view-all-link">
                  View All <i class="fas fa-arrow-right"></i>
                </router-link>
              </div>

              <div v-if="dashboardData?.user_stats?.user_pets?.length > 0" class="activity-list">
                <div v-for="pet in dashboardData.user_stats.user_pets" :key="pet.id" class="activity-card pet-card-item">
                  <div class="pet-avatar">
                    <img v-if="pet.photo_url" :src="`http://localhost:3000${pet.photo_url}`" :alt="pet.name"
                      @error="handleImageError">
                    <img v-else src="/default-pet.png" :alt="pet.name">
                  </div>
                  <div class="activity-info">
                    <h4><i class="fas fa-tag"></i> {{ pet.name }}</h4>
                    <p><i class="fas fa-dog"></i> {{ pet.breed }} • {{ pet.type }}</p>
                    <small v-if="pet.last_grooming_date">
                      <i class="fas fa-clock"></i> Last Groomed: {{ formatDate(pet.last_grooming_date) }}
                    </small>
                    <small v-else>
                      <i class="fas fa-info-circle"></i> No Grooming History yet
                    </small>
                  </div>
                </div>
              </div>
              <p v-else class="empty-state">
                <i class="fas fa-paw"></i> No pets registered yet
              </p>
            </div>

            <div class="appointments-section">
              <div class="section-header">

                <h2><i class="fas fa-calendar-alt"></i> Recent Appointments</h2>

                <router-link to="/myappointments" class="view-all-link">
                  View All <i class="fas fa-arrow-right"></i>
                </router-link>
              </div>

              <div v-if="dashboardData?.user_stats?.recent_appointments?.length > 0" class="activity-list">
                <div v-for="appointment in dashboardData.user_stats.recent_appointments" :key="'apt-' + appointment.id"
                  class="activity-card appointment-card-item">
                  <div class="activity-icon">
                    <i class="fas fa-calendar"></i>
                  </div>
                  <div class="activity-info">
                    <h4><i class="fas fa-cut"></i> {{ appointment.service_name }}</h4>
                    <p><i class="fas fa-paw"></i> {{ appointment.pet_name }}</p>
                    <small v-if="appointment.status === 'in_progress' && appointment.session_start">
                      <i class="fas fa-clock"></i> {{ formatDate(appointment.session_start) }} at {{
                        formatTime(appointment.session_start) }}
                    </small>
                    <small v-else-if="appointment.status === 'completed' && appointment.session_end">
                      <i class="fas fa-clock"></i> {{ formatDate(appointment.session_end) }} at {{
                        formatTime(appointment.session_end) }}
                    </small>
                    <small v-else>
                      <i class="fas fa-clock"></i> {{ formatDate(appointment.display_date) }} at {{
                        formatTime(appointment.display_time) }}
                    </small>
                  </div>
                  <div class="activity-status">
                    <span :class="['status', appointment.status]">
                      {{ getStatusLabel(appointment.status, 'appointment') }}
                    </span>
                    <span class="amount"><i class="fas fa-peso-sign"></i>{{ appointment.total_amount }}</span>
                  </div>
                </div>
              </div>
              <p v-else class="empty-state">
                <i class="fas fa-calendar-times"></i> No appointments yet
              </p>
            </div>

            <div class="walk-ins-section">
              <div class="section-header">

                <h2><i class="fas fa-walking"></i> Recent Walk-Ins</h2>
                <router-link to="/mywalk-ins" class="view-all-link">
                  View All <i class="fas fa-arrow-right"></i>
                </router-link>
              </div>

              <div v-if="dashboardData?.user_stats?.recent_walk_ins?.length > 0" class="activity-list">
                <div v-for="walkIn in dashboardData.user_stats.recent_walk_ins" :key="'walk-' + walkIn.id"
                  class="activity-card walk-in-card-item">
                  <div class="activity-icon">
                    <i class="fas fa-walking"></i>
                  </div>
                  <div class="activity-info">
                    <h4><i class="fas fa-cut"></i> {{ walkIn.service_name }}</h4>
                    <p><i class="fas fa-paw"></i> {{ walkIn.pet_name }}</p>
                    <small v-if="walkIn.status === 'in_progress' && walkIn.session_start">
                      <i class="fas fa-clock"></i> {{ formatTime(walkIn.session_start) }} • {{
                        formatDate(walkIn.session_start) }}
                    </small>
                    <small v-else-if="walkIn.status === 'completed' && walkIn.session_end">
                      <i class="fas fa-clock"></i> {{ formatTime(walkIn.session_end) }} • {{
                        formatDate(walkIn.session_end) }}
                    </small>
                    <small v-else>
                      <i class="fas fa-clock"></i> {{ walkIn.display_time }} • {{ formatDate(walkIn.display_date) }}
                    </small>
                  </div>
                  <div class="activity-status">
                    <span :class="['status', walkIn.status]">
                      {{ getStatusLabel(walkIn.status, 'walk_in') }}
                    </span>
                    <span class="amount"><i class="fas fa-peso-sign"></i>{{ walkIn.total_amount }}</span>
                  </div>
                </div>
              </div>
              <p v-else class="empty-state">
                <i class="fas fa-walking"></i> No walk-ins yet
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  </div>
</template>

<script>
import axios from 'axios'
import PetOwnerSidebar from '../../components/pet_owner/PetOwnerSidebar.vue'
import PetOwnerNavbar from '../../components/pet_owner/PetOwnerNavbar.vue'
export default {
  name: 'DashboardPetOwner',
  components: {
    PetOwnerSidebar,
    PetOwnerNavbar
  },
  mounted() {
    window.history.pushState(null, '', window.location.href);
    window.onpopstate = () => {
      window.history.pushState(null, '', window.location.href);
    };
  },
  beforeUnmount() {
    // Clean up
    window.onpopstate = null;
  },
  data() {
    return {
      user: null,
      dashboardData: null,
      loading: false
    }
  },
  computed: {
    isNewUser() {
      console.log('Computing isNewUser:', {
        loading: this.loading,
        dashboardData: this.dashboardData,
        petCount: this.dashboardData?.user_stats?.pet_count
      }) 

      // Show loading state or default to existing user if data isn't loaded yet
      if (!this.dashboardData || this.loading) {
        return false; // Default to existing user view while loading
      }

      const petCount = this.dashboardData.user_stats?.pet_count || 0
      return petCount === 0;
    }
  },
  created() {
    const userJson = localStorage.getItem('user')
    if (userJson) {
      this.user = JSON.parse(userJson)
      this.refreshUser()
      this.loadDashboardData()
    } else {
      this.$router.push('/login')
    }
  },
  methods: {
    preventBackNavigation() {
      window.history.pushState(null, '', window.location.href);
    },
    async refreshUser() {
      try {
        if (!this.user?.id) return

        const token = localStorage.getItem('authToken')
        const res = await axios.get(`http://localhost:3000/api/users/${this.user.id}`, {
          headers: { Authorization: `Bearer ${token}` }
        })

        this.user = res.data
        localStorage.setItem('user', JSON.stringify(this.user))
      } catch (error) {
        console.error('Error refreshing user:', error)
      }
    },

    async loadDashboardData() {
      try {
        this.loading = true
        const token = localStorage.getItem('authToken')

        const response = await axios.get('http://localhost:3000/api/dashboard', {
          headers: { Authorization: `Bearer ${token}` }
        })

        console.log('Dashboard API Response:', response.data) 
        this.dashboardData = response.data.data
        console.log('Dashboard Data Set:', this.dashboardData) 
        console.log('Pet Count:', this.dashboardData?.user_stats?.pet_count) 
      } catch (error) {
        console.error('Error loading dashboard data:', error)
      } finally {
        this.loading = false
      }
    },
    handleImageError(event) {
      event.target.src = '/default-pet.png'
    },
    handleUserUpdated(updatedUser) {
      this.user = updatedUser;
    },
    getStatusLabel(status, type) {
      // Change 'in_progress' to 'In Session' for both appointments and walk-ins
      if (status === 'in_progress') return 'IN SESSION'

      // Change 'pending' to 'Waiting' only for walk-ins
      if (type === 'walk_in' && status === 'pending') return 'WAITING'

      if (status === 'no_show') return 'NO SHOW'

      if (status === 'cancelled') return 'CANCELLED'

      if (status === 'completed') return 'COMPLETED'

      if (status === 'pending') return 'PENDING'

      if (status === 'waiting') return 'WAITING'

      if (status === 'confirmed') return 'CONFIRMED'

      // Return original status with first letter capitalized for other cases
      return status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' ')

    },
    formatDate(date) {
      if (!date) return 'N/A'
      return new Date(date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      })
    },

    formatTime(time) {
      if (!time) return 'N/A'

      // Handle both TIME format (HH:MM:SS) and DATETIME format
      let timeToFormat;

      if (time.includes('T') || time.includes(' ')) {
        // It's a datetime string, extract time part
        timeToFormat = new Date(time);
      } else {
        // It's a time string, create a date object for today with that time
        timeToFormat = new Date(`1970-01-01T${time}`);
      }

      return timeToFormat.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      })
    },
    formatCurrency(amount) {
      if (!amount && amount !== 0) return '0.00';

      // Convert to number if it's a string
      const num = typeof amount === 'string' ? parseFloat(amount) : amount;

      // Format with commas and 2 decimal places
      let formatted = num.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      });

      // Replace commas with comma + space
      return formatted.replace(/,/g, ', ');
    },

    formatDateTime(datetime) {
      if (!datetime) return 'N/A'
      return new Date(datetime).toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      })
    }
  }
}
</script>

<style scoped>
@import "@/assets/css/pet_owner/views/dashboard.css";
</style>