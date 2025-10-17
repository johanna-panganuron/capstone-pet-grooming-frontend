<template>
  <div class="grooming-services-page">
    <Navbar />
    <section class="services-content">
      <div class="container">
        <h1 class="page-title">All Grooming Services</h1>
        <p class="page-subtitle">Complete care for your beloved pets</p>

        <!-- Search and filter controls -->
        <div class="services-controls">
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

       <!-- Services Grid -->
<div class="services-grid" v-if="paginatedServices.length > 0">
  <div
    v-for="(service, index) in paginatedServices"
    :key="service.id"
    class="service-card"
    :class="{ 'animate-in': isVisible(index) }"
    :ref="el => setCardRef(el, index)"
    @click="openPricingModal(service)"
  >
    <div class="card-image">
      <img :src="getImageUrl(service.image_url)" alt="Service image">
    </div>
    <div class="card-body">
      <h3>{{ service.name }}</h3>
      <p class="description">{{ service.description }}</p>
      <div class="price-range">₱{{ service.price_xs }} ~ ₱{{ service.price_xxl }}</div>
      <div class="duration">
        <i class="fas fa-clock"></i> {{ service.time_description }}
      </div>
      <div class="pricing-btn-container">
        <button class="view-pricing-btn" @click.stop="openPricingModal(service)">
          View Pricing Details
        </button>
      </div>
    </div>
  </div>
</div>

<!-- Pagination -->
<Pagination
  v-if="filteredServices.length > 0"
  :totalItems="filteredServices.length"
  :itemsPerPage="itemsPerPage"
  :currentPage="currentPage"
  :itemLabel="'grooming services'"
  @page-changed="handlePageChange"
/>

        <!-- Empty state -->
        <div v-else class="empty-search-state">
          <div class="empty-state-content">
            <img src="/search-empty.png" alt="No results" class="empty-icon" />
            <h3 class="title">No matching services found</h3>
            <p class="subtitle">Try adjusting your search or browse all available services.</p>
            <button @click="clearSearch" class="primary-btn">Clear Search</button>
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
        </div>
      </div>
    </section>
    <Footer />
  </div>
</template>

<script>
import axios from 'axios';
import Navbar from '@/components/landing_page/Navbar.vue';
import Footer from '@/components/landing_page/Footer.vue';
import Pagination from '@/components/Pagination.vue';

export default {
  name: 'GroomingServices',
  components: {
    Navbar,
    Footer,
    Pagination
  },
  data() {
    return {
      services: [],
      searchQuery: '',
      selectedCategory: '',
      loading: true,
      showSizeGuide: false,
      showPricingModal: false,
      selectedService: {
        name: '',
        price_xs: 0,
        price_small: 0,
        price_medium: 0,
        price_large: 0,
        price_xl: 0,
        price_xxl: 0
      },
      cardRefs: [],
      visibleCards: [],
      currentPage: 1,
      itemsPerPage: 15
    }
  },
  computed: {
    uniqueCategories() {
      const categories = this.services.map(service => service.category);
      return [...new Set(categories)].filter(Boolean);
    },
    filteredServices() {
      let filtered = this.services.filter(service => service.status === 'available');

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
  watch: {
    filteredServices() {
      this.currentPage = 1;
      this.$nextTick(() => {
        this.visibleCards = [];
        this.observeCards();
      });
    },
    paginatedServices() {
      this.$nextTick(() => {
        this.visibleCards = [];
        this.observeCards();
      });
    }
  },
  async created() {
    await this.fetchServices();
  },
  mounted() {
    this.observeCards();
    window.addEventListener('scroll', this.handleScroll);
  },
  beforeUnmount() {
    window.removeEventListener('scroll', this.handleScroll);
    if (this.observer) {
      this.observer.disconnect();
    }
  },
  methods: {
    setCardRef(el, index) {
      if (el) {
        this.cardRefs[index] = el;
      }
    },
    isVisible(index) {
      return this.visibleCards.includes(index);
    },
    observeCards() {
      if (this.observer) {
        this.observer.disconnect();
      }

      this.observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const index = this.cardRefs.indexOf(entry.target);
            if (entry.isIntersecting && index !== -1) {
              if (!this.visibleCards.includes(index)) {
                this.visibleCards.push(index);
              }
            }
          });
        },
        {
          threshold: 0.1,
          rootMargin: '0px 0px -50px 0px'
        }
      );

      this.cardRefs.forEach((card) => {
        if (card) {
          this.observer.observe(card);
        }
      });
    },
    handleScroll() {
      // Trigger observation check
    },
    getImageUrl(imagePath) {
      if (!imagePath) return '/default-service.jpg';
      return imagePath.startsWith('http') ? imagePath : `http://localhost:3000${imagePath}`;
    },
    openPricingModal(service) {
      this.selectedService = {
        ...service,
        price_xs: Number(service.price_xs),
        price_small: Number(service.price_small),
        price_medium: Number(service.price_medium),
        price_large: Number(service.price_large),
        price_xl: Number(service.price_xl),
        price_xxl: Number(service.price_xxl)
      };
      this.showPricingModal = true;
    },
    closePricingModal() {
      this.showPricingModal = false;
    },
    async fetchServices() {
      try {
        this.loading = true;
        const res = await axios.get('http://localhost:3000/api/services');
        this.services = res.data.data || [];
      } catch (error) {
        console.error("Fetch services error:", error);
        this.services = [];
      } finally {
        this.loading = false;
      }
    },
    clearSearch() {
      this.searchQuery = '';
      this.selectedCategory = '';
    },
    handlePageChange(page) {
      this.currentPage = page;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }
}
</script>

<style scoped>
.grooming-services-page {
  min-height: 100vh;
  background-color: var(--secondary);
}

.services-content {
  padding: 6rem 0 4rem;
}

.page-title {
  text-align: center;
  font-size: 2.5rem;
  font-weight: 700;
  color: var(--primary);
  margin-top: 1rem;
  margin-bottom: 0.5rem;
}

.page-subtitle {
  text-align: center;
  font-size: 1.1rem;
  color: #666;
  margin-bottom: 1.5rem;
}

.services-controls {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 1rem;
  margin-bottom: 3rem;
  flex-wrap: wrap;
}

.search-container {
  position: relative;
}

.search-input {
  padding: 0.8rem 1rem 0.8rem 2.5rem;
  border: 1px solid #cbd5e1;
  border-radius: 25px;
  font-size: 0.9rem;
  width: 320px;
  background: white;
  height: 50px;
  transition: all 0.3s ease;
}

.search-input:focus {
  outline: none;
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(107, 70, 193, 0.1);
}

.search-icon-left {
  position: absolute;
  left: 1rem;
  top: 50%;
  transform: translateY(-50%);
  color: #64748b;
  pointer-events: none;
}

.category-container {
  position: relative;
}

.category-select {
  padding: 0.8rem 2.5rem 0.8rem 1rem;
  border: 1px solid #cbd5e1;
  border-radius: 25px;
  font-size: 0.9rem;
  background: white url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e") no-repeat right 1rem center/16px 16px;
  appearance: none;
  cursor: pointer;
  height: 50px;
  min-width: 190px;
  transition: all 0.3s ease;
}

.category-select:focus {
  outline: none;
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(107, 70, 193, 0.1);
}

.services-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 2rem;
  margin-bottom: 2rem;
}

.service-card {
  background: white;
  border-radius: 15px;
  overflow: hidden;
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  cursor: pointer;
  opacity: 0;
  transform: translateY(30px);
}

.service-card.animate-in {
  animation: fadeInUp 0.6s ease forwards;
}

@keyframes fadeInUp {
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.service-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.15);
}

.card-image {
  height: 200px;
  overflow: hidden;
}

.card-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.service-card:hover .card-image img {
  transform: scale(1.05);
}

.card-body {
  padding: 1.5rem;
}

.card-body h3 {
  margin: 0 0 0.8rem 0;
  color: var(--primary);
  font-size: 1.3rem;
  font-weight: 600;
}

.description {
  color: #666;
  font-size: 0.95rem;
  margin-bottom: 1.2rem;
  line-height: 1.5;
}

.price-range {
  font-weight: 600;
  color: var(--primary);
  font-size: 1.1rem;
  margin-bottom: 0.8rem;
}

.duration {
  font-size: 0.9rem;
  color: #666;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.8rem;
}

.duration i {
  color: var(--primary);
}

.pricing-btn-container {
  display: flex;
  justify-content: center;
}

.view-pricing-btn {
  background: none;
  border: none;
  color: var(--primary);
  cursor: pointer;
  font-size: 0.9rem;
  padding: 0.3rem 0.6rem;
  border-radius: 4px;
  transition: all 0.2s ease;
}

.view-pricing-btn:hover {
  color: var(--primary-hover);
  text-decoration: underline;
}

.empty-search-state {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 300px;
  padding: 3rem 2rem;
}

.empty-state-content {
  text-align: center;
  max-width: 400px;
}

.empty-icon {
  width: 140px;
  height: 140px;
  margin: 0 auto 2rem;
}

.empty-state-content .title {
  font-size: 1.5rem;
  color: var(--primary);
  margin-bottom: 0.8rem;
  font-weight: 600;
}

.empty-state-content .subtitle {
  color: #666;
  margin-bottom: 2rem;
  line-height: 1.5;
}

.primary-btn {
  background: var(--primary);
  color: white;
  border: none;
  padding: 0.8rem 2rem;
  border-radius: 25px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.3s ease;
}

.primary-btn:hover {
  background: var(--primary-hover);
  transform: translateY(-2px);
}

/* Modal Styles */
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
  animation: fadeIn 0.3s ease;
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
  animation: slideUp 0.3s ease;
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
}

.pricing-table {
  margin-top: 1.3rem;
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

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (max-width: 768px) {
  .page-title {
    font-size: 2rem;
  }

  .page-subtitle {
    font-size: 1rem;
  }

  .services-content {
    padding: 4rem 0 2rem;
  }

  .services-controls {
    flex-direction: column;
    gap: 1rem;
  }

  .search-input,
  .category-select {
    width: 100%;
    max-width: 300px;
  }

  .services-grid {
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }
}
</style>