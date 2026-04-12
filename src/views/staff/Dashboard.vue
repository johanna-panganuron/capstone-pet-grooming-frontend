<template>
  <div class="dashboard-layout">
    <StaffSidebar />
    <div class="content-wrapper">
      <StaffNavbar />

      <div class="main-content">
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
                  <option value="in_progress">In Session</option>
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
          <!-- <div class="dashboard-card">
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
        </div> -->

          <!-- Quick Actions -->
          <div class="dashboard-card">
            <div class="card-header">
              <h3><i class="fas fa-bolt"></i> Quick Actions</h3>
            </div>
            <div class="card-content">
              <div class="quick-actions-grid">
                <button @click="navigateTo('/appointments')" class="quick-action-btn appointments">
                  <i class="fas fa-calendar-plus"></i>
                  <span>Manage Appointments</span>
                </button>
                <button @click="navigateTo('/walk-ins')" class="quick-action-btn walkins">
                  <i class="fas fa-user-plus"></i>
                  <span>Walk-In Booking</span>
                </button>
                <button @click="navigateTo('/customers')" class="quick-action-btn customers">
                  <i class="fas fa-users"></i>
                  <span>View Customers</span>
                </button>
                <button @click="navigateTo('/groomingservices')" class="quick-action-btn services">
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
    </div>
  </div>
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
@import "@/assets/css/staff/views/dashboard.css";
</style>