<!-- src/views/staff/Dashboard.vue -->
<template>
 <div class="dashboard-layout">
    <StaffSidebar />
    <div class="content-wrapper">
      <StaffNavbar />

    <div class="main-content">
      <!-- Replace your existing dashboard-header div with this -->
      <div class="dashboard-header">
        <div class="welcome-section">
          <div v-if="userInfo" class="welcome-message">
            <h1 class="welcome-title">{{ getGreeting() }}, {{ userInfo.name }}!</h1>
          </div>
        </div>
       
      </div>

      <!-- Quick Stats Cards -->
      <div class="stats-grid" v-if="dashboardData">
        <div class="stat-card primary">
          <div class="stat-icon">
            <i class="fas fa-calendar-check"></i>
          </div>
          <div class="stat-content">
            <h3>{{ dashboardData.todayAppointments }}</h3>
            <p>Today's Appointments</p>
            <span class="stat-trend" v-if="dashboardData.appointmentsTrend">
              {{ dashboardData.appointmentsTrend > 0 ? '+' : '' }}{{ dashboardData.appointmentsTrend }}% from yesterday
            </span>
          </div>
        </div>

        <div class="stat-card success">
          <div class="stat-icon">
            <i class="fas fa-walking"></i>
          </div>
          <div class="stat-content">
            <h3>{{ dashboardData.todayWalkIns }}</h3>
            <p>Walk-In Bookings</p>
            <span class="stat-trend" v-if="dashboardData.walkInsTrend">
              {{ dashboardData.walkInsTrend > 0 ? '+' : '' }}{{ dashboardData.walkInsTrend }}% from yesterday
            </span>
          </div>
        </div>

        <div class="stat-card warning">
          <div class="stat-icon">
            <i class="fas fa-clock"></i>
          </div>
          <div class="stat-content">
            <h3>{{ dashboardData.pendingAppointments }}</h3>
            <p>Pending Appointments</p>
            <span class="stat-subtitle">Awaiting confirmation</span>
          </div>
        </div>

        <div class="stat-card info">
          <div class="stat-icon">
            <i class="fas fa-money-bill-wave"></i>
          </div>
          <div class="stat-content">
            <h3>₱{{ formatCurrency(dashboardData.todayRevenue) }}</h3>
            <p>Today's Revenue</p>
            <span class="stat-trend" v-if="dashboardData.revenueTrend">
              {{ dashboardData.revenueTrend > 0 ? '+' : '' }}{{ dashboardData.revenueTrend }}% from yesterday
            </span>
          </div>
        </div>
      </div>

      <!-- Dashboard Grid -->
      <div class="dashboard-grid">
        <!-- Today's Schedule -->
        <div class="dashboard-card">
          <div class="card-header">
            <h3><i class="fas fa-calendar-day"></i> Today's Schedule</h3>
            <div class="header-actions">
              <select v-model="scheduleFilter" @change="fetchTodaySchedule" class="filter-select">
                <option value="all">All Appointments</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="in_progress">In Progress</option>
              </select>
            </div>
          </div>
          <div class="card-content">
            <div v-if="todaySchedule && todaySchedule.length > 0" class="schedule-list">
              <div v-for="appointment in todaySchedule" :key="appointment.id" class="schedule-item"
                :class="appointment.status">
                <div class="appointment-time">
                  <i class="fas fa-clock"></i>
                  <span>{{ formatTime(appointment.preferred_time) }}</span>
                </div>
                <div class="appointment-details">
                  <div class="customer-info">
                    <strong>{{ appointment.customer_name }}</strong>
                    <span class="pet-name">with {{ appointment.pet_name }}</span>
                  </div>
                  <div class="service-info">
    <span class="service-name">{{ appointment.service_names || 'No services' }}</span>
    <span class="appointment-price">₱{{ formatCurrency(appointment.total_amount) }}</span>
</div>
                </div>
                <div class="appointment-status">
                  <span class="status-badge" :class="appointment.status">
                    {{ formatStatus(appointment.status) }}
                  </span>
                </div>
              </div>
            </div>
            <div v-else class="empty-schedule">
              <i class="fas fa-calendar-times"></i>
              <p>No appointments scheduled for today</p>
            </div>
          </div>
        </div>

        <!-- Recent Activities -->
        <div class="dashboard-card">
          <div class="card-header">
            <h3><i class="fas fa-history"></i> Recent Activities</h3>
            <button @click="refreshActivities" class="refresh-btn">
              <i class="fas fa-sync-alt" :class="{ spinning: refreshingActivities }"></i>
            </button>
          </div>
          <div class="card-content">
            <div v-if="recentActivities && recentActivities.length > 0" class="activities-list">
              <div v-for="activity in recentActivities" :key="activity.id" class="activity-item" :class="activity.type">
                <div class="activity-icon">
                  <i :class="getActivityIcon(activity.type)"></i>
                </div>
                <div class="activity-details">
                  <div class="activity-text">{{ activity.description }}</div>
                  <div class="activity-time">{{ formatRelativeTime(activity.created_at) }}</div>
                </div>
              </div>
            </div>
            <div v-else class="empty-activities">
              <i class="fas fa-bell-slash"></i>
              <p>No recent activities</p>
            </div>
          </div>
        </div>

        <!-- Quick Actions -->
        <div class="dashboard-card">
          <div class="card-header">
            <h3><i class="fas fa-bolt"></i> Quick Actions</h3>
          </div>
          <div class="card-content">
            <div class="quick-actions-grid">
              <button @click="navigateTo('/staff/appointments')" class="quick-action-btn appointments">
                <i class="fas fa-calendar-plus"></i>
                <span>Manage Appointments</span>
              </button>
              <button @click="navigateTo('/staff/walk-ins')" class="quick-action-btn walkins">
                <i class="fas fa-user-plus"></i>
                <span>Walk-In Booking</span>
              </button>
              <button @click="navigateTo('/staff/customers')" class="quick-action-btn customers">
                <i class="fas fa-users"></i>
                <span>View Customers</span>
              </button>
              <button @click="navigateTo('/staff/groomingservices')" class="quick-action-btn services">
                <i class="fas fa-scissors"></i>
                <span>Manage Services</span>
              </button>
            </div>
          </div>
        </div>


      </div>

      <!-- Loading State -->
      <div v-if="loading" class="loading-overlay">
        <div class="loading-spinner"></div>
        <p>Loading dashboard data...</p>
      </div>
    </div>
  </div> </div>
</template>

<script>
import axios from 'axios';
import StaffSidebar from '@/components/staff/StaffSidebar.vue';
import StaffNavbar from '@/components/staff/StaffNavbar.vue';
import Swal from 'sweetalert2';

export default {
  components: {
    StaffSidebar, StaffNavbar
  }, 
  async mounted() {
  // Prevent back navigation
  window.history.pushState(null, '', window.location.href);
  window.onpopstate = () => {
    window.history.pushState(null, '', window.location.href);
  };

  // Load dashboard data
  await this.loadDashboardData();
},
  beforeUnmount() {
  // Clean up
  window.onpopstate = null;
},
  data() {
    return {
      dashboardData: null,
      todaySchedule: [],
      recentActivities: [],
      scheduleFilter: 'all',
      loading: false,
      refreshingActivities: false,
      userInfo: null
    };
  },

  methods: {
    // Add this method to fetch user info
    // Update your fetchUserInfo method in the Vue component
    async fetchUserInfo() {
      try {
        const token = localStorage.getItem('authToken');
        // Change the API endpoint to use your dashboard route
        const response = await axios.get('http://localhost:3000/api/staff/dashboard/user-profile', {
          headers: { Authorization: `Bearer ${token}` }
        });
        this.userInfo = response.data.user;
      } catch (error) {
        console.error('Error fetching user info:', error);
      }
    },

    // Update your loadDashboardData method
    async loadDashboardData() {
      this.loading = true;
      try {
        await Promise.all([
          this.fetchUserInfo(), // Add this line
          this.fetchDashboardStats(),
          this.fetchTodaySchedule(),
          this.fetchRecentActivities()
        ]);
      } catch (error) {
        console.error('Error loading dashboard data:', error);
        if (error.response?.status === 401) {
          this.$router.push('/login');
        } else {
          Swal.fire('Error', 'Failed to load dashboard data', 'error');
        }
      } finally {
        this.loading = false;
      }
    },

    // Add this method for dynamic greeting
    // Update your getGreeting method in the Vue component
    getGreeting() {
      const hour = new Date().getHours();
      const day = new Date().getDay(); // 0 = Sunday, 1 = Monday, etc.

      // Morning greetings (6 AM - 12 PM)
      if (hour >= 6 && hour < 12) {
        const morningGreetings = [
          "Good morning",
          "Rise and shine",
          "Morning sunshine",
          "Start your day strong"
        ];
        if (day === 1) return "Happy Monday morning"; // Monday
        return morningGreetings[Math.floor(Math.random() * morningGreetings.length)];
      }

      // Afternoon greetings (12 PM - 6 PM)
      else if (hour >= 12 && hour < 18) {
        const afternoonGreetings = [
          "Good afternoon",
          "Hope your day is going well",
          "Afternoon productivity time",
          "Keep up the great work"
        ];
        return afternoonGreetings[Math.floor(Math.random() * afternoonGreetings.length)];
      }

      // Evening greetings (6 PM - 10 PM)
      else if (hour >= 18 && hour < 22) {
        const eveningGreetings = [
          "Good evening",
          "Evening shift in progress",
          "Hope you had a productive day",
          "Winding down the day"
        ];
        return eveningGreetings[Math.floor(Math.random() * eveningGreetings.length)];
      }

      // Late night/early morning (10 PM - 6 AM)
      else {
        const lateGreetings = [
          "Working late tonight",
          "Burning the midnight oil",
          "Good evening",
          "Late night dedication"
        ];
        return lateGreetings[Math.floor(Math.random() * lateGreetings.length)];
      }
    },

    async fetchDashboardStats() {
      try {
        const token = localStorage.getItem('authToken');
        const response = await axios.get('http://localhost:3000/api/staff/dashboard/stats', {
          headers: { Authorization: `Bearer ${token}` }
        });
        this.dashboardData = response.data.stats;
      } catch (error) {
        console.error('Error fetching dashboard stats:', error);
        throw error;
      }
    },

    async fetchTodaySchedule() {
      try {
        const token = localStorage.getItem('authToken');
        const params = new URLSearchParams({
          filter: this.scheduleFilter
        });

        const response = await axios.get(`http://localhost:3000/api/staff/dashboard/today-schedule?${params}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        this.todaySchedule = response.data.schedule;
      } catch (error) {
        console.error('Error fetching today schedule:', error);
        throw error;
      }
    },

    async fetchRecentActivities() {
      try {
        const token = localStorage.getItem('authToken');
        const response = await axios.get('http://localhost:3000/api/staff/dashboard/recent-activities', {
          headers: { Authorization: `Bearer ${token}` }
        });
        this.recentActivities = response.data.activities;
      } catch (error) {
        console.error('Error fetching recent activities:', error);
        throw error;
      }
    },



    async refreshActivities() {
      this.refreshingActivities = true;
      try {
        await this.fetchRecentActivities();
      } catch (error) {
        console.error('Error refreshing activities:', error);
      } finally {
        this.refreshingActivities = false;
      }
    },



    navigateTo(route) {
      this.$router.push(route);
    },


    formatTime(timeString) {
      if (!timeString) return '';
      const [hours, minutes] = timeString.split(':');
      const hour = parseInt(hours);
      const ampm = hour >= 12 ? 'PM' : 'AM';
      const displayHour = hour % 12 || 12;
      return `${displayHour}:${minutes} ${ampm}`;
    },

    formatCurrency(amount) {
      if (!amount) return '0.00';
      return parseFloat(amount).toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      });
    },

    formatStatus(status) {
      const statusMap = {
        'pending': 'Pending',
        'confirmed': 'Confirmed',
        'in_progress': 'In Progress',
        'completed': 'Completed',
        'cancelled': 'Cancelled'
      };
      return statusMap[status] || status;
    },

    formatRelativeTime(dateString) {
      if (!dateString) return '';
      const date = new Date(dateString);
      const now = new Date();
      const diffInSeconds = Math.floor((now - date) / 1000);

      if (diffInSeconds < 60) return 'Just now';
      if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
      if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
      return `${Math.floor(diffInSeconds / 86400)}d ago`;
    },

    getActivityIcon(type) {
      const iconMap = {
        'appointment': 'fas fa-calendar-plus',
        'walk_in': 'fas fa-walking',
        'payment': 'fas fa-credit-card',
        'cancellation': 'fas fa-times-circle',
        'completion': 'fas fa-check-circle',
        'system': 'fas fa-cog'
      };
      return iconMap[type] || 'fas fa-circle';
    }
  }
};
</script>

<style scoped>
.dashboard-layout {
  display: flex;
  min-height: 100vh;
}

.content-wrapper {
  flex: 1;
  display: flex;
  flex-direction: column;
  margin-left: 250px;
  transition: margin-left 0.3s ease;
}

.main-content {
  flex: 1;
  padding: 2rem;
  background: #f8f9fa;
  padding-top: 100px;
  min-height: 100vh;
  width: 100%;
  box-sizing: border-box;
}

.dashboard-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.dashboard-header h1 {
  font-size: 1.6rem;
  color: var(--primary);
  margin: 0;
}

.welcome-message {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.date-info {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #718096;
  font-size: 0.9rem;
}

/* Stats Grid */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.stat-card {
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  gap: 1rem;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  color: white;
}

.stat-card.primary .stat-icon {
  background: #EADDF0;
  color: #623669;
}

.stat-card.success .stat-icon {
  background: #e0f0ff;
  color: #1e40af;
}

.stat-card.warning .stat-icon {
  background: #fff4e6;
  color: #f97316;
}

.stat-card.info .stat-icon {
  background: #d1fae5;
  color: #047857;
}

.stat-content h3 {
  font-size: 1.8rem;
  font-weight: 700;
  color: var(--primary);
  margin: 0 0 0.25rem 0;
}

.stat-content p {
  font-size: 0.9rem;
  color: #718096;
  margin: 0;
}

.stat-trend {
  font-size: 0.8rem;
  color: #10b981;
  font-weight: 500;
}

.stat-subtitle {
  font-size: 0.8rem;
  color: #a0aec0;
}


/* Dashboard Grid */
.dashboard-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 1.5rem;
  align-items: start;
  /* Add this line */
}

.dashboard-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  height: fit-content;
  /* Add this line */
}

.dashboard-card.wide {
  grid-column: 1 / -1;
}

.card-header {
  padding: 1.5rem;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header h3 {
  font-size: 1.1rem;
  color: var(--primary);
  margin: 0;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.header-actions {
  display: flex;
  gap: 0.5rem;
}

.filter-select {
  padding: 0.5rem 2rem 0.5rem 0.5rem;
  /* Add right padding for icon */
  border: 1px solid #cbd5e0;
  border-radius: 6px;
  font-size: 0.85rem;
  background: white;
  background-image: url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6,9 12,15 18,9'%3e%3c/polyline%3e%3c/svg%3e");
  background-repeat: no-repeat;
  background-position: right 0.5rem center;
  background-size: 1rem;
  appearance: none;
  /* Remove default dropdown arrow */
  -webkit-appearance: none;
  /* Remove default dropdown arrow on Safari */
  -moz-appearance: none;
  /* Remove default dropdown arrow on Firefox */
}

.refresh-btn {
  width: 32px;
  height: 32px;
  border: 1px solid #cbd5e0;
  border-radius: 6px;
  background: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.refresh-btn:hover {
  background: #f7fafc;
  border-color: var(--primary);
}

.spinning {
  animation: spin 1s linear infinite;
}

.card-content {
  padding: 1.5rem;
}

/* Schedule List */
.schedule-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.schedule-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.schedule-item:hover {
  border-color: var(--primary);
  box-shadow: 0 2px 8px rgba(107, 70, 193, 0.1);
}

.appointment-time {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-width: 80px;
  color: #4a5568;
  font-weight: 500;
}

.appointment-details {
  flex: 1;
}

.customer-info {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.25rem;
}

.pet-name {
  color: #718096;
  font-size: 0.9rem;
}

.service-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.service-name {
  font-size: 0.9rem;
  color: #718096;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 200px; /* Adjust based on your layout */
}
.appointment-price {
  font-weight: 600;
  color: var(--primary);
}

.status-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.8rem;
  font-weight: 500;
}

.status-badge.pending {
  background: #fef3c7;
  color: #92400e;
}

.status-badge.confirmed {
  background: #d1fae5;
  color: #065f46;
}

.status-badge.in_progress {
  background: #dbeafe;
  color: #1e40af;
}

.status-badge.completed {
  background: #dcfce7;
  color: #166534;
}

.status-badge.cancelled {
  background: #fee2e2;
  color: #991b1b;
}

/* Activities List */
.activities-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.activity-item {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
}

.activity-icon {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.8rem;
  flex-shrink: 0;
}

.activity-item.appointment .activity-icon {
  background: #EADDF0;
  color: #623669;
}

.activity-item.walk_in .activity-icon {
  background: #e0f0ff;
  color: #1e40af;
}

.activity-item.payment .activity-icon {
  background: #d1fae5;
  color: #047857;
}

.activity-text {
  font-size: 0.9rem;
  color: #374151;
  line-height: 1.4;
}

.activity-time {
  font-size: 0.8rem;
  color: #9ca3af;
}

/* Quick Actions */
.quick-actions-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
}

.quick-action-btn {
  padding: 1rem;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: white;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  transition: all 0.3s ease;
  text-decoration: none;
  color: inherit;
}

.quick-action-btn:hover {
  border-color: var(--primary);
  box-shadow: 0 2px 8px rgba(107, 70, 193, 0.1);
  transform: translateY(-1px);
}

.quick-action-btn i {
  font-size: 1.5rem;
  color: var(--primary);
}

.quick-action-btn span {
  font-size: 0.85rem;
  font-weight: 500;
  color: #374151;
}



/* Empty States */
.empty-schedule,
.empty-activities {
  text-align: center;
  padding: 2rem;
  color: #9ca3af;
}

.empty-schedule i,
.empty-activities i {
  font-size: 2rem;
  margin-bottom: 0.5rem;
  display: block;
}

/* Loading States */
.loading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(255, 255, 255, 0.9);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid #e2e8f0;
  border-top: 3px solid var(--primary);
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 1rem;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }

  100% {
    transform: rotate(360deg);
  }
}

/* Responsive Design */
@media (max-width: 900px) {
  .content-wrapper {
    margin-left: 0;
    width: 100%;
  }

  .main-content {
    padding: 1rem;
    padding-top: 90px;
  }

  .dashboard-grid {
    grid-template-columns: 1fr;
  }

  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .quick-actions-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 600px) {
  .main-content {
    padding: 1rem;
    padding-top: 4rem;
  }

  .stats-grid {
    grid-template-columns: 1fr;
  }

  .dashboard-header {
    flex-direction: column;
    gap: 1rem;
    text-align: center;
  }

  .schedule-item {
    flex-direction: column;
    align-items: flex-start;
  }

  .service-info {
    width: 100%;
  }
}
</style>