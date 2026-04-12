<template>
  <div class="reports-layout">
    <OwnerSidebar />

    <div class="content-wrapper">
      <OwnerNavbar />

      <div class="main-content">
        <div class="reports-header">
          <h1>Business Reports</h1>
          <p class="subtitle">Comprehensive analytics and insights for your grooming business</p>
        </div>

        <!-- Filter Section -->
        <div class="filter-section">
          <div class="filter-controls">
            <div class="date-range">
              <label>Date Range:</label>
              <select v-model="dateRange" @change="handleDateRangeChange">
                <option value="today">Today</option>
                <option value="week">This Week</option>
                <option value="month">This Month</option>
                <option value="quarter">This Quarter</option>
                <option value="year">This Year</option>
                <option value="custom">Custom Range</option>
              </select>
            </div>

            <div class="custom-dates" v-if="dateRange === 'custom'">
              <input type="date" v-model="customStartDate" @change="fetchReports" class="date-input" />
              <span>to</span>
              <input type="date" v-model="customEndDate" @change="fetchReports" class="date-input" />
            </div>

            <div class="report-type">
              <label>Report Type:</label>
              <select v-model="reportType" @change="fetchReports">
                <option value="overview">Overview</option>
                <option value="revenue">Revenue</option>
                <option value="services">Services</option>
                <option value="customers">Customers</option>
                <option value="staff">Staff Performance</option>
              </select>
            </div>

            <button @click="exportReport" class="export-btn">
              <i class="fas fa-download"></i> Export
            </button>
          </div>
        </div>

        <!-- Overview Cards -->
        <div class="overview-cards" v-if="reportType === 'overview'">
          <div class="stat-card revenue">
            <div class="stat-icon">
              <i class="fas fa-money-bill-wave"></i>
            </div>
            <div class="stat-content">
              <h3>Total Revenue</h3>
              <p class="stat-value">₱{{ formatCurrency(overviewData.totalRevenue) }}</p>
              <span class="stat-change"
                :class="{ positive: overviewData.revenueChange >= 0, negative: overviewData.revenueChange < 0 }">
                <i :class="overviewData.revenueChange >= 0 ? 'fas fa-arrow-up' : 'fas fa-arrow-down'"></i>
                {{ Math.abs(overviewData.revenueChange) }}% vs previous period
              </span>
            </div>
          </div>

          <div class="stat-card bookings">
            <div class="stat-icon">
              <i class="fas fa-calendar-check"></i>
            </div>
            <div class="stat-content">
              <h3>Total Bookings</h3>
              <p class="stat-value">{{ overviewData.totalBookings }}</p>
              <span class="stat-change"
                :class="{ positive: overviewData.bookingsChange >= 0, negative: overviewData.bookingsChange < 0 }">
                <i :class="overviewData.bookingsChange >= 0 ? 'fas fa-arrow-up' : 'fas fa-arrow-down'"></i>
                {{ Math.abs(overviewData.bookingsChange) }}% vs previous period
              </span>
            </div>
          </div>

          <div class="stat-card customers">
            <div class="stat-icon">
              <i class="fas fa-users"></i>
            </div>
            <div class="stat-content">
              <h3>Active Customers</h3>
              <p class="stat-value">{{ overviewData.activeCustomers }}</p>
              <span class="stat-change"
                :class="{ positive: overviewData.customersChange >= 0, negative: overviewData.customersChange < 0 }">
                <i :class="overviewData.customersChange >= 0 ? 'fas fa-arrow-up' : 'fas fa-arrow-down'"></i>
                {{ Math.abs(overviewData.customersChange) }}% vs previous period
              </span>
            </div>
          </div>

          <div class="stat-card average">
            <div class="stat-icon">
              <i class="fas fa-chart-line"></i>
            </div>
            <div class="stat-content">
              <h3>Avg. Order Value</h3>
              <p class="stat-value">₱{{ formatCurrency(overviewData.averageOrderValue) }}</p>
              <span class="stat-change"
                :class="{ positive: overviewData.aovChange >= 0, negative: overviewData.aovChange < 0 }">
                <i :class="overviewData.aovChange >= 0 ? 'fas fa-arrow-up' : 'fas fa-arrow-down'"></i>
                {{ Math.abs(overviewData.aovChange) }}% vs previous period
              </span>
            </div>
          </div>
        </div>

        <!-- Revenue Report -->
        <div class="revenue-section" v-if="reportType === 'revenue' || reportType === 'overview'">
          <div class="section-header">
            <h2>Revenue Analysis</h2>
            <div class="chart-toggle">
              <button @click="changeChartType('line')" :class="{ active: revenueChartType === 'line' }" type="button">
                Line Chart
              </button>
              <button @click="changeChartType('bar')" :class="{ active: revenueChartType === 'bar' }" type="button">
                Bar Chart
              </button>
            </div>
          </div>

          <div class="chart-container">
            <canvas ref="revenueChart" width="400" height="200"></canvas>
          </div>

          <div class="revenue-breakdown">
            <div class="breakdown-item">
              <span class="breakdown-label">Appointments Revenue:</span>
              <span class="breakdown-value">₱{{ formatCurrency(revenueData.appointmentsRevenue) }}</span>
            </div>
            <div class="breakdown-item">
              <span class="breakdown-label">Walk-in Revenue:</span>
              <span class="breakdown-value">₱{{ formatCurrency(revenueData.walkInRevenue) }}</span>
            </div>
            <div class="breakdown-item">
              <span class="breakdown-label">Add-on Services:</span>
              <span class="breakdown-value">₱{{ formatCurrency(revenueData.addonRevenue) }}</span>
            </div>
          </div>
        </div>

        <!-- Services Report -->
        <div class="services-section" v-if="reportType === 'services' || reportType === 'overview'">
          <div class="section-header">
            <h2>Popular Services</h2>
          </div>

          <div class="services-table">
            <table>
              <thead>
                <tr>
                  <th>Service Name</th>
                  <th>Bookings</th>
                  <th>Revenue</th>
                  <th>Avg. Price</th>
                  <th>Growth</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="service in servicesData" :key="service.id">
                  <td>{{ service.name }}</td>
                  <td>{{ service.bookings }}</td>
                  <td>₱{{ formatCurrency(service.revenue) }}</td>
                  <td>₱{{ formatCurrency(service.averagePrice) }}</td>
                  <td>
                    <span class="growth-indicator"
                      :class="{ positive: service.growth >= 0, negative: service.growth < 0 }">
                      <i :class="service.growth >= 0 ? 'fas fa-arrow-up' : 'fas fa-arrow-down'"></i>
                      {{ Math.abs(service.growth) }}%
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Customer Report -->
        <div class="customers-section" v-if="reportType === 'customers'">
          <div class="section-header">
            <h2>Customer Analytics</h2>
          </div>

          <div class="customer-metrics">
            <div class="metric-card">
              <h4>New Customers</h4>
              <p class="metric-value">{{ customerData.newCustomers }}</p>
            </div>
            <div class="metric-card">
              <h4>Returning Customers</h4>
              <p class="metric-value">{{ customerData.returningCustomers }}</p>
            </div>
            <div class="metric-card">
              <h4>Customer Retention</h4>
              <p class="metric-value">{{ customerData.retentionRate }}%</p>
            </div>
            <div class="metric-card">
              <h4>Avg. Visits per Customer</h4>
              <p class="metric-value">{{ customerData.averageVisits }}</p>
            </div>
          </div>

          <div class="top-customers">
            <h3>Top Customers</h3>
            <div class="customers-list">
              <div v-for="customer in customerData.topCustomers" :key="customer.id" class="customer-item">
                <div class="customer-info">
                  <span class="customer-name">{{ customer.name }}</span>
                  <span class="customer-email">{{ customer.email }}</span>
                </div>
                <div class="customer-stats">
                  <span class="visits">{{ customer.totalVisits }} visits</span>
                  <span class="spent">₱{{ formatCurrency(customer.totalSpent) }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Staff Performance Report -->
        <div class="staff-section" v-if="reportType === 'staff'">
          <div class="section-header">
            <h2>Staff Performance</h2>
          </div>

          <div class="staff-metrics">
            <div v-for="staff in staffData" :key="staff.id" class="staff-card">
              <div class="staff-info">
                <h4>{{ staff.name }}</h4>
                <span class="staff-role">{{ staff.role }}</span>
              </div>
              <div class="staff-stats">
                <div class="stat">
                  <label>Services Completed:</label>
                  <span>{{ staff.servicesCompleted }}</span>
                </div>
                <div class="stat">
                  <label>Revenue Generated:</label>
                  <span>₱{{ formatCurrency(staff.revenueGenerated) }}</span>
                </div>

                <div class="stat">
                  <label>Efficiency:</label>
                  <span>{{ staff.efficiency }}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Loading State -->
        <div v-if="loading" class="loading-state">
          <div class="spinner"></div>
          <p>Generating reports...</p>
        </div>

        <!-- Empty State -->
        <div v-if="!loading && !hasData" class="empty-state">
          <i class="fas fa-chart-bar"></i>
          <h3>No Data Available</h3>
          <p>No data found for the selected date range and filters.</p>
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
import Swal from 'sweetalert2';

export default {
  components: { OwnerSidebar, OwnerNavbar },
  data() {
    return {
      loading: false,
      dateRange: 'month',
      customStartDate: '',
      customEndDate: '',
      reportType: 'overview',
      revenueChartType: 'line',

      // Data objects
      overviewData: {
        totalRevenue: 0,
        totalBookings: 0,
        activeCustomers: 0,
        averageOrderValue: 0,
        revenueChange: 0,
        bookingsChange: 0,
        customersChange: 0,
        aovChange: 0
      },
      revenueData: {
        appointmentsRevenue: 0,
        walkInRevenue: 0,
        addonRevenue: 0,
        chartData: []
      },
      servicesData: [],
      customerData: {
        newCustomers: 0,
        returningCustomers: 0,
        retentionRate: 0,
        averageVisits: 0,
        topCustomers: []
      },
      staffData: [],

      // Chart instance
      revenueChart: null
    };
  },
  computed: {
    hasData() {
      return this.overviewData.totalRevenue > 0 ||
        this.servicesData.length > 0 ||
        this.customerData.newCustomers > 0 ||
        this.staffData.length > 0;
    }
  },
  async created() {
    await this.fetchReports();
  },
  methods: {
    async fetchReports() {
      this.loading = true;
      try {
        const token = localStorage.getItem('authToken');
        const params = {
          dateRange: this.dateRange,
          reportType: this.reportType,
          ...(this.dateRange === 'custom' && {
            startDate: this.customStartDate,
            endDate: this.customEndDate
          })
        };

        const response = await axios.get('http://localhost:3000/api/owner/reports', {
          headers: { Authorization: `Bearer ${token}` },
          params
        });

        const { data } = response.data;

        // Update data based on report type
        if (data.overview) this.overviewData = { ...this.overviewData, ...data.overview };
        if (data.revenue) {
          this.revenueData = { ...this.revenueData, ...data.revenue };

          // If no chart data from backend, create sample data
          if (!this.revenueData.chartData || this.revenueData.chartData.length === 0) {
            this.revenueData.chartData = this.generateSampleChartData();
          }
        }
        if (data.services) this.servicesData = data.services;
        if (data.customers) this.customerData = { ...this.customerData, ...data.customers };
        if (data.staff) this.staffData = data.staff;

        // Update chart after data is loaded with longer delay
        setTimeout(() => {
          this.updateRevenueChart();
        }, 100);

      } catch (error) {
        console.error('Error fetching reports:', error);
        if (error.response?.status === 401) {
          this.$router.push('/login');
        } else {
          Swal.fire('Error', 'Failed to fetch reports', 'error');
        }
      } finally {
        this.loading = false;
      }
    },
    generateSampleChartData() {
      const labels = [];
      const values = [];

      // Generate data based on selected date range
      switch (this.dateRange) {
        case 'today':
          for (let i = 0; i < 24; i++) {
            labels.push(`${i}:00`);
            values.push(Math.floor(Math.random() * 5000) + 1000);
          }
          break;
        case 'week':
          const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
          days.forEach(day => {
            labels.push(day);
            values.push(Math.floor(Math.random() * 20000) + 5000);
          });
          break;
        case 'month':
          for (let i = 1; i <= 30; i++) {
            labels.push(`Day ${i}`);
            values.push(Math.floor(Math.random() * 30000) + 10000);
          }
          break;
        case 'quarter':
          for (let i = 1; i <= 12; i++) {
            labels.push(`Week ${i}`);
            values.push(Math.floor(Math.random() * 80000) + 30000);
          }
          break;
        case 'year':
          const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
          months.forEach(month => {
            labels.push(month);
            values.push(Math.floor(Math.random() * 100000) + 50000);
          });
          break;
        default:
          labels.push('No Data');
          values.push(0);
      }

      return labels.map((label, index) => ({
        label: label,
        value: values[index]
      }));
    },
    handleDateRangeChange() {
      if (this.dateRange !== 'custom') {
        this.fetchReports();
      }
    },

    updateRevenueChart() {
      if (!this.revenueData.chartData || this.revenueData.chartData.length === 0) {
        console.log('No chart data available');
        return;
      }

      // Clear any pending chart updates
      if (this.chartUpdateTimeout) {
        clearTimeout(this.chartUpdateTimeout);
        this.chartUpdateTimeout = null;
      }

      this.$nextTick(() => {
        const canvas = this.$refs.revenueChart;
        const ctx = canvas?.getContext('2d');
        if (!ctx) {
          console.log('Canvas context not available');
          return;
        }

        // Destroy existing chart completely
        if (this.revenueChart) {
          this.revenueChart.destroy();
          this.revenueChart = null;

          // Clear the canvas manually
          ctx.clearRect(0, 0, canvas.width, canvas.height);
        }

        // Use timeout to ensure complete cleanup
        this.chartUpdateTimeout = setTimeout(() => {
          try {
            this.revenueChart = new Chart(ctx, {
              type: this.revenueChartType,
              data: {
                labels: this.revenueData.chartData.map(d => d.label),
                datasets: [{
                  label: 'Revenue',
                  data: this.revenueData.chartData.map(d => d.value),
                  borderColor: getComputedStyle(document.documentElement).getPropertyValue('--primary').trim() || 'rgb(107, 70, 193)',
                  backgroundColor: this.revenueChartType === 'bar'
                    ? (getComputedStyle(document.documentElement).getPropertyValue('--primary').trim() || 'rgba(107, 70, 193, 0.8)')
                    : 'rgba(107, 70, 193, 0.1)',
                  fill: this.revenueChartType === 'line',
                  tension: this.revenueChartType === 'line' ? 0.4 : 0,
                  borderWidth: this.revenueChartType === 'bar' ? 0 : 2
                }]
              },
              options: {
                responsive: true,
                maintainAspectRatio: false,
                animation: {
                  duration: 750
                },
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
                  }
                }
              }
            });
          } catch (error) {
            console.error('Error creating chart:', error);
            // Retry once after clearing everything
            setTimeout(() => {
              this.retryChartCreation();
            }, 200);
          }
        }, 100);
      });

    },
    retryChartCreation() {
      const canvas = this.$refs.revenueChart;
      const ctx = canvas?.getContext('2d');
      if (!ctx) return;

      // Force clear everything
      if (this.revenueChart) {
        this.revenueChart.destroy();
        this.revenueChart = null;
      }

      // Clear canvas completely
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      try {
        this.revenueChart = new Chart(ctx, {
          type: this.revenueChartType,
          data: {
            labels: this.revenueData.chartData.map(d => d.label),
            datasets: [{
              label: 'Revenue',
              data: this.revenueData.chartData.map(d => d.value),
              borderColor: 'rgb(107, 70, 193)',
              backgroundColor: this.revenueChartType === 'bar'
                ? 'rgba(107, 70, 193, 0.8)'
                : 'rgba(107, 70, 193, 0.1)',
              fill: this.revenueChartType === 'line',
              tension: this.revenueChartType === 'line' ? 0.4 : 0,
              borderWidth: this.revenueChartType === 'bar' ? 0 : 2
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: {
              duration: 750
            },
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
              }
            }
          }
        });
      } catch (error) {
        console.error('Retry chart creation failed:', error);
      }
    },
    // Update changeChartType method:
    changeChartType(type) {
      if (this.revenueChartType === type) return; // Don't update if same type

      this.revenueChartType = type;
      // Add small debounce to prevent rapid clicks
      if (this.changeChartTimeout) {
        clearTimeout(this.changeChartTimeout);
      }

      this.changeChartTimeout = setTimeout(() => {
        this.updateRevenueChart();
      }, 50);
    },


    async exportReport() {
      try {
        const token = localStorage.getItem('authToken');
        const params = {
          dateRange: this.dateRange,
          reportType: this.reportType,
          ...(this.dateRange === 'custom' && {
            startDate: this.customStartDate,
            endDate: this.customEndDate
          })
        };

        const response = await axios.get('http://localhost:3000/api/owner/reports/export', {
          headers: { Authorization: `Bearer ${token}` },
          params,
          responseType: 'blob'
        });

        // Create download link
        const blob = new Blob([response.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `report_${this.reportType}_${Date.now()}.xlsx`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);

        Swal.fire({
          toast: true,
          position: 'top-end',
          title: 'Report exported successfully!',
          showConfirmButton: false,
          timer: 3000,
          timerProgressBar: true,
          didOpen: (toast) => {
            toast.style.background = '#28a745';
            toast.style.color = '#fff';
          },
        });

      } catch (error) {
        console.error('Export error:', error);
        Swal.fire('Error', 'Failed to export report', 'error');
      }
    },

    formatCurrency(amount) {
      if (amount == null || isNaN(amount)) return '0.00';
      return parseFloat(amount).toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      });
    }
  },

  beforeUnmount() {
    if (this.revenueChart) {
      this.revenueChart.destroy();
    }
  },
  watch: {
    revenueChartType: {
      handler() {
        if (this.revenueChart) {
          this.updateRevenueChart();
        }
      },
      immediate: false
    },

    reportType() {
      this.fetchReports();
    }
  }
};
</script>
  
<style scoped>
@import "@/assets/css/owner/views/reports.css";
</style>