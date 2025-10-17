<!-- src\views\pet_owner\Dashboard.vue -->
<template>
  <div class="dashboard">
    <PetOwnerSidebar />

    <div class="main-area">
      <PetOwnerNavbar :user="user" @refresh="refreshUser" @user-updated="handleUserUpdated" />

      <main class="content">
        <!-- Loading State -->
        <div v-if="loading" class="loading-state">
          <div class="spinner"></div>
          <p>Loading your dashboard...</p>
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
            <router-link to="/pet-owner/mypets" class="card">
              <div class="icon">
                <i class="fas fa-paw"></i>
              </div>
              <div class="card-content">
                <h3>Add Your Pet's Profile</h3>
                <p>Help us understand your pet's needs!</p>
              </div>
            </router-link>

            <router-link to="/pet-owner/groomingservices" class="card">
              <div class="icon">
                <i class="fas fa-cut"></i>
              </div>
              <div class="card-content">
                <h3>Browse Grooming Services</h3>
                <p>Schedule a grooming session</p>
              </div>
            </router-link>

            <router-link to="/pet-owner/help&support" class="card">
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
              <router-link to="/pet-owner/mypets" class="view-all-link">
      View All <i class="fas fa-arrow-right"></i>
    </router-link>
  </div>

              <div v-if="dashboardData?.user_stats?.user_pets?.length > 0" class="activity-list">
                <div v-for="pet in dashboardData.user_stats.user_pets" :key="pet.id" class="activity-card pet-card-item">
                  <div class="pet-avatar">
                    <img v-if="pet.photo_url" :src="`http://localhost:3000${pet.photo_url}`" :alt="pet.name">
                    <i v-else class="fas fa-paw"></i>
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

              <router-link to="/pet-owner/myappointments" class="view-all-link">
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
              <router-link to="/pet-owner/mywalk-ins" class="view-all-link">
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
      }) // Debug log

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

        console.log('Dashboard API Response:', response.data) // Debug log
        this.dashboardData = response.data.data
        console.log('Dashboard Data Set:', this.dashboardData) // Debug log
        console.log('Pet Count:', this.dashboardData?.user_stats?.pet_count) // Debug log
      } catch (error) {
        console.error('Error loading dashboard data:', error)
      } finally {
        this.loading = false
      }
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
.dashboard {
  display: grid;
  grid-template-columns: 250px 1fr;
  height: 100vh;
}

.main-area {
  display: flex;
  flex-direction: column;
  background: #fff;
  min-height: 100vh;
}

.content {
  flex-grow: 1;
  padding: 24px;
  background: #f9f7f4;
  overflow-y: auto;
}

.welcome {
  margin-bottom: 24px;
}

.welcome h1 {
  color: var(--primary);
  font-size: 2rem;
  margin-bottom: 8px;
  line-height: 1.2;
}

.welcome p {
  color: #555;
  line-height: 1.5;
}

/* Loading State */
.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  color: #666;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid var(--primary);
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 16px;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }

  100% {
    transform: rotate(360deg);
  }
}

/* New User Styles */
.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 16px;
}

.card {
  display: flex;
  align-items: center;
  background: #fff;
  border-radius: 8px;
  padding: 16px;
  text-decoration: none;
  color: inherit;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.05);
  transition: box-shadow 0.2s;
}

.card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.card .icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background-color: #f0e6f3;
  color: var(--primary);
  font-size: 1.8rem;
  flex-shrink: 0;
  margin-right: 16px;
}

.card-content h3 {
  margin: 0;
  font-size: 1.2rem;
  color: var(--primary);
}

.card-content p {
  margin: 4px 0 0;
  color: #777;
  font-size: 0.95rem;
}

/* Stats Cards - Updated Design */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 20px;
  margin-bottom: 32px;
  contain: layout; 
}

.stat-card {
  background: white;
  padding: 24px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  color: var(--primary);
  transition: all 0.3s ease;
  overflow: hidden;
}

.stat-card:hover {
  transform: translateY(-2px);
}

.stat-card.pets {
  /* background: var(--primary); */
}

.stat-card.appointments {
  background: white;
}

.stat-card.walk-ins {
  background: white;
}

.stat-card.spending {
  background: white;
}

.stat-card .stat-icon1,
.stat-icon2,
.stat-icon3,
.stat-icon4 {
  width: 64px;
  height: 64px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 20px;
  font-size: 2rem;
  backdrop-filter: blur(10px);
}

.stat-icon1 {
  background: #f3e5f5;
  color: var(--primary);
}

.stat-icon2 {
  background: #e3f2fd;
  color: #1976d2;
}

.stat-icon3 {
  background: #fff7ed;
  color: #ea580c;
}

.stat-icon4 {
  background: #e8f5e8;
  color: #2e7d32;
}

.stat-info {
  flex: 1;
  z-index: 1;
}

.stat-info h3 {
  font-size: 2.2rem;
  margin: 0;
  font-weight: 700;
  line-height: 1;
}

.stat-info p {
  margin: 4px 0 2px;
  font-size: 1rem;
  opacity: 0.9;
  font-weight: 500;
}

.stat-info small {
  font-size: 0.85rem;
  opacity: 0.8;
  display: block;
}

/* Quick Actions */
.quick-actions {
  margin-bottom: 32px;
}

.quick-actions h2 {
  color: var(--primary);
  margin-bottom: 20px;
  font-size: 1.4rem;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 8px;
}

.quick-actions h2 i {
  color: var(--primary);
}

.action-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
}

.action-card {
  background: #fff;
  padding: 20px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  text-decoration: none;
  color: #333;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
  border: 2px solid transparent;
}

.action-card:hover {
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
  transform: translateY(-2px);
  border-color: #667eea;
}

.action-card.primary {
  background: var(--primary);
  color: white;
}

.action-card.primary:hover {
  border-color: #764ba2;
  box-shadow: 0 8px 32px rgba(102, 126, 234, 0.25);
}

.action-card i {
  margin-right: 16px;
  font-size: 1.4rem;
  width: 24px;
  text-align: center;
}

.action-card span {
  font-weight: 500;
  font-size: 1rem;
}

/* Activity Section */
.activity-section {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 24px;
}

.pets-section h2,
.appointments-section h2,
.walk-ins-section h2 {
  color: var(--primary);
  margin-bottom: 16px;
  font-size: 1.3rem;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 8px;
}

.pets-section h2 i {
  color: var(--primary);
}

.appointments-section h2 i {
  color: #1976d2;
}

.walk-ins-section h2 i {
  color: #ea580c;
}

.activity-list {
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

.activity-card {
  display: flex;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid #f5f5f5;
  transition: all 0.2s ease;
  justify-content: space-between; /* ADD THIS */
}

.activity-card:last-child {
  border-bottom: none;
}

.activity-card:hover {
  background: #f8f9ff;
}

.pet-card-item .pet-avatar {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 16px;
  overflow: hidden;
  color: white;
  font-size: 1.2rem;
}

.pet-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.activity-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 16px;
  font-size: 1.2rem;
  color: white;
}

.appointment-card-item .activity-icon {
  background: #e3f2fd;
  color: #1976d2;
}

.walk-in-card-item .activity-icon {
  background: #fff7ed;
    color: #ea580c;
}
.activity-info {
  flex: 1;
  min-width: 0; /* ADD THIS to prevent overflow */
}

.activity-info h4 {
  margin: 0;
  color: var(--primary);
  font-size: 1rem;
  display: flex;
  align-items: center;
  gap: 6px;
}

.activity-info h4 i {
  font-size: 0.85rem;
  opacity: 0.7;
}

.activity-info p {
  margin: 2px 0;
  color: #666;
  font-size: 0.85rem;
  display: flex;
  align-items: center;
  gap: 6px;
}

.activity-info p i {
  font-size: 0.8rem;
  opacity: 0.6;
}

.activity-info small {
  color: #888;
  font-size: 0.8rem;
  display: flex;
  align-items: center;
  gap: 6px;
}

.activity-info small i {
  font-size: 0.75rem;
  opacity: 0.6;
}

.activity-status {
  text-align: right;
  margin-left: auto; /* ADD THIS to push to right */
  display: flex;
  flex-direction: column;
  align-items: flex-end; /* ADD THIS to align content to right */
  gap: 4px; /* ADD THIS for spacing */
}

.status {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  border-radius: 50px;
  font-size: 0.75rem;
  font-weight: 500;
  text-transform: capitalize;
  margin-bottom: 4px;
}

.status i {
  font-size: 0.6rem;
}

.status.pending {
  background: #fff3cd;
  color: #856404;
}

.status.confirmed {
  background: #dbeafe;
  color: #1d4ed8;
}
.status.waiting {
  background: #fff3cd;
  color: #856404;
}
.status.completed {
  background: #EADDF0;
  color: var(--primary);
}

.status.cancelled {
  background: #fee2e2;
  color: #dc2626;
}
.status.no_show {
    background: #fed7aa;
    color: #ea580c;
}
.status.in_progress {
  background: #d1fae5;
  color: #047857;
}

.amount {
  display: flex;
  align-items: center;
  gap: 2px;
  color: var(--primary);
  font-weight: 600;
  font-size: 0.9rem;
  white-space: nowrap; /* ADD THIS to prevent wrapping */
}

.empty-state {
  color: #999;
  text-align: center;
  padding: 40px 20px;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.empty-state i {
  font-size: 2rem;
  opacity: 0.5;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  gap: 12px;
  min-width: 0;
}

.section-header h2 {
  margin: 0;
  min-width: 0;
  flex-shrink: 1;
}

.view-all-link {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--primary);
  text-decoration: none;
  font-size: 0.9rem;
  font-weight: 500;
  transition: all 0.2s ease;
}

.view-all-link:hover {
  gap: 8px;
  color: #764ba2;
}

.view-all-link i {
  font-size: 0.8rem;
  transition: transform 0.2s ease;
}

.view-all-link:hover i {
  transform: translateX(2px);
}
/* Responsive Styles */

/* Large Tablets and Small Laptops (1024px and down) */
@media (max-width: 1024px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 16px;
  }
  
  .activity-section {
    grid-template-columns: 1fr;
    gap: 20px;
  }
  
  .stat-card {
    padding: 20px;
  }
  
  .stat-card .stat-icon1,
  .stat-icon2,
  .stat-icon3,
  .stat-icon4 {
    width: 56px;
    height: 56px;
    font-size: 1.8rem;
    margin-right: 16px;
  }
  
  .stat-info h3 {
    font-size: 2rem;
  }
}

/* Medium Tablets (768px and down) */
@media (max-width: 768px) {
  .dashboard {
    grid-template-columns: 1fr;
  }
  
  .content {
    padding: 16px;
  }
  
  .welcome h1 {
    font-size: 1.8rem;
  }
  
  .stats-grid {
    grid-template-columns: 1fr;
    gap: 12px;
    margin-bottom: 24px;
  }
  
  .stat-card {
    padding: 16px;
    flex-direction: row;
    align-items: center;
  }
  
  .stat-card .stat-icon1,
  .stat-icon2,
  .stat-icon3,
  .stat-icon4 {
    width: 48px;
    height: 48px;
    font-size: 1.5rem;
    margin-right: 12px;
    border-radius: 12px;
  }
  
  .stat-info h3 {
    font-size: 1.8rem;
  }
  
  .stat-info p {
    font-size: 0.9rem;
  }
  
  .card-grid {
    grid-template-columns: 1fr;
    gap: 12px;
  }
  
  .card {
    padding: 16px;
    flex-direction: row;
  }
  
  .card .icon {
    width: 48px;
    height: 48px;
    font-size: 1.5rem;
    margin-right: 12px;
  }
  
  .action-grid {
    grid-template-columns: 1fr;
  }
  
  .activity-section {
    gap: 16px;
  }
  
  .activity-card {
    padding: 12px;
    flex-wrap: wrap;
    justify-content: flex-start;
  }
  
  .activity-status {
    margin-top: 8px;
    width: 100%;
    text-align: left;
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-direction: row;
    margin-left: 0;
    align-items: center;
    gap: 8px; /* ADD consistent gap */
  }
  .status {
    margin-bottom: 0; /* Ensure no margin */
    flex-shrink: 0; /* Prevent shrinking */
  }
  
  .amount {
    flex-shrink: 0; /* Prevent shrinking */
  }
  
  /* FIXED: Section header alignment for tablets */
  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
    min-width: 0;
    width: 100%;
  }
  
  .section-header h2 {
    margin: 0;
    min-width: 0;
    flex-shrink: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 1.2rem;
  }
  
  .view-all-link {
    flex-shrink: 0;
    white-space: nowrap;
    font-size: 0.85rem;
    padding: 4px 8px;
  }
}


/* Small Mobile Phones (480px and down) */
@media (max-width: 480px) {
  .content {
    padding: 12px;
  }
  
  .welcome {
    margin-bottom: 16px;
  }
  
  .welcome h1 {
    font-size: 1.5rem;
    margin-bottom: 6px;
  }
  
  .welcome p {
    font-size: 0.9rem;
  }
  
  .stats-grid {
    gap: 8px;
    margin-bottom: 20px;
  }
  
  .stat-card {
    padding: 12px;
    border-radius: 12px;
  }
  
  .stat-card .stat-icon1,
  .stat-icon2,
  .stat-icon3,
  .stat-icon4 {
    width: 40px;
    height: 40px;
    font-size: 1.2rem;
    margin-right: 10px;
    border-radius: 8px;
  }
  
  .stat-info h3 {
    font-size: 1.5rem;
  }
  
  .stat-info p {
    font-size: 0.85rem;
  }
  
  .stat-info small {
    font-size: 0.75rem;
  }
  
  .card {
    padding: 12px;
    border-radius: 8px;
  }
  
  .card .icon {
    width: 40px;
    height: 40px;
    font-size: 1.2rem;
    margin-right: 10px;
  }
  
  .card-content h3 {
    font-size: 1rem;
  }
  
  .card-content p {
    font-size: 0.85rem;
  }
  
  .pets-section h2,
  .appointments-section h2,
  .walk-ins-section h2 {
    font-size: 1.1rem;
    margin-bottom: 12px;
  }
  
  .activity-card {
    padding: 10px;
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  
  .activity-status {
    width: 100%;
    margin-top: 8px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-direction: row;
    margin-left: 0;
    gap: 8px; /* ADD consistent gap */
  }
  
  .status {
    margin-bottom: 0; /* Ensure no margin */
    flex-shrink: 0; /* Prevent shrinking */
  }
  
  .amount {
    flex-shrink: 0; /* Prevent shrinking */
  }
  .pet-card-item .pet-avatar {
    width: 40px;
    height: 40px;
    margin-right: 10px;
    font-size: 1rem;
  }
  
  .activity-icon {
    width: 40px;
    height: 40px;
    font-size: 1rem;
    margin-right: 10px;
    border-radius: 8px;
  }
  
  .activity-info {
    width: 100%;
  }
  
  .activity-info h4 {
    font-size: 0.9rem;
    gap: 4px;
  }
  
  .activity-info p {
    font-size: 0.8rem;
    gap: 4px;
  }
  
  .activity-info small {
    font-size: 0.75rem;
    gap: 4px;
  }
  
  
  
  .status {
    font-size: 0.7rem;
    padding: 3px 6px;
    border-radius: 8px;
    margin-bottom: 0;
  }
  
  .amount {
    font-size: 0.8rem;
  }
  
  .empty-state {
    padding: 30px 15px;
  }
  
  .empty-state i {
    font-size: 1.5rem;
  }
  
  /* FIXED: Section header alignment for small mobile */
  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 6px;
    min-width: 0;
    width: 100%;
    flex-wrap: nowrap;
  }
  
  .section-header h2 {
    font-size: 1rem;
    margin: 0;
    min-width: 0;
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  
  .view-all-link {
    flex-shrink: 0;
    white-space: nowrap;
    font-size: 0.8rem;
    padding: 3px 6px;
  }
}

/* Extra Small Mobile (320px and down) */
@media (max-width: 320px) {
  .content {
    padding: 8px;
  }
  
  .welcome h1 {
    font-size: 1.3rem;
  }
  
  .stat-card {
    padding: 10px;
  }
  
  .stat-card .stat-icon1,
  .stat-icon2,
  .stat-icon3,
  .stat-icon4 {
    width: 36px;
    height: 36px;
    font-size: 1rem;
    margin-right: 8px;
  }
  
  .stat-info h3 {
    font-size: 1.3rem;
  }
  
  .card {
    padding: 10px;
  }
  
  .card .icon {
    width: 36px;
    height: 36px;
    font-size: 1rem;
    margin-right: 8px;
  }
  
  .activity-card {
    padding: 8px;
  }
  
  .pet-card-item .pet-avatar {
    width: 36px;
    height: 36px;
    margin-right: 8px;
  }
  
  .activity-icon {
    width: 36px;
    height: 36px;
    margin-right: 8px;
  }
  
  /* FIXED: Section header alignment for extra small mobile */
  .section-header {
    gap: 4px;
  }
  
  .section-header h2 {
    font-size: 0.9rem;
  }
  
  .view-all-link {
    font-size: 0.75rem;
    padding: 2px 4px;
  }
  
  .view-all-link i {
    font-size: 0.7rem;
  }
}

/* Landscape Orientation for Mobile */
@media (max-width: 768px) and (orientation: landscape) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .content {
    padding: 12px;
  }
  
  .activity-section {
    grid-template-columns: repeat(2, 1fr);
  }
}

/* Print Styles */
@media print {
  .dashboard {
    display: block;
  }
  
  .main-area {
    display: block;
  }
  
  .content {
    padding: 0;
    background: white;
  }
  
  .stat-card,
  .card,
  .activity-card {
    break-inside: avoid;
  }
}
</style>