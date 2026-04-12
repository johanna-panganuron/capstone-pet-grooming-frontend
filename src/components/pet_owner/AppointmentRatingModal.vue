src\components\pet_owner\AppointmentRatingModal.vue
<template>
  <div v-if="show" class="modal-overlay" @click="closeModal">
    <div class="modal-container" @click.stop>
      <div class="modal-header">
        <h2 class="modal-title">
          <i class="fas fa-star"></i>
          Rate Your Experience
        </h2>
        <button @click="closeModal" class="close-btn">
          <i class="fas fa-times"></i>
        </button>
      </div>

      <div class="modal-body">
        <!-- Appointment Info Summary -->
        <div class="appointment-summary" v-if="appointment">
          <div class="summary-card">
            <div class="service-info">
  <i class="fas fa-cut"></i>
  <span>{{ appointment.service_name || 'Service' }}</span>
  <template v-if="appointment.additional_services && appointment.additional_services.length > 0">
    <template v-for="(service, index) in appointment.additional_services" :key="service.id || index">
      <span class="plus-icon">+</span>
      <span class="service-item">{{ service.name || service.service_name }}</span>
    </template>
  </template>
</div>
            <div class="pet-info" v-if="appointment.pet">
              <div class="pet-avatar">
                <img v-if="appointment.pet.photo_url || appointment.pet.photo"
                  :src="getPhotoUrl(appointment.pet.photo_url || appointment.pet.photo)" :alt="appointment.pet.name"
                  class="pet-photo" @error="handleImageError" />
                <div class="pet-placeholder"
                  :style="{ display: (appointment.pet.photo_url || appointment.pet.photo) ? 'none' : 'flex' }">
                  <i class="fas fa-paw"></i>
                </div>
              </div>
              <div class="pet-details">
                <h4>{{ appointment.pet.name || 'Pet' }}</h4>

              </div>
            </div>
          </div>
        </div>

        <!-- Rating Section -->
        <div class="rating-section">
          <h3>How was your experience?</h3>
          <div class="star-rating">
            <button v-for="star in 5" :key="star" @click="setRating(star)" @mouseover="hoverRating = star"
              @mouseleave="hoverRating = 0" class="star-btn" :class="{
                'active': star <= rating,
                'hover': star <= hoverRating && hoverRating > 0
              }">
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
          <textarea v-model="reviewText" placeholder="Tell us about your experience with the grooming service..."
            class="review-textarea" rows="4" maxlength="500"></textarea>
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
                <button v-for="star in 5" :key="`staff-${star}`" @click="aspects.staff = star" class="mini-star"
                  :class="{ 'active': star <= aspects.staff }">
                  <i class="fas fa-star"></i>
                </button>
              </div>
            </div>
            <div class="aspect-item">
              <label>Service Quality</label>
              <div class="mini-stars">
                <button v-for="star in 5" :key="`service-${star}`" @click="aspects.service = star" class="mini-star"
                  :class="{ 'active': star <= aspects.service }">
                  <i class="fas fa-star"></i>
                </button>
              </div>
            </div>
            <div class="aspect-item">
              <label>Cleanliness</label>
              <div class="mini-stars">
                <button v-for="star in 5" :key="`clean-${star}`" @click="aspects.cleanliness = star" class="mini-star"
                  :class="{ 'active': star <= aspects.cleanliness }">
                  <i class="fas fa-star"></i>
                </button>
              </div>
            </div>
            <div class="aspect-item">
              <label>Value for Money</label>
              <div class="mini-stars">
                <button v-for="star in 5" :key="`value-${star}`" @click="aspects.value = star" class="mini-star"
                  :class="{ 'active': star <= aspects.value }">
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
        <button @click="submitRating" class="btn-primary" :disabled="rating === 0 || isSubmitting">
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
  name: 'RatingModal',
  props: {
    show: {
      type: Boolean,
      default: false
    },
    appointment: {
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
          appointment_id: this.appointment.id,
          rating: this.rating,
          review: this.reviewText.trim() || null,
          aspects: this.aspects
        };

        // DEBUG LOG
        console.log('Submitting rating data:', ratingData);
        console.log('Token exists:', !!token);

        const response = await axios.post(`http://localhost:3000/api/appointments/${this.appointment.id}/rating`, ratingData, {
          headers: { Authorization: `Bearer ${token}` }
        });

        console.log('Rating response:', response.data);

        Swal.fire({
          icon: 'success',
          title: 'Thank You!',
          text: 'Your rating has been submitted successfully.',
          timer: 3000,
          showConfirmButton: false
        });

        this.$emit('rating-submitted', {
          appointmentId: this.appointment.id,
          rating: this.rating,
          review: this.reviewText,
          aspects: this.aspects
        });

        this.closeModal();

      } catch (error) {
        console.error('Error submitting rating:', error);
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
@import "@/assets/css/pet_owner/components/appointment-rating.css";  
</style>