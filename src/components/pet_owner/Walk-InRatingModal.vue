<!-- src\components\pet_owner\Walk-InRatingModal.vue -->
<template>
    <div v-if="show" class="modal-overlay" @click="closeModal">
      <div class="modal-container" @click.stop>
        <div class="modal-header">
          <h2 class="modal-title">
            <i class="fas fa-star"></i>
            Rate Your Walk-In Experience
          </h2>
          <button @click="closeModal" class="close-btn">
            <i class="fas fa-times"></i>
          </button>
        </div>
  
        <div class="modal-body">
          <!-- Walk-In Booking Summary -->
          <div class="booking-summary" v-if="booking">
            <div class="summary-card">
              <div class="service-info">
                <i class="fas fa-cut"></i>
                <span>
                  <template v-for="(service, index) in booking.services" :key="service.id">
                    {{ service.name }}
                    <span v-if="index < booking.services.length - 1" class="plus-green">+ </span>
                  </template>
                </span>
              </div>
              <div class="pet-info" v-if="booking.pet_name">
                <div class="pet-avatar">
                  <img 
                    v-if="booking.pet_photo_url"
                    :src="getPhotoUrl(booking.pet_photo_url)" 
                    :alt="booking.pet_name"
                    class="pet-photo" 
                    @error="handleImageError" 
                  />
                  <div class="pet-placeholder" 
                       :style="{ display: booking.pet_photo_url ? 'none' : 'flex' }">
                    <i class="fas fa-paw"></i>
                  </div>
                </div>
                <div class="pet-details">
                  <h4>{{ booking.pet_name }}</h4>
                 
                </div>
              </div>
            </div>
          </div>
  
          <!-- Rating Section -->
          <div class="rating-section">
            <h3>How was your experience?</h3>
            <div class="star-rating">
              <button 
                v-for="star in 5" 
                :key="star"
                @click="setRating(star)"
                @mouseover="hoverRating = star"
                @mouseleave="hoverRating = 0"
                class="star-btn"
                :class="{ 
                  'active': star <= rating,
                  'hover': star <= hoverRating && hoverRating > 0
                }"
              >
                <i class="fas fa-star"></i>
              </button>
            </div>
            <div class="rating-labels">
              <span class="rating-text" v-if="rating > 0">
                {{ getRatingText(rating) }}
              </span>
            </div>
          </div>
  
          <!-- Review Section -->
          <div class="review-section">
            <h4>Share your feedback (optional)</h4>
            <textarea 
              v-model="reviewText"
              placeholder="Tell us about your experience with the grooming service..."
              class="review-textarea"
              rows="4"
              maxlength="500"
            ></textarea>
            <div class="character-count">
              {{ reviewText.length }}/500 characters
            </div>
          </div>
  
          <!-- Service Quality Aspects (Optional) -->
          <div class="aspects-section" v-if="rating > 0">
            <h4>Rate specific aspects:</h4>
            <div class="aspects-grid">
              <div class="aspect-item">
                <label>Staff Friendliness</label>
                <div class="mini-stars">
                  <button 
                    v-for="star in 5" 
                    :key="`staff-${star}`"
                    @click="aspects.staff = star"
                    class="mini-star"
                    :class="{ 'active': star <= aspects.staff }"
                  >
                    <i class="fas fa-star"></i>
                  </button>
                </div>
              </div>
              <div class="aspect-item">
                <label>Service Quality</label>
                <div class="mini-stars">
                  <button 
                    v-for="star in 5" 
                    :key="`service-${star}`"
                    @click="aspects.service = star"
                    class="mini-star"
                    :class="{ 'active': star <= aspects.service }"
                  >
                    <i class="fas fa-star"></i>
                  </button>
                </div>
              </div>
              <div class="aspect-item">
                <label>Cleanliness</label>
                <div class="mini-stars">
                  <button 
                    v-for="star in 5" 
                    :key="`clean-${star}`"
                    @click="aspects.cleanliness = star"
                    class="mini-star"
                    :class="{ 'active': star <= aspects.cleanliness }"
                  >
                    <i class="fas fa-star"></i>
                  </button>
                </div>
              </div>
              <div class="aspect-item">
                <label>Value for Money</label>
                <div class="mini-stars">
                  <button 
                    v-for="star in 5" 
                    :key="`value-${star}`"
                    @click="aspects.value = star"
                    class="mini-star"
                    :class="{ 'active': star <= aspects.value }"
                  >
                    <i class="fas fa-star"></i>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
  
        <div class="modal-footer">
          <button @click="closeModal" class="btn-secondary">
            Cancel
          </button>
          <button 
            @click="submitRating" 
            class="btn-primary"
            :disabled="rating === 0 || isSubmitting"
          >
            <i v-if="isSubmitting" class="fas fa-spinner fa-spin"></i>
            <i v-else class="fas fa-paper-plane"></i>
            {{ isSubmitting ? 'Submitting...' : 'Submit Rating' }}
          </button>
        </div>
      </div>
    </div>
  </template>
  
  <script>
  import axios from 'axios';
  import Swal from 'sweetalert2';
  
  export default {
    name: 'WalkInRatingModal',
    props: {
      show: {
        type: Boolean,
        default: false
      },
      booking: {
        type: Object,
        default: null
      }
    },
    data() {
      return {
        rating: 0,
        hoverRating: 0,
        reviewText: '',
        isSubmitting: false,
        aspects: {
          staff: 0,
          service: 0,
          cleanliness: 0,
          value: 0
        }
      };
    },
    watch: {
      show(newVal) {
        if (newVal) {
          this.resetForm();
        }
      }
    },
    methods: {
      closeModal() {
        this.$emit('close');
      },
  
      resetForm() {
        this.rating = 0;
        this.hoverRating = 0;
        this.reviewText = '';
        this.aspects = {
          staff: 0,
          service: 0,
          cleanliness: 0,
          value: 0
        };
      },
  
      setRating(stars) {
        this.rating = stars;
        // Auto-fill aspects with the same rating if they haven't been set
        Object.keys(this.aspects).forEach(key => {
          if (this.aspects[key] === 0) {
            this.aspects[key] = stars;
          }
        });
      },
  
      getRatingText(rating) {
        const texts = {
          1: 'Poor - Very unsatisfied',
          2: 'Fair - Could be better',
          3: 'Good - Satisfied',
          4: 'Very Good - Highly satisfied',
          5: 'Excellent - Outstanding service!'
        };
        return texts[rating] || '';
      },
  
      formatDate(dateStr) {
        if (!dateStr) return 'Date not set';
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric'
        });
      },
  
      getPhotoUrl(photoPath) {
        if (!photoPath) return '';
        if (photoPath.startsWith('/uploads/')) {
          return `http://localhost:3000${photoPath}`;
        }
        if (!photoPath.startsWith('http')) {
          return `http://localhost:3000/uploads/${photoPath}`;
        }
        return photoPath;
      },
  
      handleImageError(event) {
        event.target.style.display = 'none';
        event.target.nextElementSibling.style.display = 'flex';
      },
  
      async submitRating() {
        if (this.rating === 0) {
          Swal.fire({
            icon: 'warning',
            title: 'Rating Required',
            text: 'Please select a star rating before submitting.',
            confirmButtonColor: 'var(--primary)'
          });
          return;
        }
  
        this.isSubmitting = true;
  
        try {
          const token = localStorage.getItem('authToken');
          const ratingData = {
            walk_in_booking_id: this.booking.id,
            rating: this.rating,
            review: this.reviewText.trim() || null,
            aspects: this.aspects
          };
  
          console.log('🔍 Submitting walk-in rating data:', ratingData);
          console.log('🔍 Token exists:', !!token);
  
          const response = await axios.post(`http://localhost:3000/api/walk-ins/my-bookings/${this.booking.id}/rating`, ratingData, {
            headers: { Authorization: `Bearer ${token}` }
          });
  
          console.log('✅ Walk-in rating response:', response.data);
  
          Swal.fire({
            icon: 'success',
            title: 'Thank You!',
            text: 'Your walk-in rating has been submitted successfully.',
            timer: 3000,
            showConfirmButton: false
          });
  
          this.$emit('rating-submitted', {
            bookingId: this.booking.id,
            rating: this.rating,
            review: this.reviewText,
            aspects: this.aspects
          });
  
          this.closeModal();
  
        } catch (error) {
          console.error('Error submitting walk-in rating:', error);
          const errorMessage = error.response?.data?.message || 'Failed to submit rating. Please try again.';
          
          Swal.fire({
            icon: 'error',
            title: 'Submission Failed',
            text: errorMessage,
            confirmButtonColor: '#ef4444'
          });
        } finally {
          this.isSubmitting = false;
        }
      }
    }
  };
  </script>
  
  <style scoped>
  .modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.6);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 10000;
    padding: 1rem;
  }
  
  .modal-container {
    background: white;
    border-radius: 16px;
    width: 100%;
    max-width: 650px;
    max-height: 90vh;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  }
  
  .modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1.5rem;
    border-bottom: 1px solid #e5e7eb;
    background: var(--primary);
    color: white;
  }
  
  .modal-title {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    margin: 0;
    font-size: 1.3rem;
    font-weight: 600;
  }
  
  .modal-title i {
    font-size: 1.4rem;
    color: #fbbf24;
  }
  
  .close-btn {
    background: rgba(255, 255, 255, 0.2);
    border: none;
    color: white;
    padding: 0.5rem;
    border-radius: 50%;
    cursor: pointer;
    transition: background-color 0.2s ease;
    width: 36px;
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  
  .close-btn:hover {
    background: rgba(255, 255, 255, 0.3);
  }
  
  .modal-body {
    flex: 1;
    padding: 1.5rem;
    overflow-y: auto;
  }
  
  /* Booking Summary */
  .booking-summary {
    margin-bottom: 2rem;
  }
  
  .summary-card {
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    padding: 1rem;
  }
  
  .service-info {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-bottom: 0.75rem;
    color: var(--primary);
    font-weight: 600;
  }
  
  .plus-green {
    color: #10b981;
    font-weight: bold;
  }
  
  .pet-info {
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }
  
  .pet-avatar {
    width: 45px;
    height: 45px;
    border-radius: 50%;
    overflow: hidden;
    position: relative;
    flex-shrink: 0;
  }
  
  .pet-photo {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  
  .pet-placeholder {
    width: 100%;
    height: 100%;
    background: linear-gradient(135deg, var(--primary), #8b5cf6);
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-size: 1.2rem;
  }
  
  .pet-details h4 {
    margin: 0 0 0.25rem 0;
    color: var(--primary);
    font-size: 1rem;
  }
  
  .pet-details span {
    color: #6b7280;
    font-size: 0.85rem;
    display: block;
  }
  
  .booking-id {
    color: #9ca3af;
    font-size: 0.8rem;
    margin-top: 0.25rem;
  }
  
  /* Rating Section */
  .rating-section {
    text-align: center;
    margin-bottom: 2rem;
  }
  
  .rating-section h3 {
    color: var(--primary);
    margin-bottom: 1rem;
    font-size: 1.2rem;
  }
  
  .star-rating {
    display: flex;
    justify-content: center;
    gap: 0.5rem;
    margin-bottom: 1rem;
  }
  
  .star-btn {
    background: none;
    border: none;
    font-size: 2.5rem;
    color: #d1d5db;
    cursor: pointer;
    transition: all 0.2s ease;
    padding: 0.25rem;
  }
  
  .star-btn:hover,
  .star-btn.hover {
    color: #fbbf24;
    transform: scale(1.1);
  }
  
  .star-btn.active {
    color: #fbbf24;
  }
  
  .rating-labels {
    min-height: 24px;
  }
  
  .rating-text {
    color: var(--primary);
    font-weight: 600;
    font-size: 1.1rem;
  }
  
  /* Review Section */
  .review-section {
    margin-bottom: 2rem;
  }
  
  .review-section h4 {
    color: var(--primary);
    margin-bottom: 0.75rem;
    font-size: 1rem;
  }
  
  .review-textarea {
    width: 100%;
    padding: 0.75rem;
    border: 2px solid #e5e7eb;
    border-radius: 8px;
    resize: vertical;
    font-family: inherit;
    font-size: 0.9rem;
    line-height: 1.4;
    transition: border-color 0.2s ease;
  }
  
  .review-textarea:focus {
    border-color: var(--primary);
    outline: none;
    box-shadow: 0 0 0 3px rgba(107, 70, 193, 0.1);
  }
  
  .character-count {
    text-align: right;
    color: #9ca3af;
    font-size: 0.8rem;
    margin-top: 0.5rem;
  }
  
  /* Aspects Section */
  .aspects-section {
    margin-bottom: 1rem;
  }
  
  .aspects-section h4 {
    color: var(--primary);
    margin-bottom: 1rem;
    font-size: 1rem;
  }
  
  .aspects-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1rem;
  }
  
  .aspect-item {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }
  
  .aspect-item label {
    font-size: 0.9rem;
    color: #374151;
    font-weight: 500;
  }
  
  .mini-stars {
    display: flex;
    gap: 0.25rem;
  }
  
  .mini-star {
    background: none;
    border: none;
    font-size: 1rem;
    color: #d1d5db;
    cursor: pointer;
    transition: color 0.2s ease;
    padding: 0.1rem;
  }
  
  .mini-star:hover,
  .mini-star.active {
    color: #fbbf24;
  }
  
  /* Modal Footer */
  .modal-footer {
    display: flex;
    justify-content: flex-end;
    gap: 1rem;
    padding: 1.5rem;
    border-top: 1px solid #e5e7eb;
    background: #f9fafb;
  }
  
  .btn-secondary {
    padding: 0.75rem 1.5rem;
    border: 1px solid #d1d5db;
    background: white;
    color: #374151;
    border-radius: 8px;
    cursor: pointer;
    font-weight: 500;
    transition: all 0.2s ease;
  }
  
  .btn-secondary:hover {
    background: #f3f4f6;
    border-color: #9ca3af;
  }
  
  .btn-primary {
    padding: 0.75rem 1.5rem;
    background: var(--primary);
    color: white;
    border: none;
    border-radius: 8px;
    cursor: pointer;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    transition: all 0.2s ease;
  }
  
  .btn-primary:hover:not(:disabled) {
    background: var(--primary-hover);
    transform: translateY(-1px);
  }
  
  .btn-primary:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
  }
  
  /* Action button styles for card actions */
  .action-btn.rate-btn {
    background: linear-gradient(135deg, #fbbf24, #f59e0b);
    color: white;
    border: none;
    padding: 0.5rem 0.75rem;
    border-radius: 6px;
    cursor: pointer;
    font-size: 0.8rem;
    font-weight: 500;
    display: flex;
    align-items: center;
    gap: 0.4rem;
    transition: all 0.2s ease;
    text-decoration: none;
    min-width: auto;
  }
  
  .action-btn.rate-btn:hover {
    background: linear-gradient(135deg, #f59e0b, #d97706);
    transform: translateY(-1px);
  }
  
  .rating-display {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.3rem 0.6rem;
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 6px;
    font-size: 0.8rem;
  }
  
  .rating-display .stars {
    display: flex;
    gap: 0.1rem;
  }
  
  .rating-display .stars i {
    font-size: 0.8rem;
    color: #d1d5db;
  }
  
  .rating-display .stars i.filled {
    color: #fbbf24;
  }
  
  .rating-text {
    color: #6b7280;
    font-weight: 500;
  }
  
  /* Mobile Responsive */
  @media (max-width: 768px) {
    .modal-container {
      margin: 0.5rem;
      max-height: 95vh;
    }
  
    .modal-header {
      padding: 1rem;
    }
  
    .modal-title {
      font-size: 1.1rem;
    }
  
    .modal-body {
      padding: 1rem;
    }
  
    .star-btn {
      font-size: 2rem;
    }
  
    .aspects-grid {
      grid-template-columns: 1fr;
      gap: 0.75rem;
    }
  
    .modal-footer {
      padding: 1rem;
      flex-direction: column;
    }
  
    .btn-secondary,
    .btn-primary {
      width: 100%;
      justify-content: center;
    }
  }
  
  @media (max-width: 480px) {
    .modal-container {
      margin: 0.25rem;
    }
  
    .modal-header {
      padding: 0.75rem;
    }
  
    .modal-title {
      font-size: 1rem;
    }
  
    .modal-body {
      padding: 0.75rem;
    }
  
    .star-btn {
      font-size: 1.8rem;
      gap: 0.25rem;
    }
  
    .summary-card {
      padding: 0.75rem;
    }
  
    .pet-info {
      gap: 0.5rem;
    }
  
    .pet-avatar {
      width: 40px;
      height: 40px;
    }
  
    .review-textarea {
      padding: 0.6rem;
      font-size: 0.85rem;
    }
  
    .modal-footer {
      padding: 0.75rem;
      gap: 0.75rem;
    }
  }
  </style>