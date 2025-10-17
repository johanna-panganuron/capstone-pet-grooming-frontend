<!-- src/components/pet_owner/Walk-InDetails.vue -->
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
                   <div class="session-duration-small">Duration: {{ formatSessionDuration(session.duration_minutes) }}</div>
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
                  :alt="booking.groomer_name" class="groomer-photo" />
                <div v-else class="default-avatar">
                  <i class="fas fa-user"></i>
                </div>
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

          <!-- Rating Information -->
          <div v-if="booking.has_rating && booking.rating_data" class="info-section">
            <div class="section-header">
              <h3><i class="fas fa-star"></i> Your Rating & Review</h3>
            </div>
            
            <div class="rating-display-card">
              <div class="rating-overview">
                <div class="main-rating">
                  <div class="rating-stars">
                    <i 
                      v-for="star in 5" 
                      :key="star"
                      class="fas fa-star"
                      :class="{ 'filled': star <= booking.rating_data.rating }"
                    ></i>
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
                      <i 
                        v-for="star in 5" 
                        :key="`staff-${star}`"
                        class="fas fa-star"
                        :class="{ 'filled': star <= booking.rating_data.staff_rating }"
                      ></i>
                      <span class="aspect-score">{{ booking.rating_data.staff_rating }}/5</span>
                    </div>
                  </div>
                  
                  <div class="aspect-item" v-if="booking.rating_data.service_rating > 0">
                    <label>Service Quality</label>
                    <div class="aspect-stars">
                      <i 
                        v-for="star in 5" 
                        :key="`service-${star}`"
                        class="fas fa-star"
                        :class="{ 'filled': star <= booking.rating_data.service_rating }"
                      ></i>
                      <span class="aspect-score">{{ booking.rating_data.service_rating }}/5</span>
                    </div>
                  </div>
                  
                  <div class="aspect-item" v-if="booking.rating_data.cleanliness_rating > 0">
                    <label>Cleanliness</label>
                    <div class="aspect-stars">
                      <i 
                        v-for="star in 5" 
                        :key="`clean-${star}`"
                        class="fas fa-star"
                        :class="{ 'filled': star <= booking.rating_data.cleanliness_rating }"
                      ></i>
                      <span class="aspect-score">{{ booking.rating_data.cleanliness_rating }}/5</span>
                    </div>
                  </div>
                  
                  <div class="aspect-item" v-if="booking.rating_data.value_rating > 0">
                    <label>Value for Money</label>
                    <div class="aspect-stars">
                      <i 
                        v-for="star in 5" 
                        :key="`value-${star}`"
                        class="fas fa-star"
                        :class="{ 'filled': star <= booking.rating_data.value_rating }"
                      ></i>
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
          'Card': 'fas fa-credit-card'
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
  
      // Photo URL methods - adjusted for customer API endpoints
      getPetPhotoUrl(photoPath) {
        if (!photoPath) return '';
        return `http://localhost:3000${photoPath}`;
      },
  
      getGroomerPhotoUrl(photoPath) {
        if (!photoPath) return '';
        return `http://localhost:3000${photoPath}`;
      },
  
      getPhotoUrl(photoPath) {
        if (!photoPath) return '';
        return `http://localhost:3000/uploads/grooming-photos/${photoPath}`;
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
  
        console.log('🔍 Pet Owner - Booking payment data:', {
          payment_history: this.booking.payment_history,
          payment_method: this.booking.payment_method
        });
  
        // Use real payment history from backend if available
        if (this.booking.payment_history && this.booking.payment_history.length > 0) {
          const methods = [...new Set(this.booking.payment_history.map(payment => payment.payment_method))];
          console.log('✅ Using payment history methods:', methods);
          return methods;
        }
  
        // Fallback to single payment method
        console.log('📋 Using single payment method:', this.booking.payment_method);
        return this.booking.payment_method ? [this.booking.payment_method] : [];
      },
  
      hasMultiplePayments() {
        return this.getAllPaymentMethods().length > 1;
      },
  
      getPaymentBreakdown() {
        if (!this.booking) return [];
  
        console.log('🔍 Pet Owner - Getting payment breakdown for booking:', this.booking.id);
  
        // Use real payment history from backend if available
        if (this.booking.payment_history && this.booking.payment_history.length > 0) {
          const breakdown = this.booking.payment_history.map(payment => ({
            method: payment.payment_method,
            amount: parseFloat(payment.amount || 0),
            type: payment.payment_type,
            date: payment.created_at,
            service_ids: payment.service_ids || []
          }));
          console.log('✅ Using payment history breakdown:', breakdown);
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
  /* Modal Overlay */
  .modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.7);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 9999;
    padding: 20px;
  }
  
  /* Modal Container */
  .modal-container {
    background: white;
    border-radius: 16px;
    box-shadow: 0 25px 50px rgba(0, 0, 0, 0.15);
    max-width: 900px;
    width: 100%;
    max-height: 90vh;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }
  
  /* Modal Header */
  .modal-header {
    background: var(--primary);
    color: white;
    padding: 26px 24px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    min-height: 60px;
  }
  
  .header-content {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
  }
  
  .modal-title {
    margin: 0 0 4px 0;
    font-size: 1.3rem;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 10px;
    line-height: 1.2;
  }
  
  .queue-status {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  
  .queue-number {
    background: rgba(255, 255, 255, 0.2);
    padding: 6px 12px;
    border-radius: 20px;
    font-weight: 600;
    font-size: 0.9rem;
  }
  
  .status-badge {
    padding: 6px 12px;
    border-radius: 20px;
    font-size: 0.8rem;
    font-weight: 600;
    text-transform: uppercase;
  }
  
  .status-badge.pending {
    background: #f59e0b;
    color: white;
  }
  
  .status-badge.in_progress {
    background: #d1fae5;
    color: #047857;
  }
  
  .status-badge.completed {
    background: #EADDF0;
    color: #623669;
  }
  
  .status-badge.cancelled {
    background: #ef4444;
    color: white;
  }
  
  .close-btn {
    background: none;
    border: none;
    color: white;
    font-size: 1.2rem;
    cursor: pointer;
    padding: 8px;
    border-radius: 50%;
    transition: all 0.2s;
    margin-left: 16px;
    flex-shrink: 0;
  }
  
  .close-btn:hover {
    color: #f3f4f6;
    transform: scale(1.1);
  }
  
  /* Modal Body */
  .modal-body {
    padding: 0;
    overflow-y: auto;
    flex: 1;
  }
  
  /* Info Sections */
  .info-section {
    padding: 24px;
    border-bottom: 1px solid #e5e7eb;
  }
  
  .info-section:last-child {
    border-bottom: none;
  }
  
  .section-header {
    margin-bottom: 20px;
  }
  
  .section-header h3 {
    margin: 0;
    color: var(--primary);
    font-size: 1.2rem;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 10px;
  }
  
  /* Info Grid */
  .info-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 16px;
  }
  
  .info-item {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  
  .info-item label {
    font-size: 0.9rem;
    color: #6b7280;
    font-weight: 500;
  }
  
  .info-item span {
    font-size: 1rem;
    color: var(--primary);
  }
  
  .booking-id,
  .queue-display {
    font-weight: 600;
    color: var(--primary);
  }
  
  .time-slot {
    border-radius: 6px;
    display: inline-block;
    font-weight: 500;
  }
  
  .status-display {
    padding: 4px 12px;
    border-radius: 16px;
    font-size: 0.85rem;
    font-weight: 600;
    text-transform: uppercase;
    display: inline-block;
    width: fit-content;
    max-width: max-content;
  }
  
  .status-display.pending {
    background: #fef3c7;
    color: #d97706;
  }
  
  .status-display.in_progress {
    background: #d1fae5;
    color: #047857;
  }
  
  .status-display.completed {
    background: #EADDF0;
    color: #623669;
  }
  
  .status-display.cancelled {
    background: #fee2e2;
    color: #991b1b;
  }
  
  
  /* Services Section */
  .services-table {
    background: #f9fafb;
    border-radius: 8px;
    overflow: hidden;
    border: 1px solid #e5e7eb;
  }
  
  .table-header {
    background: var(--primary);
    color: white;
    display: grid;
    grid-template-columns: 2fr 1fr 1fr;
    padding: 16px;
    font-weight: 600;
    font-size: 0.9rem;
  }
  
  .service-row {
    display: grid;
    grid-template-columns: 2fr 1fr 1fr;
    padding: 16px;
    border-bottom: 1px solid #e5e7eb;
    align-items: start;
  }
  
  .service-row:last-child {
    border-bottom: none;
  }
  
  .service-row.addon-service {
    background: #fef7ff;
  }
  
  .service-name {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  
  .addon-icon {
    color: var(--primary);
    font-size: 0.8rem;
  }
  
  .service-description {
    color: #6b7280;
    font-size: 0.85rem;
  }
  
  .type-badge {
    padding: 4px 15px;
    border-radius: 52px;
    font-size: 0.8rem;
    font-weight: 500;
    background: #ede9fe;
    color: var(--primary);
    display: inline-block;
  }
  
  .type-badge.addon {
    background: #10b981;
    color: white;
  }
  
  .service-price {
    font-weight: 600;
    color: #059669;
  }
  
  .single-service .service-card {
    background: #f9fafb;
    padding: 20px;
    border-radius: 8px;
    border: 1px solid #e5e7eb;
  }
  
  .single-service h4 {
    margin: 0 0 8px 0;
    color:  var(--primary);
  }
  
  .single-service p {
    margin: 0 0 12px 0;
    color: #6b7280;
  }
  
  .single-service .service-price {
    font-size: 1.2rem;
    font-weight: 600;
    color: #059669;
  }
  
  /* Pricing Breakdown */
  .pricing-breakdown {
    margin-top: 20px;
    background: #f9fafb;
    border-radius: 8px;
    padding: 20px;
  }
  
  .pricing-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
  }
  
  .pricing-row:last-child {
    margin-bottom: 0;
  }
  
  .matted-fee {
    color: #f59e0b;
  }
  
  .total-row {
    border-top: 2px solid #d1d5db;
    padding-top: 12px;
    margin-top: 12px;
    margin-bottom: 0;
  }
  
  .total-amount {
    font-size: 1.2rem;
    color: #059669;
  }
  
  /* Groomer Card */
  .groomer-card {
    display: flex;
    align-items: center;
    gap: 16px;
    background: linear-gradient(135deg, #f8faff 0%, #f0f4ff 100%);
    padding: 20px;
    border-radius: 12px;
    border: 1px solid #e0e7ff;
  }
  
  .groomer-avatar {
    width: 60px;
    height: 60px;
    border-radius: 50%;
    overflow: hidden;
    flex-shrink: 0;
    /* border: 2px solid  var(--primary); */
  }
  
  .groomer-photo {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  
  .default-avatar {
    width: 100%;
    height: 100%;
    /* background:  var(--primary); */
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.5rem;
  }
  
  .groomer-info h4 {
    margin: 0 0 4px 0;
    color:  var(--primary);
    font-weight: 600;
  }
  
  .groomer-role {
    margin: 0 0 8px 0;
    color: #6b7280;
    font-size: 0.9rem;
  }
  
  .groomer-change {
    display: flex;
    align-items: center;
    gap: 6px;
    color: #f59e0b;
    font-size: 0.85rem;
  }
  
  /* Payment Grid */
  .payment-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 16px;
  }
  
  .payment-item {
    display: flex;
    flex-direction: column;
    gap: 4px;
    color:  var(--primary);
  }
  
  .payment-method-badge {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    background: #f3f4f6;
    padding: 0.25rem 0.5rem;
    border-radius: 6px;
    font-size: 0.9rem;
    font-weight: 500;
  }
  
  .payment-status {
    padding: 4px 12px;
    border-radius: 16px;
    font-size: 0.85rem;
    font-weight: 600;
    width: fit-content;
    text-transform: uppercase;
    display: inline-block;
  }
  
  .payment-status.paid {
    background: #d1fae5;
    color: #065f46;
  }
  
  .payment-status.pending {
    background: #fef3c7;
    color: #92400e;
  }
  
  .amount-paid {
    font-size: 1.1rem;
    font-weight: 600;
    color: #059669;
  }
  
  /* Payment Breakdown Styles */
  .payment-history {
    grid-column: 1 / -1;
    margin-top: 1rem;
  }
  
  .payment-breakdown {
    background: #f9fafb;
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    padding: 1rem;
    margin-top: 0.5rem;
  }
  
  .breakdown-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.5rem 0;
  }
  
  .breakdown-item:not(:last-child) {
    border-bottom: 1px solid #f3f4f6;
    margin-bottom: 0.5rem;
    padding-bottom: 0.75rem;
  }
  
  .breakdown-method {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-weight: 500;
    color: #374151;
  }
  
  .breakdown-method i {
    color: #6b7280;
    font-size: 0.9rem;
  }
  
  .breakdown-amount {
    font-weight: 600;
    color: #059669;
  }
  
  /* Notes Content */
  .notes-content {
    background: #f9fafb;
    font-size: small;
    padding: 16px;
    border-radius: 8px;
    border-left: 4px solid #667eea;
  }
  
  .notes-content p {
    margin: 0;
    line-height: 1.6;
    color: #374151;
  }
  
  /* Photos Grid */
  .photos-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 20px;
  }
  
  .photo-card {
    background: #f9fafb;
    border-radius: 8px;
    overflow: hidden;
    border: 1px solid #e5e7eb;
  }
  
  .photo-card h4 {
    margin: 0;
    padding: 16px;
    background: white;
    color: #667eea;
    font-size: 1rem;
    font-weight: 600;
  }
  
  .photo-container {
    padding: 16px;
    padding-top: 0;
  }
  
  .grooming-photo {
    width: 100%;
    height: 200px;
    object-fit: cover;
    border-radius: 6px;
    cursor: pointer;
    transition: transform 0.2s;
  }
  
  .grooming-photo:hover {
    transform: scale(1.02);
  }
  
  /* Session Info within Booking Information */
  .session-info {
    grid-column: 1 / -1;
    margin-top: 8px;
  }
  
  .session-details-inline {
    display: flex;
    flex-direction: column;
    gap: 6px;
    background: #f0f9ff;
    padding: 12px;
    border-radius: 8px;
    border-left: 4px solid #3b82f6;
  }
  
  .session-status-badge {
    padding: 4px 12px;
    border-radius: 16px;
    font-size: 0.85rem;
    font-weight: 600;
    text-transform: uppercase;
    width: fit-content;
  }
  
  .session-status-badge.active {
    background: #d1fae5;
    color: #065f46;
  }
  
  .session-time {
    font-size: 0.9rem;
    color: #374151;
  }
  
  .session-duration {
    font-family: 'Courier New', monospace;
    font-weight: 600;
    color: #667eea;
    font-size: 0.95rem;
  }
  
  .completed-sessions-summary {
    display: flex;
    flex-direction: column;
    gap: 12px;
    background: #f9fafb;
    padding: 12px;
    border-radius: 8px;
    border-left: 4px solid #10b981;
  }
  
  .completed-session-item {
    padding: 8px 12px;
    background: white;
    border-radius: 6px;
    border: 1px solid #e5e7eb;
  }
  
  .session-time-small {
    font-size: 0.85rem;
    color: #6b7280;
    margin: 2px 0;
  }
  
  .session-duration-small {
    font-size: 0.85rem;
    color: #374151;
    font-weight: 500;
  }
  
  /* Cancellation Section */
  .cancellation-section {
    background: #fef2f2;
    border-left: 4px solid #ef4444;
  }
  
  .cancellation-details .info-item {
    margin-bottom: 12px;
  }
  
  .refund-eligible {
    color: #059669;
    font-weight: 600;
  }
  
  .no-refund {
    color: #dc2626;
    font-weight: 600;
  }
  
  /* Reschedule Details */
  .reschedule-details {
    background: #fef3c7;
    padding: 16px;
    border-radius: 8px;
    border-left: 4px solid #f59e0b;
  }
  
  .reschedule-details p {
    margin: 0;
    color: #374151;
  }
  
  /* Modal Footer */
  .modal-footer {
    padding: 20px 24px;
    background: #f9fafb;
    border-top: 1px solid #e5e7eb;
  }
  
  .footer-actions {
    display: flex;
    justify-content: flex-end;
    align-items: center;
    gap: 12px;
  }
  
  .close-footer-btn {
    background: #6b7280;
    color: white;
    border: none;
    padding: 10px 16px;
    border-radius: 8px;
    font-size: 0.9rem;
    font-weight: 500;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 8px;
    transition: all 0.2s;
  }
  
  .close-footer-btn:hover {
    background: #4b5563;
    transform: translateY(-1px);
  }
  
  /* Photo Viewer Modal */
  .photo-viewer-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.9);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 10000;
    padding: 20px;
  }
  
  .photo-viewer-content {
    background: white;
    border-radius: 12px;
    overflow: hidden;
    max-width: 90vw;
    max-height: 90vh;
    box-shadow: 0 25px 50px rgba(0, 0, 0, 0.3);
  }
  
  .photo-viewer-header {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    padding: 16px 20px;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  
  .photo-viewer-header h3 {
    margin: 0;
    font-size: 1.2rem;
  }
  
  .photo-close-btn {
    background: none;
    border: none;
    color: white;
    font-size: 1.5rem;
    cursor: pointer;
    padding: 4px;
    border-radius: 50%;
    transition: background-color 0.2s;
  }
  
  .photo-close-btn:hover {
    background: rgba(255, 255, 255, 0.2);
  }
  
  .photo-viewer-body {
    padding: 20px;
    text-align: center;
  }
  
  .full-photo {
    max-width: 100%;
    max-height: 70vh;
    border-radius: 8px;
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  }
  /* Rating Display Styles */
.rating-display-card {
  background: linear-gradient(135deg, #fef7e0, #fef3c7);
  border: 2px solid #f59e0b;
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 1rem;
}

.rating-overview {
  text-align: center;
  margin-bottom: 1.5rem;
}

.main-rating {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
}

.rating-stars {
  display: flex;
  gap: 0.25rem;
  font-size: 1.8rem;
}

.rating-stars .fa-star {
  color: #d1d5db;
  transition: color 0.2s ease;
}

.rating-stars .fa-star.filled {
  color: #fbbf24;
}

.rating-number {
  font-size: 1.4rem;
  font-weight: 700;
  color: #f59e0b;
}

.rating-date {
  font-size: 0.85rem;
  color: #6b7280;
  font-style: italic;
}

/* Aspect Ratings */
.aspect-ratings {
  margin-bottom: 1.5rem;
}

.aspect-ratings h4 {
  margin: 0 0 1rem 0;
  color: #f59e0b;
  font-size: 1rem;
  font-weight: 600;
  text-align: center;
}

.aspects-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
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

.aspect-stars {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.aspect-stars .fa-star {
  color: #d1d5db;
  font-size: 0.9rem;
}

.aspect-stars .fa-star.filled {
  color: #fbbf24;
}

.aspect-score {
  font-size: 0.8rem;
  color: #6b7280;
  font-weight: 500;
}

/* Review Display */
.review-display h4 {
  margin: 0 0 1rem 0;
  color: #f59e0b;
  font-size: 1rem;
  font-weight: 600;
  text-align: center;
}

.review-content {
  position: relative;
  background: white;
  border-radius: 8px;
  padding: 1.5rem;
  border-left: 4px solid #fbbf24;
}

.review-content .fa-quote-left,
.review-content .fa-quote-right {
  color: #fbbf24;
  font-size: 1.2rem;
  opacity: 0.6;
}

.review-content .fa-quote-left {
  position: absolute;
  top: 0.5rem;
  left: 0.5rem;
}

.review-content .fa-quote-right {
  position: absolute;
  bottom: 0.5rem;
  right: 0.5rem;
}

.review-content p {
  margin: 0;
  color: #374151;
  line-height: 1.5;
  font-style: italic;
  padding: 0 1rem;
}

/* Rating Prompt for Unrated Completed Walk-ins */
.rating-prompt-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
  border: 1px solid #f59e0b;
  color: #ea580c;
  border-radius: 12px;
  padding: 1.5rem;
  transition: all 0.3s ease;
}

.rating-prompt-card:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 15px rgba(14, 165, 233, 0.15);
}

.prompt-content {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.prompt-content > i {
  font-size: 2rem;
  color: #ea580c;
}

.prompt-text h4 {
  margin: 0 0 0.25rem 0;
  color: #ea580c;
  font-size: 1.1rem;
  font-weight: 600;
}

.prompt-text p {
  margin: 0;
  color: #ea580c;
  font-size: 0.9rem;
}

.rate-now-btn {
  background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
  border: 1px solid #f59e0b;
  color: #ea580c;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  transition: all 0.3s ease;
  box-shadow: 0 4px 8px rgba(0,0,0,0.15);
}

.rate-now-btn:hover {
  transform: translateY(-1px);
  background: linear-gradient(135deg, #fde68a 0%, #fcd34d 100%);
  border-color: #d97706;
  color: #c2410c;
}

  /* Responsive Design */
  @media (max-width: 768px) {
    .modal-container {
      margin: 10px;
      max-height: 95vh;
    }
  
    .modal-header {
      padding: 20px;
    }
  
    .modal-title {
      font-size: 1.3rem;
    }
  
    .info-section {
      padding: 20px;
    }
  
    .info-grid {
      grid-template-columns: 1fr;
    }
  
    .services-table {
      font-size: 0.9rem;
    }
  
    .table-header,
    .service-row {
      grid-template-columns: 1fr;
      gap: 8px;
      text-align: left;
    }
  
    .table-header span,
    .service-row span {
      padding: 4px 0;
    }
  
    .service-row {
      border-bottom: 1px solid #e5e7eb;
      padding-bottom: 12px;
      margin-bottom: 12px;
    }
  
    .photos-grid {
      grid-template-columns: 1fr;
    }
  
    .groomer-card,
    .pet-info-container {
      flex-direction: column;
      text-align: center;
    }
  
    .footer-actions {
      flex-direction: column;
      align-items: stretch;
    }
  
    .footer-actions button {
      width: 100%;
      justify-content: center;
    }
  }
  
  @media (max-width: 480px) {
    .modal-overlay {
      padding: 10px;
    }
  
    .modal-container {
      margin: 0;
      border-radius: 12px;
    }
  
    .queue-status {
      flex-direction: column;
      align-items: flex-start;
      gap: 8px;
    }
  
    .grooming-photo {
      height: 150px;
    }
  
    .photo-viewer-overlay {
      padding: 10px;
    }
  
    .full-photo {
      max-height: 60vh;
    }
  }
  
  /* Print Styles */
  @media print {
    .modal-overlay {
      position: static;
      background: none;
    }
  
    .modal-container {
      box-shadow: none;
      max-width: none;
      max-height: none;
    }
  
    .modal-header {
      background: none !important;
      color: black !important;
    }
  
    .close-btn,
    .modal-footer {
      display: none !important;
    }
  
    .photo-viewer-overlay {
      display: none !important;
    }
  
    .section-header h3 {
      color: black !important;
    }
  
    .status-badge,
    .type-badge,
    .payment-status {
      border: 1px solid #ccc !important;
      background: none !important;
      color: black !important;
    }
  }
  
  /* Animation Classes */
  .modal-container {
    animation: modalSlideIn 0.3s ease-out;
  }
  
  .photo-viewer-content {
    animation: photoZoomIn 0.2s ease-out;
  }
  
  @keyframes modalSlideIn {
    from {
      opacity: 0;
      transform: translateY(-50px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
  
  @keyframes photoZoomIn {
    from {
      opacity: 0;
      transform: scale(0.8);
    }
    to {
      opacity: 1;
      transform: scale(1);
    }
  }

  </style>