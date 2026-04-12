  src\views\pet_owner\GroomingServices.vue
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
          </div>

          <!-- Loading Spinner -->
          <div v-if="isLoading" class="spinner-overlay">
            <div class="spinner"></div>
            <p>Loading services...</p>
          </div>

          <!-- Services Grid -->
          <div v-else-if="filteredServices.length > 0" class="services-grid">
            <div v-for="service in paginatedServices" :key="service.id" class="service-card" @click="navigateToService(service)">
              <!-- Badge -->
              <div v-if="service.badge" class="service-badge" :class="getBadgeClass(service.badge)">
                {{ service.badge }}
              </div>
              
              <div class="card-image">
                <img :src="getImageUrl(service.image_url)" alt="Service image">
              </div>
              
              <div class="card-body">
                <h3>{{ service.name }}</h3>
                
                <!-- Star Rating -->
                <div v-if="service.total_reviews > 0" class="service-rating">
                  <div class="stars">
                    <i v-for="star in 5" :key="star" 
                      class="fa-star" 
                      :class="star <= Math.round(service.average_rating) ? 'fas' : 'far'">
                    </i>
                  </div>
                  <span class="rating-text">{{ service.average_rating }} ({{ service.total_reviews }} reviews)</span>
                </div>
                
                <p class="description">{{ service.description }}</p>
                <div class="price-range">₱{{ formatPrice(service.price_xs) }} ~ ₱{{ formatPrice(service.price_xxl) }}</div>
                <div class="duration"><i class="fas fa-clock"></i> {{ service.time_description }}</div>
                
                <div class="pricing-btn-container">
                  <button class="view-pricing-btn" @click.stop="openPricingModal(service)">
  <i class="fas fa-tag"></i> Pricing Details
</button>
<button @click.stop="$router.push('/book-appointment')" class="book-now-btn">
  <i class="fa-solid fa-paw"></i> Book Now
</button>
                </div>
              </div>
            </div>
          </div>

          <div class="pagination-wrapper" v-if="filteredServices.length > itemsPerPage">
            <Pagination :total-items="filteredServices.length" :items-per-page="itemsPerPage" :current-page="currentPage"
              @page-changed="handlePageChange" />
          </div>

          <!-- Empty State for No Services -->
          <div v-if="services.length === 0 && !isLoading" class="empty-state">
            <div class="empty-state-content">
              <img src="/default-service.png" alt="No services available" class="empty-icon" />
              <h2 class="title">No Grooming Services Available</h2>
              <p class="subtitle">
                There are currently no grooming services added to the system.
              </p>
            </div>
          </div>

          <!-- Empty State for No Search Results -->
          <div v-else-if="filteredServices.length === 0 && !isLoading && (searchQuery || selectedCategory)" class="empty-search-state">
            <div class="empty-state-content">
              <img src="/search-empty.png" alt="No results" class="empty-icon" />
              <h2 class="title">No matching services found</h2>
              <p class="subtitle">
                Try adjusting your search or browse all available services.
              </p>
              <button @click="clearSearch" class="primary-btn">
                <i class="fas fa-times"></i> Clear Search
              </button>
            </div>
          </div>

          <!-- Pricing Details Modal -->
          <div class="modal-overlay" v-if="showPricingModal" @click="closePricingModal">
            <div class="modal-content" @click.stop>
              <button class="close-modal" @click="closePricingModal">
                <i class="fas fa-times"></i>
              </button>
              <h3 class="pricing-title"><i class="fa-solid fa-paw"></i> {{ selectedService.name }} Pricing</h3>
              <div class="pricing-table">
                <div class="pricing-row">
                  <span>Extra Small (XS)</span>
                  <span>₱{{ formatPrice(selectedService.price_xs) }}</span>
                </div>
                <div class="pricing-row">
                  <span>Small</span>
                  <span>₱{{ formatPrice(selectedService.price_small) }}</span>
                </div>
                <div class="pricing-row">
                  <span>Medium</span>
                  <span>₱{{ formatPrice(selectedService.price_medium) }}</span>
                </div>
                <div class="pricing-row">
                  <span>Large</span>
                  <span>₱{{ formatPrice(selectedService.price_large) }}</span>
                </div>
                <div class="pricing-row">
                  <span>Extra Large (XL)</span>
                  <span>₱{{ formatPrice(selectedService.price_xl) }}</span>
                </div>
                <div class="pricing-row">
                  <span>XXL</span>
                  <span>₱{{ formatPrice(selectedService.price_xxl) }}</span>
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
                  <tr>
                    <td>≤ 3</td>
                    <td>XS</td>
                  </tr>
                  <tr>
                    <td>3-5</td>
                    <td>SMALL</td>
                  </tr>
                  <tr>
                    <td>5-10</td>
                    <td>MEDIUM</td>
                  </tr>
                  <tr>
                    <td>10-20</td>
                    <td>LARGE</td>
                  </tr>
                  <tr>
                    <td>20-30</td>
                    <td>XL</td>
                  </tr>
                  <tr>
                    <td>30+</td>
                    <td>XXL</td>
                  </tr>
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
        selectedService: {},
        isLoading: true,
        fetchError: false  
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
        if (!imagePath) return '/default-service.png';
        return imagePath.startsWith('http') ? imagePath : `http://localhost:3000${imagePath}`;
      },
      navigateToService(service) {
  this.$router.push({ 
    name: 'ServiceDetails', 
    params: { id: service.id } 
  });
},
      async fetchServices() {
        try {
          this.isLoading = true;
          this.fetchError = false;  
          const res = await axios.get('http://localhost:3000/api/services');
          this.services = res.data.data;
          this.currentPage = 1;
        } catch (error) {
          console.error("Fetch error:", error);
          this.fetchError = true;  
        } finally {
          this.isLoading = false;
        }
      },
      formatPrice(price) {
    const num = Number(price);
    if (isNaN(num)) return price;
    return num.toLocaleString('en-PH', { maximumFractionDigits: 0 });
  },
  getBadgeClass(badge) {
    if (!badge) return '';
    return badge.toLowerCase().replace(/\s+/g, '-');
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
  @import "@/assets/css/pet_owner/views/grooming-services.css";
  </style>