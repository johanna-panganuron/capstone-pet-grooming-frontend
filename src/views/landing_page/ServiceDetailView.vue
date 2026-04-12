src\views\landing_page\ServiceDetailView.vue
<template>
    <div>
        <Navbar />
        <div class="service-detail-page">
            <div class="container">
                <!-- Back Button -->
                <button class="back-btn" @click="goBack">
                    <i class="fas fa-arrow-left"></i> Back to Services
                </button>

                <div v-if="loading" class="loading-state">
                    <div class="spinner"></div>
                    <p>Loading service details...</p>
                </div>

                <div v-else-if="service" class="service-detail-card">
                    <!-- Left Side - Service Details -->
                    <div class="service-info-section">
                        <div class="service-image-container">
                            <div v-if="service.badge" class="service-badge" :class="getBadgeClass(service.badge)">
                                {{ service.badge }}
                            </div>
                            <img :src="getImageUrl(service.image_url)" :alt="service.name" class="service-image" />
                        </div>

                        <div class="service-details">
                            <h1 class="service-name">{{ service.name }}</h1>

                            <!-- Rating Summary -->
                            <!-- <div v-if="service.total_reviews > 0" class="rating-summary">
                  <div class="stars">
                    <i v-for="star in 5" :key="star" 
                       class="fa-star" 
                       :class="star <= Math.round(service.average_rating) ? 'fas' : 'far'">
                    </i>
                  </div>
                  <span class="rating-value">{{ service.average_rating }}</span>
                  <span class="review-count">({{ service.total_reviews }} reviews)</span>
                </div>
                <div v-else class="no-rating">
                  <i class="far fa-star"></i> No reviews yet
                </div> -->

                            <p class="service-description">{{ service.description }}</p>

                            <div class="service-meta">
                                <div class="meta-item">
                                    <i class="fas fa-tag"></i>
                                    <span>{{ service.category }}</span>
                                </div>
                                <div class="meta-item">
                                    <i class="fas fa-clock"></i>
                                    <span>{{ service.time_description }}</span>
                                </div>
                            </div>

                            <!-- Pricing Table -->
                            <div class="pricing-section">
                                <div class="pricing-header">
                                    <h3>Pricing by Size</h3>
                                    <a href="#" @click.prevent="showSizeGuide = true" class="size-guide-link">
                                        Size Guide <i class="fa-solid fa-circle-question"></i>
                                    </a>
                                </div>
                                <div class="pricing-grid">
                                    <div class="price-item">
                                        <span class="size">XS</span>
                                        <span class="price">₱{{ formatPrice(service.price_xs) }}</span>
                                    </div>
                                    <div class="price-item">
                                        <span class="size">Small</span>
                                        <span class="price">₱{{ formatPrice(service.price_small) }}</span>
                                    </div>
                                    <div class="price-item">
                                        <span class="size">Medium</span>
                                        <span class="price">₱{{ formatPrice(service.price_medium) }}</span>
                                    </div>
                                    <div class="price-item">
                                        <span class="size">Large</span>
                                        <span class="price">₱{{ formatPrice(service.price_large) }}</span>
                                    </div>
                                    <div class="price-item">
                                        <span class="size">XL</span>
                                        <span class="price">₱{{ formatPrice(service.price_xl) }}</span>
                                    </div>
                                    <div class="price-item">
                                        <span class="size">XXL</span>
                                        <span class="price">₱{{ formatPrice(service.price_xxl) }}</span>
                                    </div>
                                </div>
                            </div>

                            <!-- Book Now Button -->
                            <button class="book-now-btn" @click="handleBookNow">
                                <i class="fa-solid fa-paw"></i> Book This Service
                            </button>
                        </div>
                    </div>

                    <!-- Right Side - Reviews -->
                    <div class="reviews-section">
                        <div class="reviews-header">
                            <div class="reviews-header-content">
                                <h2><i class="fas fa-star"></i> Pet Owner Reviews</h2>
                                <router-link to="/reviews" class="view-more-link">
                                    View All Reviews <i class="fas fa-arrow-right"></i>
                                </router-link>
                            </div>
                            <div v-if="reviews.length > 0" class="reviews-summary">
                                <span class="avg-rating">{{ service.average_rating }}</span>
                                <div class="stars-large">
                                    <i v-for="star in 5" :key="star" class="fa-star"
                                        :class="star <= Math.round(service.average_rating) ? 'fas' : 'far'">
                                    </i>
                                </div>
                                <span class="total-reviews">{{ service.total_reviews }} reviews</span>
                            </div>
                        </div>

                        <!-- Scrollable Reviews List -->
                        <div class="reviews-scroll-container">
                            <div v-if="reviews.length > 0" class="reviews-list">
                                <div v-for="review in reviews" :key="review.id" class="review-card">
                                    <div class="review-header">
                                        <div class="reviewer-info">
                                            <img :src="getProfilePhoto(review.customer_photo)" :alt="review.customer_name"
                                                class="reviewer-photo" />
                                            <div class="reviewer-details">
                                                <span class="reviewer-name">{{ review.customer_name }}</span>
                                                <span class="review-date">{{ formatDate(review.created_at) }}</span>
                                            </div>
                                        </div>
                                        <div class="review-rating">
                                            <i v-for="star in 5" :key="star" class="fa-star"
                                                :class="star <= review.rating ? 'fas' : 'far'">
                                            </i>
                                        </div>
                                    </div>
                                    <div class="review-content">
                                        <p v-if="review.review">{{ review.review }}</p>
                                        <p v-else class="no-comment">No comment provided</p>
                                    </div>
                                    <div class="review-pet-info">
                                        <i class="fas fa-paw"></i>
                                        <span>{{ review.pet_name }}</span>
                                        <span v-if="review.pet_breed" class="pet-breed">• {{ review.pet_breed }}</span>
                                    </div>
                                </div>

                                <!-- Load More Button -->
                                <button v-if="hasMoreReviews" class="load-more-btn" @click="loadMoreReviews"
                                    :disabled="loadingMore">
                                    <span v-if="!loadingMore">Load More Reviews</span>
                                    <span v-else><i class="fas fa-spinner fa-spin"></i> Loading...</span>
                                </button>
                            </div>

                            <!-- Empty Reviews State -->
                            <div v-else class="empty-reviews">
                                <i class="far fa-comment-dots"></i>
                                <h3>No Reviews Yet</h3>
                                <p>Be the first to review this service!</p>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Service Not Found -->
                <div v-else class="not-found">
                    <i class="fas fa-exclamation-circle"></i>
                    <h2>Service Not Found</h2>
                    <p>The service you're looking for doesn't exist.</p>

                </div>
            </div>
        </div>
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
        <Footer />
    </div>
</template>
  
<script>
import axios from 'axios';
import Navbar from '@/components/landing_page/Navbar.vue';
import Footer from '@/components/landing_page/Footer.vue';

export default {
    name: 'ServiceDetailView',
    components: {
        Navbar,
        Footer
    },
    data() {
        return {
            service: null,
            reviews: [],
            loading: true,
            loadingMore: false,
            currentPage: 1,
            hasMoreReviews: false,
            showSizeGuide: false
        };
    },
    async created() {
        await this.fetchServiceDetails();
        await this.fetchServiceReviews();
    },
    methods: {
        async fetchServiceDetails() {
            try {
                this.loading = true;
                const serviceId = this.$route.params.id;
                const apiBase = this.getApiBase();

                const res = await axios.get(`${apiBase}/api/services/${serviceId}`);
                if (res.data.success) {
                    this.service = res.data.data;
                }
            } catch (error) {
                console.error('Error fetching service details:', error);
                this.service = null;
            } finally {
                this.loading = false;
            }
        },
        async fetchServiceReviews() {
            try {
                const serviceId = this.$route.params.id;
                const apiBase = this.getApiBase();

                const res = await axios.get(`${apiBase}/api/ratings/service/${serviceId}`, {
                    params: {
                        page: this.currentPage,
                        limit: 5
                    }
                });

                if (res.data.success) {
                    this.reviews = res.data.data.reviews;
                    this.hasMoreReviews = res.data.data.pagination.has_more;
                }
            } catch (error) {
                console.error('Error fetching reviews:', error);
                this.reviews = [];
            }
        },
        async loadMoreReviews() {
            try {
                this.loadingMore = true;
                this.currentPage++;
                const serviceId = this.$route.params.id;
                const apiBase = this.getApiBase();

                const res = await axios.get(`${apiBase}/api/ratings/service/${serviceId}`, {
                    params: {
                        page: this.currentPage,
                        limit: 5
                    }
                });

                if (res.data.success) {
                    this.reviews = [...this.reviews, ...res.data.data.reviews];
                    this.hasMoreReviews = res.data.data.pagination.has_more;
                }
            } catch (error) {
                console.error('Error loading more reviews:', error);
            } finally {
                this.loadingMore = false;
            }
        },
        getApiBase() {
            return window.location.hostname === 'localhost'
                ? 'http://localhost:3000'
                : 'http://10.179.192.60:3000';
        },
        getImageUrl(imagePath) {
            if (!imagePath) return '/default-service.jpg';
            return imagePath.startsWith('http') ? imagePath : `${this.getApiBase()}${imagePath}`;
        },
        getProfilePhoto(photo) {
            if (!photo) return '/default-avatar.png';
            return photo.startsWith('http') ? photo : `${this.getApiBase()}${photo}`;
        },
        getBadgeClass(badge) {
            if (!badge) return '';
            return badge.toLowerCase().replace(/\s+/g, '-');
        },
        formatPrice(price) {
            const num = Number(price);
            if (isNaN(num)) return price;
            return num.toLocaleString('en-PH', { maximumFractionDigits: 0 });
        },
        formatDate(date) {
            return new Date(date).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
        },
        handleBookNow() {
            const isLoggedIn = !!localStorage.getItem('authToken');
            if (isLoggedIn) {
                this.$router.push({
                    path: '/book-appointment',
                    query: { serviceId: this.service.id }
                });
            } else {
                this.$router.push({
                    path: '/login',
                    query: {
                        redirect: '/book-appointment',
                        serviceId: this.service.id,
                        message: 'Please log in to book a grooming appointment.'
                    }
                });
            }
        },
        goBack() {
            this.$router.back();
        }
    }
};
</script>
  
<style scoped>
.service-detail-page {
    min-height: 100vh;
    background-color: #faf9f7;
    padding: 2rem 0;
    padding-top: 85px;
    /* Space for navbar */
}

.container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 1.5rem;
    margin-bottom: 2rem;
    /* Space before footer */
}

.back-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    background: none;
    border: none;
    color: var(--primary);
    font-size: 1rem;
    cursor: pointer;
    margin-bottom: 1.5rem;
    margin-top: 1.5rem;
    padding: 0.5rem 1rem;
    border-radius: 25px;
    transition: all 0.3s ease;
}

.back-btn:hover {
    background-color: rgba(107, 70, 193, 0.1);
}

/* Single Card Layout */
.service-detail-card {
    display: grid;
    grid-template-columns: 1fr 1fr;
    background: white;
    border-radius: 20px;
    overflow: hidden;
    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
}

/* Left Side - Service Info */
.service-info-section {
    border-right: 1px solid #eee;
}

.service-image-container {
    position: relative;
    height: 280px;
    overflow: hidden;
}

.service-image {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.service-badge {
    position: absolute;
    top: 15px;
    left: 15px;
    color: white;
    padding: 0.4rem 1rem;
    border-radius: 20px;
    font-size: 0.8rem;
    font-weight: 600;
    text-transform: uppercase;
    z-index: 2;
}

.service-badge.most-popular {
    background: linear-gradient(135deg, #e74c3c, #c0392b);
}


.service-badge.most-popular::before {
    content: "\f005";
    font-family: "Font Awesome 6 Free";
    font-weight: 900;
    margin-right: 5px;
}

.service-badge.trending {
    background: linear-gradient(135deg, #f39c12, #e67e22);
}


.service-badge.trending::before {
    content: "\f06d";
    font-family: "Font Awesome 6 Free";
    font-weight: 900;
    margin-right: 5px;
}

.service-badge.new {
    background: linear-gradient(135deg, #27ae60, #2ecc71);
}

.service-badge.new::before {
    content: "\f0e7";
    font-family: "Font Awesome 6 Free";
    font-weight: 900;
    margin-right: 5px;
}

.service-details {
    padding: 1.5rem;
}

.service-name {
    font-size: 1.6rem;
    color: var(--primary);
    margin: 0 0 0.8rem 0;
    font-weight: 700;
}

.rating-summary {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-bottom: 1rem;
}

.rating-summary .stars i {
    color: #ffc107;
    font-size: 0.9rem;
}

.rating-summary .stars i.far {
    color: #ddd;
}

.rating-summary .rating-value {
    font-weight: 700;
    color: var(--primary);
    font-size: 1rem;
}

.rating-summary .review-count {
    color: #666;
    font-size: 0.85rem;
}

.no-rating {
    color: #999;
    font-size: 0.85rem;
    margin-bottom: 1rem;
}

.service-description {
    color: #555;
    line-height: 1.6;
    margin-bottom: 1.2rem;
    font-size: 0.95rem;
}

.service-meta {
    display: flex;
    gap: 1.5rem;
    margin-bottom: 1.2rem;
}

.meta-item {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    color: #666;
    font-size: 0.9rem;
}

.meta-item i {
    color: var(--primary);
}

.pricing-section {
    margin-bottom: 1.2rem;
}

.pricing-section h3 {
    color: var(--primary);
    font-size: 1rem;
    margin-bottom: 0.8rem;
    display: flex;
    align-items: center;
    gap: 0.5rem;
}

.pricing-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 0.6rem;
}

.price-item {
    background: #f8f8f8;
    padding: 0.6rem;
    border-radius: 8px;
    text-align: center;
}

.price-item .size {
    display: block;
    font-size: 0.75rem;
    color: #666;
    margin-bottom: 0.2rem;
}

.price-item .price {
    display: block;
    font-size: 0.95rem;
    font-weight: 700;
    color: var(--primary);
}
.pricing-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.8rem;
}

.pricing-header h3 {
  margin: 0;
}

.size-guide-link {
  color: var(--primary);
  text-decoration: none;
  font-size: 0.85rem;
  display: flex;
  align-items: center;
  gap: 0.3rem;
  transition: all 0.2s;
}

.size-guide-link:hover {
  text-decoration: underline;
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
  z-index: 1000;
}

.modal-content {
  background: white;
  padding: 2rem;
  border-radius: 10px;
  max-width: 500px;
  width: 90%;
  position: relative;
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
}

.close-modal:hover {
  color: #333;
}

.size-guide-title {
  color: var(--primary);
  text-align: center;
  margin-bottom: 1.5rem;
}

.size-table {
  width: 100%;
  border-collapse: collapse;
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
.book-now-btn {
    width: 100%;
    background: var(--primary);
    color: white;
    border: none;
    padding: 0.9rem;
    border-radius: 50px;
    font-size: 1rem;
    font-weight: 600;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    transition: all 0.3s ease;
}

.book-now-btn:hover {
    background: var(--primary-hover);
    transform: translateY(-2px);
}

/* Right Side - Reviews */
.reviews-section {
    display: flex;
    flex-direction: column;
    height: 100%;
}

.reviews-header {
    padding: 1.5rem;
    border-bottom: 1px solid #eee;
    flex-shrink: 0;
}

.reviews-header h2 {
    color: var(--primary);
    font-size: 1.2rem;
    margin: 0;
    /* Remove default margin */
    display: flex;
    align-items: center;
    gap: 0.5rem;
}

.reviews-summary {
    display: flex;
    align-items: center;
    gap: 0.6rem;
}

.reviews-summary .avg-rating {
    font-size: 2rem;
    font-weight: 700;
    color: var(--primary);
}

.reviews-summary .stars-large i {
    color: #ffc107;
    font-size: 1rem;
}

.reviews-summary .stars-large i.far {
    color: #ddd;
}

.reviews-summary .total-reviews {
    color: #666;
    font-size: 0.85rem;
}

.reviews-header-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 0.8rem;
}

.view-more-link {
    color: var(--primary);
    text-decoration: none;
    font-size: 0.9rem;
    /* font-weight: 600; */
    display: flex;
    align-items: center;
    gap: 0.4rem;
    transition: all 0.3s ease;
}

.view-more-link:hover {
    color: #ffc107;
    gap: 0.6rem;
}

.view-more-link i {
    font-size: 0.8rem;
}

/* Scrollable Reviews Container */
.reviews-scroll-container {
    flex: 1;
    overflow-y: auto;
    padding: 1rem 1.5rem;
    padding-bottom: 1.5rem;
    max-height: 500px;
}

.reviews-scroll-container::-webkit-scrollbar {
    width: 6px;
}

.reviews-scroll-container::-webkit-scrollbar-track {
    background: #f1f1f1;
    border-radius: 3px;
}

.reviews-scroll-container::-webkit-scrollbar-thumb {
    background: var(--primary);
    border-radius: 3px;
}

.reviews-scroll-container::-webkit-scrollbar-thumb:hover {
    background: var(--primary-hover);
}

.reviews-list {
    display: flex;
    flex-direction: column;
    gap: 1rem;
}

.review-card {
    background: #f9f9f9;
    border-radius: 12px;
    padding: 1rem;
    transition: all 0.3s ease;
}

.review-card:hover {
    background: #f5f5f5;
}

.review-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 0.6rem;
}

.reviewer-info {
    display: flex;
    align-items: center;
    gap: 0.6rem;
}

.reviewer-photo {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    object-fit: cover;
    border: 2px solid #eee;
}

.reviewer-details {
    display: flex;
    flex-direction: column;
}

.reviewer-name {
    font-weight: 600;
    color: var(--primary);
    font-size: 0.9rem;
}

.review-date {
    color: #999;
    font-size: 0.75rem;
}

.review-rating i {
    color: #ffc107;
    font-size: 0.8rem;
}

.review-rating i.far {
    color: #ddd;
}

.review-content {
    margin-bottom: 0.6rem;
}

.review-content p {
    color: #555;
    line-height: 1.5;
    margin: 0;
    font-size: 0.9rem;
}

.review-content .no-comment {
    color: #999;
    font-style: italic;
}

.review-pet-info {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    color: #888;
    font-size: 0.8rem;
}

.review-pet-info i {
    color: var(--primary);
}

.pet-breed {
    color: #aaa;
}

.load-more-btn {
    width: 100%;
    background: none;
    border: 1px solid var(--primary);
    color: var(--primary);
    padding: 0.7rem;
    border-radius: 25px;
    font-size: 0.85rem;
    cursor: pointer;
    margin-top: 0.5rem;
    transition: all 0.3s ease;
}

.load-more-btn:hover:not(:disabled) {
    background: var(--primary);
    color: white;
}

.load-more-btn:disabled {
    opacity: 0.6;
    cursor: not-allowed;
}

.empty-reviews {
    text-align: center;
    padding: 2rem 1rem;
    color: #999;
}

.empty-reviews i {
    font-size: 2.5rem;
    margin-bottom: 0.8rem;
    color: #ddd;
}

.empty-reviews h3 {
    color: #666;
    margin-bottom: 0.3rem;
    font-size: 1rem;
}

.empty-reviews p {
    font-size: 0.85rem;
}

/* Loading State */
.loading-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 400px;
    gap: 1rem;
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

/* Not Found State */
.not-found {
    text-align: center;
    padding: 4rem 2rem;
    color: #666;
}

.not-found i {
    font-size: 4rem;
    color: #ddd;
    margin-bottom: 1rem;
}

.not-found h2 {
    color: var(--primary);
    margin-bottom: 0.5rem;
}

/* Tablet Responsive */
@media (max-width: 900px) {
    .service-detail-page {
        padding: 1rem 0;
        padding-top: 65px;
        /* Adjust for mobile navbar height */
    }

    .service-detail-card {
        grid-template-columns: 1fr;
    }

    .service-info-section {
        border-right: none;
        border-bottom: 1px solid #eee;
    }

    .reviews-scroll-container {
        max-height: 400px;
    }

    .pricing-grid {
        grid-template-columns: repeat(3, 1fr);
    }
}

/* Mobile Responsive */
@media (max-width: 600px) {
    .service-detail-page {
        padding: 1rem 0;
        padding-top: 60px;
        /* Adjust for mobile navbar height */
    }

    .container {
        padding: 0 1rem;
    }

    .back-btn {
        font-size: 0.9rem;
        padding: 0.4rem 0.8rem;
        margin-bottom: 1rem;
        margin-top: 0.8rem;
    }

    .service-image-container {
        height: 200px;
    }

    .service-details {
        padding: 1.2rem;
    }

    .service-name {
        font-size: 1.3rem;
    }

    .service-description {
        font-size: 0.9rem;
    }

    .service-meta {
        flex-direction: column;
        gap: 0.5rem;
    }

    .pricing-grid {
        grid-template-columns: repeat(2, 1fr);
        gap: 0.5rem;
    }

    .price-item {
        padding: 0.5rem;
    }

    .price-item .size {
        font-size: 0.7rem;
    }

    .price-item .price {
        font-size: 0.85rem;
    }

    .book-now-btn {
        padding: 0.8rem;
        font-size: 0.9rem;
    }

    .reviews-header {
        padding: 1rem;
    }

    .view-more-link {
        font-size: 0.8rem;
    }

    .reviews-header h2 {
        font-size: 1rem;
    }

    .reviews-summary .avg-rating {
        font-size: 1.5rem;
    }

    .reviews-scroll-container {
        padding: 1rem;
        max-height: 350px;
    }

    .review-card {
        padding: 0.8rem;
    }

    .reviewer-photo {
        width: 35px;
        height: 35px;
    }

    .reviewer-name {
        font-size: 0.85rem;
    }

    .review-content p {
        font-size: 0.85rem;
    }
}

/* Small Mobile */
@media (max-width: 400px) {
    .service-name {
        font-size: 1.2rem;
    }

    .rating-summary {
        flex-wrap: wrap;
    }

    .pricing-grid {
        grid-template-columns: repeat(2, 1fr);
    }

    .reviews-summary {
        flex-wrap: wrap;
        gap: 0.4rem;
    }

    .reviews-summary .avg-rating {
        font-size: 1.3rem;
    }
}</style>