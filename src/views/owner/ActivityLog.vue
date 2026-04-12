<template>
  <div class="activity-log-layout">
    <OwnerSidebar />
    <div class="content-wrapper">
      <OwnerNavbar />

      <div class="main-content">
        <div class="activity-log-header">
          <h1>Activity Log</h1>
          <div class="header-actions">
            <div class="search-container">
              <i class="fas fa-search search-icon"></i>
              <input v-model="filters.search" type="text" placeholder="Search activities..." class="search-input"
                @input="debouncedSearch">
            </div>
            <div class="button-group">
              <button @click="openFilterModal" class="filter-btn">
                <i class="fas fa-filter"></i> Filters
                <span v-if="activeFiltersCount > 0" class="filter-badge">{{ activeFiltersCount }}</span>
              </button>
              <button @click="exportData" class="export-btn">
                <i class="fas fa-download"></i> Export
              </button>
            </div>
          </div>
        </div>

        <!-- Statistics Cards -->
        <div class="stats-grid" v-if="stats">
          <div class="stat-card">
            <div class="stat-icon">
              <i class="fas fa-list-alt"></i>
            </div>
            <div class="stat-content">
              <h3>{{ stats.total[0]?.count || 0 }}</h3>
              <p>Total Activities</p>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">
              <i class="fas fa-clock"></i>
            </div>
            <div class="stat-content">
              <h3>{{ stats.recent[0]?.count || 0 }}</h3>
              <p>Last 24 Hours</p>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">
              <i class="fas fa-users"></i>
            </div>
            <div class="stat-content">
              <h3>{{ uniqueUsers }}</h3>
              <p>Active Users</p>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">
              <i class="fas fa-cogs"></i>
            </div>
            <div class="stat-content">
              <h3>{{ stats.by_action?.length || 0 }}</h3>
              <p>Action Types</p>
            </div>
          </div>
        </div>

        <!-- Activity List -->
        <div class="activity-list" v-if="activities.length > 0">
          <div class="activity-item" v-for="activity in activities" :key="activity.id">
            <div class="activity-avatar">
              <i :class="getActivityIcon(activity.action)"></i>
            </div>
            <div class="activity-content">
              <div class="activity-header">
                <span class="user-name">{{ activity.user_name }}</span>
                <span class="user-role" :class="activity.user_role">{{ formatRole(activity.user_role) }}</span>
                <span class="action">{{ formatAction(activity.action) }}</span>
                <span v-if="activity.target_name" class="target">{{ activity.target_name }}</span>
              </div>
              <div class="activity-details" v-if="activity.details">
                {{ activity.details }}
              </div>
              <div class="activity-meta">
                <span class="timestamp">
                  <i class="fas fa-clock"></i>
                  {{ formatDate(activity.created_at) }}
                </span>
                <span class="target-type" v-if="activity.target_type">
                  <i class="fas fa-tag"></i>
                  {{ formatTargetType(activity.target_type) }}
                </span>

              </div>
            </div>
            <div class="activity-actions">
              <button @click="viewDetails(activity)" class="view-btn">
                <i class="fas fa-eye"></i>
              </button>
            </div>
          </div>
        </div>

        <!-- Empty State -->
        <div v-if="activities.length === 0 && !loading" class="empty-state">
          <div class="empty-state-content">
            <!-- <img src="/activity-log.png" alt="No Activities" class="empty-icon" /> -->
            <h2 class="title">No Activities Found</h2>
            <p class="subtitle">
              {{ filters.search || hasActiveFilters ? 'No matching activities found' : 'No activities recorded yet' }}
            </p>
            <button v-if="hasActiveFilters" @click="clearFilters" class="primary-btn">
              <i class="fas fa-times"></i> Clear Filters
            </button>
          </div>
        </div>

        <!-- Loading State -->
        <div v-if="loading" class="loading-state">
          <div class="loading-spinner"></div>
          <p>Loading activities...</p>
        </div>

        <!-- Pagination -->
        <Pagination v-if="pagination && pagination.total_pages > 1" :total-items="pagination.total_items"
          :items-per-page="filters.limit" :current-page="pagination.current_page" item-label="activities"
          @page-changed="changePage" />


        <!-- Filter Modal -->
        <div v-if="showFilterModal" class="modal-overlay">
          <div class="modal-content filter-modal">
            <div class="modal-header">
              <h3>Filter Activities</h3>
              <button @click="closeFilterModal" class="close-btn">
                <i class="fas fa-times"></i>
              </button>
            </div>
            <div class="modal-body">
              <div class="filter-grid">
                <div class="form-group">
                  <label>User Role</label>
                  <select v-model="tempFilters.user_role">
                    <option value="">All Roles</option>
                    <option v-for="role in filterOptions.roles" :key="role.user_role" :value="role.user_role">
                      {{ formatRole(role.user_role) }}
                    </option>
                  </select>
                </div>
                <div class="form-group">
                  <label>Action</label>
                  <select v-model="tempFilters.action">
                    <option value="">All Actions</option>
                    <option v-for="action in filterOptions.actions" :key="action.action" :value="action.action">
                      {{ formatAction(action.action) }}
                    </option>
                  </select>
                </div>
                <div class="form-group">
                  <label>Target Type</label>
                  <select v-model="tempFilters.target_type">
                    <option value="">All Types</option>
                    <option v-for="type in filterOptions.target_types" :key="type.target_type" :value="type.target_type">
                      {{ formatTargetType(type.target_type) }}
                    </option>
                  </select>
                </div>
                <div class="form-group">
                  <label>Date From</label>
                  <input v-model="tempFilters.date_from" type="date">
                </div>
                <div class="form-group">
                  <label>Date To</label>
                  <input v-model="tempFilters.date_to" type="date"> 
                </div>
              </div>
            </div>
            <div class="modal-footer">
              <button @click="clearTempFilters" class="clear-btn">Clear All</button>
              <button @click="closeFilterModal" class="cancel-btn">Cancel</button>
              <button @click="applyFilters" class="confirm-btn">Apply Filters</button>
            </div>
          </div>
        </div>

        <!-- Activity Details Modal -->
        <div v-if="showDetailsModal" class="modal-overlay">
          <div class="modal-content details-modal">
            <div class="modal-header">
              <h3>Activity Details</h3>
              <button @click="closeDetailsModal" class="close-btn">
                <i class="fas fa-times"></i>
              </button>
            </div>
            <div class="modal-body" v-if="selectedActivity">
              <div class="detail-grid">
                <div class="detail-item">
                  <label>User</label>
                  <div class="detail-value">
                    <span class="user-name">{{ selectedActivity.user_name }}</span>
                    <span class="user-role" :class="selectedActivity.user_role">{{ formatRole(selectedActivity.user_role)
                    }}</span>
                  </div>
                </div>
                <div class="detail-item">
                  <label>Action</label>
                  <div class="detail-value">{{ formatAction(selectedActivity.action) }}</div>
                </div>
                <div class="detail-item">
                  <label>Target</label>
                  <div class="detail-value">
                    <span>{{ selectedActivity.target_name || 'N/A' }}</span>
                    <span v-if="selectedActivity.target_type" class="target-type">({{
                      formatTargetType(selectedActivity.target_type) }})</span>
                  </div>
                </div>
                <div class="detail-item">
                  <label>Timestamp</label>
                  <div class="detail-value">{{ formatDate(selectedActivity.created_at) }}</div>
                </div>
                <div class="detail-item" v-if="selectedActivity.details">
                  <label>Details</label>
                  <div class="detail-value">{{ selectedActivity.details }}</div>
                </div>
              </div>
            </div>
            <div class="modal-footer">
              <button @click="closeDetailsModal" class="confirm-btn">Close</button>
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
import Pagination from '@/components/Pagination.vue';
import Swal from 'sweetalert2';

export default {
  components: { OwnerSidebar, OwnerNavbar, Pagination },
  data() {
    return {
      activities: [],
      loading: false,
      pagination: null,
      stats: null,
      filterOptions: {
        roles: [],
        actions: [],
        target_types: []
      },
      filters: {
        search: '',
        user_role: '',
        action: '',
        target_type: '',
        date_from: '',  
        date_to: '',    
        page: 1,
        limit: 10
      },
      tempFilters: { // Initialize with empty values
        user_role: '',
        action: '',
        target_type: '',
        date_from: '',
        date_to: ''
      },
      showFilterModal: false,
      showDetailsModal: false,
      selectedActivity: null,
      showTechnicalDetails: false,
      searchTimeout: null
    };
  },
  computed: {
    activeFiltersCount() {
      return Object.values(this.filters).filter(value => value && value !== '' && value !== 1 && value !== 20).length;
    },
    hasActiveFilters() {
      return this.activeFiltersCount > 0;
    },
    uniqueUsers() {
      if (!this.stats || !this.stats.by_role) return 0;
      return this.stats.by_role.reduce((sum, role) => sum + role.count, 0);
    },
    visiblePages() {
      if (!this.pagination) return [];
      const { current_page, total_pages } = this.pagination;
      const delta = 2;
      const range = [];

      for (let i = Math.max(2, current_page - delta); i <= Math.min(total_pages - 1, current_page + delta); i++) {
        range.push(i);
      }

      if (current_page - delta > 2) {
        range.unshift('...');
      }
      if (current_page + delta < total_pages - 1) {
        range.push('...');
      }

      range.unshift(1);
      if (total_pages > 1) {
        range.push(total_pages);
      }

      return range;
    },
    debouncedSearch() {
      return this.debounce(this.fetchActivities, 500);
    }
  },
  // Add this computed property to show current filter values
  currentFilterDisplay() {
    const display = [];
    if (this.filters.user_role) {
      display.push(`Role: ${this.formatRole(this.filters.user_role)}`);
    }
    if (this.filters.action) {
      display.push(`Action: ${this.formatAction(this.filters.action)}`);
    }
    if (this.filters.target_type) {
      display.push(`Type: ${this.formatTargetType(this.filters.target_type)}`);
    }
    if (this.filters.date_from) {
      display.push(`From: ${this.filters.date_from}`);
    }
    if (this.filters.date_to) {
      display.push(`To: ${this.filters.date_to}`);
    }
    return display.join(', ');
  }
  ,
  async created() {
    this.loadFromURL(); // Load URL params first
    this.loadState(); // Then load localStorage state
    await this.initializeData();
  },
  // In your Vue component methods, add these:
  methods: {
    saveState() {
      const state = {
        filters: this.filters,
        showTechnicalDetails: this.showTechnicalDetails
      };
      localStorage.setItem('activityLogState', JSON.stringify(state));
    },

    loadState() {
      const saved = localStorage.getItem('activityLogState');
      if (saved) {
        try {
          const state = JSON.parse(saved);
          this.filters = { ...this.filters, ...state.filters };
          this.showTechnicalDetails = state.showTechnicalDetails || false;
        } catch (e) {
          console.error('Error loading saved state:', e);
        }
      }
    }
    ,
    // Update URL when filters change
    updateURL() {
      const params = new URLSearchParams();
      Object.entries(this.filters).forEach(([key, value]) => {
        if (value !== '' && value !== null && value !== undefined && key !== 'limit') {
          params.set(key, value);
        }
      });
      window.history.replaceState({}, '', `${window.location.pathname}?${params.toString()}`);
    },

    // Read URL parameters on component load
    loadFromURL() {
      const urlParams = new URLSearchParams(window.location.search);
      Object.keys(this.filters).forEach(key => {
        const value = urlParams.get(key);
        if (value !== null) {
          // Convert page to number
          this.filters[key] = key === 'page' || key === 'limit' ? parseInt(value) : value;
        }
      });
    },
    async initializeData() {
      this.loading = true;
      try {
        await Promise.all([
          this.fetchActivities(),
          this.fetchStats(),
          this.fetchFilterOptions()
        ]);
      } catch (error) {
        console.error('Error initializing data:', error);
      } finally {
        this.loading = false;
      }
    },

    async fetchActivities() {
      try {
        const token = localStorage.getItem('authToken');
        const params = new URLSearchParams();

        Object.entries(this.filters).forEach(([key, value]) => {
          if (value !== '' && value !== null && value !== undefined) {
            params.append(key, value);
          }
        });

        console.log('Activity filters being sent:', Object.fromEntries(params));
        console.log('Full API URL:', `http://localhost:3000/api/owner/activity-logs?${params.toString()}`);

        const response = await axios.get(`http://localhost:3000/api/owner/activity-logs?${params.toString()}`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        console.log('Activities returned:', response.data.data.length);
        console.log('Sample activities:', response.data.data.slice(0, 2));

        this.activities = response.data.data;
        this.pagination = response.data.pagination;
      } catch (error) {
        console.error('Error fetching activities:', error);
        if (error.response?.status === 401) {
          this.$router.push('/login');
        }
      }
    },

    async fetchStats() {
      try {
        const token = localStorage.getItem('authToken');
        const params = new URLSearchParams();

        if (this.filters.date_from) params.append('date_from', this.filters.date_from);
        if (this.filters.date_to) params.append('date_to', this.filters.date_to);

        const response = await axios.get(`http://localhost:3000/api/owner/activity-logs/stats?${params.toString()}`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        this.stats = response.data.data;
      } catch (error) {
        console.error('Error fetching stats:', error);
      }
    },

    async fetchFilterOptions() {
      try {
        const token = localStorage.getItem('authToken');
        const response = await axios.get('http://localhost:3000/api/owner/activity-logs/filter-options', {
          headers: { Authorization: `Bearer ${token}` }
        });

        this.filterOptions = response.data.data;
      } catch (error) {
        console.error('Error fetching filter options:', error);
      }
    },

    changePage(page) {
      if (page < 1 || page > this.pagination.total_pages) return;
      this.filters.page = page;       // update current page
      this.fetchActivities();         // re-fetch with new page
    },

    openFilterModal() {
      console.log('Current filters:', this.filters); // Debug log
      console.log('Before setting tempFilters:', this.tempFilters); // Debug log

      // Make sure we're properly copying the current filter values
      this.tempFilters = {
        user_role: this.filters.user_role || '',
        action: this.filters.action || '',
        target_type: this.filters.target_type || '',
        date_from: this.filters.date_from || '',
        date_to: this.filters.date_to || ''
      };

      console.log('After setting tempFilters:', this.tempFilters); // Debug log
      this.showFilterModal = true;

      // Double check after modal is shown
      this.$nextTick(() => {
        console.log('After modal render - tempFilters:', this.tempFilters);
      });
    },

    closeFilterModal() {
      this.showFilterModal = false;
      this.tempFilters = {};
    },

    clearTempFilters() {
      this.tempFilters = {
        user_role: '',
        action: '',
        target_type: '',
        date_from: '',
        date_to: '',
        search: ''
      };
    },
    applyFilters() {
      // Apply temp filters to main filters, reset page to 1
      this.filters = {
        ...this.filters,
        ...this.tempFilters,
        page: 1
      };
      this.saveState(); // Save to localStorage
      this.updateURL(); // Update URL
      this.fetchActivities();
      this.fetchStats();
      this.closeFilterModal();
    },

    clearFilters() {
      this.filters = {
        search: '',
        user_role: '',
        action: '',
        target_type: '',
        date_from: '',
        date_to: '',
        page: 1,
        limit: 10
      };
      this.saveState();
      this.updateURL();
      this.fetchActivities();
      this.fetchStats();
    },


    viewDetails(activity) {
      this.selectedActivity = activity;
      this.showDetailsModal = true;
    },

    closeDetailsModal() {
      this.showDetailsModal = false;
      this.selectedActivity = null;
    },
    async exportData() {
      try {
        // Show loading dialog
        const loadingAlert = Swal.fire({
          title: 'Exporting Data',
          text: 'Please wait while we prepare your export...',
          allowOutsideClick: false,
          didOpen: () => {
            Swal.showLoading();
          }
        });

        const token = localStorage.getItem('authToken');
        const params = new URLSearchParams();

        // Export with current filters but without pagination
        Object.entries(this.filters).forEach(([key, value]) => {
          if (value !== '' && value !== null && value !== undefined && key !== 'page' && key !== 'limit') {
            params.append(key, value);
          }
        });
        params.append('limit', '10000'); // Large limit for export

        const response = await axios.get(`http://localhost:3000/api/owner/activity-logs?${params.toString()}`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        this.downloadCSV(response.data.data);

        // CLOSE the loading dialog first
        await Swal.close();

        // THEN show success message
        Swal.fire({
          icon: 'success',
          title: 'Export Complete',
          text: 'Activity log has been downloaded successfully!',
          timer: 3000,
          showConfirmButton: false
        });

      } catch (error) {
        console.error('Error exporting data:', error);
        // Also close loading dialog on error
        Swal.close();
        Swal.fire({
          icon: 'error',
          title: 'Export Failed',
          text: 'Failed to export activity log data'
        });
      }
    }, async exportData() {
      try {
        // Show loading dialog
        const loadingAlert = Swal.fire({
          title: 'Exporting Data',
          text: 'Please wait while we prepare your export...',
          allowOutsideClick: false,
          didOpen: () => {
            Swal.showLoading();
          }
        });

        const token = localStorage.getItem('authToken');
        const params = new URLSearchParams();

        // Export with current filters but without pagination
        Object.entries(this.filters).forEach(([key, value]) => {
          if (value !== '' && value !== null && value !== undefined && key !== 'page' && key !== 'limit') {
            params.append(key, value);
          }
        });
        params.append('limit', '10000'); // Large limit for export

        const response = await axios.get(`http://localhost:3000/api/owner/activity-logs?${params.toString()}`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        this.downloadCSV(response.data.data);

        // CLOSE the loading dialog first
        await Swal.close();

        // THEN show success message
        Swal.fire({
          icon: 'success',
          title: 'Export Complete',
          text: 'Activity log has been downloaded successfully!',
          timer: 3000,
          showConfirmButton: false
        });

      } catch (error) {
        console.error('Error exporting data:', error);
        // Also close loading dialog on error
        Swal.close();
        Swal.fire({
          icon: 'error',
          title: 'Export Failed',
          text: 'Failed to export activity log data'
        });
      }
    },

    downloadCSV(data) {
      // Remove IP Address and User Agent from headers
      const headers = [
        'ID', 'User Name', 'User Role', 'Action', 'Target Type',
        'Target Name', 'Details', 'Created At'
      ];

      const csvContent = [
        headers.join(','),
        ...data.map(activity => [
          activity.id,
          `"${activity.user_name || ''}"`,
          `"${activity.user_role || ''}"`,
          `"${activity.action || ''}"`,
          `"${activity.target_type || ''}"`,
          `"${activity.target_name || ''}"`,
          `"${(activity.details || '').replace(/"/g, '""')}"`,
          // Removed IP Address column
          `"${activity.created_at || ''}"`
        ].join(','))
      ].join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `activity-log-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    },
    debounce(func, wait) {
      return (...args) => {
        clearTimeout(this.searchTimeout);
        this.searchTimeout = setTimeout(() => func.apply(this, args), wait);
      };
    },
    getActivityIcon(action) {
      const iconMap = {
        'create': 'fas fa-plus-circle',
        'update': 'fas fa-edit',
        'delete': 'fas fa-trash-alt',
        'login': 'fas fa-sign-in-alt',
        'logout': 'fas fa-sign-out-alt',
        'appointment_book': 'fas fa-calendar-plus',
        'appointment_update': 'fas fa-edit',
        'appointment_reschedule': 'fas fa-calendar-week',
        'appointment_assign': 'fas fa-user-tag',
        'appointment_start': 'fas fa-play-circle',
        'appointment_complete': 'fas fa-calendar-check',
        'appointment_cancel': 'fas fa-calendar-times',
        'appointment_add_service': 'fas fa-plus',
        'walk_in_create': 'fas fa-walking',
        'walk_in_complete': 'fas fa-check-circle',
        'walk_in_cancel': 'fas fa-times-circle',
        'walk_in_update': 'fas fa-edit',
        'payment_complete': 'fas fa-credit-card',
        'service_create': 'fas fa-cut',
        'service_update': 'fas fa-tools',
        'user_create': 'fas fa-user-plus',
        'user_update': 'fas fa-user-edit',
        'pet_create': 'fas fa-paw',
        'pet_update': 'fas fa-heart',
        'clean_old_logs': 'fas fa-broom'
      };
      return iconMap[action] || 'fas fa-info-circle';
    },
    formatRole(role) {
      const roleMap = {
        'owner': 'Owner',
        'staff': 'Staff',
        'pet_owner': 'Pet Owner'
      };
      return roleMap[role] || role;
    },

    formatAction(action) {
      const actionMap = {
        'appointment_book': 'Booked Appointment',
        'appointment_update': 'Updated Appointment',
        'appointment_reschedule': 'Rescheduled Appointment',
        'appointment_assign': 'Assigned Groomer',
        'appointment_start': 'Started Session',
        'appointment_complete': 'Completed Appointment',
        'appointment_cancel': 'Cancelled Appointment',
        'appointment_add_service': 'Added Service',
        'walk_in_create': 'Created Walk-in',
        'walk_in_complete': 'Completed Walk-in',
        'walk_in_cancel': 'Cancelled Walk-in',
        'payment_complete': 'Completed Payment',
        'user_register': 'Registered',
        'user_update': 'Updated Profile',
        'pet_create': 'Added Pet',
        'pet_update': 'Updated Pet',
        'service_create': 'Created Service',
        'service_update': 'Updated Service',
        'gallery_upload': 'Uploaded Gallery Image',
        'faq_create': 'Created FAQ',
        'faq_update': 'Updated FAQ'
      };

      return actionMap[action] || action.split('_').map(word =>
        word.charAt(0).toUpperCase() + word.slice(1)
      ).join(' ');
    },

    formatTargetType(type) {
      const typeMap = {
        'appointment': 'Appointment',
        'walk_in': 'Walk-in',
        'user': 'User',
        'pet': 'Pet',
        'service': 'Service',
        'payment': 'Payment',
        'system': 'System'
      };
      return typeMap[type] || type;
    },

    formatDate(dateString) {
      if (!dateString) return '';
      const date = new Date(dateString);
      return date.toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });
    }
  },

  watch: {
    filters: {
      handler() {
        this.updateURL();
      },
      deep: true
    }
  }
};
</script>
  
<style scoped>
@import "@/assets/css/owner/views/activity-log.css";
</style>