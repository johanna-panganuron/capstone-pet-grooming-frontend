<template>
  <div class="grooming-services-layout">
    <OwnerSidebar />
     <div class="content-wrapper">
       <OwnerNavbar />
    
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
          <button class="add-service-btn desktop-only" @click="showAddModal = true">
            <i class="fas fa-plus"></i> Add Service
          </button>

          <!-- Mobile: Search and Category side by side, button below -->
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

<!-- Status filter and Add Service button side by side -->
<div class="status-button-row mobile-only">
  <div class="status-filter-container">
    <select v-model="selectedStatus" class="status-select">
      <option value="">All Status</option>
      <option value="available">Available</option>
      <option value="unavailable">Unavailable</option>
    </select>
  </div>
  <button class="add-service-btn" @click="showAddModal = true">
    <i class="fas fa-plus"></i> Add Service
  </button>
</div>
</div>
      </div>

     <!-- Service Statistics (Owner Dashboard) -->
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
            <button @click="editService(service)" class="edit-btn">
              <i class="fas fa-edit"></i> Edit
            </button>
            <button @click="confirmDelete(service.id)" class="delete-btn">
              <i class="fas fa-trash-alt"></i> Delete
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
            Try adjusting your search or add a new service.
          </p>
          <button @click="clearSearch" class="primary-btn">
            Clear Search
          </button>
        </div>
      </div>

      <AddServiceModal 
        v-if="showAddModal"
        :editingService="editingService"
        @close="handleModalClose"
        @service-created="handleServiceCreated"
        @service-updated="handleServiceUpdated"
      />
    </div>
  </div> </div>
</template>

<script>
import OwnerSidebar from '@/components/owner/OwnerSidebar.vue';
import OwnerNavbar from '@/components/owner/OwnerNavbar.vue';
import AddServiceModal from '@/components/owner/AddServiceModal.vue';
import Pagination from '@/components/Pagination.vue';
import axios from 'axios';
import Swal from 'sweetalert2';

export default {
  components: { OwnerSidebar, OwnerNavbar, AddServiceModal, Pagination },
  data() {
    return {
      services: [],
      stats: null,
      showAddModal: false,
      editingService: null,
      searchQuery: '',
      isMobileSidebarOpen: false,
      selectedStatus: '',
      selectedCategory: '',
      currentPage: 1,
      itemsPerPage: 8
    };
  },
  computed: {
    uniqueCategories() {
    const categories = this.services.map(service => service.category);
    return [...new Set(categories)].filter(Boolean);
  },
  filteredServices() {
    let filtered = this.services;
    
    if (this.searchQuery) {
      filtered = filtered.filter(service =>
        service.name.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        service.description.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        service.category.toLowerCase().includes(this.searchQuery.toLowerCase())
      );
    }
    
    if (this.selectedCategory) {
      filtered = filtered.filter(service => 
        service.category === this.selectedCategory
      );
    }
    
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
    async fetchStats() {
  try {
    const token = localStorage.getItem('authToken');
    const res = await axios.get('http://localhost:3000/api/owner/services/stats', {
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
    async fetchServices() {
      try {
        const token = localStorage.getItem('authToken');
        const res = await axios.get('http://localhost:3000/api/owner/services', {
          headers: { Authorization: `Bearer ${token}` }
        });
        this.services = res.data.data;
        this.currentPage = 1; // Reset to first page when services change
      } catch (error) {
        console.error("Fetch error:", error);
        if (error.response?.status === 401) this.$router.push('/login');
      }
    },
    editService(service) {
      this.editingService = { ...service };
      this.showAddModal = true;
    },
    async confirmDelete(id) {
      const result = await Swal.fire({
        title: 'Are you sure?',
        text: 'You won\'t be able to revert this!',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: 'var(--primary)',
        confirmButtonText: 'Yes, delete it!',
        cancelButtonText: 'Cancel'
      });

      if (result.isConfirmed) {
        try {
          const token = localStorage.getItem('authToken');
          await axios.delete(`http://localhost:3000/api/owner/services/${id}`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          
          Swal.fire({
            toast: true,
            position: 'top-end',
            title: 'Service deleted successfully!',
            showConfirmButton: false,
            timer: 3000,
            timerProgressBar: true,
            didOpen: (toast) => {
              toast.style.background = '#28a745'
              toast.style.color = '#fff'
            },
          });
          
          this.fetchServices();
          this.fetchStats();
        } catch (error) {
          console.error("Delete error:", error);
          
          Swal.fire({
            toast: true,
            position: 'top-end',
            title: 'Error deleting service!',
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
    },
    clearSearch() {
      this.searchQuery = '';
      this.selectedCategory = '';
      this.selectedStatus = '';
      this.currentPage = 1;
    },
    handleModalClose() {
      this.showAddModal = false;
      this.editingService = null;
    },
    async handleServiceCreated(newService) {
      await this.fetchServices();
      await this.fetchStats();
      this.showAddModal = false;
      this.editingService = null;
    },
    async handleServiceUpdated(updatedService) {
      await this.fetchServices();
      await this.fetchStats();
      this.showAddModal = false;
      this.editingService = null;
    }
  }
};
</script>

<style scoped>
@import "@/assets/css/owner/views/grooming-services.css";
</style>