<!-- src\views\owner\ActivityLog.vue -->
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
    <input 
      v-model="filters.search" 
      type="text" 
      placeholder="Search activities..." 
      class="search-input"
      @input="debouncedSearch"
    >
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
        </div>  </div>
  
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
<Pagination 
  v-if="pagination && pagination.total_pages > 1"
  :total-items="pagination.total_items"
  :items-per-page="filters.limit"
  :current-page="pagination.current_page"
  item-label="activities"
  @page-changed="changePage"
/>

  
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
          <input v-model="tempFilters.date_to" type="date"> <!-- ✅ FIXED: Changed to date_to -->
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
                    <span class="user-role" :class="selectedActivity.user_role">{{ formatRole(selectedActivity.user_role) }}</span>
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
                    <span v-if="selectedActivity.target_type" class="target-type">({{ formatTargetType(selectedActivity.target_type) }})</span>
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
      date_from: '',  // Make sure this is empty by default
      date_to: '',    // Make sure this is empty by default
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

    console.log('📅 Activity filters being sent:', Object.fromEntries(params));
    console.log('📅 Full API URL:', `http://localhost:3000/api/owner/activity-logs?${params.toString()}`);

    const response = await axios.get(`http://localhost:3000/api/owner/activity-logs?${params.toString()}`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    console.log('📅 Activities returned:', response.data.data.length);
    console.log('📅 Sample activities:', response.data.data.slice(0, 2));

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
  this.filters.page = page;       // 👈 update current page
  this.fetchActivities();         // 👈 re-fetch with new page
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
    
    // ✅ CLOSE the loading dialog first
    await Swal.close();
    
    // ✅ THEN show success message
    Swal.fire({
      icon: 'success',
      title: 'Export Complete',
      text: 'Activity log has been downloaded successfully!',
      timer: 3000,
      showConfirmButton: false
    });

  } catch (error) {
    console.error('Error exporting data:', error);
    // ✅ Also close loading dialog on error
    Swal.close();
    Swal.fire({
      icon: 'error',
      title: 'Export Failed',
      text: 'Failed to export activity log data'
    });
  }
},async exportData() {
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
    
    // ✅ CLOSE the loading dialog first
    await Swal.close();
    
    // ✅ THEN show success message
    Swal.fire({
      icon: 'success',
      title: 'Export Complete',
      text: 'Activity log has been downloaded successfully!',
      timer: 3000,
      showConfirmButton: false
    });

  } catch (error) {
    console.error('Error exporting data:', error);
    // ✅ Also close loading dialog on error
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
.activity-log-layout {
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
  min-height: 100vh;
  padding-top: 90px;
  width: 100%;
  box-sizing: border-box;
}
  
  .activity-log-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 2rem;
  }
  
  .activity-log-header h1 {
    font-size: 1.6rem;
    color: var(--primary);
    margin: 0;
  }
  
  .header-actions {
    display: flex;
    gap: 1rem;
    align-items: center;
  }
  
  .search-container {
    position: relative;
    min-width: 300px;
  }
  
  .search-icon {
    position: absolute;
    left: 12px;
    top: 50%;
    transform: translateY(-50%);
    color: #718096;
  }
  
  .search-input {
    width: 100%;
    padding: 0.6rem 1.2rem 0.6rem 2.5rem;
    border: 1px solid #cbd5e0;
    border-radius: 8px;
    font-size: 0.9rem;
    transition: border-color 0.3s ease;
  }
  
  .search-input:focus {
    outline: none;
    border-color: var(--primary);
    box-shadow: 0 0 0 3px rgba(107, 70, 193, 0.1);
  }
  
  .filter-btn, .export-btn {
    background: var(--primary);
    color: white;
    border: none;
    padding: 0.6rem 1.2rem;
    border-radius: 8px;
    cursor: pointer;
    font-weight: 500;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    transition: background-color 0.3s ease;
    position: relative;
  }
  
  .filter-btn:hover, .export-btn:hover {
    background: var(--primary-hover);
  }
  .button-group {
  display: flex;
  gap: 1rem;
}
  .filter-badge {
    position: absolute;
    top: -8px;
    right: -8px;
    background: #e53e3e;
    color: white;
    border-radius: 50%;
    width: 20px;
    height: 20px;
    font-size: 0.7rem;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  
  .stats-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 1.5rem;
    margin-bottom: 2rem;
  }
  
  .stat-card {
    background: white;
    border-radius: 12px;
    padding: 1.5rem;
    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    display: flex;
    align-items: center;
    gap: 1rem;
  }
  
  .stat-icon {
    width: 50px;
    height: 50px;
    background: #EADDF0;
    color: var(--primary);
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.2rem;
  }
  
  .stat-content h3 {
    font-size: 1.8rem;
    font-weight: 900;
    margin: 0;
    color: var(--primary);
  }
  
  .stat-content p {
    font-size: 0.9rem;
    color: #718096;
    margin: 0.25rem 0 0;
  }
  
  .activity-list {
    background: white;
    border-radius: 12px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    overflow: hidden;
  }
  
  .activity-item {
    display: flex;
    align-items: flex-start;
    padding: 1.5rem;
    border-bottom: 1px solid #e2e8f0;
    transition: background-color 0.2s ease;
  }
  
  .activity-item:hover {
    background: #f7fafc;
  }
  
  .activity-item:last-child {
    border-bottom: none;
  }
  
  .activity-avatar {
    width: 40px;
    height: 40px;
    background: var(--primary);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-size: 1rem;
    flex-shrink: 0;
    margin-right: 1rem;
  }
  
  .activity-content {
    flex: 1;
  }
  
  .activity-header {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-bottom: 0.5rem;
    flex-wrap: wrap;
  }
  
  .user-name {
    font-weight: 600;
    color: var(--primary);
  }
  
  .user-role {
    padding: 0.2rem 0.5rem;
    border-radius: 12px;
    font-size: 0.75rem;
    font-weight: 500;
    text-transform: uppercase;
  }
  
  .user-role.owner {
    background: #fed7d7;
    color: #c53030;
  }
  
  .user-role.staff {
    background: #bee3f8;
    color: #2b6cb0;
  }
  
  .user-role.pet_owner {
    background: #c6f6d5;
    color: #276749;
  }
  
  .action {
    color: #4a5568;
    font-weight: 500;
  }
  
  .target {
    color: var(--primary);
    font-weight: 500;
  }
  
  .activity-details {
    color: #4a5568;
    font-size: 0.9rem;
    line-height: 1.5;
    margin-bottom: 0.5rem;
  }
  
  .activity-meta {
  display: flex;
  gap: 1rem;
  font-size: 0.8rem;
  color: #718096;
  flex-wrap: wrap; /* ADD THIS */
}

.activity-meta span {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  flex-shrink: 0; /* ADD THIS - prevents items from shrinking */
}
  
  .target-type {
  background: #edf2f7;
  padding: 0.2rem 0.5rem;
  border-radius: 6px;
  white-space: nowrap;
}
  
  .activity-actions {
    display: flex;
    gap: 0.5rem;
  }
  
  .view-btn {
    background: #e2e8f0;
    color: #4a5568;
    border: none;
    padding: 0.5rem;
    border-radius: 6px;
    cursor: pointer;
    transition: background-color 0.3s ease;
  }
  
  .view-btn:hover {
    background: #cbd5e0;
  }
  
  .empty-state {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 400px;
    padding: 3rem 2rem;
  }
  
  .empty-state-content {
    text-align: center;
    max-width: 450px;
  }
  
  .empty-icon {
    width: 120px;
    height: 120px;
    filter: grayscale(20%);
    margin-bottom: 1rem;
  }
  
  .empty-state-content .title {
    font-size: 1.5rem;
    color: var(--primary);
    margin-bottom: 0.5rem;
    font-weight: 600;
  }
  
  .empty-state-content .subtitle {
    color: #636e72;
    margin-bottom: 2rem;
    line-height: 1.5;
  }
  
  .primary-btn {
    background: var(--primary);
    color: white;
    border: none;
    padding: 0.75rem 1.5rem;
    border-radius: 8px;
    cursor: pointer;
    font-weight: 500;
    transition: background-color 0.3s ease;
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
  }
  
  .primary-btn:hover {
    background: var(--primary-hover);
  }
  
  .loading-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 200px;
    color: #718096;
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
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
  
  .pagination {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 0.5rem;
    margin-top: 2rem;
  }
  
  .page-btn, .page-number {
    padding: 0.5rem 0.75rem;
    border: 1px solid #cbd5e0;
    background: white;
    color: #4a5568;
    border-radius: 6px;
    cursor: pointer;
    transition: all 0.3s ease;
  }
  
  .page-btn:hover, .page-number:hover {
    background: #f7fafc;
  }
  
  .page-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  
  .page-number.active {
    background: var(--primary);
    color: white;
    border-color: var(--primary);
  }
  
  .page-numbers {
    display: flex;
    gap: 0.25rem;
  }
  
  .modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 1200;
  }
  
  .modal-content {
    background: white;
    border-radius: 12px;
    width: 100%;
    max-width: 600px;
    max-height: 90vh;
    overflow-y: auto;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  }
  
  .filter-modal {
    max-width: 700px;
  }
  
  .details-modal {
    max-width: 800px;
  }
  
  .modal-header {
    padding: 1.5rem;
    border-bottom: 1px solid #e2e8f0;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  
  .modal-header h3 {
    margin: 0;
    font-size: 1.25rem;
    color: var(--primary);
  }
  
  .close-btn {
    background: none;
    border: none;
    font-size: 1.25rem;
    cursor: pointer;
    color: #718096;
    padding: 0.25rem;
  }
  
  .close-btn:hover {
    color: #2d3748;
  }
  
  .modal-body {
    padding: 1.5rem;
  }
  
  .filter-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 1rem;
  }
  
  .detail-grid {
    display: grid;
    gap: 1rem;
  }
  
  .form-group {
    display: flex;
    flex-direction: column;
  }
  
  .form-group label {
    margin-bottom: 0.5rem;
    font-weight: 500;
    color: #4a5568;
  }
  .form-group select {
  appearance: none;
  -webkit-appearance: none;
  -moz-appearance: none;
  padding-right: 2.5rem;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%234a5568' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 0.75rem center;
  background-size: 16px;
}
  .form-group input,
  .form-group select {
    padding: 0.75rem;
    border: 1px solid #cbd5e0;
    border-radius: 6px;
    font-size: 1rem;
    transition: border-color 0.3s ease;
  }
  
  .form-group input:focus,
  .form-group select:focus {
    border-color: var(--primary);
    outline: none;
    box-shadow: 0 0 0 3px rgba(107, 70, 193, 0.1);
  }
  
  .detail-item {
    border-bottom: 1px solid #e2e8f0;
    padding-bottom: 0.75rem;
  }
  
  .detail-item:last-child {
    border-bottom: none;
  }
  
  .detail-item label {
    display: block;
    font-weight: 600;
    color: #4a5568;
    margin-bottom: 0.5rem;
    font-size: 0.9rem;
  }
  
  .detail-value {
    color: #2d3748;
    line-height: 1.5;
  }
  
  .detail-value .user-name {
    font-weight: 600;
    margin-right: 0.5rem;
  }
  
  .detail-value .target-type {
    color: #718096;
    font-size: 0.9rem;
    margin-left: 0.5rem;
  }
  
  .detail-value.user-agent {
    font-size: 0.8rem;
    color: #718096;
    word-break: break-all;
  }
  
  .modal-footer {
    padding: 1.5rem;
    border-top: 1px solid #e2e8f0;
    display: flex;
    justify-content: flex-end;
    gap: 1rem;
  }
  
  .clear-btn {
    background: #fed7d7;
    color: #c53030;
    border: none;
    padding: 0.75rem 1.5rem;
    border-radius: 6px;
    cursor: pointer;
    font-weight: 500;
    transition: background-color 0.3s ease;
  }
  
  .clear-btn:hover {
    background: #feb2b2;
  }
  
  .cancel-btn {
    background: #e2e8f0;
    color: #4a5568;
    border: none;
    padding: 0.75rem 1.5rem;
    border-radius: 6px;
    cursor: pointer;
    font-weight: 500;
    transition: background-color 0.3s ease;
  }
  
  .cancel-btn:hover {
    background: #cbd5e0;
  }
  
  .confirm-btn {
    background: var(--primary);
    color: white;
    border: none;
    padding: 0.75rem 1.5rem;
    border-radius: 6px;
    cursor: pointer;
    font-weight: 500;
    transition: background-color 0.3s ease;
  }
  
  .confirm-btn:hover {
    background: var(--primary-hover);
  }
  /* ===== RESPONSIVE BREAKPOINTS ===== */

/* Large Desktop (1200px+) */
@media (min-width: 1200px) {
  .main-content {
    padding: 3rem;
    padding-top: 110px;
  }
}
/* Desktop (992px - 1199px) */
@media (min-width: 992px) and (max-width: 1199px) {
  .main-content {
    padding: 2.5rem;
    padding-top: 100px;
  }
}
/* Tablet Landscape (768px - 991px) */
@media (min-width: 768px) and (max-width: 991px) {
  .content-wrapper {
    margin-left: 0;
  }
  
  .main-content {
    padding: 2rem;
    padding-top: 100px;
  }
  
  .activity-log-header {
    flex-direction: column;
    gap: 1rem;
  }
  
  .header-actions {
    flex-direction: row;
    gap: 0.75rem;
    width: 100%;
  }
  
  .search-container {
    flex: 2;
    min-width: 200px;
  }
  
  .filter-btn, .export-btn {
    width: auto;
    min-width: 110px;
    flex-shrink: 0;
  }
  
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

/* Tablet Portrait (576px - 767px) */
@media (min-width: 576px) and (max-width: 767px) {
  .content-wrapper {
    margin-left: 0;
  }
  
  .main-content {
    padding: 1.5rem;
    padding-top: 90px;
  }
  
  .activity-log-header {
    flex-direction: column;
    gap: 1rem;
  }
  
  .header-actions {
    flex-direction: row;
    gap: 0.75rem;
    width: 100%;
  }
  
  .search-container {
    flex: 2;
    min-width: 180px;
  }
  
  .filter-btn, .export-btn {
    width: auto;
    min-width: 100px;
    flex-shrink: 0;
    padding: 0.6rem 0.8rem;
  }
  
  .filter-btn span:not(.filter-badge),
  .export-btn span {
    display: none;
  }
  
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 1rem;
  }
  
  .activity-item {
    flex-direction: column;
    gap: 1rem;
    padding: 1.25rem;
  }
  
  .activity-header {
    flex-wrap: wrap;
  }
}

/* Mobile (320px - 575px) */
@media (max-width: 575px) {
  .content-wrapper {
    margin-left: 0;
  }
  
  .main-content {
    padding: 1rem;
    padding-top: 80px;
  }
  
  .activity-log-header {
    flex-direction: column;
    gap: 1rem;
    margin-bottom: 1.5rem;
  }
  
  .activity-log-header h1 {
    font-size: 1.3rem;
  }
  
  .header-actions {
    flex-direction: column;
    width: 100%;
    gap: 0.75rem;
  }
  
  .search-container {
    width: 100%;
    min-width: unset;
  }
  
  /* Button group on mobile only */
  .button-group {
    display: flex;
    gap: 0.75rem;
    width: 100%;
  }
  
  .button-group .filter-btn,
  .button-group .export-btn {
    flex: 1;
    justify-content: center;
  }
  .stats-grid {
    grid-template-columns: 1fr;
    gap: 1rem;
  }
  
  .stat-card {
    padding: 1.25rem;
  }
  
  .activity-item {
    flex-direction: column;
    gap: 1rem;
    padding: 1rem;
  }
  
  .activity-avatar {
    align-self: flex-start;
  }
  
  .activity-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }
  
  .activity-meta {
    flex-direction: column;
    gap: 0.5rem;
    align-items: flex-start; /* ADD THIS */
  }
  
  .activity-meta span {
    width: auto; /* ADD THIS */
    flex-shrink: 0; /* ADD THIS */
  }
  
  .target-type {
    display: inline-flex; /* ADD THIS */
    width: auto; /* ADD THIS */
  }
  
  .activity-actions {
    width: 100%;
  }
  
  .view-btn {
    width: 100%;
    justify-content: center;
  }
  
  .filter-grid {
    grid-template-columns: 1fr;
  }
  
  .modal-content {
    margin: 1rem;
    max-width: calc(100% - 2rem);
  }
  
  .modal-header,
  .modal-body,
  .modal-footer {
    padding: 1rem;
  }
  
  .form-group input,
  .form-group select {
    padding: 1rem;
    font-size: 16px; /* Prevent zoom on iOS */
  }
  
  .empty-state {
    min-height: 400px;
    padding: 1.5rem 1rem;
  }
  
  .empty-icon {
    width: 120px;
    height: 120px;
  }
}

/* Extra Small Mobile (max-width: 320px) */
@media (max-width: 320px) {
  .main-content {
    padding: 0.75rem;
    padding-top: 80px;
  }
  
  .activity-log-header h1 {
    font-size: 1.2rem;
  }
  
  .stat-card {
    padding: 1rem;
  }
  
  .stat-content h3 {
    font-size: 1.5rem;
  }
  
  .activity-item {
    padding: 0.75rem;
  }
  
  .empty-state {
    min-height: 350px;
    padding: 1rem 0.5rem;
  }
  
  .empty-icon {
    width: 100px;
    height: 100px;
  }
}

/* Touch device optimizations */
@media (hover: none) and (pointer: coarse) {
  .filter-btn,
  .export-btn,
  .view-btn,
  .page-btn,
  .primary-btn,
  .cancel-btn,
  .confirm-btn {
    min-height: 44px;
  }
  
  .search-input {
    min-height: 44px;
    font-size: 16px;
  }
}

/* Landscape orientation on mobile */
@media (max-width: 767px) and (orientation: landscape) {
  .main-content {
    padding-top: 70px;
  }
  
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
  @media (max-width: 900px) {
    .content-wrapper {
    margin-left: 0;
  }
  
  .main-content {
    margin-left: 0;
    width: 100%;
    padding-top: 80px;
  }
  
    .activity-log-header {
      flex-direction: column;
      gap: 1rem;
    }
  
    .header-actions {
      flex-direction: column;
      width: 100%;
      gap: 0.75rem;
    }
  
    .search-container {
      min-width: unset;
      width: 100%;
    }
  
    .stats-grid {
      grid-template-columns: repeat(2, 1fr);
      gap: 1rem;
    }
  
    .activity-item {
      flex-direction: column;
      gap: 1rem;
    }
  
    .activity-avatar {
      align-self: flex-start;
    }
  
    .filter-grid {
      grid-template-columns: 1fr;
    }
  
    .modal-content {
      margin: 1rem;
      max-width: calc(100% - 2rem);
    }
  }
  
  @media (max-width: 480px) {
    .main-content {
      padding: 1rem;
      padding-top: 4rem;
    }
  
    .stats-grid {
      grid-template-columns: 1fr;
    }
  
    .activity-meta {
      flex-direction: column;
      gap: 0.5rem;
    }
  
    .modal-body {
      padding: 1rem;
    }
  }
  </style>