<template>
  <div v-if="show" class="modal-overlay" @click.self="closeModal">

    <div class="modal-container">
      <div class="modal-header">
        <div class="header-content">
          <h2 class="modal-title">
            My Walk-In Booking Details
          </h2>

        </div>
        <button @click="closeModal" class="close-btn">
          <i class="fas fa-times"></i>
        </button>
      </div>

      <div class="modal-body" v-if="booking">
        <!-- Booking Information -->
        <div class="info-section">
          <div class="section-header">
            <h3><i class="fas fa-clipboard-list"></i> Booking Information</h3>
          </div>
          <div class="info-grid">
            <div class="info-item">
              <label>Booking ID:</label>
              <span class="booking-id">#{{ booking.id }}</span>
            </div>
            <div class="info-item">
              <label>Queue Number:</label>
              <span class="queue-display">#{{ booking.queue_number }}</span>
            </div>
            <div class="info-item">
              <label>Time Slot:</label>
              <span class="time-slot">{{ booking.time_slot }}</span>
            </div>
            <div class="info-item">
              <label>Booking Date:</label>
              <span class="booking-date">{{ formatDate(booking.created_at) }}</span>
            </div>
            <div class="info-item">
              <label>Status:</label>
              <span class="status-display" :class="booking.status">
                {{ formatStatus(booking.status) }}
              </span>
            </div>
            <div v-if="booking.updated_at && booking.updated_at !== booking.created_at" class="info-item">
              <label>Last Updated:</label>
              <span>{{ formatDateTime(booking.updated_at) }}</span>
            </div>

            <!-- Current Active Session Info -->
            <div v-if="booking.active_session" class="info-item session-info">
              <label>Current Session:</label>
              <span class="session-details-inline">
                <div class="session-status-badge active">In Session</div>
                <div class="session-time">Started: {{ formatDateTime(booking.active_session.start_time) }}</div>
                <div class="session-duration">Duration: {{ getSessionDuration(booking.active_session.start_time) }}</div>
              </span>
            </div>

            <!-- Completed Sessions Summary -->
            <div
              v-if="booking.session_history && booking.session_history.filter(s => s.status === 'completed').length > 0"
              class="info-item session-info">
              <label>Completed Sessions:</label>
              <span class="completed-sessions-summary">
                <div v-for="(session, index) in booking.session_history.filter(s => s.status === 'completed')"
                  :key="session.id" class="completed-session-item">
                  <div class="session-time-small">{{ formatDateTime(session.start_time) }} - {{
                    formatDateTime(session.end_time) }}</div>
                  <div class="session-duration-small">Duration: {{ formatSessionDuration(session.duration_minutes) }}
                  </div>
                </div>
              </span>
            </div>
          </div>
        </div>

        <!-- Special Notes -->
        <div v-if="booking.special_notes" class="info-section">
          <div class="section-header">
            <h3><i class="fas fa-sticky-note"></i> Special Notes</h3>
          </div>
          <div class="notes-content">
            <p>{{ booking.special_notes }}</p>
          </div>
        </div>


        <!-- Services Information -->
        <div class="info-section">
          <div class="section-header">
            <h3><i class="fas fa-cut"></i> Services & Pricing</h3>
          </div>

          <!-- Multiple Services Display -->
          <div v-if="booking.services && booking.services.length > 0" class="services-section">
            <div class="services-table">
              <div class="table-header">
                <span>Service Name</span>
                <span>Type</span>
                <span>Price</span>
              </div>
              <div v-for="(service, index) in booking.services" :key="service.id" class="service-row"
                :class="{ 'addon-service': service.is_addon }">
                <span class="service-name">
                  <i v-if="service.is_addon" class="fas fa-plus addon-icon" title="Add-on Service"></i>
                  {{ service.name }}
                  <small v-if="service.description" class="service-description">
                    {{ service.description }}
                  </small>
                </span>
                <span class="service-type">
                  <span class="type-badge" :class="{ 'addon': service.is_addon }">
                    {{ service.is_addon ? 'Add-on' : 'Main Service' }}
                  </span>
                </span>
                <span class="service-price">₱{{ parseFloat(service.price).toFixed(2) }}</span>
              </div>
            </div>
          </div>

          <!-- Single Service Display (Backward Compatibility) -->
          <div v-else-if="booking.service_name" class="single-service">
            <div class="service-card">
              <h4>{{ booking.service_name }}</h4>
              <p v-if="booking.service_description">{{ booking.service_description }}</p>
              <div class="service-price">₱{{ parseFloat(booking.base_price).toFixed(2) }}</div>
            </div>
          </div>

          <!-- Pricing Breakdown -->
          <div class="pricing-breakdown">
            <div class="pricing-row">
              <span>Services Subtotal:</span>
              <span>₱{{ calculateServicesTotal().toFixed(2) }}</span>
            </div>
            <div v-if="booking.matted_coat_fee > 0" class="pricing-row matted-fee">
              <span>Matted Coat Fee:</span>
              <span>₱{{ parseFloat(booking.matted_coat_fee).toFixed(2) }}</span>
            </div>
            <div class="pricing-row total-row">
              <span><strong>Total Amount:</strong></span>
              <span class="total-amount"><strong>₱{{ parseFloat(booking.total_amount).toFixed(2) }}</strong></span>
            </div>
          </div>
        </div>

        <!-- Groomer Information -->
        <div class="info-section">
          <div class="section-header">
            <h3><i class="fas fa-user-tie"></i> Assigned Groomer</h3>
          </div>
          <div class="groomer-card">
            <div class="groomer-avatar">
              <img v-if="booking.groomer_photo_url" :src="getGroomerPhotoUrl(booking.groomer_photo_url)"
                :alt="booking.groomer_name" class="groomer-photo" @error="handleGroomerPhotoError" />
              <img v-else src="/default-profile.png" :alt="booking.groomer_name" class="groomer-photo default-photo" />
            </div>
            <div class="groomer-info">
              <h4>{{ booking.groomer_name }}</h4>
              <!-- <p class="groomer-role">Professional Pet Groomer</p> -->
              <div v-if="booking.groomer_change_reason" class="groomer-change">
                <i class="fas fa-info-circle"></i>
                <small>Groomer changed: {{ booking.groomer_change_reason }}</small>
              </div>
            </div>
          </div>
        </div>

        <!-- Payment Information -->
        <div class="info-section">
          <div class="section-header">
            <h3><i class="fas fa-credit-card"></i> Payment Information</h3>
          </div>
          <div class="payment-grid">
            <div class="payment-item">
              <label>Payment Methods:</label>
              <span class="payment-methods">
                <span v-for="(method, index) in getAllPaymentMethods()" :key="index" class="payment-method-badge">
                  {{ method }}
                  <span v-if="index < getAllPaymentMethods().length - 1">, </span>
                </span>
              </span>
            </div>
            <div class="payment-item">
              <label>Payment Status:</label>
              <span class="payment-status" :class="booking.payment_status">
                {{ formatPaymentStatus(booking.payment_status) }}
              </span>
            </div>
            <div class="payment-item">
              <label>Amount Paid:</label>
              <span class="amount-paid">₱{{ parseFloat(booking.total_amount).toFixed(2) }}</span>
            </div>
            <!-- Payment History -->
            <div v-if="hasMultiplePayments()" class="payment-item payment-history">
              <label>Payment Breakdown:</label>
              <div class="payment-breakdown">
                <div v-for="(payment, index) in getPaymentBreakdown()" :key="index" class="breakdown-item">
                  <span class="breakdown-method">
                    <i :class="getPaymentIcon(payment.method)"></i>
                    {{ payment.method }}:
                  </span>
                  <span class="breakdown-amount">₱{{ payment.amount.toFixed(2) }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Photos Section -->
        <div v-if="booking.has_photos" class="info-section">
          <div class="section-header">
            <h3><i class="fas fa-camera"></i> Grooming Photos</h3>
          </div>
          <div class="photos-grid">
            <div v-if="booking.has_before_photo" class="photo-card">
              <h4>Before Grooming</h4>
              <div class="photo-container">
                <img :src="getPhotoUrl(booking.before_photo_url)" :alt="`${booking.pet_name} before grooming`"
                  class="grooming-photo"
                  @click="viewFullPhoto(getPhotoUrl(booking.before_photo_url), 'Before Grooming')" />
              </div>
            </div>
            <div v-if="booking.has_after_photo" class="photo-card">
              <h4>After Grooming</h4>
              <div class="photo-container">
                <img :src="getPhotoUrl(booking.after_photo_url)" :alt="`${booking.pet_name} after grooming`"
                  class="grooming-photo" @click="viewFullPhoto(getPhotoUrl(booking.after_photo_url), 'After Grooming')" />
              </div>
            </div>
          </div>
        </div>
        <div v-if="booking.upload_notes" class="info-section">
          <div class="section-header">
            <h3><i class="fas fa-sticky-note"></i> Grooming Notes</h3>
          </div>
          <div class="notes-content">
            <p>{{ booking.upload_notes }}</p>
          </div>
        </div>
        <!-- Rating Information -->
        <div v-if="booking.has_rating && booking.rating_data" class="info-section">
          <div class="section-header">
            <h3><i class="fas fa-star"></i> Your Rating & Review</h3>
          </div>

          <div class="rating-display-card">
            <div class="rating-overview">
              <div class="main-rating">
                <div class="rating-stars">
                  <i v-for="star in 5" :key="star" class="fas fa-star"
                    :class="{ 'filled': star <= booking.rating_data.rating }"></i>
                </div>
                <div class="rating-number">{{ booking.rating_data.rating }}/5</div>
                <div class="rating-date">Rated on {{ formatDateTime(booking.rating_data.created_at) }}</div>
              </div>
            </div>

            <!-- Aspect Ratings -->
            <div class="aspect-ratings" v-if="hasAspectRatings()">
              <h4>Service Aspects</h4>
              <div class="aspects-grid">
                <div class="aspect-item" v-if="booking.rating_data.staff_rating > 0">
                  <label>Staff Friendliness</label>
                  <div class="aspect-stars">
                    <i v-for="star in 5" :key="`staff-${star}`" class="fas fa-star"
                      :class="{ 'filled': star <= booking.rating_data.staff_rating }"></i>
                    <span class="aspect-score">{{ booking.rating_data.staff_rating }}/5</span>
                  </div>
                </div>

                <div class="aspect-item" v-if="booking.rating_data.service_rating > 0">
                  <label>Service Quality</label>
                  <div class="aspect-stars">
                    <i v-for="star in 5" :key="`service-${star}`" class="fas fa-star"
                      :class="{ 'filled': star <= booking.rating_data.service_rating }"></i>
                    <span class="aspect-score">{{ booking.rating_data.service_rating }}/5</span>
                  </div>
                </div>

                <div class="aspect-item" v-if="booking.rating_data.cleanliness_rating > 0">
                  <label>Cleanliness</label>
                  <div class="aspect-stars">
                    <i v-for="star in 5" :key="`clean-${star}`" class="fas fa-star"
                      :class="{ 'filled': star <= booking.rating_data.cleanliness_rating }"></i>
                    <span class="aspect-score">{{ booking.rating_data.cleanliness_rating }}/5</span>
                  </div>
                </div>

                <div class="aspect-item" v-if="booking.rating_data.value_rating > 0">
                  <label>Value for Money</label>
                  <div class="aspect-stars">
                    <i v-for="star in 5" :key="`value-${star}`" class="fas fa-star"
                      :class="{ 'filled': star <= booking.rating_data.value_rating }"></i>
                    <span class="aspect-score">{{ booking.rating_data.value_rating }}/5</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Review Text -->
            <div class="review-display" v-if="booking.rating_data.review">
              <h4>Your Review</h4>
              <div class="review-content">
                <i class="fas fa-quote-left"></i>
                <p>{{ booking.rating_data.review }}</p>
                <i class="fas fa-quote-right"></i>
              </div>
            </div>
          </div>
        </div>

        <!-- Show rating prompt for completed bookings without ratings -->
        <div class="info-section" v-else-if="booking.status === 'completed' && !booking.has_rating">
          <div class="section-header">
            <h3><i class="fas fa-star"></i> Rate Your Experience</h3>
          </div>

          <div class="rating-prompt-card">
            <div class="prompt-content">
              <i class="fas fa-star-half-alt"></i>
              <div class="prompt-text">
                <h4>Share your walk-in experience!</h4>
                <p>Help other pet owners by rating your grooming service</p>
              </div>
            </div>
            <button class="rate-now-btn" @click="$emit('show-rating-modal', booking)">
              <i class="fas fa-star"></i>
              Rate Now
            </button>
          </div>
        </div>

        <!-- Cancellation Information -->
        <div v-if="booking.status === 'cancelled'" class="info-section cancellation-section">
          <div class="section-header">
            <h3><i class="fas fa-ban"></i> Cancellation Information</h3>
          </div>
          <div class="cancellation-details">
            <div class="info-item">
              <label>Cancelled By:</label>
              <span>{{ formatCancelledBy(booking.cancelled_by) }}</span>
            </div>
            <div v-if="booking.cancellation_reason" class="info-item">
              <label>Reason:</label>
              <span>{{ booking.cancellation_reason }}</span>
            </div>
            <div v-if="booking.refund_eligible !== null" class="info-item">
              <label>Refund Status:</label>
              <span :class="booking.refund_eligible ? 'refund-eligible' : 'no-refund'">
                {{ booking.refund_eligible ? 'Eligible for Refund' : 'No Refund' }}
              </span>
            </div>
          </div>
        </div>

        <!-- Reschedule Information -->
        <div v-if="booking.reschedule_reason" class="info-section">
          <div class="section-header">
            <h3><i class="fas fa-calendar-alt"></i> Reschedule Information</h3>
          </div>
          <div class="reschedule-details">
            <p><strong>Reason:</strong> {{ booking.reschedule_reason }}</p>
          </div>
        </div>
      </div>

      <!-- Modal Footer -->
      <div class="modal-footer">
        <div class="footer-actions">
          <button @click="closeModal" class="close-footer-btn">
            <i class="fas fa-times"></i>
            Close
          </button>
        </div>
      </div>
    </div>

    <!-- Photo Viewer Modal -->
    <div v-if="showPhotoViewer" class="photo-viewer-overlay" @click="closePhotoViewer">
      <div class="photo-viewer-content" @click.stop>
        <div class="photo-viewer-header">
          <h3>{{ currentPhotoTitle }}</h3>
          <button @click="closePhotoViewer" class="photo-close-btn">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="photo-viewer-body">
          <img :src="currentPhotoUrl" :alt="currentPhotoTitle" class="full-photo" />
        </div>
      </div>
    </div>
  </div>
</template>
  
<script>
import axios from 'axios';

export default {
  name: 'WalkInDetails',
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
      showPhotoViewer: false,
      currentPhotoUrl: '',
      currentPhotoTitle: '',
      sessionTimer: null,
      currentTime: new Date()
    };
  },
  watch: {
  booking: {
    handler(newBooking, oldBooking) {
      console.log('=== BOOKING WATCH TRIGGERED (Pet Owner) ===');
      console.log('New booking:', newBooking);
      console.log('Active session:', newBooking?.active_session);
      console.log('Session history:', newBooking?.session_history);
      
      // ADD THESE PHOTO DEBUG LOGS
      if (newBooking) {
        console.log('=== PHOTO DEBUG ===');
        console.log('before_photo:', newBooking.before_photo);
        console.log('after_photo:', newBooking.after_photo);
        console.log('before_photo_url:', newBooking.before_photo_url);
        console.log('after_photo_url:', newBooking.after_photo_url);
        console.log('has_before_photo:', newBooking.has_before_photo);
        console.log('has_after_photo:', newBooking.has_after_photo);
        console.log('has_photos:', newBooking.has_photos);
        console.log('==================');
      }

      if (newBooking?.active_session) {
        this.startSessionTimer();
      } else {
        this.stopSessionTimer();
      }
    },
    immediate: true,
    deep: true
  },

  show: {
    handler(newShow) {
      if (newShow && this.booking) {
        console.log('=== PET OWNER MODAL OPENED ===');
        console.log('Booking data:', this.booking);
        console.log('Active session:', this.booking.active_session);
        console.log('Session history:', this.booking.session_history);
        
        // ADD THESE PHOTO DEBUG LOGS
        console.log('=== PHOTO INFO ON MODAL OPEN ===');
        console.log('before_photo:', this.booking.before_photo);
        console.log('after_photo:', this.booking.after_photo);
        console.log('has_photos:', this.booking.has_photos);
        console.log('===================================');
      }
    },
    immediate: true
  }
},

  mounted() {
    if (this.booking?.active_session) {
      this.startSessionTimer();
    }
  },

  beforeUnmount() {
    this.stopSessionTimer();
  },

  methods: {
    closeModal() {
      this.$emit('close');
    },

    formatStatus(status) {
      const statusMap = {
        'pending': 'Waiting',
        'in_progress': 'In Session',
        'completed': 'Completed',
        'cancelled': 'Cancelled'
      };
      return statusMap[status] || status;
    },

    formatPaymentStatus(status) {
      return status?.charAt(0).toUpperCase() + status?.slice(1) || 'Unknown';
    },

    formatCancelledBy(cancelledBy) {
      const cancelledByMap = {
        'owner': 'Business Owner',
        'staff': 'Staff Member',
        'customer': 'You'
      };
      return cancelledByMap[cancelledBy] || cancelledBy;
    },

    formatDate(dateString) {
      if (!dateString) return 'N/A';
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    },

    formatDateTime(dateString) {
      if (!dateString) return 'N/A';
      return new Date(dateString).toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    },

    getPaymentIcon(method) {
      const icons = {
        'Cash': 'fas fa-money-bill-wave',
        'Gcash': 'fas fa-mobile-alt',
      };
      return icons[method] || 'fas fa-credit-card';
    },

    calculateServicesTotal() {
      if (this.booking?.services && this.booking.services.length > 0) {
        return this.booking.services.reduce((total, service) => {
          return total + parseFloat(service.price || 0);
        }, 0);
      }
      return parseFloat(this.booking?.base_price || 0);
    },

    startSessionTimer() {
      this.stopSessionTimer();
      this.sessionTimer = setInterval(() => {
        this.currentTime = new Date();
      }, 1000);
    },

    stopSessionTimer() {
      if (this.sessionTimer) {
        clearInterval(this.sessionTimer);
        this.sessionTimer = null;
      }
    },

    // Photo URL methods 
    getPetPhotoUrl(photoPath) {
      if (!photoPath) return '';
      return `http://localhost:3000${photoPath}`;
    },

    handleGroomerPhotoError(event) {
      console.log('Groomer photo failed to load, using default image');
      event.target.src = require('/default-profile.png');
    },

    getGroomerPhotoUrl(photoPath) {
      if (!photoPath) return require('/default-profile.png');

      // If it's already a full URL or data URL, return as is
      if (photoPath.startsWith('http') || photoPath.startsWith('data:')) {
        return photoPath;
      }

      // If it's a relative path, construct the full URL
      return `http://localhost:3000${photoPath}`;
    },

    getPhotoUrl(photoPath) {
  console.log('=== GET PHOTO URL ===');
  console.log('Input photoPath:', photoPath);
  
  if (!photoPath) {
    console.log('No photo path provided');
    return '';
  }
  
  let finalUrl = '';
  
  // If it's already a full URL, return as-is
  if (photoPath.startsWith('http')) {
    finalUrl = photoPath;
    console.log('Full URL detected:', finalUrl);
    return finalUrl;
  }
  
  // If path already starts with /uploads/, use it directly
  if (photoPath.startsWith('/uploads/')) {
    finalUrl = `http://localhost:3000${photoPath}`;
    console.log('Path with /uploads/ detected:', finalUrl);
    return finalUrl;
  }
  
  // If path starts with uploads/ (no leading slash), add the slash
  if (photoPath.startsWith('uploads/')) {
    finalUrl = `http://localhost:3000/${photoPath}`;
    console.log('Path without leading slash detected:', finalUrl);
    return finalUrl;
  }
  
  // FIX: If path starts with grooming-photos/, add /uploads/ prefix
  if (photoPath.startsWith('grooming-photos/')) {
    finalUrl = `http://localhost:3000/uploads/${photoPath}`;
    console.log('Grooming photos path detected:', finalUrl);
    return finalUrl;
  }
  
  // Default fallback
  finalUrl = `http://localhost:3000/uploads/grooming-photos/${photoPath}`;
  console.log('Default path construction:', finalUrl);
  return finalUrl;
},

    getSessionDuration(startTime) {
      if (!startTime) return '00:00:00';

      const start = new Date(startTime);
      const now = this.currentTime;
      const diffMs = now - start;

      if (diffMs < 0) return '00:00:00';

      const diffSecs = Math.floor(diffMs / 1000);
      const hours = Math.floor(diffSecs / 3600);
      const minutes = Math.floor((diffSecs % 3600) / 60);
      const seconds = diffSecs % 60;

      return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    },

    formatSessionDuration(durationMinutes) {
      if (!durationMinutes || durationMinutes < 60) {
        return `${durationMinutes || 0} minutes`;
      }

      const hours = Math.floor(durationMinutes / 60);
      const minutes = durationMinutes % 60;
      return minutes > 0 ? `${hours} hour${hours > 1 ? 's' : ''} ${minutes} minute${minutes > 1 ? 's' : ''}` : `${hours} hour${hours > 1 ? 's' : ''}`;
    },

    // Payment methods handling
    getAllPaymentMethods() {
      if (!this.booking) return [];

      console.log('Pet Owner - Booking payment data:', {
        payment_history: this.booking.payment_history,
        payment_method: this.booking.payment_method
      });

      // Use real payment history from backend if available
      if (this.booking.payment_history && this.booking.payment_history.length > 0) {
        const methods = [...new Set(this.booking.payment_history.map(payment => payment.payment_method))];
        console.log('Using payment history methods:', methods);
        return methods;
      }

      // Fallback to single payment method
      console.log('Using single payment method:', this.booking.payment_method);
      return this.booking.payment_method ? [this.booking.payment_method] : [];
    },

    hasMultiplePayments() {
      return this.getAllPaymentMethods().length > 1;
    },

    getPaymentBreakdown() {
      if (!this.booking) return [];

      console.log('Pet Owner - Getting payment breakdown for booking:', this.booking.id);

      // Use real payment history from backend if available
      if (this.booking.payment_history && this.booking.payment_history.length > 0) {
        const breakdown = this.booking.payment_history.map(payment => ({
          method: payment.payment_method,
          amount: parseFloat(payment.amount || 0),
          type: payment.payment_type,
          date: payment.created_at,
          service_ids: payment.service_ids || []
        }));
        console.log('Using payment history breakdown:', breakdown);
        return breakdown;
      }

      // Fallback for single payment
      if (this.booking.payment_method) {
        return [{
          method: this.booking.payment_method,
          amount: parseFloat(this.booking.total_amount || 0),
          type: 'initial',
          date: this.booking.created_at,
          service_ids: []
        }];
      }

      return [];
    },

    viewFullPhoto(url, title) {
      this.currentPhotoUrl = url;
      this.currentPhotoTitle = title;
      this.showPhotoViewer = true;
    },
    hasAspectRatings() {
      if (!this.booking?.rating_data) return false;
      const { staff_rating, service_rating, cleanliness_rating, value_rating } = this.booking.rating_data;
      return staff_rating > 0 || service_rating > 0 || cleanliness_rating > 0 || value_rating > 0;
    },
    closePhotoViewer() {
      this.showPhotoViewer = false;
      this.currentPhotoUrl = '';
      this.currentPhotoTitle = '';
    }
  }
};
</script>
    
<style scoped>
@import "@/assets/css/pet_owner/components/walk-in-details.css";
</style>