<template>
    <div class="dashboard">
      <PetOwnerSidebar />
      <div class="main-area">
        <PetOwnerNavbar :user="user" />
        
        <main class="content">
          <div class="services-header" v-if="services.length > 0">
            <div class="services-title">
              <h1>Pamper Your Pet with Our Grooming Services!</h1>
            </div>
            <div class="header-controls">
              <div class="search-container">
                <input 
                  type="text" 
                  v-model="searchQuery" 
                  placeholder="Search services..." 
                  class="search-input"
                >
                <i class="fas fa-search search-icon"></i>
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
          </div>
  
          <div class="services-grid" v-if="filteredServices.length > 0">
            <div v-for="service in paginatedServices" :key="service.id" class="service-card">
              <div class="card-image">
                <img :src="getImageUrl(service.image_url)" alt="Service image">
              </div>
              <div class="card-body">
                <h3>{{ service.name }}</h3>
                <p class="description">{{ service.description }}</p>
                <div class="price-range">₱{{ service.price_xs }} ~ ₱{{ service.price_xxl }}</div>
                <div class="duration"><i class="fas fa-clock"></i> {{ service.time_description }}</div>
                <div class="category-tag"><i class="fas fa-tag"></i> {{ service.category }}</div>
              </div>
              <div class="card-actions">
                <button class="view-pricing-btn" @click="openPricingModal(service)">
                  <i class="fas fa-eye"></i> Pricing Details
                </button>
                  <button @click="$router.push('/pet-owner/book-appointment')" class="book-now-btn">
                  <i class="fa-solid fa-calendar-plus"></i> Book Now
                </button>
              </div>
            </div>
          </div>
  
          <div class="pagination-wrapper" v-if="filteredServices.length > itemsPerPage">
            <Pagination 
              :total-items="filteredServices.length"
              :items-per-page="itemsPerPage"
              :current-page="currentPage"
              @page-changed="handlePageChange"
            />
          </div>
   <!-- Empty State for No Services Added - shows ONLY when services array is empty -->
  <div v-if="services.length === 0" class="empty-state">
    <div class="empty-state-content">
      <img src="/not-available.png" alt="No services available" class="empty-icon" />
      <h2 class="title">No Grooming Services Available</h2>
      <p class="subtitle">
        There are currently no grooming services added to the system.
      </p>
    </div>
  </div>

   <!-- Empty State for No Search Results - shows ONLY when there are services but none match search -->
   <div v-else-if="filteredServices.length === 0" class="empty-search-state">
    <div class="empty-state-content">
      <img src="/search-empty.png" alt="No results" class="empty-icon" />
      <h2 class="title">No matching services found</h2>
      <p class="subtitle">
        Try adjusting your search or browse all available services.
      </p>
      <button @click="clearSearch" class="primary-btn">
        <i class="fas fa-times"></i>  Clear Search
      </button>
    </div>
  </div>
  
           <!-- Pricing Details Modal -->
           <div class="modal-overlay" v-if="showPricingModal" @click="closePricingModal">
            <div class="modal-content" @click.stop>
              <button class="close-modal" @click="closePricingModal">
                <i class="fas fa-times"></i>
              </button>
              <h3 class="pricing-title"><i class="fa-solid fa-paw"></i>{{ selectedService.name }} Pricing</h3>
              <div class="pricing-table">
                <div class="pricing-row">
                  <span>Extra Small (XS)</span>
                  <span>₱{{ selectedService.price_xs }}</span>
                </div>
                <div class="pricing-row">
                  <span>Small</span>
                  <span>₱{{ selectedService.price_small }}</span>
                </div>
                <div class="pricing-row">
                  <span>Medium</span>
                  <span>₱{{ selectedService.price_medium }}</span>
                </div>
                <div class="pricing-row">
                  <span>Large</span>
                  <span>₱{{ selectedService.price_large }}</span>
                </div>
                <div class="pricing-row">
                  <span>Extra Large (XL)</span>
                  <span>₱{{ selectedService.price_xl }}</span>
                </div>
                <div class="pricing-row">
                  <span>XXL</span>
                  <span>₱{{ selectedService.price_xxl }}</span>
                </div>
              </div>
              <div class="size-guide-container">
                <a href="#" @click.prevent="showSizeGuide = true" class="size-guide-link">
                  Size Guide <i class="fa-solid fa-circle-question"></i>
                </a>
              </div>
            </div>
          </div>
  
          <!-- Size Guide Modal -->
          <div class="modal-overlay" v-if="showSizeGuide" @click="showSizeGuide = false">
            <div class="modal-content size-guide-modal" @click.stop>
              <button class="close-modal" @click="showSizeGuide = false">
                <i class="fas fa-times"></i>
              </button>
              <h3 class="size-guide-title">Size Guide</h3>
              <table class="size-table">
                <thead>
                  <tr>
                    <th>Weight (kg)</th>
                    <th>Size</th>
                  </tr>
                </thead>
                <tbody>
                  <tr><td>≤ 3</td><td>XS</td></tr>
                  <tr><td>3-5</td><td>SMALL</td></tr>
                  <tr><td>5-10</td><td>MEDIUM</td></tr>
                  <tr><td>10-20</td><td>LARGE</td></tr>
                  <tr><td>20-30</td><td>XL</td></tr>
                  <tr><td>30+</td><td>XXL</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>
    </div>
  </template>
  
  <script>
  import PetOwnerSidebar from '@/components/pet_owner/PetOwnerSidebar.vue';
  import PetOwnerNavbar from '@/components/pet_owner/PetOwnerNavbar.vue';
  import Pagination from '@/components/Pagination.vue';
  import axios from 'axios';
  
  export default {
    components: { PetOwnerSidebar, PetOwnerNavbar, Pagination },
    data() {
      return {
        user: null,
        services: [],
        currentPage: 1,
        itemsPerPage: 8,
        searchQuery: '',
        selectedCategory: '',
        showPricingModal: false,
        showSizeGuide: false,
        selectedService: {}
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
        
        return filtered;
      },
      paginatedServices() {
        const start = (this.currentPage - 1) * this.itemsPerPage;
        const end = start + this.itemsPerPage;
        return this.filteredServices.slice(start, end);
      }
    },
    async created() {
      await this.checkAuthAndFetchServices();
    },
    methods: {
      handlePageChange(page) {
        this.currentPage = page;
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
      async checkAuthAndFetchServices() {
        const userJson = localStorage.getItem('user');
        if (!userJson) {
          this.$router.push('/login');
          return;
        }
  
        try {
          this.user = JSON.parse(userJson);
          await this.fetchServices();
        } catch (error) {
          console.error('Error:', error);
          this.$router.push('/login');
        }
      },
      getImageUrl(imagePath) {
        if (!imagePath) return '/default-service.jpg';
        return imagePath.startsWith('http') ? imagePath : `http://localhost:3000${imagePath}`;
      },
      async fetchServices() {
        try {
          const res = await axios.get('http://localhost:3000/api/services');
          this.services = res.data.data;
          this.currentPage = 1;
        } catch (error) {
          console.error("Fetch error:", error);
        }
      },
      openPricingModal(service) {
        this.selectedService = service;
        this.showPricingModal = true;
      },
      closePricingModal() {
        this.showPricingModal = false;
      },
      bookService(service) {
        this.$router.push({ 
          name: 'MyAppointments ', 
          params: { serviceId: service.id } 
        });
      },
      clearSearch() {
        this.searchQuery = '';
        this.selectedCategory = '';
        this.currentPage = 1;
      }
    }
  };
  </script>
  
  <style scoped>
  /* Main Layout */
  .dashboard {
    display: grid;
    grid-template-columns: 250px 1fr;
    height: 100vh;
    background-color: #f9f7f4;
  }

  .main-area {
    display: flex;
    flex-direction: column;
    min-height: 100vh;
    background: #fff;
  }

  .content {
    flex-grow: 1;
    padding: 24px;
    overflow-y: auto;
  }
  
  /* Header Layout */
  .services-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 100%;
    margin-bottom: 1.5rem;
  }

  .services-title h1 {
    margin: 0;
    color: #623669;
    font-size: 1.6rem;
    white-space: nowrap;
  }

  .header-controls {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  /* Search Container - Matching MyPets.vue */
  .search-container {
    position: relative;
    width: 250px;
    box-sizing: border-box;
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
    border-color: #623669;
    box-shadow: 0 0 0 3px rgba(98, 54, 105, 0.1);
  }

  .search-input:hover {
    border-color: #623669;
  }

  .search-icon {
    position: absolute;
    left: 15px;
    top: 50%;
    transform: translateY(-50%);
    color: #999;
    pointer-events: none;
  }

  /* Category Container - Matching MyPets.vue */
  .category-container {
    width: 160px;
  }

  .category-select {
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
    width: 100%;
    box-sizing: border-box;
    transition: border-color 0.3s ease, box-shadow 0.3s ease;
  }

  .category-select:focus {
    outline: none;
    border-color: #623669;
    box-shadow: 0 0 0 3px rgba(98, 54, 105, 0.1);
  }

  .category-select:hover {
    border-color: #623669;
  }

  /* Services Grid */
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
    box-shadow: 0 2px 8px rgba(0,0,0,0.10);
    transition: transform 0.3s ease, box-shadow 0.3s ease;
    height: fit-content;
    position: relative;
    display: flex;
    flex-direction: column;
    padding: 0;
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
    padding: 0.8rem 0;
    display: flex;
    gap: 0.5rem;
    border-top: 1px solid #eee;
    justify-content: center;
  }

  .view-pricing-btn, .book-now-btn {
    padding: 0.5rem 1.2rem;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    font-weight: 500;
    font-size: 0.9rem;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.25rem;
    background: var(--primary);
    color: #fff;
    transition: background 0.2s, color 0.2s;
    min-width: 170px;
    width: max-content;
  }

  .view-pricing-btn {
  background: #FFFF00;     /* Default yellow */
  color: var(--primary);         /* Your defined primary color */
  transition: background 0.3s, color 0.3s;
}

.view-pricing-btn:hover {
  background: var(--primary);  /* A darker, richer shade of yellow */
  color: var(--yellow);       /* White text on hover for contrast */
}

  .book-now-btn {
    background: var(--primary);
    color: #fff;
  }

  .book-now-btn:hover {
    background: var(--primary-hover, #502d56);
  }

  /* Empty State Styles - Matching MyPets.vue */
  .empty-search-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    min-height: 60vh;
    padding: 2rem;
    width: 100%;
  }

  .empty-state-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    min-height: 60vh;
    padding: 2rem;
    width: 100%;
  }
  .empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  height: 100%;
  padding: 2rem;
}
  .empty-icon {
    width: 160px;
    height: 160px;
    margin-bottom: 1.5rem;
    object-fit: contain;
  }

  .title {
    color: var(--primary);
    font-size: 1.5rem;
    font-weight: 600;
    margin-bottom: 0.75rem;
  }

  .subtitle {
    color: #555;
    font-size: 0.95rem;
    line-height: 1.5;
    margin-bottom: 1.5rem;
    max-width: 550px;
  }

  .primary-btn {
    border: 1px solid #623669;
  color: #623669;
  background-color: #fff;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s ease;
  text-decoration: none;
  display: inline-block;
  }

  .primary-btn:hover {
    background-color: #f0e6f3;
  }

.pagination-wrapper {
  width: 100%;
  display: flex;
  justify-content: flex-end;
  padding-top: 1rem;
}
/* Add this to your existing styles */

@media (max-width: 768px) {
  .pagination-wrapper {
    justify-content: center;
  }
}
  /* Modal Overlay and Content */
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
    z-index: 1000;
    animation: fadeIn 0.3s cubic-bezier(0.165, 0.84, 0.44, 1);
  }

  .modal-content {
    background: white;
    padding: 2rem;
    border-radius: 10px;
    max-width: 500px;
    width: 90%;
    max-height: 80vh;
    overflow-y: auto;
    position: relative;
    box-shadow: 0 5px 20px rgba(0, 0, 0, 0.2);
    animation: slideUp 0.3s cubic-bezier(0.165, 0.84, 0.44, 1);
  }

  .close-modal {
    position: absolute;
    top: 15px;
    right: 15px;
    background: none;
    border: none;
    font-size: 1.2rem;
    cursor: pointer;
    color: #666;
    transition: color 0.2s;
  }
  .close-modal:hover {
    color: #333;
  }

  .pricing-title {
    background-color: #E7EC57;
    color: #623669;
    padding: 10px 20px;
    border-radius: 25px;
    text-align: center;
    font-size: 1rem;
    display: inline-block;
    margin: 0 auto 1rem auto;
    position: relative;
  }
  .pricing-title i {
    margin-right: 0.5rem;
    color: #623669;
  }

  .pricing-table {
    width: 100%;
  }
  .pricing-row {
    display: flex;
    justify-content: space-between;
    padding: 0.8rem 0;
    border-bottom: 1px solid #eee;
    font-size: 1rem;
  }
  .pricing-row:last-child {
    border-bottom: none;
  }
  .pricing-row span:first-child {
    font-weight: 500;
  }
  .pricing-row span:last-child {
    font-weight: 600;
    color: var(--primary);
  }

  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }
  @keyframes slideUp {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
  }

  /* Size Guide Modal Styling */
  .size-guide-container {
    text-align: center;
    margin-top: 1.5rem;
  }
  .size-guide-link {
    color: #623669;
    text-decoration: none;
    font-size: 0.9rem;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    transition: color 0.2s;
  }

  .size-guide-link:hover {
    color: var(--primary);
    text-decoration: underline;
  }

  .size-guide-link i {
    font-size: 0.8rem;
  }
  .size-guide-modal {
    max-width: 400px;
  }
  .size-guide-title {
    color: #623669;
    text-align: center;
    margin-bottom: 1.5rem;
  }
  .size-table {
    width: 100%;
    border-collapse: collapse;
    margin-top: 1rem;
  }
  .size-table th,
  .size-table td {
    padding: 10px;
    text-align: center;
    border: 1px solid #ddd;
  }
  .size-table th {
    background-color: #f5f5f5;
    font-weight: 600;
  }
  .size-table tr:nth-child(even) {
    background-color: #f9f9f9;
  }
  .size-table tr:hover {
    background-color: #f0f0f0;
  }

  @media (max-width: 900px) {
    .dashboard {
      grid-template-columns: 1fr;
    }
    .services-header {
      gap: 1rem;
    }
    .search-container {
      width: 140px;
    }
    .category-container {
      width: 100px;
    }
  }

  @media (max-width: 768px) {
    .services-header {
      flex-direction: column;
      align-items: stretch;
      gap: 1rem;
      padding: 0;
    }
    .services-title {
      width: 100%;
      text-align: center;
      margin-bottom: 0.5rem;
    }
    .services-title h1 {
      font-size: 1.2rem;
      text-align: center;
      white-space: normal;
    }
    .header-controls {
      flex-direction: column;
      width: 100%;
      gap: 0.5rem;
      align-items: stretch;
    }
    .search-container,
    .category-container {
      width: 100%;
    }
    .search-input, .category-select {
      width: 100%;
      max-width: 100%;
    }

    .modal-content {
      padding: 1rem;
      max-width: 95vw;
    }
  }
  </style>