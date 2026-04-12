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
              <router-link to="/groomingservices" class="view-all-btn">
                View All
              </router-link>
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

        <!-- Bottom Row -->
        <div class="bottom-row">
          <!-- Recent Appointments -->
          <div class="activity-card appointments-card">
            <div class="card-header">
              <h3>Recent Appointments</h3>
              <router-link to="/appointments" class="view-all-btn">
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
              <router-link to="/walk-ins" class="view-all-btn">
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
                  <img :src="groomer.profile_photo_url || '/default-profile.png'" :alt="groomer.groomer_name"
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
      event.target.src = '/default-profile.png';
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
@import "@/assets/css/owner/views/dashboard.css";
</style>