<!-- src\views\owner\Dashboard.vue -->
<template>
  <div class="dashboard-layout">
    <OwnerSidebar />
    <div class="content-wrapper">
      <OwnerNavbar />
      <div class="main-content">
        <div class="dashboard-header">
          <div class="welcome-section">
            <h1>Welcome back, {{ userName }}!</h1>
            <p class="subtitle">{{ getWelcomeMessage() }}</p>
          </div>
        </div>

        <!-- Stats Cards -->
        <div class="stats-grid">
          <div class="stat-card revenue">
            <div class="stat-icon">
              <i class="fas fa-money-bill-wave"></i>
            </div>
            <div class="stat-content">
              <h3>₱{{ formatCurrency(stats.totalRevenue) }}</h3>
              <p>Total Revenue</p>
              <span class="stat-change positive" v-if="stats.revenueGrowth > 0">
                +{{ stats.revenueGrowth }}% from last month
              </span>
              <span class="stat-change negative" v-else-if="stats.revenueGrowth < 0">
                {{ stats.revenueGrowth }}% from last month
              </span>
              <span class="stat-change neutral" v-else>
                No change from last month
              </span>
            </div>
          </div>

          <div class="stat-card appointments">
            <div class="stat-icon">
              <i class="fas fa-calendar-check"></i>
            </div>
            <div class="stat-content">
              <h3>{{ stats.totalAppointments }}</h3>
              <p>Total Appointments</p>
              <span class="stat-detail">{{ stats.pendingAppointments }} pending</span>
            </div>
          </div>

          <div class="stat-card walk-ins">
            <div class="stat-icon">
              <i class="fa-solid fa-person-walking"></i>
            </div>
            <div class="stat-content">
              <h3>{{ stats.totalWalkIns }}</h3>
              <p>Walk-in Customers</p>
              <span class="stat-detail">{{ stats.todayWalkIns }} today</span>
            </div>
          </div>

          <div class="stat-card customers">
            <div class="stat-icon">
              <i class="fas fa-users"></i>
            </div>
            <div class="stat-content">
              <h3>{{ stats.totalCustomers }}</h3>
              <p>Total Customers</p>
              <span class="stat-detail">{{ stats.newCustomers }} new this month</span>
            </div>
          </div>
        </div>

        <!-- Charts Row -->
        <div class="charts-row">
          <!-- Revenue Chart -->
          <div class="chart-card">
            <div class="chart-header">
              <h3>Revenue Overview</h3>
              <select v-model="revenueFilter" class="filter-select">
                <option value="7">Last 7 days</option>
                <option value="30">Last 30 days</option>
                <option value="90">Last 3 months</option>
              </select>
            </div>
            <div class="chart-container">
              <canvas ref="revenueChart"></canvas>
            </div>
          </div>

          <!-- Services Performance -->
          <div class="chart-card">
            <div class="chart-header">
              <h3>Popular Services</h3>
            </div>
            <div class="services-list">
              <div v-for="service in popularServices" :key="service.id" class="service-item">
                <div class="service-info">
                  <span class="service-name">{{ service.name }}</span>
                  <span class="service-count">{{ service.bookings }} bookings</span>
                </div>
                <div class="service-progress">
                  <div class="progress-bar" :style="{ width: service.percentage + '%' }"></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Bottom Row - Updated Layout -->
        <div class="bottom-row">
          <!-- Recent Appointments -->
          <div class="activity-card appointments-card">
            <div class="card-header">
              <h3>Recent Appointments</h3>
              <router-link to="/owner/appointments" class="view-all-btn">
                View All
              </router-link>
            </div>
            <div class="activity-list">
              <div v-for="appointment in recentAppointments" :key="`appointment-${appointment.id}`" class="activity-item">
                <div class="activity-avatar">
                  <img :src="appointment.pet_photo || '/default-pet.png'" :alt="appointment.pet_name" class="pet-avatar"
                    @error="handleImageError" />
                </div>
                <div class="activity-details">
                  <p class="activity-title">
                    {{ appointment.pet_name }} - {{ appointment.service_name }}
                  </p>
                  <p class="activity-subtitle">
                    {{ appointment.customer_name }} • {{ formatDate(appointment.created_at) }}
                  </p>
                </div>
                <div class="activity-status">
                  <span :class="['status-badge', appointment.status]">
                    {{ formatStatus(appointment.status, 'appointment') }}
                  </span>
                </div>
              </div>
              <div v-if="!recentAppointments.length" class="no-data">
                No recent appointments
              </div>
            </div>
          </div>

          <!-- Recent Walk-ins -->
          <div class="activity-card walkins-card">
            <div class="card-header">
              <h3>Recent Walk-Ins</h3>
              <router-link to="/owner/walk-ins" class="view-all-btn">
                View All
              </router-link>
            </div>
            <div class="activity-list">
              <div v-for="walkIn in recentWalkIns" :key="`walkin-${walkIn.id}`" class="activity-item">
                <div class="activity-avatar">
                  <img :src="walkIn.pet_photo || '/default-pet.png'" :alt="walkIn.pet_name" class="pet-avatar"
                    @error="handleImageError" />
                </div>
                <div class="activity-details">
                  <p class="activity-title">
                    {{ walkIn.pet_name }} - {{ walkIn.service_name }}
                  </p>
                  <p class="activity-subtitle">
                    {{ walkIn.customer_name }} • {{ formatDate(walkIn.created_at) }}
                  </p>
                </div>
                <div class="activity-status">
                  <span :class="['status-badge', walkIn.status]">
                    {{ formatStatus(walkIn.status, 'walk_in') }}
                  </span>
                </div>
              </div>
              <div v-if="!recentWalkIns.length" class="no-data">
                No recent walk-ins
              </div>
            </div>
          </div>

          <!-- Top Groomers Section - Moved and Resized -->
          <div class="activity-card groomers-card">
            <div class="card-header">
              <h3>Top Performing Groomers</h3>
              <span class="period-badge">Last 30 days</span>
            </div>
            <div class="groomers-list">
              <div v-for="groomer in topGroomers" :key="`groomer-${groomer.id}`" class="groomer-item">
                <div class="groomer-avatar">
                  <img :src="groomer.profile_photo_url || '/default-avatar.png'" :alt="groomer.groomer_name"
                    class="groomer-photo" @error="handleGroomerImageError" />
                </div>
                <div class="groomer-info">
                  <h4 class="groomer-name">{{ groomer.groomer_name }}</h4>
                  <div class="groomer-stats-compact">
                    <div class="stat-item">
                      <span class="stat-value">₱{{ formatCurrency(groomer.total_revenue) }}</span>
                      <span class="stat-label">Revenue</span>
                    </div>
                    <div class="stat-item">
                      <span class="stat-value">{{ groomer.completed_services }}</span>
                      <span class="stat-label">Services</span>
                    </div>
                    <!-- <div class="stat-item">
                      <span class="stat-value">
                        {{ groomer.avg_rating.toFixed(1) }}
                        <i class="fas fa-star star-icon"></i>
                      </span>
                      <span class="stat-label">Rating</span>
                    </div> -->
                  </div>
                </div>
              </div>
              <div v-if="!topGroomers.length" class="no-data">
                No groomer data available
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios';
import OwnerSidebar from '@/components/owner/OwnerSidebar.vue';
import OwnerNavbar from '@/components/owner/OwnerNavbar.vue';
import Chart from 'chart.js/auto';

export default {
  components: { OwnerSidebar, OwnerNavbar },
  async mounted() {
    // Prevent back navigation first
    window.history.pushState(null, '', window.location.href);
    window.onpopstate = () => {
      window.history.pushState(null, '', window.location.href);
    };

    // Load dashboard data
    this.loading = true;
    try {
      await this.fetchDashboardData();
      setTimeout(() => {
        this.initRevenueChart();
      }, 200);
    } catch (error) {
      console.error('Error in mounted:', error);
    } finally {
      this.loading = false;
    }
  },
  beforeUnmount() {
    // Clean up popstate listener
    window.onpopstate = null;

    // Destroy chart
    if (this.revenueChart) {
      this.revenueChart.destroy();
    }
  },
  data() {
    return {
      userName: '',
      stats: {
        totalRevenue: 0,
        revenueGrowth: 0,
        totalAppointments: 0,
        pendingAppointments: 0,
        totalWalkIns: 0,
        todayWalkIns: 0,
        totalCustomers: 0,
        newCustomers: 0
      },
      popularServices: [],
      recentAppointments: [],
      recentWalkIns: [],
      topGroomers: [],
      revenueFilter: '30',
      loading: true
    };
  },



  watch: {
    revenueFilter() {
      this.updateRevenueChart();
    }
  },
  methods: {
    async fetchDashboardData() {
      try {
        console.log('Fetching dashboard data...');
        const token = localStorage.getItem('authToken');
        const response = await axios.get('http://localhost:3000/api/owner/dashboard', {
          headers: { Authorization: `Bearer ${token}` }
        });

        console.log('Dashboard response:', response.data);

        const {
          stats,
          popularServices,
          recentAppointments,
          recentWalkIns,
          topGroomers,
          userName
        } = response.data.data;

        this.userName = userName || 'Owner';
        this.stats = stats;
        this.popularServices = popularServices || [];
        this.recentAppointments = (recentAppointments || []).map(this.processImageUrl);
        this.recentWalkIns = (recentWalkIns || []).map(this.processImageUrl);

        // Process groomer images
        this.topGroomers = (topGroomers || []).map(this.processGroomerImageUrl);

        console.log('Processed groomers:', this.topGroomers);

      } catch (error) {
        console.error('Error fetching dashboard data:', error);
        if (error.response?.status === 401) {
          this.$router.push('/login');
        }
      }
    },
    processGroomerImageUrl(groomer) {
  console.log('Processing groomer image:', groomer.groomer_name, 'Photo URL:', groomer.profile_photo_url);

  if (!groomer.profile_photo_url) {
    return {
      ...groomer,
      profile_photo_url: '/default-profile.png'
    };
  }

  let processedPhotoUrl = groomer.profile_photo_url;

  if (!groomer.profile_photo_url.startsWith('http')) {
    if (groomer.profile_photo_url.startsWith('/uploads/')) {
      processedPhotoUrl = `http://localhost:3000${groomer.profile_photo_url}`;
    } else {
      processedPhotoUrl = `http://localhost:3000/uploads/${groomer.profile_photo_url}`;
    }
  }

  console.log('Processed groomer photo URL:', processedPhotoUrl);

  return {
    ...groomer,
    profile_photo_url: processedPhotoUrl
  };
},
handleGroomerImageError(event) {
  console.log('Groomer image load error, using fallback');
  event.target.src = '/default-profile.png';
},
    handleGroomerImageError(event) {
      console.log('Groomer image load error, using fallback');
      event.target.src = '/default-avatar.png';
    },

    getWelcomeMessage() {
      const hour = new Date().getHours();
      if (hour < 12) {
        return "Good morning! Here's your pet grooming business overview";
      } else if (hour < 18) {
        return "Good afternoon! Monitor your business performance below";
      } else {
        return "Good evening! Here's how your business performed today";
      }
    },

    processImageUrl(item) {
      console.log('Processing image for:', item.pet_name, 'Photo URL:', item.pet_photo);

      let processedPhotoUrl = null;

      if (item.pet_photo) {
        // If it's already a full URL, use as is
        if (item.pet_photo.startsWith('http://') || item.pet_photo.startsWith('https://')) {
          processedPhotoUrl = item.pet_photo;
        }
        // If it starts with /uploads/, convert to server URL
        else if (item.pet_photo.startsWith('/uploads/')) {
          // Use your backend server URL + the upload path
          processedPhotoUrl = `http://localhost:3000${item.pet_photo}`;
        }
        // If it's just a filename, prepend the full server path
        else {
          processedPhotoUrl = `http://localhost:3000/uploads/${item.pet_photo}`;
        }
      }

      console.log('Processed photo URL:', processedPhotoUrl);

      return {
        ...item,
        pet_photo: processedPhotoUrl
      };
    },
    async initRevenueChart() {
      console.log('Initializing revenue chart...');

      // Wait for the next DOM update cycle
      await this.$nextTick();

      // Add a small delay to ensure DOM is fully rendered
      await new Promise(resolve => setTimeout(resolve, 100));

      const canvas = this.$refs.revenueChart;
      if (!canvas) {
        console.error('Revenue chart canvas not found');
        // Retry after another delay
        setTimeout(() => this.initRevenueChart(), 500);
        return;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        console.error('Could not get canvas context');
        return;
      }

      // Destroy existing chart if it exists
      if (this.revenueChart) {
        this.revenueChart.destroy();
      }

      this.revenueChart = new Chart(ctx, {
        type: 'line',
        data: {
          labels: [],
          datasets: [{
            label: 'Revenue',
            data: [],
            borderColor: '#623669',
            backgroundColor: 'rgba(107, 70, 193, 0.1)',
            borderWidth: 2,
            fill: true,
            tension: 0.4,
            pointBackgroundColor: '#623669',
            pointBorderColor: '#ffffff',
            pointBorderWidth: 2,
            pointRadius: 4
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              display: false
            }
          },
          scales: {
            y: {
              beginAtZero: true,
              ticks: {
                callback: function (value) {
                  return '₱' + value.toLocaleString();
                }
              }
            },
            x: {
              grid: {
                display: false
              }
            }
          },
          interaction: {
            intersect: false,
            mode: 'index'
          },
          elements: {
            point: {
              hoverRadius: 6
            }
          }
        }
      });

      console.log('Chart initialized successfully');

      // Load initial data
      this.updateRevenueChart();
    },

    async updateRevenueChart() {
      try {
        console.log('=== UPDATING REVENUE CHART ===');
        console.log('Current filter:', this.revenueFilter);
        console.log('Chart exists:', !!this.revenueChart);

        const token = localStorage.getItem('authToken');
        if (!token) {
          console.error('No auth token found');
          return;
        }

        const response = await axios.get(`http://localhost:3000/api/owner/dashboard/revenue-chart?days=${this.revenueFilter}`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        console.log('=== CHART API RESPONSE ===');
        console.log('Full response:', response);
        console.log('Response data:', response.data);
        console.log('Chart data:', response.data.data);

        const chartData = response.data.data;

        if (!chartData) {
          console.error('No chart data received');
          return;
        }

        console.log('Labels:', chartData.labels);
        console.log('Values:', chartData.values);
        console.log('Labels length:', chartData.labels?.length);
        console.log('Values length:', chartData.values?.length);

        if (this.revenueChart) {
          console.log('Updating existing chart...');
          this.revenueChart.data.labels = chartData.labels || [];
          this.revenueChart.data.datasets[0].data = chartData.values || [];
          this.revenueChart.update();
          console.log('Chart updated successfully');
        } else {
          console.error('Chart not initialized');
          // Try to reinitialize
          setTimeout(() => this.initRevenueChart(), 500);
        }

      } catch (error) {
        console.error('=== CHART UPDATE ERROR ===');
        console.error('Error details:', error);
        console.error('Error response:', error.response);
        console.error('Error message:', error.message);

        if (this.revenueChart) {
          console.log('Setting empty chart data due to error');
          this.revenueChart.data.labels = [];
          this.revenueChart.data.datasets[0].data = [];
          this.revenueChart.update();
        }
      }
    },

    handleImageError(event) {
      console.log('Image load error, using fallback');
      event.target.src = '/default-pet.png';
    },

    formatCurrency(amount) {
      return parseFloat(amount || 0).toLocaleString('en-PH', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      });
    },

    formatDate(dateString) {
      return new Date(dateString).toLocaleDateString('en-PH', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    },

    formatStatus(status, bookingType = null) {
      const statusMap = {
        pending: bookingType === 'walk_in' ? 'Waiting' : 'Pending',
        waiting: 'Waiting',
        confirmed: 'Confirmed',
        in_progress: 'In Session',
        completed: 'Completed',
        cancelled: 'Cancelled',
        no_show: 'No Show'
      };
      return statusMap[status] || status;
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
  max-width: 100%;
  overflow-x: hidden;
}

.dashboard-header {
  margin-bottom: 2rem;
}

.dashboard-header h1 {
  font-size: 1.8rem;
  color: var(--primary);
  margin: 0 0 0.5rem 0;
}

.dashboard-header .subtitle {
  color: #718096;
  margin: 0;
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
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  gap: 1rem;
  transition: transform 0.2s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
}

.stat-card.revenue .stat-icon {
  background: #d1fae5;
  color: #047857;
}

.stat-card.appointments .stat-icon {
  background: #EADDF0;
  color: #623669;
}

.stat-card.walk-ins .stat-icon {
  background: #fff4e6;
  color: #f97316;
}


.stat-card.customers .stat-icon {
  background: #e0f0ff;
  color: #1e40af;
}

.stat-content h3 {
  font-size: 1.6rem;
  font-weight: 700;
  color: var(--primary);
  margin: 0 0 0.25rem 0;
}

.stat-content p {
  color: #718096;
  margin: 0 0 0.5rem 0;
  font-weight: 500;
}

.stat-change {
  font-size: 0.875rem;
  font-weight: 600;
}

.stat-change.positive {
  color: #10b981;
}

.stat-change.negative {
  color: #ef4444;
}

.stat-change.neutral {
  color: #6b7280;
}

.stat-detail {
  font-size: 0.875rem;
  color: #6b7280;
}

/* Charts Row */
.charts-row {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.chart-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.chart-header h3 {
  font-size: 1.2rem;
  color: var(--primary);
  margin: 0;
}

.filter-select {
  padding: 0.5rem;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  font-size: 0.875rem;
  background: white url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e") no-repeat right 0.75rem center/16px 16px;
  -webkit-appearance: none;
  -moz-appearance: none;
  width: 150px;
}

.filter-select:focus {
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(107, 70, 193, 0.1);
  outline: none;
}

.chart-container {
  height: 300px;
  position: relative;
}

/* Services List */
.services-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.service-item {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.service-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.service-name {
  font-weight: 500;
  color: #2d3748;
}

.service-count {
  font-size: 0.875rem;
  color: #718096;
}

.service-progress {
  height: 8px;
  background: #e2e8f0;
  border-radius: 4px;
  overflow: hidden;
}

.progress-bar {
  height: 100%;
  background: var(--primary);
  transition: width 0.3s ease;
}

/* Bottom Row - Updated with different heights */
.bottom-row {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 1.5rem;
  margin-bottom: 2rem;
  /* Remove equal height constraint */
  align-items: start;
}

.activity-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  /* Remove fixed height */
}

.appointments-card,
.walkins-card,
.groomers-card {
  min-height: auto;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid #e2e8f0;
}

.card-header h3 {
  font-size: 1.2rem;
  color: var(--primary);
  margin: 0;
}

.view-all-btn {
  color: var(--primary);
  text-decoration: none;
  font-size: 0.875rem;
  font-weight: 500;
}

.view-all-btn:hover {
  text-decoration: underline;
}

.period-badge {
  background: #f0f4f8;
  color: #4a5568;
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 500;
}

/* Activity List */
.activity-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.activity-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.75rem 0;
  border-bottom: 1px solid #f7fafc;
}

.activity-item:last-child {
  border-bottom: none;
}

.activity-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  overflow: hidden;
  flex-shrink: 0;
}

.pet-avatar {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.activity-details {
  flex: 1;
}

.activity-title {
  font-weight: 500;
  color: var(--primary);
  margin: 0 0 0.25rem 0;
}

.activity-subtitle {
  font-size: 0.875rem;
  color: #718096;
  margin: 0;
}

.status-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
}

.status-badge.pending {
  background: #fef3c7;
  color: #92400e;
}

.status-badge.waiting {
  background: #fef3c7;
  color: #92400e;
}

.status-badge.confirmed {
  background: #dbeafe;
  color: #1e40af;
}

.status-badge.in_progress {
  background: #d1fae5;
  color: #047857;
}

.status-badge.completed {
  background: #EADDF0;
  color: var(--primary);
}

.status-badge.cancelled {
  background: #fee2e2;
  color: #dc2626;
}

.status-badge.no_show {
  background: #fed7aa;
  color: #ea580c;
}

/* Top Groomers List Style */
.groomers-list {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.groomer-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  background: #f8fafc;
  border-radius: 12px;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.groomer-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.groomer-avatar {
  width: 70px;
  height: 70px;
  border-radius: 50%;
  overflow: hidden;
  flex-shrink: 0;
}

.groomer-photo {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.groomer-info {
  flex: 1;
}

.groomer-name {
  font-size: 1rem;
  font-weight: 600;
  color: var(--primary);
  margin: 0 0 0.75rem 0;
}

.groomer-stats-compact {
  display: flex;
  gap: 5rem;
  align-items: center;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  text-align: left;
}

.stat-item .stat-value {
  font-size: 0.95rem;
  font-weight: 700;
  color: var(--primary);
  margin-bottom: 0.25rem;
  line-height: 1;
}

.stat-item .stat-label {
  font-size: 0.75rem;
  color: #718096;
  text-transform: uppercase;
  font-weight: 500;
  letter-spacing: 0.05em;
}

.star-icon {
  color: #f59e0b;
  font-size: 0.75rem;
  margin-left: 0.25rem;
}

/* No Data State */
.no-data {
  text-align: center;
  color: #9ca3af;
  padding: 2rem;
  font-style: italic;
}

/* Tablet and below (1200px) */
@media (max-width: 1200px) {
  .charts-row {
    grid-template-columns: 1fr;
  }

  .bottom-row {
    grid-template-columns: 1fr 1fr;
  }

  .groomer-stats-compact {
    gap: 2rem;
  }
}

/* Small tablets and large phones (900px) */
@media (max-width: 900px) {
  .content-wrapper {
    margin-left: 0;
    width: 100%;
  }

  .main-content {
    margin-left: 0;
    width: 100%;
    padding: 1.5rem;
    padding-top: 90px;
  }

  .dashboard-header h1 {
    font-size: 1.5rem;
  }

  .dashboard-header .subtitle {
    font-size: 0.9rem;
  }

  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 1rem;
  }

  .stat-card {
    padding: 1rem;
  }

  .stat-icon {
    width: 50px;
    height: 50px;
    font-size: 1.25rem;
  }

  .stat-content h3 {
    font-size: 1.4rem;
  }

  .stat-content p {
    font-size: 0.875rem;
  }

  .chart-card {
    padding: 1rem;
  }

  .chart-header h3 {
    font-size: 1rem;
  }

  .filter-select {
    width: 120px;
    font-size: 0.8rem;
    padding: 0.4rem;
  }

  .bottom-row {
    grid-template-columns: 1fr;
  }

  .groomer-stats-compact {
    gap: 1.5rem;
  }
}

/* Mobile landscape and small tablets (768px) */
@media (max-width: 768px) {
  .main-content {
    padding: 1rem;
    padding-top: 80px;
  }

  .dashboard-header {
    margin-bottom: 1.5rem;
  }

  .stats-grid {
    grid-template-columns: 1fr;
  }

  .stat-card {
    flex-direction: row;
  }

  .chart-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.75rem;
  }

  .filter-select {
    width: 100%;
  }

  .chart-container {
    height: 250px;
  }

  .service-item {
    gap: 0.75rem;
  }

  .service-name,
  .service-count {
    font-size: 0.875rem;
  }

  .card-header h3 {
    font-size: 1rem;
  }

  .view-all-btn {
    font-size: 0.8rem;
  }

  .activity-item {
    gap: 0.75rem;
    padding: 0.5rem 0;
  }

  .activity-avatar {
    width: 35px;
    height: 35px;
  }

  .activity-title {
    font-size: 0.9rem;
  }

  .activity-subtitle {
    font-size: 0.8rem;
  }

  .groomer-avatar {
    width: 60px;
    height: 60px;
  }

  .groomer-name {
    font-size: 0.95rem;
  }

  .groomer-stats-compact {
    gap: 1rem;
  }

  .stat-item .stat-value {
    font-size: 0.875rem;
  }

  .stat-item .stat-label {
    font-size: 0.7rem;
  }
}

/* Mobile portrait (480px) */
@media (max-width: 480px) {
  .main-content {
    padding: 0.75rem;
    padding-top: 70px;
  }

  .dashboard-header h1 {
    font-size: 1.25rem;
  }

  .dashboard-header .subtitle {
    font-size: 0.85rem;
  }

  .stats-grid {
    gap: 0.75rem;
  }

  .stat-card {
    flex-direction: column;
    text-align: center;
    padding: 1rem 0.75rem;
  }

  .stat-icon {
    width: 45px;
    height: 45px;
    font-size: 1.1rem;
  }

  .stat-content h3 {
    font-size: 1.5rem;
  }

  .stat-content p {
    font-size: 0.8rem;
  }

  .stat-change,
  .stat-detail {
    font-size: 0.75rem;
  }

  .charts-row {
    gap: 1rem;
  }

  .chart-card {
    padding: 0.875rem;
  }

  .chart-container {
    height: 220px;
  }

  .bottom-row {
    gap: 1rem;
  }

  .activity-card {
    padding: 1rem;
  }

  .card-header {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    margin-bottom: 0.75rem;
    padding-bottom: 0.75rem;
  }

  .card-header h3 {
    font-size: 0.95rem;
    white-space: nowrap;
  }

  .view-all-btn {
    font-size: 0.75rem;
    white-space: nowrap;
  }

  .activity-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }

  .activity-avatar {
    width: 50px;
    height: 50px;
  }

  .activity-details {
    width: 100%;
  }

  .activity-status {
    align-self: flex-start;
  }

  .status-badge {
    padding: 0.2rem 0.6rem;
    font-size: 0.7rem;
  }

  .groomer-item {
    flex-direction: column;
    text-align: center;
    padding: 0.875rem;
  }

  .groomer-avatar {
    width: 70px;
    height: 70px;
  }

  .groomer-info {
    width: 100%;
  }

  .groomer-name {
    font-size: 0.9rem;
    margin-bottom: 0.5rem;
  }

  .groomer-stats-compact {
    justify-content: center;
    gap: 1.5rem;
    flex-wrap: nowrap;
  }

  .stat-item {
    align-items: center;
    text-align: center;
  }

  .stat-item .stat-value {
    font-size: 0.875rem;
  }

  .stat-item .stat-label {
    font-size: 0.65rem;
  }

  .services-list {
    gap: 0.875rem;
  }

  .service-info {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.25rem;
  }

  .no-data {
    padding: 1.5rem 1rem;
    font-size: 0.875rem;
  }
}

/* Extra small devices (360px) */
@media (max-width: 360px) {
  .main-content {
    padding: 0.5rem;
    padding-top: 70px;
  }

  .dashboard-header h1 {
    font-size: 1.1rem;
  }

  .dashboard-header .subtitle {
    font-size: 0.8rem;
  }

  .stat-content h3 {
    font-size: 1.3rem;
  }

  .groomer-stats-compact {
    gap: 1rem;
  }

  .stat-item .stat-value {
    font-size: 0.8rem;
  }

  .stat-item .stat-label {
    font-size: 0.6rem;
  }
}
</style>