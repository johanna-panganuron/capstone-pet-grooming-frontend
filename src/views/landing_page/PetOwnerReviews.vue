<!-- src\views\landing_page\ReviewsView.vue -->
<template>
  <div class="reviews-view">
    <NavBar />
    
    <main class="main-content">
      <div class="container fade-in">
        <div class="page-header">
          <h1>Pet Owner Reviews</h1>
          <p>See what our pet owners have to say about their experience</p>
        </div>

        <!-- Overall Rating Summary -->
        <div class="rating-summary" v-if="ratingSummary.total_ratings > 0">
          <div class="overall-rating">
            <div class="rating-score">{{ ratingSummary.average_rating.toFixed(1) }}</div>
            <div class="rating-stars">
              <span v-for="n in 5" :key="n" 
                    :class="['star', n <= Math.round(ratingSummary.average_rating) ? 'filled' : 'empty']">
                ★
              </span>
            </div>
            <div class="rating-count">Based on {{ ratingSummary.total_ratings }} reviews</div>
          </div>
          
          <!-- Rating Distribution -->
          <div class="rating-distribution">
            <div v-for="rating in [5,4,3,2,1]" :key="rating" class="rating-bar">
              <span class="rating-label">{{ rating }}★</span>
              <div class="bar-container">
                <div class="bar-fill" 
                     :style="{ width: getDistributionPercentage(rating) + '%' }"></div>
              </div>
              <span class="rating-count">{{ ratingDistribution[rating] || 0 }}</span>
            </div>
          </div>
        </div>

        <!-- Individual Reviews -->
        <div class="reviews-container" v-if="reviews.length > 0">
          <div 
            class="review-card" 
            v-for="review in reviews" 
            :key="review.id"
          >
            <div class="review-header">
              <div class="customer-info">
                <div class="customer-avatar">
                  <img v-if="review.customer_photo" 
                       :src="review.customer_photo" 
                       :alt="review.customer_name"
                       @error="handleAvatarError">
                  <div v-else class="default-avatar">
                    {{ getInitials(review.customer_name) }}
                  </div>
                </div>
                <div class="customer-details">
                  <h4 class="customer-name">{{ review.customer_name }}</h4>
                  <div class="service-info">
                    {{ review.pet_breed }} • {{ review.pet_name }}
                  </div>
                  <div class="review-date">{{ formatDate(review.created_at) }}</div>
                </div>
              </div>
              
              <div class="review-rating">
                <div class="rating-stars">
                  <span v-for="n in 5" :key="n" 
                        :class="['star', n <= review.rating ? 'filled' : 'empty']">
                    ★
                  </span>
                </div>
                <span class="rating-number">{{ review.rating }}/5</span>
              </div>
            </div>

            <div class="review-content" v-if="review.review">
              <p>{{ review.review }}</p>
            </div>

            <div class="services-list" v-if="review.services && review.services.length > 0">
              <div class="services-label">Services:</div>
              <div class="services-tags">
                <span v-for="service in review.services" :key="service.id" class="service-tag">
                  {{ service.name }}
                </span>
              </div>
            </div>

            <div class="detailed-ratings" v-if="hasDetailedRatings(review)">
              <div class="rating-row" v-if="review.staff_friendliness || review.staff_rating">
                <span class="aspect-label">Staff:</span>
                <div class="aspect-stars">
                  <span v-for="n in 5" :key="n" 
                        :class="['star', 'small', n <= (review.staff_friendliness || review.staff_rating) ? 'filled' : 'empty']">
                    ★
                  </span>
                </div>
              </div>
              <div class="rating-row" v-if="review.service_quality || review.service_rating">
                <span class="aspect-label">Service:</span>
                <div class="aspect-stars">
                  <span v-for="n in 5" :key="n" 
                        :class="['star', 'small', n <= (review.service_quality || review.service_rating) ? 'filled' : 'empty']">
                    ★
                  </span>
                </div>
              </div>
              <div class="rating-row" v-if="review.cleanliness || review.cleanliness_rating">
                <span class="aspect-label">Cleanliness:</span>
                <div class="aspect-stars">
                  <span v-for="n in 5" :key="n" 
                        :class="['star', 'small', n <= (review.cleanliness || review.cleanliness_rating) ? 'filled' : 'empty']">
                    ★
                  </span>
                </div>
              </div>
              <div class="rating-row" v-if="review.value_for_money || review.value_rating">
                <span class="aspect-label">Value:</span>
                <div class="aspect-stars">
                  <span v-for="n in 5" :key="n" 
                        :class="['star', 'small', n <= (review.value_for_money || review.value_rating) ? 'filled' : 'empty']">
                    ★
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- No Reviews State or API Error -->
        <div v-else-if="apiError" class="spinner-overlay">
          <div class="spinner"></div>
          <p>Loading reviews...</p>
        </div>

        <div v-else class="no-reviews">
          <p>No customer reviews available yet.</p>
        </div>

        <!-- Load More Button -->
        <div class="load-more-container" v-if="hasMoreReviews">
          <button class="load-more-btn" @click="loadMoreReviews" :disabled="loadingReviews">
            {{ loadingReviews ? 'Loading...' : 'Load More Reviews' }}
          </button>
        </div>
      </div>
    </main>

    <Footer />
  </div>
</template>

<script>
import NavBar from '@/components/landing_page/NavBar.vue';
import Footer from '@/components/landing_page/Footer.vue';

export default {
  name: 'ReviewsView',
  components: {
    NavBar,
    Footer
  },
  data() {
    return {
      reviews: [],
      ratingSummary: {
        average_rating: 0,
        total_ratings: 0
      },
      ratingDistribution: {
        5: 0, 4: 0, 3: 0, 2: 0, 1: 0
      },
      currentPage: 1,
      hasMoreReviews: false,
      loadingReviews: false,
      apiError: false
    };
  },
  mounted() {
    this.fetchRatings();
  },
  methods: {
    async fetchRatings(page = 1) {
      try {
        this.loadingReviews = true;
        this.apiError = false;
        
        const response = await fetch(`http://localhost:3000/api/ratings/public?page=${page}&limit=12`);
        const data = await response.json();

        if (data.success) {
          if (page === 1) {
            this.reviews = data.data.reviews || [];
            this.ratingSummary = data.data.summary || { average_rating: 0, total_ratings: 0 };
            this.ratingDistribution = data.data.distribution || { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
          } else {
            this.reviews.push(...(data.data.reviews || []));
          }
          
          this.hasMoreReviews = data.data.hasMore || false;
          this.currentPage = page;
        } else {
          this.apiError = true;
          if (page === 1) {
            this.reviews = [];
            this.ratingSummary = { average_rating: 0, total_ratings: 0 };
            this.ratingDistribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
          }
        }
      } catch (error) {
        console.error('Error fetching ratings:', error);
        this.apiError = true;
        if (page === 1) {
          this.reviews = [];
          this.ratingSummary = { average_rating: 0, total_ratings: 0 };
          this.ratingDistribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
        }
      } finally {
        this.loadingReviews = false;
      }
    },

    async loadMoreReviews() {
      if (!this.hasMoreReviews || this.loadingReviews) return;
      await this.fetchRatings(this.currentPage + 1);
    },

    handleAvatarError(event) {
      event.target.style.display = 'none';
    },

    getInitials(name) {
      if (!name) return '?';
      return name.split(' ')
        .map(word => word.charAt(0))
        .join('')
        .substring(0, 2)
        .toUpperCase();
    },

    formatDate(dateString) {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    },

    hasDetailedRatings(review) {
      return (review.staff_friendliness || review.staff_rating) ||
             (review.service_quality || review.service_rating) ||
             (review.cleanliness || review.cleanliness_rating) ||
             (review.value_for_money || review.value_rating);
    },

    getDistributionPercentage(rating) {
      const total = this.ratingSummary.total_ratings;
      const count = this.ratingDistribution[rating] || 0;
      return total > 0 ? (count / total) * 100 : 0;
    }
  }
};
</script>

<style scoped>
@import "@/assets/css/landing_page/views/reviews.css";
</style>