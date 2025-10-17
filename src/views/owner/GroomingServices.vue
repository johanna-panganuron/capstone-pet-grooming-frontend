// src\views\owner\GroomingServices.vue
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
   max-width: 100%;
   overflow-x: hidden;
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

.search-icon-left {
  position: absolute;
  left: 0.8rem;
  top: 50%;
  transform: translateY(-50%);
  color: #64748b;
  pointer-events: none;
}

.category-container {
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
  min-width: 150px;
  box-sizing: border-box;
  transition: border-color 0.3s ease, box-shadow 0.3s ease;
}

.category-select:focus, .status-select:focus, .search-input:focus {
  outline: none;
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(107, 70, 193, 0.1);
}

.category-select:hover, .status-select:hover, .search-input:hover  {
  border-color: var(--primary-hover);
}

.add-service-btn {
  background: var(--primary);
  color: white;
  border: none;
  padding: 0.6rem 1.2rem;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 500;
  height: 45px;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  transition: background-color 0.3s ease;
}

.add-service-btn:hover {
  background: var(--primary-hover);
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

.stat-card.revenue .stat-icon {
  background: #fff3e0;
  color: #f57c00;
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

.edit-btn, .delete-btn {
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
}

.edit-btn {
  background: #f5f5f5;
  color: #555;
}

.edit-btn:hover {
  background: #e0e0e0;
  transform: translateY(-1px);
}

.delete-btn {
  background: #f8d7da;
  color: #721c24;
}

.delete-btn:hover {
  background: #ffcccc;
  transform: translateY(-1px);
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

/* Desktop/Mobile visibility classes */
.desktop-only {
  display: flex;
}

.mobile-only {
  display: none;
}
.pagination-wrapper {
  width: 100%;
  display: flex;
  justify-content: flex-end;
  /* margin-top: 2rem; */
  padding-top: 1rem;
  /* border-top: 1px solid #eee; */
}
/* MOBILE RESPONSIVE STYLES */
@media (max-width: 900px) {
  /* Toggle visibility classes */
  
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
        margin-left: 0;
        width: 100%;
        padding: 1.5rem;
        padding-top: 90px;
        box-sizing: border-box;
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
  .services-header {
    flex-direction: column;
    gap: 1rem;
    align-items: center; /* Center the title */
  }

  .services-header h1 {
    text-align: center; /* Center the title text */
    width: 100%;
  }

  .header-controls {
    flex-direction: column;
    gap: 0.5rem;
    width: 100%;
  }

  /* Container for search and category to be side by side */
  .search-category-row {
    display: flex;
    gap: 0.5rem;
    width: 100%;
  }
  .status-button-row {
    display: flex;
    gap: 0.5rem;
    width: 100%;
  }

  .search-container {
    flex: 1; /* Take equal space */
  }

  .category-container {
    flex: 1; /* Take equal space */
  }
  .status-filter-container {
    flex: 1;
  }
 /* Ensure all inputs have consistent sizing */
 .search-input, .category-select, .status-select {
    width: 100%;
    min-width: auto;
    height: 45px; /* Force same height */
    box-sizing: border-box;
    font-size: 0.9rem;
  }
  .add-service-btn {
    flex: 1; /* Take equal space with status filter */
    justify-content: center;
  }
  
  .services-grid {
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }
}

/* Very small mobile devices */
@media (max-width: 480px) {
  .main-content {
    padding: 1rem;
    padding-top: 4rem;
  }
  .stats-row {
    grid-template-columns: 1fr 1fr;
  }
  
  .stat-number {
    font-size: 1.2rem;
  }
  .services-header h1 {
    font-size: 1.4rem;
  }
  
  .services-grid {
    gap: 1rem;
  }
}
</style>