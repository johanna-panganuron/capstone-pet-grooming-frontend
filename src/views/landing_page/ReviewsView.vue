<!-- src\views\landing_page\ReviewsView.vue -->
<template>
  <div class="reviews-view">
    <NavBar />
    
    <main class="main-content">
      <div class="container">
        <div class="page-header">
          <h1>Customer Reviews</h1>
          <p>See what our clients have to say about their experience</p>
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
            <!-- Customer Info -->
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
              
              <!-- Main Rating -->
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

            <!-- Review Text -->
            <div class="review-content" v-if="review.review">
              <p>{{ review.review }}</p>
            </div>

            <!-- Services -->
            <div class="services-list" v-if="review.services && review.services.length > 0">
              <div class="services-label">Services:</div>
              <div class="services-tags">
                <span v-for="service in review.services" :key="service.id" class="service-tag">
                  {{ service.name }}
                </span>
              </div>
            </div>

            <!-- Detailed Ratings -->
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

        <!-- No Reviews State -->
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
      loadingReviews: false
    };
  },
  mounted() {
    this.fetchRatings();
  },
  methods: {
    async fetchRatings(page = 1) {
      try {
        this.loadingReviews = true;
        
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
          if (page === 1) {
            this.reviews = [];
            this.ratingSummary = { average_rating: 0, total_ratings: 0 };
            this.ratingDistribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
          }
        }
      } catch (error) {
        console.error('Error fetching ratings:', error);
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
.reviews-view {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}
.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.page-header {
  text-align: center;
  margin-bottom: 50px;
}
.main-content {
  flex: 1;
  padding: 100px 0 60px;
}

.page-header {
  text-align: center;
  margin-bottom: 50px;
}

.page-header h1 {
  font-size: 2.5rem;
  color: var(--primary);
  margin-top: 1rem;
  margin-bottom: 10px;
}

.page-header p {
  color: #666;
  font-size: 1.1rem;
}

.rating-summary {
  display: flex;
  gap: 40px;
  background: #f8f9fa;
  padding: 40px;
  border-radius: 16px;
  margin-bottom: 50px;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
}

.overall-rating {
  text-align: center;
}

.rating-score {
  font-size: 4rem;
  font-weight: bold;
  color: #ffa500;
  line-height: 1;
}

.rating-stars {
  margin: 15px 0;
}

.star {
  font-size: 1.8rem;
  margin: 0 3px;
}

.star.filled {
  color: #ffa500;
}

.star.empty {
  color: #ddd;
}

.star.small {
  font-size: 1rem;
  margin: 0 1px;
}

.rating-count {
  color: #666;
  font-size: 1rem;
}

.rating-distribution {
  flex: 1;
  max-width: 350px;
}

.rating-bar {
  display: flex;
  align-items: center;
  margin: 8px 0;
  gap: 12px;
}

.rating-label {
  font-size: 1rem;
  width: 35px;
  color: #666;
  font-weight: 500;
}

.bar-container {
  flex: 1;
  height: 10px;
  background: #e0e0e0;
  border-radius: 5px;
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  background: #ffa500;
  transition: width 0.8s ease;
}

.reviews-container {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
  margin-bottom: 40px;
}

.review-card {
  background: white;
  border: 1px solid #e0e0e0;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  height: fit-content;
}

.review-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
  transform: translateY(-2px);
}

.review-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16px;
  flex-wrap: wrap;
  gap: 8px;
}

.customer-info {
  display: flex;
  gap: 12px;
  align-items: center;
  flex: 1;
  min-width: 200px;
}

.customer-avatar {
  position: relative;
  flex-shrink: 0;
}

.customer-avatar img {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  object-fit: cover;
}

.default-avatar {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: #ffa500;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 1.2rem;
}

.customer-details {
  flex: 1;
  min-width: 0;
}

.customer-name {
  font-weight: 600;
  margin: 0;
  color: var(--primary);
  font-size: 1rem;
}

.service-info {
  color: #666;
  font-size: 0.9rem;
  margin: 3px 0;
  word-break: break-word;
}

.review-date {
  color: #999;
  font-size: 0.8rem;
}

.review-rating {
  text-align: right;
  flex-shrink: 0;
}

.rating-number {
  color: #666;
  font-size: 0.9rem;
  margin-left: 8px;
}

.review-content {
  margin: 16px 0;
  line-height: 1.6;
  color: #444;
  font-size: 0.95rem;
}

.services-list {
  margin: 12px 0;
}

.services-label {
  font-size: 0.85rem;
  color: #666;
  margin-bottom: 6px;
  font-weight: 500;
}

.services-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.service-tag {
  background: #f0f0f0;
  color: #444;
  padding: 4px 10px;
  border-radius: 50px;
  font-size: 0.8rem;
  border: 1px solid #ddd;
}

.detailed-ratings {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #f0f0f0;
}

.rating-row {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
  gap: 8px;
}

.rating-row:last-child {
  margin-bottom: 0;
}

.aspect-label {
  font-size: 0.85rem;
  color: #666;
  min-width: 80px;
  font-weight: 500;
}

.load-more-container {
  text-align: center;
  margin-top: 20px;
}

.load-more-btn {
  background: #ffa500;
  color: white;
  border: none;
  padding: 14px 32px;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 500;
  font-size: 1rem;
  transition: all 0.3s ease;
}

.load-more-btn:hover:not(:disabled) {
  background: #ff9500;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(255, 165, 0, 0.3);
}

.load-more-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.no-reviews {
  text-align: center;
  color: #666;
  padding: 60px 20px;
  font-size: 1.1rem;
}

/* Responsive Design */
@media (max-width: 1200px) {
  .reviews-container {
    grid-template-columns: repeat(2, 1fr);
    gap: 20px;
  }

  .rating-summary {
    flex-direction: column;
    padding: 30px;
  }
}

@media (max-width: 768px) {
  .main-content {
    padding: 80px 0 40px;
  }

  .page-header h1 {
    font-size: 2rem;
  }

  .page-header p {
    font-size: 1rem;
  }

  .reviews-container {
    grid-template-columns: 1fr;
    gap: 16px;
  }

  .rating-summary {
    padding: 20px;
  }

  .rating-score {
    font-size: 3rem;
  }

  .review-card {
    padding: 16px;
  }

  .review-header {
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
  }

  .review-rating {
    text-align: left;
  }
}
</style>