<template>
  <div class="grooming-services-layout">
    <StaffSidebar />
    <div class="content-wrapper">
      <StaffNavbar />
      <div class="main-content">
        <div class="services-header">
          <h1>Grooming Services</h1>
          <div class="header-controls">
            <!-- Desktop: All controls in a row -->
            <div class="search-container desktop-only">
              <i class="fas fa-search search-icon-left"></i>
              <input type="text" v-model="searchQuery" placeholder="Search services..." class="search-input">
            </div>
            <div class="category-container desktop-only">
              <select v-model="selectedCategory" class="category-select">
                <option value="">All Categories</option>
                <option v-for="category in uniqueCategories" :key="category" :value="category">
                  {{ category }}
                </option>
              </select>
            </div>
            <div class="status-filter-container desktop-only">
              <select v-model="selectedStatus" class="status-select">
                <option value="">All Status</option>
                <option value="available">Available</option>
                <option value="unavailable">Unavailable</option>
              </select>
            </div>

            <!-- Mobile: Search and Category side by side, filters below -->
            <div class="search-category-row mobile-only">
              <div class="search-container">
                <i class="fas fa-search search-icon-left"></i>
                <input type="text" v-model="searchQuery" placeholder="Search services..." class="search-input">
              </div>
              <div class="category-container">
                <select v-model="selectedCategory" class="category-select">
                  <option value="">All Categories</option>
                  <option v-for="category in uniqueCategories" :key="category" :value="category">
                    {{ category }}
                  </option>
                </select>
              </div>
            </div>
            <div class="status-filter-container mobile-only">
              <select v-model="selectedStatus" class="status-select">
                <option value="">All Status</option>
                <option value="available">Available</option>
                <option value="unavailable">Unavailable</option>
              </select>
            </div>
          </div>
        </div>

        <!-- Service Statistics (Staff Dashboard) -->
        <div class="stats-row" v-if="stats">
          <div class="stat-card total">
            <div class="stat-icon">
              <i class="fas fa-list"></i>
            </div>
            <div class="stat-content">
              <div class="stat-number">{{ stats.total }}</div>
              <div class="stat-label">Total Services</div>
            </div>
          </div>
          <div class="stat-card available">
            <div class="stat-icon">
              <i class="fas fa-check-circle"></i>
            </div>
            <div class="stat-content">
              <div class="stat-number">{{ stats.available }}</div>
              <div class="stat-label">Available</div>
            </div>
          </div>
          <div class="stat-card unavailable">
            <div class="stat-icon">
              <i class="fas fa-times-circle"></i>
            </div>
            <div class="stat-content">
              <div class="stat-number">{{ stats.unavailable }}</div>
              <div class="stat-label">Unavailable</div>
            </div>
          </div>
          <div class="stat-card categories">
            <div class="stat-icon">
              <i class="fas fa-tags"></i>
            </div>
            <div class="stat-content">
              <div class="stat-number">{{ stats.categories.length }}</div>
              <div class="stat-label">Categories</div>
            </div>
          </div>
        </div>

        <div class="services-grid" v-if="filteredServices.length > 0">
          <div v-for="service in paginatedServices" :key="service.id" class="service-card">
            <div class="card-image">
              <img :src="getImageUrl(service.image_url)" alt="Service image">
              <div class="status-badge" :class="service.status">
                {{ service.status === 'available' ? 'Available' : 'Unavailable' }}
              </div>
            </div>
            <div class="card-body">
              <h3>{{ service.name }}</h3>
              <p class="description">{{ service.description }}</p>
              <div class="price-range">₱{{ service.price_xs }} ~ ₱{{ service.price_xxl }}</div>
              <div class="duration"><i class="fas fa-clock"></i> {{ service.time_description }}</div>
              <div class="category-tag">
                <i class="fas fa-tag"></i> {{ service.category }}
              </div>
            </div>
            <div class="card-actions">
              <button @click="viewServiceDetails(service)" class="view-btn">
                <i class="fas fa-eye"></i> View Details
              </button>
              <button @click="toggleServiceStatus(service)" class="status-btn"
                :class="service.status === 'available' ? 'make-unavailable' : 'make-available'"
                :disabled="updatingService === service.id">
                <i class="fas fa-spinner fa-spin" v-if="updatingService === service.id"></i>
                <i :class="service.status === 'available' ? 'fas fa-times' : 'fas fa-check'" v-else></i>
                {{ service.status === 'available' ? 'Make Unavailable' : 'Make Available' }}
              </button>
            </div>
          </div>
        </div>

        <!-- Pagination -->
        <div class="pagination-wrapper" v-if="filteredServices.length > itemsPerPage">
          <Pagination :total-items="filteredServices.length" :items-per-page="itemsPerPage" :current-page="currentPage"
            @page-changed="handlePageChange" />
        </div>

        <!-- Show when search returns no results -->
        <div v-if="filteredServices.length === 0" class="empty-search-state">
          <div class="empty-state-content">
            <img src="/search-empty.png" alt="No results" class="empty-icon" />
            <h2 class="title">No matching services found</h2>
            <p class="subtitle">
              Try adjusting your search filters or contact management to add new services.
            </p>
            <button @click="clearSearch" class="primary-btn">
              Clear Filters
            </button>
          </div>
        </div>

        <!-- Service Details Modal -->
        <ServiceDetailsModal v-if="showDetailsModal" :service="selectedService" @close="closeDetailsModal" />
      </div>
    </div>
  </div>
</template>
  
<script>
import StaffSidebar from '@/components/staff/StaffSidebar.vue';
import StaffNavbar from '@/components/staff/StaffNavbar.vue';
import ServiceDetailsModal from '@/components/staff/GroomingServicesDetailsModal.vue';
import Pagination from '@/components/Pagination.vue';
import axios from 'axios';
import Swal from 'sweetalert2';

export default {
  name: 'StaffGroomingServices',
  components: { StaffSidebar, StaffNavbar, ServiceDetailsModal, Pagination },
  data() {
    return {
      services: [],
      stats: null,
      searchQuery: '',
      selectedCategory: '',
      selectedStatus: '',
      currentPage: 1,
      itemsPerPage: 8,
      showDetailsModal: false,
      selectedService: null,
      updatingService: null // Track which service is being updated
    };
  },
  computed: {
    uniqueCategories() {
      const categories = this.services.map(service => service.category);
      return [...new Set(categories)].filter(Boolean);
    },
    filteredServices() {
      let filtered = this.services;

      // Search filter
      if (this.searchQuery) {
        filtered = filtered.filter(service =>
          service.name.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
          service.description.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
          service.category.toLowerCase().includes(this.searchQuery.toLowerCase())
        );
      }

      // Category filter
      if (this.selectedCategory) {
        filtered = filtered.filter(service =>
          service.category === this.selectedCategory
        );
      }

      // Status filter
      if (this.selectedStatus) {
        filtered = filtered.filter(service =>
          service.status === this.selectedStatus
        );
      }

      return filtered;
    },
    paginatedServices() {
      const start = (this.currentPage - 1) * this.itemsPerPage;
      const end = start + this.itemsPerPage;
      return this.filteredServices.slice(start, end);
    }
  },
  async created() {
    await this.fetchServices();
    await this.fetchStats();
  },
  methods: {
    handlePageChange(page) {
      this.currentPage = page;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    getImageUrl(imagePath) {
      if (!imagePath) return '/default-service.jpg';
      return imagePath.startsWith('http') ? imagePath : `http://localhost:3000${imagePath}`;
    },
    async fetchServices() {
      try {
        const token = localStorage.getItem('authToken');
        const res = await axios.get('http://localhost:3000/api/staff/grooming-services', {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (res.data.success) {
          this.services = res.data.data;
          this.currentPage = 1; // Reset to first page when services change
        }
      } catch (error) {
        console.error("Fetch services error:", error);
        this.handleApiError(error, 'Failed to fetch services');
      }
    },
    async fetchStats() {
      try {
        const token = localStorage.getItem('authToken');
        const res = await axios.get('http://localhost:3000/api/staff/grooming-services/stats', {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (res.data.success) {
          this.stats = res.data.data;
        }
      } catch (error) {
        console.error("Fetch stats error:", error);
        // Don't show error for stats, it's not critical
      }
    },
    viewServiceDetails(service) {
      this.selectedService = service;
      this.showDetailsModal = true;
    },
    closeDetailsModal() {
      this.showDetailsModal = false;
      this.selectedService = null;
    },
    async toggleServiceStatus(service) {
      const newStatus = service.status === 'available' ? 'unavailable' : 'available';

      // Confirm the action
      const result = await Swal.fire({
        title: `Make service ${newStatus}?`,
        text: `Are you sure you want to make "${service.name}" ${newStatus}?`,
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: newStatus === 'available' ? '#28a745' : '#dc3545',
        cancelButtonColor: 'var(--primary)',
        confirmButtonText: `Yes, make ${newStatus}`,
        cancelButtonText: 'Cancel'
      });

      if (!result.isConfirmed) return;

      this.updatingService = service.id;

      try {
        const token = localStorage.getItem('authToken');
        const response = await axios.patch(
          `http://localhost:3000/api/staff/grooming-services/${service.id}/status`,
          { status: newStatus },
          { headers: { Authorization: `Bearer ${token}` } }
        );

        if (response.data.success) {
          // Update local service status
          const serviceIndex = this.services.findIndex(s => s.id === service.id);
          if (serviceIndex !== -1) {
            this.services[serviceIndex].status = newStatus;
          }

          // Refresh stats
          await this.fetchStats();

          // Show success message
          Swal.fire({
            toast: true,
            position: 'top-end',
            title: `Service is now ${newStatus}!`,
            showConfirmButton: false,
            timer: 3000,
            timerProgressBar: true,
            didOpen: (toast) => {
              toast.style.background = '#28a745'
              toast.style.color = '#fff'
            },
          });
        }
      } catch (error) {
        console.error("Status update error:", error);
        this.handleApiError(error, 'Failed to update service status');
      } finally {
        this.updatingService = null;
      }
    },
    clearSearch() {
      this.searchQuery = '';
      this.selectedCategory = '';
      this.selectedStatus = '';
      this.currentPage = 1;
    },
    handleApiError(error, defaultMessage) {
      let errorMessage = defaultMessage;

      if (error.response?.status === 401) {
        this.$router.push('/staff/login');
        return;
      }

      if (error.response?.status === 403) {
        errorMessage = 'Access denied. Staff permissions required.';
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }

      Swal.fire({
        toast: true,
        position: 'top-end',
        title: errorMessage,
        showConfirmButton: false,
        timer: 4000,
        timerProgressBar: true,
        didOpen: (toast) => {
          toast.style.background = '#dc3545'
          toast.style.color = '#fff'
        },
      });
    }
  }
};
</script>
  
<style scoped>
@import "@/assets/css/staff/views/grooming-services.css";
</style>