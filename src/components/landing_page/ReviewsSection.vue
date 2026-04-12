<!-- src\components\landing_page\ReviewsSection.vue -->
<template>
  <section id="reviews" class="reviews">
    <div class="container">
      <h2 class="section-title" ref="title"><span>Pet Owner Reviews</span></h2>

      <!-- Ratings Section -->
      <div class="ratings-section" ref="ratingsSection">
        <div class="section-header">
          <h3 class="subsection-title">See what our pet owners have to say about their experience</h3>
        </div>

        <!-- Individual Reviews Carousel -->
        <div class="carousel-wrapper" v-if="reviews.length > 0">
          <button class="carousel-btn prev" @click="prevSlide" :disabled="currentSlide === 0">
            <i class="fas fa-chevron-left"></i>
          </button>

          <div class="reviews-carousel">
            <div class="reviews-track" :style="{ transform: `translateX(-${currentSlide * 100}%)` }">
              <div class="review-slide" v-for="(review, index) in displayedReviews" :key="review.id"
                :ref="`reviewCard${index}`">
                <div class="review-card">
                  <!-- Customer Info -->
                  <div class="review-header">
                    <div class="customer-info">
                      <div class="customer-avatar">
                        <img v-if="review.customer_photo" :src="review.customer_photo" :alt="review.customer_name"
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
                        <span v-for="n in 5" :key="n" :class="['star', n <= review.rating ? 'filled' : 'empty']">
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

                  <!-- Detailed Ratings (if available) -->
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
            </div>
          </div>

          <button class="carousel-btn next" @click="nextSlide" :disabled="currentSlide === maxSlide">
            <i class="fas fa-chevron-right"></i>
          </button>
        </div>

        <!-- Carousel Indicators -->
        <div class="carousel-indicators" v-if="reviews.length > 0">
          <button v-for="(dot, index) in totalSlides" :key="index" class="indicator-dot"
            :class="{ active: currentSlide === index }" @click="goToSlide(index)"></button>
        </div>
        <!-- View All Link Below Carousel -->
        <div class="view-all-bottom" v-if="reviews.length > 0">
          <a href="#" @click.prevent="viewAllReviews" class="view-all-link-bottom">
            View All Reviews
            <i class="fas fa-arrow-right"></i>
          </a>
        </div>
        <!-- No Reviews State -->
        <div v-else class="no-reviews">
          <p>No customer reviews available yet.</p>
        </div>
      </div>
    </div>
  </section>
</template>

<script>
export default {
  name: 'ReviewsSection',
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
      observer: null,
      currentSlide: 0,
      slidesPerView: 3
    };
  },
  computed: {
    displayedReviews() {
      return this.reviews.slice(0, 6);
    },
    totalSlides() {
      return Math.ceil(this.displayedReviews.length / this.slidesPerView);
    },
    maxSlide() {
      return this.totalSlides - 1;
    }
  },
  mounted() {
    this.fetchRatings();
    this.setupScrollAnimations();
    this.updateSlidesPerView();
    window.addEventListener('resize', this.updateSlidesPerView);
  },
  beforeUnmount() {
    if (this.observer) {
      this.observer.disconnect();
    }
    window.removeEventListener('resize', this.updateSlidesPerView);
  },
  methods: {
    viewAllReviews() {
      console.log('Navigating to reviews...');
      window.history.replaceState(null, '', window.location.pathname);
      this.$router.push('/reviews').then(() => {
        console.log('Navigation successful');
      }).catch(err => {
        console.error('Navigation failed:', err);
      });
    },
    async fetchRatings() {
      try {
        const apiBase = window.location.hostname === 'localhost'
          ? 'http://localhost:3000'
          : 'http://10.179.192.60:3000';

        console.log('Fetching ratings from:', `${apiBase}/api/ratings/public`);
        const response = await fetch(`${apiBase}/api/ratings/public`);
        const data = await response.json();

        if (data.success) {
          this.reviews = (data.data.reviews || []).map(review => ({
            ...review,
            customer_photo: review.customer_photo
              ? review.customer_photo.startsWith('http')
                ? review.customer_photo
                : `${apiBase}/${review.customer_photo}`
              : null
          }));

          this.ratingSummary = data.data.summary || { average_rating: 0, total_ratings: 0 };
          this.ratingDistribution = data.data.distribution || { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
        } else {
          this.reviews = [];
        }

        this.$nextTick(() => this.setupScrollAnimations());
      } catch (error) {
        console.error('Error fetching ratings:', error);
        this.reviews = [];
      }
    },
    handleAvatarError(event) {
      event.target.style.display = 'none';
      const defaultAvatar = event.target.nextElementSibling;
      if (defaultAvatar) {
        defaultAvatar.style.display = 'flex';
      }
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
    },
    setupScrollAnimations() {
      if (this.observer) {
        this.observer.disconnect();
      }

      this.observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('animate-in');
            }
          });
        },
        {
          threshold: 0.1,
          rootMargin: '0px 0px -50px 0px'
        }
      );

      if (this.$refs.title) {
        this.observer.observe(this.$refs.title);
      }

      this.reviews.forEach((_, index) => {
        const card = this.$refs[`reviewCard${index}`];
        if (card && card[0]) {
          this.observer.observe(card[0]);
        }
      });

      if (this.$refs.ratingsSection) {
        this.observer.observe(this.$refs.ratingsSection);
      }
    },
    updateSlidesPerView() {
      if (window.innerWidth <= 600) {
        this.slidesPerView = 1;
      } else if (window.innerWidth <= 900) {
        this.slidesPerView = 2;
      } else {
        this.slidesPerView = 3;
      }
      // Reset to first slide if current slide is out of bounds
      if (this.currentSlide > this.maxSlide) {
        this.currentSlide = this.maxSlide;
      }
    },
    prevSlide() {
      if (this.currentSlide > 0) {
        this.currentSlide--;
      }
    },
    nextSlide() {
      if (this.currentSlide < this.maxSlide) {
        this.currentSlide++;
      }
    },
    goToSlide(index) {
      this.currentSlide = index;
    }
  }
};
</script>

<style scoped>
.reviews {
  padding: 30px 0;
  scroll-margin-top: 80px;
  background-color: var(--secondary);
}

.container {
  max-width: 1340px;
  margin: 0 auto;
  padding: 0 20px;
}

.section-title {
  opacity: 0;
  transform: translateY(30px);
  transition: all 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  text-align: center;
  margin-top: 0;
  margin-bottom: 30px;
}

.section-title.animate-in {
  opacity: 1;
  transform: translateY(0);
}

.section-header {
  display: flex;
  justify-content: center;
  align-items: center;
  margin-bottom: 30px;
}

.subsection-title {
  font-size: 1.1rem;
  font-weight: 400;
  margin: 0;
  color: var(--primary);
  text-align: right;
}
.ratings-section {
  opacity: 0;
  transform: translateY(30px);
  transition: all 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.ratings-section.animate-in {
  opacity: 1;
  transform: translateY(0);
}

/* Carousel Styles */
.carousel-wrapper {
  position: relative;
  padding: 0 60px;
}

.reviews-carousel {
  overflow: hidden;
  width: 100%;
}

.reviews-track {
  display: flex;
  transition: transform 0.5s ease-in-out;
}

.review-slide {
  min-width: calc(100% / 3);
  padding: 0 12px;
  box-sizing: border-box;
}

.review-card {
  background: white;
  border: 1px solid #e0e0e0;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  position: relative;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.review-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
  transform: translateY(-2px);
}

.carousel-btn {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  background: transparent;
  border: none;
  color: var(--primary);
  width: 45px;
  height: 45px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  z-index: 10;
  font-size: 1.5rem;
}

.carousel-btn:hover:not(:disabled) {
  color: var(--primary-hover);
  transform: translateY(-50%) scale(1.2);
}

.carousel-btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.carousel-btn.prev {
  left: 0;
}

.carousel-btn.next {
  right: 0;
}

.carousel-indicators {
  display: flex;
  justify-content: center;
  gap: 8px;
  margin-top: 24px;
}

.indicator-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #ddd;
  border: none;
  cursor: pointer;
  transition: all 0.3s ease;
  padding: 0;
}

.indicator-dot.active {
  background: var(--primary);
  width: 40px;
  border-radius: 5px;
}

.indicator-dot:hover {
  background: var(--primary);
  opacity: 0.7;
}

.star {
  font-size: 1.5rem;
  margin: 0 2px;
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
  width: 48px;
  height: 48px;
  border-radius: 50%;
  object-fit: cover;
}

.default-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: var(--primary);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 1.1rem;
}

.customer-details {
  flex: 1;
  min-width: 0;
}

.customer-name {
  font-weight: 600;
  margin: 0;
  color: var(--primary);
  font-size: 0.95rem;
}

.service-info {
  color: #666;
  font-size: 0.85rem;
  margin: 2px 0;
  word-break: break-word;
}

.review-date {
  color: #999;
  font-size: 0.75rem;
}

.review-rating {
  text-align: right;
  flex-shrink: 0;
}

.rating-number {
  color: #666;
  font-size: 0.85rem;
  margin-left: 8px;
}

.review-content {
  margin: 16px 0;
  line-height: 1.6;
  color: #444;
  font-size: 0.9rem;
  flex: 1;
}

.services-list {
  /* margin: 12px 0; */
  margin-top: auto;
}

.services-label {
  font-size: 0.85rem;
  color: #666;
  margin-bottom: 6px;
}

.services-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.service-tag {
  background: #f0f0f0;
  color: #444;
  padding: 3px 8px;
  border-radius: 50px;
  font-size: 0.75rem;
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
  font-size: 0.8rem;
  color: #666;
  min-width: 70px;
  font-weight: 500;
}

.no-reviews {
  text-align: center;
  color: #666;
  padding: 40px;
}

.view-all-bottom {
  text-align: center;
  margin-top: 24px;
}

.view-all-link-bottom {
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
  text-decoration: none;
  /* box-shadow: 0 4px 15px rgba(107, 70, 193, 0.3); */
}

.view-all-link-bottom:hover {
  background: var(--primary-hover);
  transform: translateY(-3px);
  text-decoration: none;
  /* box-shadow: 0 6px 20px rgba(107, 70, 193, 0.4); */
}
.view-all-link-bottom i {
  transition: transform 0.3s ease;
}

.view-all-link-bottom:hover i {
  transform: translateX(5px);
}
@media (min-width: 901px) {
  .section-header {
    padding-right: 630px;
  }
}
@media (max-width: 1200px) {
  .review-slide {
    min-width: calc(100% / 2);
  }
}

@media (max-width: 900px) {
  .review-header {
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
  }
  .section-header {
    padding-right: 0;
    justify-content: flex-start;
  }
  .review-rating {
    text-align: left;
  }

  .detailed-ratings {
    flex-direction: column;
    gap: 8px;
  }

  .carousel-wrapper {
    padding: 0 50px;
  }

  .carousel-btn {
    width: 40px;
    height: 40px;
  }
}

@media (max-width: 600px) {
  .reviews {
    padding: 40px 0;
  }

  .section-title {
    font-size: 1.8rem;
    margin-bottom: 25px;
  }

  .section-header {
    flex-direction: row;
    justify-content: center;
    align-items: center;
    gap: 12px;
    margin-bottom: 20px;
    padding-right: 0;
    padding-left: 0;
  }

  .subsection-title {
    font-size: 0.8rem;
    text-align: center;
    max-width: 100%;
  }

  .view-all-link {
    font-size: 0.7rem;
  }

  .review-slide {
    min-width: 100%;
  }

  .carousel-wrapper {
    padding: 0 45px;
  }

  .carousel-btn {
    width: 36px;
    height: 36px;
  }

  .customer-info {
    min-width: auto;
  }

  .review-card {
    padding: 18px;
  }

  .customer-avatar img,
  .default-avatar {
    width: 44px;
    height: 44px;
  }

  .customer-name {
    font-size: 0.95rem;
  }

  .service-info {
    font-size: 0.85rem;
  }

  .review-date {
    font-size: 0.75rem;
  }

  .review-content {
    font-size: 0.9rem;
  }

  .services-label {
    font-size: 0.85rem;
  }

  .service-tag {
    font-size: 0.75rem;
    padding: 4px 10px;
  }

  .aspect-label {
    font-size: 0.8rem;
    min-width: 80px;
  }

  .section-header {
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    margin-bottom: 20px;
  }
}
</style>