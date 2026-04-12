<!-- src\components\landing_page\ServicesSection.vue -->
<template>
  <section id="services" class="services">
    <div class="container">
      <h2 class="section-title animate-on-scroll" data-animation="fade-up"><span>Our Grooming Services</span></h2>

      <!-- Search and filter controls -->
      <div class="services-controls animate-on-scroll" data-animation="fade-up" data-delay="200">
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


      <!-- Services Grid or Loading State -->
      <div v-if="!loading && filteredServices.length > 0" class="services-grid">
        <div v-for="(service, index) in filteredServices" :key="service.id" class="service-card animate-on-scroll"
          :data-animation="index % 2 === 0 ? 'slide-left' : 'slide-right'" :data-delay="index * 100"
          @click="navigateToService(service)">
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
            <div class="duration">
              <i class="fas fa-clock"></i> {{ service.time_description }}
            </div>
            <div class="pricing-btn-container">
              <button class="view-pricing-btn" @click.stop="openPricingModal(service)">
                <i class="fas fa-tag"></i> Pricing Details
              </button>
              <button class="book-now-btn" @click.stop="handleBookNow(service)">
                <i class="fa-solid fa-paw"></i> Book Now
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Move this OUTSIDE the services-grid -->
      <div class="show-all-container" v-if="hasMoreServices && filteredServices.length > 0">
        <button @click="navigateToAllServices" class="show-all-btn">
          View All Grooming Services
          <i class="fas fa-arrow-right"></i>
        </button>
      </div>

      <!-- Loading Spinner -->
      <div v-else-if="loading || apiError" class="spinner-overlay">
        <div class="spinner"></div>
        <p>Loading services...</p>
      </div>

      <!-- Empty state when no services found -->
      <div v-else class="empty-search-state animate-on-scroll" data-animation="fade-up">
        <div class="empty-state-content">
          <img src="/search-empty.png" alt="No results" class="empty-icon" />
          <h3 class="title">No matching services found</h3>
          <p class="subtitle">
            Try adjusting your search or browse all available services.
          </p>
          <button @click="clearSearch" class="primary-btn">
            Clear Search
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

          <!-- Size Guide Link -->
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
            <h3 class="size-guide-title"> Size Guide </h3>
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
</template>

<script>
import axios from 'axios';

export default {
  name: 'ServicesSection',
  data() {
    return {
      services: [],
      searchQuery: '',
      selectedCategory: '',
      displayLimit: 6,
      loading: true,
      apiError: false,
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
      }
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

      // Add limit - only show first displayLimit items
      return filtered.slice(0, this.displayLimit);
    },
    // Add new computed property
    hasMoreServices() {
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

      return filtered.length > this.displayLimit;
    }
  },


  async created() {
    await this.fetchServices();
  },
  mounted() {
    this.setupScrollAnimations();
  },
  updated() {
    this.$nextTick(() => {
      this.setupScrollAnimations();
    });
  },
  methods: {
    navigateToAllServices() {
      this.$router.push('/grooming-services');
    },
    // Update the navigateToService method
navigateToService(service) {
  this.$router.push(`/services/${service.id}`);
},
    getImageUrl(imagePath) {
      if (!imagePath) return '/default-service.jpg';

      const apiBase =
        window.location.hostname === 'localhost'
          ? 'http://localhost:3000'
          : 'http://10.179.192.60:3000'; // your local IP

      return imagePath.startsWith('http')
        ? imagePath
        : `${apiBase}${imagePath}`;
    },
    getBadgeClass(badge) {
      if (!badge) return '';
      return badge.toLowerCase().replace(/\s+/g, '-');
    },
    openPricingModal(service) {
      // Create a copy of the service to avoid reactivity issues
      this.selectedService = {
        ...service,
        // Ensure all price fields are numbers
        price_xs: Number(service.price_xs),
        price_small: Number(service.price_small),
        price_medium: Number(service.price_medium),
        price_large: Number(service.price_large),
        price_xl: Number(service.price_xl),
        price_xxl: Number(service.price_xxl)
      };
      this.showPricingModal = true;
    },
    formatPrice(price) {
      const num = Number(price);
      if (isNaN(num)) return price;
      return num.toLocaleString('en-PH', { maximumFractionDigits: 0 });
    },
    async fetchServices() {
      try {
        this.loading = true;
        this.apiError = false;

        const apiBase =
          window.location.hostname === 'localhost'
            ? 'http://localhost:3000'
            : 'http://10.179.192.60:3000';

        const res = await axios.get(`${apiBase}/api/services`);
        this.services = res.data.data || [];

        // Debug: Check badges
        console.log('Services with badges:', this.services.map(s => ({
          id: s.id,
          name: s.name,
          badge: s.badge
        })));

      } catch (error) {
        console.error("Fetch services error:", error);
        this.apiError = true;
        this.services = [];
      } finally {
        this.loading = false;
      }
    },
    handleBookNow(service) {
      const isLoggedIn = !!localStorage.getItem('authToken'); // Adjust based on your auth system

      if (isLoggedIn) {
        this.$router.push({
          path: '/book-appointment',
          query: { serviceId: service.id }
        });
      } else {
        this.$router.push({
          path: '/login',
          query: {
            redirect: '/book-appointment',
            serviceId: service.id,
            message: 'Please log in to book a grooming appointment.'
          }
        });
      }
    },
    clearSearch() {
      this.searchQuery = '';
      this.selectedCategory = '';
    },
    setupScrollAnimations() {
      const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
      };

      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const element = entry.target;
            const animation = element.dataset.animation;
            const delay = element.dataset.delay || 0;

            setTimeout(() => {
              element.classList.add('animate-visible');
            }, delay);

            observer.unobserve(element);
          }
        });
      }, observerOptions);

      const animateElements = this.$el.querySelectorAll('.animate-on-scroll');
      animateElements.forEach(el => {
        el.classList.remove('animate-visible');
        observer.observe(el);
      });
    },
    openPricingModal(service) {
      this.selectedService = service;
      this.showPricingModal = true;
    },
    closePricingModal() {
      this.showPricingModal = false;
    }
  }
}
</script>

<style scoped>
.services {
  padding: 30px 0;
  scroll-margin-top: 80px;
  background-color: var(--secondary);
}

.section-title {
  margin-top: 0;
  margin-bottom: 2rem;
}

.section-title span {
  color: var(--primary);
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

.search-input:focus,
.search-input:hover {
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
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  cursor: pointer;
  height: 50px;
  min-width: 190px;
  transition: all 0.3s ease;
}

.category-select:focus,
.category-select:hover {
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
  position: relative;
  display: flex;
  flex-direction: column;
}

.service-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.15);
}

.service-badge {
  position: absolute;
  top: 10px;
  left: 10px;
  color: white;
  padding: 0.3rem 0.8rem;
  border-radius: 15px;
  font-size: 0.75rem;
  font-weight: 600;
  z-index: 2;
  text-transform: uppercase;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

.service-badge.most-popular {
  background: linear-gradient(135deg, #e74c3c, #c0392b);
}

.service-badge.trending {
  background: linear-gradient(135deg, #f39c12, #e67e22);
}

.service-badge.new {
  background: linear-gradient(135deg, #27ae60, #2ecc71);
}

.service-badge.most-popular::before {
  content: "\f005";
  font-family: "Font Awesome 6 Free";
  font-weight: 900;
  margin-right: 5px;
}

.service-badge.trending::before {
  content: "\f06d";
  font-family: "Font Awesome 6 Free";
  font-weight: 900;
  margin-right: 5px;
}

.service-badge.new::before {
  content: "\f0e7";
  font-family: "Font Awesome 6 Free";
  font-weight: 900;
  margin-right: 5px;
}
.service-rating {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.8rem;
}

.service-rating .stars {
  display: flex;
  gap: 2px;
}

.service-rating .stars i {
  color: #ffc107;
  font-size: 0.85rem;
}

.service-rating .stars i.far {
  color: #ddd;
}

.service-rating .rating-text {
  font-size: 0.85rem;
  color: #666;
}
.card-image {
  height: 200px;
  overflow: hidden;
  position: relative;
}

.card-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.empty-icon {
  width: 140px;
  height: 140px;
  margin: 0 auto 2rem;
  filter: grayscale(20%);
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

.card-body {
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  flex-grow: 1;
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
  flex-grow: 1;
}

.price-range {
  font-weight: 600;
  color: var(--primary);
  font-size: 1.1rem;
  margin-bottom: 0.5rem;
}

.duration {
  font-size: 0.9rem;
  color: #666;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.duration i {
  color: var(--primary);
}

/* Show All Button Styles */
.show-all-container {
  display: flex;
  justify-content: center;
  margin-top: 3rem;
  margin-bottom: 2rem;
}

.show-all-btn {
  background: var(--primary);
  color: white;
  border: none;
  padding: 1rem 2rem;
  border-radius: 30px;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 0.8rem;
  transition: all 0.3s ease;
  /* box-shadow: 0 4px 15px rgba(107, 70, 193, 0.3); */
}

.show-all-btn:hover {
  background: var(--primary-hover);
  transform: translateY(-3px);
  /* box-shadow: 0 6px 20px rgba(107, 70, 193, 0.4); */
}

.show-all-btn i {
  transition: transform 0.3s ease;
}

.show-all-btn:hover i {
  transform: translateX(5px);
}

/* Empty State Styles */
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

/* Scroll Animation Styles */
.animate-on-scroll {
  opacity: 0;
  transition: all 0.8s cubic-bezier(0.165, 0.84, 0.44, 1);
}

.animate-on-scroll[data-animation="fade-up"] {
  transform: translateY(50px);
}

.animate-on-scroll[data-animation="slide-left"] {
  transform: translateX(-50px);
}

.animate-on-scroll[data-animation="slide-right"] {
  transform: translateX(50px);
}

.animate-on-scroll[data-animation="scale-up"] {
  transform: scale(0.8);
}

.animate-on-scroll.animate-visible {
  opacity: 1;
  transform: translateY(0) translateX(0) scale(1);
}

/* Enhanced hover animations for animated cards */
.animate-visible.service-card:hover {
  transform: translateY(-12px) scale(1.02);
}

/* Stagger animation for grid items */
.services-grid .animate-on-scroll:nth-child(even) {
  transition-delay: 0.1s;
}

.services-grid .animate-on-scroll:nth-child(3n) {
  transition-delay: 0.2s;
}

.pricing-btn-container {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 0.5rem;
  margin-top: 0;
}


.view-pricing-btn {
  flex: 1;
  background: none;
  border: 1px solid var(--primary);
  color: var(--primary);
  cursor: pointer;
  font-size: 0.85rem;
  padding: 0.6rem 0.5rem;
  border-radius: 50px;
  transition: all 0.2s ease;
  text-align: center;
}

.view-pricing-btn:hover {
  background-color: rgba(107, 70, 193, 0.1);
}

.view-pricing-btn i,
.book-now-btn i {
  font-size: 0.8rem;
}

.book-now-btn {
  flex: 1;
  background: var(--primary);
  border: none;
  color: white;
  cursor: pointer;
  font-size: 0.85rem;
  padding: 0.6rem 0.5rem;
  border-radius: 50px;
  transition: all 0.2s ease;
  text-align: center;
}

.book-now-btn:hover {
  background: var(--primary-hover);
}

.pricing-title {
  background: var(--primary);
  border: none;
  color: white;
  padding: 10px 20px;
  border-radius: 25px;
  text-align: center;
  /* margin-bottom: 1.5rem; */
  font-size: 1rem;
  display: inline-block;
  font-weight: 500;
}

.size-guide-container {
  text-align: center;
  margin-top: 1.5rem;
}

.size-guide-link {
  color: var(--primary);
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

/* Size Guide Modal Styling */
.size-guide-modal {
  max-width: 400px;
}

.size-guide-title {
  color: var(--primary);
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
  color: var(--primary);
  font-weight: 600;
}

.size-table tr:nth-child(even) {
  background-color: #f9f9f9;
}

.size-table tr:hover {
  background-color: #f0f0f0;
}

/* Modal Overrides */
.modal-content {
  max-width: 500px;
  padding: 2rem;
}

.view-pricing-btn:hover {
  color: var(--primary-hover);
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

.pricing-table {
  margin-top: 1.5rem;
  width: 100%;
  color: var(--primary);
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

.spinner-overlay {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 400px;
  gap: 20px;
}

.spinner {
  width: 50px;
  height: 50px;
  border: 5px solid #f3f3f3;
  border-top: 5px solid var(--primary);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }

  100% {
    transform: rotate(360deg);
  }
}

.spinner-overlay p {
  color: #666;
  font-size: 1rem;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }

  to {
    opacity: 1;
  }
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

/* Responsive Design */
@media (max-width: 768px) {
  .services {
    padding: 60px 0;
  }

  .section-title {
    font-size: 2rem;
    margin-bottom: 2rem;
  }

  .services-controls {
    flex-direction: column;
    gap: 1rem;
    margin-bottom: 2rem;
  }

  .search-input {
    width: 100%;
    max-width: 300px;
  }

  .show-all-btn {
    padding: 0.9rem 2rem;
    font-size: 0.95rem;
  }

  .category-select {
    width: 100%;
    max-width: 300px;
    min-width: auto;
  }

  .services-grid {
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }

  .service-card {
    margin: 0 1rem;
  }

  /* Reduce animation intensity on mobile */
  .animate-on-scroll[data-animation="slide-left"],
  .animate-on-scroll[data-animation="slide-right"] {
    transform: translateY(30px);
  }
}

@media (max-width: 480px) {
  .card-body {
    padding: 1rem;
  }

  .card-body h3 {
    font-size: 1.2rem;
  }

  .description {
    font-size: 0.9rem;
  }

  /* Simplify animations on small screens */
  .animate-on-scroll {
    transition-duration: 0.6s;
  }
}

/* Prefers reduced motion accessibility */
@media (prefers-reduced-motion: reduce) {
  .animate-on-scroll {
    transition: none;
    opacity: 1;
    transform: none;
  }

  .service-card:hover {
    transform: translateY(-4px);
  }
}</style>