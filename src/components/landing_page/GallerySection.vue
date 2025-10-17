<!-- src\components\landing_page\GallerySection.vue -->
<template>
  <section id="gallery" class="gallery">
    <div class="container">
      <h2 class="section-title" ref="title"><span>Gallery & Reviews</span></h2>
      
      <!-- Photo Gallery Section -->
      <div class="gallery-section">
        <div class="section-header">
          <h3 class="subsection-title">Before & After Grooming</h3>
          <a href="#" @click.prevent="viewAllGallery" class="view-all-link">
            View All <span class="arrow">→</span>
          </a>
        </div>
        <div class="gallery-grid" ref="galleryGrid" v-if="images.length > 0">
          <div 
            class="gallery-item" 
            v-for="(image, index) in displayedImages" 
            :key="index"
            :ref="`galleryItem${index}`"
            :style="{ 'animation-delay': `${index * 0.1}s` }"
          >
            <img :src="image.src" :alt="image.alt" @error="handleImageError">
          </div>
        </div>
        <div v-else class="no-images">
          <p>No gallery images available at the moment.</p>
        </div>
      </div>

      <!-- Ratings Section -->
      <div class="ratings-section" ref="ratingsSection">
        <div class="section-header">
          <h3 class="subsection-title">Customer Reviews</h3>
          <a href="#" @click.prevent="viewAllReviews" class="view-all-link">
            View All <span class="arrow">→</span>
          </a>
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
            <div class="rating-count">{{ ratingSummary.total_ratings }} reviews</div>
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
            v-for="(review, index) in displayedReviews" 
            :key="review.id"
            :ref="`reviewCard${index}`"
            :style="{ 'animation-delay': `${index * 0.1}s` }"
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
  name: 'GallerySection',
  data() {
    return {
      images: [],
      reviews: [],
      ratingSummary: {
        average_rating: 0,
        total_ratings: 0
      },
      ratingDistribution: {
        5: 0, 4: 0, 3: 0, 2: 0, 1: 0
      },
      observer: null
    };
  },
  computed: {
    displayedImages() {
      return this.images.slice(0, 8);
    },
    displayedReviews() {
      return this.reviews.slice(0, 6);
    }
  },
  mounted() {
    this.fetchImages();
    this.fetchRatings();
    this.setupScrollAnimations();
  },
  beforeUnmount() {
    if (this.observer) {
      this.observer.disconnect();
    }
  },
  methods: {
    viewAllGallery() {
      this.$router.push('/gallery');
    },
    viewAllReviews() {
  console.log('Navigating to reviews...');
  this.$router.push('/reviews').then(() => {
    console.log('Navigation successful');
  }).catch(err => {
    console.error('Navigation failed:', err);
  });
},
    async fetchImages() {
      try {
        console.log('Fetching gallery images...');
        const response = await fetch('http://localhost:3000/api/gallery/public');
        const data = await response.json();

        if (data.success && data.data && Array.isArray(data.data)) {
          this.images = data.data.map(img => {
            const imageUrl = img.image_url.startsWith('http') 
              ? img.image_url
              : `http://localhost:3000${img.image_url}`;
            
            return {
              src: imageUrl,
              alt: 'Gallery image',
              id: img.id
            };
          });
          
        } else {
          this.images = [];
        }

      } catch (error) {
        console.error('Error fetching gallery images:', error);
        this.images = [];
      }
    },

    async fetchRatings() {
      try {
        console.log('Fetching ratings...');
        
        const response = await fetch('http://localhost:3000/api/ratings/public');
        const data = await response.json();

        if (data.success) {
          this.reviews = data.data.reviews || [];
          this.ratingSummary = data.data.summary || { average_rating: 0, total_ratings: 0 };
          this.ratingDistribution = data.data.distribution || { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
          
          console.log('Loaded reviews:', this.reviews.length);
        } else {
          console.warn('No rating data received');
          this.reviews = [];
          this.ratingSummary = { average_rating: 0, total_ratings: 0 };
          this.ratingDistribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
        }

        this.$nextTick(() => {
          this.setupScrollAnimations();
        });

      } catch (error) {
        console.error('Error fetching ratings:', error);
        this.reviews = [];
        this.ratingSummary = { average_rating: 0, total_ratings: 0 };
        this.ratingDistribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
      }
    },

    handleImageError(event) {
      console.error('Image failed to load:', event.target.src);
      event.target.style.display = 'none';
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

      this.images.forEach((_, index) => {
        const item = this.$refs[`galleryItem${index}`];
        if (item && item[0]) {
          this.observer.observe(item[0]);
        }
      });

      this.reviews.forEach((_, index) => {
        const card = this.$refs[`reviewCard${index}`];
        if (card && card[0]) {
          this.observer.observe(card[0]);
        }
      });

      if (this.$refs.ratingsSection) {
        this.observer.observe(this.$refs.ratingsSection);
      }
    }
  }
};
</script>
  
<style scoped>
.gallery {
  padding: 50px 0;
  scroll-margin-top: 80px;
}

.section-title {
  opacity: 0;
  transform: translateY(30px);
  transition: all 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  text-align: center;
  margin-top: 0;
  margin-bottom: 30px; /* Explicit value */
}

.section-title.animate-in {
  opacity: 1;
  transform: translateY(0);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
}

.subsection-title {
  font-size: 1.8rem;
  font-weight: 600;
  margin: 0;
  color: var(--primary);
}

.view-all-link {
  color: var(--primary);
  text-decoration: none;
  font-weight: 500;
  font-size: 1rem;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: all 0.3s ease;
}

.view-all-link:hover {
  color: var(--primary-hover);
  gap: 10px;
}

.view-all-link .arrow {
  font-size: 1.2rem;
  transition: transform 0.3s ease;
}

.view-all-link:hover .arrow {
  transform: translateX(4px);
}

/* Gallery Section */
.gallery-section {
  margin-bottom: 80px;
}

.gallery-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 15px;
}

.gallery-item {
  opacity: 0;
  transform: translateY(50px) scale(0.9);
  overflow: hidden;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  aspect-ratio: 1;
}

.gallery-item.animate-in {
  opacity: 1;
  transform: translateY(0) scale(1);
  transition: all 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.gallery-item:hover {
  transform: translateY(-5px) scale(1.02);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
}

.gallery-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.5s ease;
}

.gallery-item:hover img {
  transform: scale(1.05);
}

/* Ratings Section */
.ratings-section {
  opacity: 0;
  transform: translateY(30px);
  transition: all 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.ratings-section.animate-in {
  opacity: 1;
  transform: translateY(0);
}

.rating-summary {
  display: flex;
  gap: 40px;
  background: #f8f9fa;
  padding: 30px;
  border-radius: 12px;
  margin-bottom: 40px;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
}

.overall-rating {
  text-align: center;
}

.rating-score {
  font-size: 3rem;
  font-weight: bold;
  color: #ffa500;
  line-height: 1;
}

.rating-stars {
  margin: 10px 0;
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

.rating-count {
  color: #666;
  font-size: 0.9rem;
}

.rating-distribution {
  flex: 1;
  max-width: 300px;
}

.rating-bar {
  display: flex;
  align-items: center;
  margin: 5px 0;
  gap: 10px;
}

.rating-label {
  font-size: 0.9rem;
  width: 30px;
  color: #666;
}

.bar-container {
  flex: 1;
  height: 8px;
  background: #e0e0e0;
  border-radius: 4px;
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  background: #ffa500;
  transition: width 0.8s ease;
}

/* Reviews - 3 Cards Per Row */
.reviews-container {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
}

.review-card {
  background: white;
  border: 1px solid #e0e0e0;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  opacity: 0;
  transform: translateY(20px);
  transition: all 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  position: relative;
  height: fit-content;
}

.review-card.animate-in {
  opacity: 1;
  transform: translateY(0);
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
}

.services-list {
  margin: 12px 0;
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

.no-images, .no-reviews {
  text-align: center;
  color: #666;
  padding: 40px;
  grid-column: 1 / -1;
}

/* Responsive Design */
@media (max-width: 1400px) {
  .gallery-grid {
    grid-template-columns: repeat(5, 1fr);
    gap: 12px;
  }
}

@media (max-width: 1200px) {
  .gallery-grid {
    grid-template-columns: repeat(4, 1fr);
  }
  
  .rating-summary {
    flex-direction: column;
    text-align: center;
    gap: 20px;
  }
  
  .reviews-container {
    grid-template-columns: repeat(2, 1fr);
    gap: 20px;
  }
}

@media (max-width: 900px) {
  .gallery-grid {
    grid-template-columns: repeat(3, 1fr);
  }
  
  .review-header {
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
  }
  
  .review-rating {
    text-align: left;
  }
  
  .detailed-ratings {
    flex-direction: column;
    gap: 8px;
  }
}

@media (max-width: 600px) {
  .gallery {
    padding: 40px 0;
  }

  .section-title {
    font-size: 1.8rem;
    margin-bottom: 25px;
  }

  .subsection-title {
    font-size: 1.1rem;
  }

  .view-all-link {
    font-size: 0.8rem;
  }

  .gallery-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
  }
  
  .reviews-container {
    grid-template-columns: 1fr;
    gap: 16px;
  }
  
  .customer-info {
    min-width: auto;
  }
  
  .rating-summary {
    padding: 20px;
    gap: 20px;
  }

  .rating-score {
    font-size: 2.5rem;
  }

  .rating-count {
    font-size: 0.85rem;
  }

  .rating-distribution {
    width: 100%;
    max-width: 100%;
  }

  .rating-bar {
    gap: 8px;
  }

  .rating-label {
    font-size: 0.9rem;
    width: 35px;
  }

  .bar-container {
    height: 10px;
    min-width: 100px;
  }

  .bar-fill {
    min-width: 3px;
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

@media (max-width: 400px) {
  .gallery-grid {
    grid-template-columns: 1fr;
  }
  
  .gallery-item {
    aspect-ratio: 4/3;
  }
}
</style>