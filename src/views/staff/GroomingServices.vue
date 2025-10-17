// src\views\staff\GroomingServices.vue
<template>
    <div class="grooming-services-layout">
      <StaffSidebar/>
      <div class="content-wrapper">
            <StaffNavbar />
      <div class="main-content">
        <div class="services-header">
          <h1>Grooming Services</h1>
          <div class="header-controls">
            <!-- Desktop: All controls in a row -->
            <div class="search-container desktop-only">
              <i class="fas fa-search search-icon-left"></i>
              <input 
                type="text" 
                v-model="searchQuery" 
                placeholder="Search services..." 
                class="search-input"
              >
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
                <input 
                  type="text" 
                  v-model="searchQuery" 
                  placeholder="Search services..." 
                  class="search-input"
                >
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
              <button 
                @click="toggleServiceStatus(service)" 
                class="status-btn"
                :class="service.status === 'available' ? 'make-unavailable' : 'make-available'"
                :disabled="updatingService === service.id"
              >
                <i class="fas fa-spinner fa-spin" v-if="updatingService === service.id"></i>
                <i :class="service.status === 'available' ? 'fas fa-times' : 'fas fa-check'" v-else></i>
                {{ service.status === 'available' ? 'Make Unavailable' : 'Make Available' }}
              </button>
            </div>
          </div>
        </div>
  
        <!-- Pagination -->
        <div class="pagination-wrapper" v-if="filteredServices.length > itemsPerPage">
          <Pagination 
            :total-items="filteredServices.length"
            :items-per-page="itemsPerPage"
            :current-page="currentPage"
            @page-changed="handlePageChange"
          />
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
        <ServiceDetailsModal 
          v-if="showDetailsModal"
          :service="selectedService"
          @close="closeDetailsModal"
        />
      </div>
    </div>  </div>
  </template>
  
  <script>
  import StaffSidebar from '@/components/staff/StaffSidebar.vue';
  import StaffNavbar from '../../components/staff/StaffNavbar.vue';
  import ServiceDetailsModal from '@/components/staff/ServiceDetailsModal.vue';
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
          cancelButtonColor: '#6c757d',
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
  .grooming-services-layout {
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
  
  .services-header {
    display: flex;
    justify-content: space-between;
    margin-bottom: 2rem;
  }
  
  .services-header h1 {
    font-size: 1.6rem;
    color: var(--primary);
    margin: 0;
  }
  
  .header-controls {
    display: flex;
    align-items: center;
    gap: 1rem;
  }
  
  .search-container {
    position: relative;
  }
  
  .search-input {
    padding: 0.6rem 1rem 0.6rem 2.5rem;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    font-size: 0.9rem;
    width: 250px;
    height: 45px;
    box-sizing: border-box;
    transition: border-color 0.3s ease, box-shadow 0.3s ease;
  }
  
  .search-input:focus {
    outline: none;
    border-color: var(--primary);
    box-shadow: 0 0 0 3px rgba(107, 70, 193, 0.1);
  }
  
  .search-icon-left {
    position: absolute;
    left: 0.8rem;
    top: 50%;
    transform: translateY(-50%);
    color: #64748b;
    pointer-events: none;
  }
  
  .category-container, .status-filter-container {
    position: relative;
  }
  
  .category-select, .status-select {
    padding: 0.6rem 2rem 0.6rem 1rem;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    font-size: 0.9rem;
    background: white url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e") no-repeat right 0.75rem center/16px 16px;
    -webkit-appearance: none;
    -moz-appearance: none;
    appearance: none;
    cursor: pointer;
    height: 45px;
    min-width: 140px;
    box-sizing: border-box;
    transition: border-color 0.3s ease, box-shadow 0.3s ease;
  }
  
  .category-select:focus, .status-select:focus {
    outline: none;
    border-color: var(--primary);
    box-shadow: 0 0 0 3px rgba(107, 70, 193, 0.1);
  }
  
  .category-select:hover, .status-select:hover, .search-input:hover  {
  border-color: var(--primary-hover);
}

  /* Stats Row */
  .stats-row {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 1.5rem;
    margin-bottom: 2rem;
  }
  
  .stat-card {
    background: white;
    border-radius: 12px;
    padding: 1.5rem;
    display: flex;
    align-items: center;
    gap: 1rem;
    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    transition: transform 0.2s ease;
  }
  
  .stat-card:hover {
    transform: translateY(-2px);
  }
  
  .stat-icon {
    width: 50px;
    height: 50px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.25rem;
  }
  
  .stat-card.total .stat-icon {
    background: #e3f2fd;
    color: #1976d2;
  }
  
  .stat-card.available .stat-icon {
    background: #e8f5e8;
    color: #2e7d32;
  }
  
  .stat-card.unavailable .stat-icon {
    background: #ffebee;
    color: #c62828;
  }
  
  .stat-card.categories .stat-icon {
    background: #f3e5f5;
    color: #7b1fa2;
  }
  
  .stat-number {
    font-size: 1.75rem;
    font-weight: 700;
    color: var(--primary);
    line-height: 1;
  }
  
  .stat-label {
    font-size: 0.875rem;
    color: #64748b;
    margin-top: 0.25rem;
  }
  
  .services-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 2rem;
    flex: 1;
    align-content: start;
  }
  
  .service-card {
    background: white;
    border-radius: 12px;
    overflow: hidden;
    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    transition: transform 0.3s ease, box-shadow 0.3s ease;
    height: fit-content;
    position: relative;
  }
  
  .service-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 16px rgba(0,0,0,0.15);
  }
  
  .card-image {
    height: 160px;
    overflow: hidden;
    position: relative;
  }
  
  .card-image img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.3s;
  }
  
  .service-card:hover .card-image img {
    transform: scale(1.05);
  }
  
  .status-badge {
    position: absolute;
    top: 10px;
    right: 10px;
    padding: 0.25rem 0.75rem;
    border-radius: 15px;
    font-size: 0.75rem;
    font-weight: 500;
    text-transform: capitalize;
  }
  
  .status-badge.available {
    background: #d4edda;
    color: #155724;
  }
  
  .status-badge.unavailable {
    background: #f8d7da;
    color: #721c24;
  }
  
  .card-body {
    padding: 1rem;
  }
  
  .card-body h3 {
    margin: 0 0 0.5rem 0;
    color: var(--primary);
    font-size: 1.1rem;
  }
  
  .description {
    color: #636e72;
    font-size: 0.9rem;
    margin-bottom: 1rem;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  
  .price-range {
    font-weight: 600;
    color: var(--primary);
    margin-bottom: 0.5rem;
  }
  
  .duration {
    font-size: 0.8rem;
    color: #636e72;
    margin-bottom: 0.5rem;
  }
  
  .category-tag {
    font-size: 0.8rem;
    color: #7b1fa2;
    background: #f3e5f5;
    padding: 0.25rem 0.7rem;
    border-radius: 50px;
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
  }
  
  .card-actions {
    padding: 0.8rem;
    display: flex;
    gap: 0.5rem;
    border-top: 1px solid #eee;
  }
  
  .view-btn, .status-btn {
    flex: 1;
    padding: 0.5rem;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    font-weight: 500;
    transition: all 0.3s ease;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.25rem;
    font-size: 0.8rem;
  }
  
  .view-btn {
    background: #e3f2fd;
    color: #1976d2;
  }
  
  .view-btn:hover {
    background: #bbdefb;
    transform: translateY(-1px);
  }
  
  .status-btn.make-available {
    background: #e8f5e8;
    color: #2e7d32;
  }
  
  .status-btn.make-available:hover {
    background: #c8e6c9;
    transform: translateY(-1px);
  }
  
  .status-btn.make-unavailable {
    background: #ffebee;
    color: #c62828;
  }
  
  .status-btn.make-unavailable:hover {
    background: #ffcdd2;
    transform: translateY(-1px);
  }
  
  .status-btn:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
  }
  
  /* Empty State Styles */
  .empty-search-state {
    flex: 1;
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 500px;
    padding: 3rem 2rem;
  }
  
  .empty-state-content {
    text-align: center;
    max-width: 450px;
  }
  
  .empty-icon {
    width: 140px;
    height: 140px;
    margin: 0 auto 2rem;
    filter: grayscale(20%);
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
  }
  
  .primary-btn:hover {
    background: var(--primary-hover);
  }
  
  .pagination-wrapper {
    width: 100%;
    display: flex;
    justify-content: flex-end;
    padding-top: 1rem;
  }
  
  /* Desktop/Mobile visibility classes */
  .desktop-only {
    display: flex;
  }
  
  .mobile-only {
    display: none;
  }
  
  /* MOBILE RESPONSIVE STYLES */
  @media (max-width: 900px) {
    .desktop-only {
      display: none;
    }
  
    .mobile-only {
      display: flex;
    }
  
    .content-wrapper {
        margin-left: 0;
        width: 100%;
    }
    
    .main-content {
        padding: 1rem;
        padding-top: 90px;
    }
    
    .services-header {
      flex-direction: column;
      gap: 1rem;
      align-items: center;
    }
  
    .services-header h1 {
      text-align: center;
      width: 100%;
    }
  
    .header-controls {
      flex-direction: column;
      gap: 0.5rem;
      width: 100%;
    }
  
    .search-category-row {
      display: flex;
      gap: 0.5rem;
      width: 100%;
    }
  
    .search-container, .category-container {
      flex: 1;
    }
  
    .search-input, .category-select {
      width: 100%;
      min-width: auto;
    }
  
    .status-filter-container {
      width: 100%;
    }
  
    .status-select {
      width: 100%;
      min-width: auto;
    }
  
    .stats-row {
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 1rem;
    }
  
    .stat-card {
      padding: 1rem;
    }
  
    .stat-icon {
      width: 40px;
      height: 40px;
      font-size: 1rem;
    }
  
    .stat-number {
      font-size: 1.5rem;
    }
  
    .services-grid {
      grid-template-columns: 1fr;
      gap: 1.5rem;
    }
  }
  
  @media (max-width: 480px) {
    .main-content {
      padding: 1rem;
      padding-top: 4rem;
    }
    
    .services-header h1 {
      font-size: 1.4rem;
    }
    
    .services-grid {
      gap: 1rem;
    }
  
    .stats-row {
      grid-template-columns: 1fr 1fr;
    }
  }
  </style>