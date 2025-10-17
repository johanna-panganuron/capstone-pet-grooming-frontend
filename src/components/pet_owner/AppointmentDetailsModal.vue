<!-- src/components/pet_owner/AppointmentDetailsModal.vue -->
<template>
  <div v-if="show" class="modal-overlay" @click="closeModal">
    <div class="modal-container" @click.stop>
      <div class="modal-header">
        <h2> Appointment Details</h2>
        <button @click="closeModal" class="close-btn">
          <i class="fas fa-times"></i>
        </button>
      </div>
      
      <div class="modal-body" v-if="appointment">
        <!-- Appointment Info -->
        <div class="detail-section">
          <div class="section-header">
            <i class="fas fa-info-circle"></i>
            <h3>Appointment Information</h3>
          </div>
          <div class="detail-grid">
            <div class="detail-item">
              <label>Appointment ID:</label>
              <span class="value">#{{ appointment.id }}</span>
            </div>
            <div class="detail-item">
  <label>Queue:</label>
  <span class="value" v-if="appointment.daily_queue_number">
    #{{ appointment.daily_queue_number }}
  </span>
  <span class="value text-muted" v-else>
    Not assigned yet
  </span>
</div>
            <div class="detail-item">
              <label>Status:</label>
              <span class="status-badge" :class="appointment.status">
                {{ formatStatus(appointment.status) }}
              </span>
            </div>
            <div class="detail-item">
              <label>Payment Status:</label>
              <span class="status-badge" :class="`payment-${appointment.payment_status}`">
                {{ formatPaymentStatus(appointment.payment_status) }}
              </span>
            </div>
            <div class="detail-item" v-if="appointment.payment_method">
              <label>Payment Method:</label>
              <span class="value">{{ formatPaymentMethod(appointment.payment_method) }}</span>
            </div>
            <div class="detail-item">
              <label>Service:</label>
              <span class="value">{{ appointment.service_name || 'Service not available' }}</span>
            </div>
            <div class="detail-item" v-if="appointment.service_category">
              <label>Service Category:</label>
              <span class="value">{{ appointment.service_category }}</span>
            </div>
            <div class="detail-item">
              <label>Preferred Date:</label>
              <span class="value">{{ formatDate(appointment.preferred_date) }}</span>
            </div>
            <div class="detail-item">
              <label>Preferred Time:</label>
              <span class="value">{{ formatTime(appointment.preferred_time) }}</span>
            </div>
            <div class="detail-item" v-if="appointment.actual_date">
              <label>Actual Date:</label>
              <span class="value">{{ formatDate(appointment.actual_date) }}</span>
            </div>
            <div class="detail-item" v-if="appointment.actual_time">
              <label>Actual Time:</label>
              <span class="value">{{ formatTime(appointment.actual_time) }}</span>
            </div>
            <div class="detail-item">
              <label>Base Price:</label>
              <span class="price-amount">₱{{ appointment.base_price.toFixed(2) }}</span>
            </div>
            <div class="detail-item" v-if="appointment.matted_coat_fee && appointment.matted_coat_fee > 0">
              <label>Matted Coat Fee:</label>
              <span class="fee-amount">₱{{ appointment.matted_coat_fee.toFixed(2) }}</span>
            </div>
            <div class="detail-item">
              <label>Total Amount:</label>
              <span class="total-amount">₱{{ appointment.total_amount.toFixed(2) }}</span>
            </div>
            <div class="detail-item">
              <label>Created:</label>
              <span class="value">{{ formatDateTime(appointment.created_at) }}</span>
            </div>
            <div class="detail-item" v-if="appointment.updated_at !== appointment.created_at">
              <label>Last Updated:</label>
              <span class="value">{{ formatDateTime(appointment.updated_at) }}</span>
            </div>
          </div>
        </div>
        <div class="session-timing-section" v-if="appointment.session_data?.start_time || appointment.session_data?.end_time || appointment.session_duration || appointment.duration_minutes">
  <div class="session-timing-header">
    <i class="fas fa-clock"></i>
    <h3>Grooming Session</h3>
  </div>
  
  <div class="session-timing-grid">
    <div class="session-timing-item" v-if="appointment.session_data?.start_time">
      <div class="session-timing-label">
        <i class="fas fa-play"></i>
        <span>Session Started</span>
      </div>
      <div class="session-timing-value">{{ formatDateTime(appointment.session_data.start_time) }}</div>
    </div>

    <div class="session-timing-item" v-if="appointment.session_data?.end_time">
      <div class="session-timing-label">
        <i class="fas fa-stop"></i>
        <span>Session Ended</span>
      </div>
      <div class="session-timing-value">{{ formatDateTime(appointment.session_data.end_time) }}</div>
    </div>

    <div class="session-timing-item" v-if="appointment.session_duration || appointment.duration_minutes">
      <div class="session-timing-label">
        <i class="fas fa-hourglass-half"></i>
        <span>Total Duration</span>
      </div>
      <div class="session-timing-value">
        <span class="duration-badge">
          <i class="fas fa-stopwatch"></i>
          {{ formatDuration(appointment.session_duration || appointment.duration_minutes) }}
        </span>
      </div>
    </div>
  </div>
</div>
     <!-- Cancellation Information -->
<div class="detail-section" v-if="appointment.status === 'cancelled'">
  <div class="section-header">
    <i class="fas fa-ban"></i>
    <h3>Cancellation Details</h3>
  </div>
  
  <div class="cancellation-card">
    <div class="cancellation-header">
      <i class="fas fa-exclamation-circle"></i>
      <h4>Appointment Cancelled</h4>
    </div>
    
    <div class="cancellation-details">
      <div class="cancellation-item" v-if="appointment.cancelled_reason">
        <div class="cancellation-label">
          <i class="fas fa-comment"></i>
          <span>Reason:</span>
        </div>
        <div class="cancellation-value">{{ appointment.cancelled_reason }}</div>
      </div>
      
      <div class="cancellation-item" v-if="appointment.cancelled_by_role">
        <div class="cancellation-label">
          <i class="fas fa-user"></i>
          <span>Cancelled By:</span>
        </div>
        <div class="cancellation-value">
          <span class="role-badge" :class="`role-${appointment.cancelled_by_role}`">
            {{ formatCancelledBy(appointment.cancelled_by_role) }}
          </span>
        </div>
      </div>
      
      <div class="cancellation-item" v-if="appointment.cancelled_at">
        <div class="cancellation-label">
          <i class="fas fa-clock"></i>
          <span>Cancelled On:</span>
        </div>
        <div class="cancellation-value">{{ formatDateTime(appointment.cancelled_at) }}</div>
      </div>

      <!-- Refund Status -->
      <div class="cancellation-item" v-if="appointment.refund_status">
        <div class="cancellation-label">
          <i class="fas fa-money-bill-wave"></i>
          <span>Refund Status:</span>
        </div>
        <div class="cancellation-value">
          <span class="refund-badge" :class="appointment.refund_status">
            {{ formatRefundStatus(appointment.refund_status) }}
          </span>
        </div>
      </div>
    </div>
  </div>
</div>

    
  <!-- Service Description -->
  <div class="detail-section" v-if="appointment.service_description">
          <div class="section-header">
            <i class="fa-solid fa-circle-info"></i>
            <h3>Service Description</h3>
          </div>
          <div class="service-description-content">{{ appointment.service_description }}</div>
        </div>

        <!-- Additional Services -->
        <div class="detail-section" v-if="appointment.additional_services && appointment.additional_services.length > 0">
          <div class="section-header">
            <i class="fas fa-plus-circle"></i>
            <h3>Additional Services</h3>
          </div>
          
          <div class="additional-services-list">
            <div 
              v-for="service in appointment.additional_services" 
              :key="service.appointment_service_id"
              class="service-item"
            >
              <div class="service-info">
                <div class="service-name">{{ service.name }}</div>
                <div class="service-category" v-if="service.category">{{ service.category }}</div>
                <div class="service-description" v-if="service.description">{{ service.description }}</div>
              </div>
              <div class="service-details">
                <div class="service-price">₱{{ parseFloat(service.price).toFixed(2) }}</div>
                <div class="service-payment" v-if="service.payment_method">
                  <span class="payment-method">{{ formatPaymentMethod(service.payment_method) }}</span>
                </div>
                <div class="service-date">Added: {{ formatDateTime(service.added_at) }}</div>
              </div>
            </div>
          </div>
          
          <div class="additional-services-total">
            <div class="total-label">Additional Services Total:</div>
            <div class="total-price">₱{{ calculateAdditionalServicesTotal().toFixed(2) }}</div>
          </div>
        </div>

        <!-- Groomer Information -->
        <div class="detail-section" v-if="appointment.groomer">
          <div class="section-header">
            <i class="fas fa-user-tie"></i>
            <h3>Assigned Groomer</h3>
          </div>
          
          <div class="groomer-info-card">
            <div class="groomer-avatar">
              <img 
                v-if="appointment.groomer.profile_picture" 
                :src="`http://localhost:3000${appointment.groomer.profile_picture}`" 
                :alt="appointment.groomer.name"
                class="groomer-photo"
                @error="handleGroomerImageError"
              />
              <div v-else class="groomer-placeholder">
                <i class="fas fa-user-tie"></i>
              </div>
            </div>
            <div class="groomer-details">
              <h4>{{ appointment.groomer.name }}</h4>
              
            </div>
          </div>
        </div>
        <div class="detail-section" v-else>
          <div class="section-header">
            <i class="fas fa-user-tie"></i>
            <h3>Assigned Groomer</h3>
          </div>
          <div class="no-groomer-message">
            <i class="fas fa-clock"></i>
            <span>Groomer will be assigned soon</span>
          </div>
        </div>

         <!-- Before & After Images Section -->
         <div class="detail-section" v-if="appointmentImages">
          <div class="section-header">
            <i class="fas fa-images"></i>
            <h3>Before & After Photos</h3>
          </div>
          
          <div class="images-container">
            <div class="image-group">
              <h4 class="image-title">Before Grooming</h4>
              <div class="image-wrapper">
                <img 
                  :src="getImageUrl(appointmentImages.beforeImage)" 
                  alt="Before grooming"
                  class="grooming-image"
                  @error="handleImageError"
                />
              </div>
            </div>
            
            <div class="image-group">
              <h4 class="image-title">After Grooming</h4>
              <div class="image-wrapper">
                <img 
                  :src="getImageUrl(appointmentImages.afterImage)" 
                  alt="After grooming"
                  class="grooming-image"
                  @error="handleImageError"
                />
              </div>
            </div>
          </div>
          
          <div v-if="appointmentImages.notes" class="image-notes">
            <h4>Grooming Notes:</h4>
            <p>{{ appointmentImages.notes }}</p>
          </div>
        </div>

        <!-- Loading state for images -->
        <div class="detail-section" v-else-if="loadingImages">
          <div class="section-header">
            <i class="fas fa-images"></i>
            <h3>Before & After Images</h3>
          </div>
          <div class="loading-images">
            <i class="fas fa-spinner fa-spin"></i>
            <span>Loading images...</span>
          </div>
        </div>

        <!-- Special Notes -->
        <div class="detail-section" v-if="appointment.special_notes">
          <div class="section-header">
            <i class="fas fa-sticky-note"></i>
            <h3>Special Notes</h3>
          </div>
          <div class="notes-content">{{ appointment.special_notes }}</div>
        </div>

      <!-- Reschedule History -->
<div class="detail-section" v-if="appointment.reschedule_history && appointment.reschedule_history.length > 0">
  <div class="section-header">
    <i class="fas fa-history"></i>
    <h3>Reschedule History</h3>
  </div>
  
  <div class="reschedule-list">
    <div 
      v-for="(change, index) in appointment.reschedule_history" 
      :key="index"
      class="reschedule-item"
    >
      <div class="reschedule-header">
        <div class="reschedule-info">
          <i class="fas fa-calendar-alt"></i>
          <span class="reschedule-title">
            Schedule Changed #{{ index + 1 }}
          </span>
        </div>
        <span class="reschedule-date">
          {{ formatDateTime(change.rescheduled_at) }}
        </span>
      </div>
      
      <div class="reschedule-details">
        <div class="schedule-change">
          <div class="old-schedule">
            <label>From:</label>
            <div class="schedule-info">
              <span class="date-info">{{ formatDate(change.old_date) }}</span>
              <span class="time-info">{{ change.old_time }}</span>
            </div>
          </div>
          
          <div class="arrow-separator">
            <i class="fas fa-arrow-right"></i>
          </div>
          
          <div class="new-schedule">
            <label>To:</label>
            <div class="schedule-info">
              <span class="date-info">{{ formatDate(change.new_date) }}</span>
              <span class="time-info">{{ change.new_time }}</span>
            </div>
          </div>
        </div>
        
        <div class="reschedule-meta">
          <div class="reschedule-by">
  <i class="fas fa-user"></i>
  <span>Changed by: {{ formatRescheduledByWithName(change) }}</span>
</div>
          
          <div class="reschedule-reason" v-if="change.reason">
            <i class="fas fa-comment-alt"></i>
            <span>Reason: {{ change.reason }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
<!-- Rating Information -->
<div class="detail-section" v-if="appointment.has_rating && appointment.rating_data">
  <div class="section-header">
    <i class="fas fa-star"></i>
    <h3>Your Rating & Review</h3>
  </div>
  
  <div class="rating-display-card">
    <div class="rating-overview">
      <div class="main-rating">
        <div class="rating-stars">
          <i 
            v-for="star in 5" 
            :key="star"
            class="fas fa-star"
            :class="{ 'filled': star <= appointment.rating_data.rating }"
          ></i>
        </div>
        <div class="rating-number">{{ appointment.rating_data.rating }}/5</div>
        <div class="rating-date">Rated on {{ formatDateTime(appointment.rating_data.created_at) }}</div>
      </div>
    </div>

    <!-- Aspect Ratings -->
    <div class="aspect-ratings" v-if="hasAspectRatings()">
      <h4>Service Aspects</h4>
      <div class="aspects-grid">
        <div class="aspect-item" v-if="appointment.rating_data.staff_rating > 0">
          <label>Staff Friendliness</label>
          <div class="aspect-stars">
            <i 
              v-for="star in 5" 
              :key="`staff-${star}`"
              class="fas fa-star"
              :class="{ 'filled': star <= appointment.rating_data.staff_rating }"
            ></i>
            <span class="aspect-score">{{ appointment.rating_data.staff_rating }}/5</span>
          </div>
        </div>
        
        <div class="aspect-item" v-if="appointment.rating_data.service_rating > 0">
          <label>Service Quality</label>
          <div class="aspect-stars">
            <i 
              v-for="star in 5" 
              :key="`service-${star}`"
              class="fas fa-star"
              :class="{ 'filled': star <= appointment.rating_data.service_rating }"
            ></i>
            <span class="aspect-score">{{ appointment.rating_data.service_rating }}/5</span>
          </div>
        </div>
        
        <div class="aspect-item" v-if="appointment.rating_data.cleanliness_rating > 0">
          <label>Cleanliness</label>
          <div class="aspect-stars">
            <i 
              v-for="star in 5" 
              :key="`clean-${star}`"
              class="fas fa-star"
              :class="{ 'filled': star <= appointment.rating_data.cleanliness_rating }"
            ></i>
            <span class="aspect-score">{{ appointment.rating_data.cleanliness_rating }}/5</span>
          </div>
        </div>
        
        <div class="aspect-item" v-if="appointment.rating_data.value_rating > 0">
          <label>Value for Money</label>
          <div class="aspect-stars">
            <i 
              v-for="star in 5" 
              :key="`value-${star}`"
              class="fas fa-star"
              :class="{ 'filled': star <= appointment.rating_data.value_rating }"
            ></i>
            <span class="aspect-score">{{ appointment.rating_data.value_rating }}/5</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Review Text -->
    <div class="review-display" v-if="appointment.rating_data.review">
      <h4>Your Review</h4>
      <div class="review-content">
        <i class="fas fa-quote-left"></i>
        <p>{{ appointment.rating_data.review }}</p>
        <i class="fas fa-quote-right"></i>
      </div>
    </div>
  </div>
</div>

<!-- Show rating prompt for completed appointments without ratings -->
<div class="detail-section" v-else-if="appointment.status === 'completed' && !appointment.has_rating">
  <div class="section-header">
    <i class="fas fa-star"></i>
    <h3>Rate Your Experience</h3>
  </div>
  
  <div class="rating-prompt-card">
    <div class="prompt-content">
      <i class="fas fa-star-half-alt"></i>
      <div class="prompt-text">
        <h4>Share your experience!</h4>
        <p>Help other pet owners by rating your grooming service</p>
      </div>
    </div>
    <button class="rate-now-btn" @click="$emit('show-rating-modal', appointment)">
      <i class="fas fa-star"></i>
      Rate Now
    </button>
  </div>
</div>
      
      </div>
      
      <div class="modal-footer">
        <button @click="closeModal" class="secondary-btn">
          <i class="fas fa-times"></i> Close
        </button>
        
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios';

export default {
  name: 'AppointmentDetailsModal',
  props: {
    show: {
      type: Boolean,
      required: true
    },
    appointment: {
      type: Object,
      default: null
    }
  },
  // ADD THIS DATA FUNCTION - THIS IS WHAT'S MISSING!
  data() {
    return {
      appointmentImages: null,
      loadingImages: false,
      imageLoadError: false,
      isModalClosing: false
    }
  },
  computed: {
    canModifyAppointment() {
      return this.appointment && this.appointment.status === 'pending';
    },
    shouldShowImages() {
    return this.appointmentImages && 
           this.appointment &&
           (this.appointmentImages.beforeImage || this.appointmentImages.afterImage);
  }
}
  ,
  watch: {
  appointment: {
    handler(newAppointment, oldAppointment) {
      // Prevent unnecessary re-runs
      if (!newAppointment || (oldAppointment && newAppointment.id === oldAppointment.id)) {
        return;
      }
      
      if (newAppointment.status === 'completed' || newAppointment.has_images) {
        this.loadAppointmentImages();
      } else {
        this.appointmentImages = null;
      }
      
      if (newAppointment.status === 'completed' && !newAppointment.rating_data) {
        this.loadAppointmentWithRatings();
      }
    },
    immediate: true
  },
  
  show: {
    handler(newVal) {
      if (newVal && this.appointment) {
        // Reset modal state
        this.isModalClosing = false;
        
        // Only load if we don't already have the data
        if ((this.appointment.status === 'completed' || this.appointment.has_images) && !this.appointmentImages) {
          this.loadAppointmentImages();
        }
        if (this.appointment.status === 'completed' && !this.appointment.rating_data) {
          this.loadAppointmentWithRatings();
        }
      }
    },
    immediate: false
  }
},
  methods: {
    async loadAppointmentImages() {
    if (!this.appointment?.id || this.loadingImages) return;
    
    this.loadingImages = true;
    this.imageLoadError = false;

    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        throw new Error('No auth token');
      }

      const response = await axios.get(
        `http://localhost:3000/api/appointments/${this.appointment.id}/images`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          },
          timeout: 10000 // Add timeout
        }
      );

      if (response.data.success) {
        this.appointmentImages = response.data.data;
      }
    } catch (error) {
      console.log('No images available for this appointment');
      this.appointmentImages = null;
      this.imageLoadError = true;
    } finally {
      this.loadingImages = false;
    }
  },

  getImageUrl(imagePath) {
    if (!imagePath) return '';
    
    try {
      const filename = imagePath.split(/[\\/]/).pop();
      if (!filename) return '';
      
      return `http://localhost:3000/api/appointments/images/${filename}`;
    } catch (error) {
      console.error('Error processing image path:', imagePath, error);
      return '';
    }
  },
    handleImageError(event) {
      console.error('Error loading image:', event.target.src);
      event.target.style.display = 'none';
      
      // Show error message
      const errorDiv = document.createElement('div');
      errorDiv.className = 'image-error';
      errorDiv.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Image not available';
      event.target.parentNode.appendChild(errorDiv);
    },
    closeModal() {
    if (this.isModalClosing) return;
    this.isModalClosing = true;
    
    this.$emit('close');
    
    // Reset after a short delay
    setTimeout(() => {
      this.isModalClosing = false;
    }, 300);
  },
    
    editAppointment() {
      this.$emit('edit', this.appointment.id);
      this.closeModal();
    },
    
    formatStatus(status) {
      const statusMap = {
        'pending': 'Pending',
        'confirmed': 'Confirmed',
        'in_progress': 'In Session',
        'completed': 'Completed',
        'cancelled': 'Cancelled'
      };
      return statusMap[status] || status;
    },

    formatPaymentStatus(status) {
      const statusMap = {
        'pending': 'Pending',
        'paid': 'Paid',
        'failed': 'Failed',
        'cancelled': 'Cancelled',
        'refunded': 'Refunded'
      };
      return statusMap[status] || status;
    },

    formatPaymentMethod(method) {
      const methodMap = {
        'cash': 'Cash',
        'gcash': 'GCash'
      };
      return methodMap[method] || method;
    },
    formatCancelledBy(role) {
  const roleMap = {
    'owner': 'Business Owner',
    'staff': 'Staff Member',
    'pet_owner': 'You'
  };
  return roleMap[role] || role;
},

formatRefundStatus(status) {
  const statusMap = {
    'not_refunded': 'Not Refunded',
    'refund_pending': 'Refund Pending',
    'refunded': 'Refunded'
  };
  return statusMap[status] || status;
},
    formatSpecies(species) {
      if (!species) return 'Not specified';
      return species.charAt(0).toUpperCase() + species.slice(1);
    },

    formatGender(gender) {
      if (!gender) return 'Not specified';
      return gender.charAt(0).toUpperCase() + gender.slice(1);
    },
    
    formatDate(dateStr) {
      if (!dateStr) return 'Not set';
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    },

    formatTime(timeStr) {
  if (!timeStr) return 'Not set';
  
  // If already in 12-hour format (contains AM/PM), return as-is
  if (timeStr.includes('AM') || timeStr.includes('PM')) {
    return timeStr;
  }
  
  // Handle 24-hour format conversion (like "13:00:00" or "13:00")
  if (timeStr.includes(':')) {
    const timeParts = timeStr.split(':');
    const hours = parseInt(timeParts[0]);
    const minutes = timeParts[1] || '00';
    
    // Validate hours
    if (isNaN(hours) || hours < 0 || hours > 23) {
      return timeStr;
    }
    
    // Convert to 12-hour format
    let displayHours = hours;
    let ampm = 'AM';
    
    if (hours === 0) {
      displayHours = 12;
    } else if (hours === 12) {
      displayHours = 12;
      ampm = 'PM';
    } else if (hours > 12) {
      displayHours = hours - 12;
      ampm = 'PM';
    }
    
    return `${displayHours}:${minutes} ${ampm}`;
  }
  
  return timeStr;
},
hasAspectRatings() {
  if (!this.appointment?.rating_data) return false;
  const { staff_rating, service_rating, cleanliness_rating, value_rating } = this.appointment.rating_data;
  return staff_rating > 0 || service_rating > 0 || cleanliness_rating > 0 || value_rating > 0;
},
    formatDateTime(dateStr) {
      if (!dateStr) return 'Not set';
      const date = new Date(dateStr);
      return date.toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      });
    },
    formatDuration(minutes) {
  if (!minutes) return 'Not recorded';
  
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  
  if (hours > 0) {
    return `${hours}h ${remainingMinutes}m`;
  } else {
    return `${remainingMinutes} minutes`;
  }
},
    formatPetSize(size) {
      if (!size) return '';
      const sizeMap = {
        'xs': 'Extra Small',
        'XS': 'Extra Small',
        'small': 'Small',
        'Small': 'Small',
        'medium': 'Medium',
        'Medium': 'Medium',
        'large': 'Large',
        'Large': 'Large',
        'xl': 'XL',
        'XL': 'XL',
        'xxl': 'XXL',
        'XXL': 'XXL'
      };
      return sizeMap[size] || size;
    },

    calculateAdditionalServicesTotal() {
      if (!this.appointment.additional_services) return 0;
      return this.appointment.additional_services.reduce((total, service) => {
        return total + parseFloat(service.price || 0);
      }, 0);
    },

    formatRescheduledBy(role) {
  console.log('🔍 DEBUG formatRescheduledBy input role:', role); // Add debug
  
  const roleMap = {
    'pet_owner': 'You',
    'staff': 'Staff Member', 
    'owner': 'Mimi\'s Pet Grooming Owner'
  };
  
  // Handle null/undefined/empty roles
  if (!role || role === '') {
    console.log('⚠️ No role provided, defaulting to System');
    return 'System';
  }
  
  const result = roleMap[role] || role;
  console.log('✅ formatRescheduledBy result:', result);
  return result;
},

formatRescheduledByWithName(change) {
  console.log('DEBUG formatRescheduledByWithName input:', change);
  
  // Check the role from the change object
  const role = change.rescheduled_by_role || change.rescheduled_by || change.user_role;
  
  console.log('DEBUG detected role:', role, 'staff_type:', change.staff_type);
  
  // IF IT'S THE PET OWNER, JUST SHOW "You"
  if (role === 'pet_owner') {
    return 'You';
  }
  
  // FOR STAFF, SHOW NAME AND ROLE
  if (change.rescheduled_by_name && role === 'staff') {
    const roleText = change.staff_type || 'Staff Member'; // Show 'Receptionist' or 'Groomer'
    return `${change.rescheduled_by_name} (${roleText})`;
  }
  
 // FOR OWNER, SHOW BUSINESS NAME INSTEAD OF PERSONAL NAME
 if (role === 'owner') {
    return 'Mimi\'s Pet Grooming Owner';
  }
  
  // FALLBACK TO GENERIC ROLE NAMES
  return this.formatRescheduledBy(role);
},
// Add this method to your methods object
// Add this method to your methods object
formatDuration(minutes) {
  if (!minutes) return 'Not recorded';
  
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  
  if (hours > 0) {
    return `${hours}h ${remainingMinutes}m`;
  } else {
    return `${remainingMinutes} minutes`;
  }
},
    handleImageError(event) {
      event.target.style.display = 'none';
      const placeholder = event.target.nextElementSibling;
      if (placeholder) {
        placeholder.style.display = 'flex';
      }
    },

    handleGroomerImageError(event) {
      event.target.style.display = 'none';
      const placeholder = event.target.nextElementSibling;
      if (placeholder) {
        placeholder.style.display = 'flex';
      }
    },
   // In AppointmentDetailsModal.vue, fix this method:
   async loadAppointmentWithRatings() {
    if (!this.appointment?.id) return;
    
    try {
      const token = localStorage.getItem('authToken');
      if (!token) return;
      
      const response = await axios.get(
        `http://localhost:3000/api/appointments/${this.appointment.id}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          },
          timeout: 10000
        }
      );

      if (response.data.success) {
        this.$emit('update-appointment', response.data.data);
      }
    } catch (error) {
      console.error('Error loading appointment with ratings:', error);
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
  z-index: 1000;
  padding: 1rem;
}

.modal-container {
  background: white;
  border-radius: 16px;
  width: 100%;
  max-width: 950px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.1rem 1.5rem;
  border-bottom: 2px solid #f3f4f6;
  background: var(--primary);
  color: white;
  border-radius: 16px 16px 0 0;
}

.modal-header h2 {
  margin: 0;
  font-size: 1.3rem;
  font-weight: 600;
}

.close-btn {
  background: none;
  border: none;
  color: white;
  font-size: 1.5rem;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 50%;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
}

.close-btn:hover {
  background: rgba(255, 255, 255, 0.2);
}

.modal-body {
  padding: 1.5rem;
  max-height: calc(90vh - 200px);
  overflow-y: auto;
}

.detail-section {
  margin-bottom: 2rem;
}

.section-header {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 2px solid #f3f4f6;
}

.section-header i {
  color: var(--primary);
  font-size: 1.2rem;
}

.section-header h3 {
  margin: 0;
  color: var(--primary);
  font-size: 1.2rem;
  font-weight: 600;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1rem;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.detail-item label {
  font-weight: 600;
  color: #374151;
  font-size: 0.9rem;
}

.detail-item .value {
  color: #6b7280;
  font-size: 1rem;
}

.status-badge {
  padding: 0.5rem 1rem;
  border-radius: 25px;
  font-size: 0.8rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  align-self: flex-start;
}

.status-badge.pending {
    background: #fff7ed;
    color: #ea580c;
}

.status-badge.confirmed {
  background: #dbeafe;
  color: #1d4ed8;
}
.status-badge.waiting {
    background: #fef3c7;
    color: #d97706;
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
  background: #fee2e2;
  color: #dc2626;
}

.status-badge.no_show {
    background: #fed7aa;
    color: #ea580c;
}
.status-badge.payment-pending {
  background: #fef3c7;
  color: #d97706;
}

.status-badge.payment-paid {
  background: #d1fae5;
  color: #047857;
}

.status-badge.payment-failed {
  background: #fee2e2;
  color: #dc2626;
}

.status-badge.payment-cancelled {
  background: #f3f4f6;
  color: #6b7280;
}

/* Pet Info Card */
.pet-info-card {
  display: flex;
  gap: 1.5rem;
  padding: 1.5rem;
  background: linear-gradient(135deg, #f8fafc, #f1f5f9);
  border-radius: 12px;
  border: 2px solid #e5e7eb;
}

.pet-avatar {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  overflow: hidden;
  border: 3px solid var(--primary);
  box-shadow: 0 4px 15px rgba(107, 70, 193, 0.2);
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
  font-size: 2rem;
}

.pet-details {
  flex: 1;
}

.pet-details h4 {
  margin: 0 0 1rem 0;
  font-size: 1.3rem;
  color: var(--primary);
  font-weight: 600;
}

.pet-info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.75rem;
}

.pet-info-item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.pet-info-item label {
  font-weight: 600;
  color: #374151;
  font-size: 0.85rem;
}

.pet-info-item span {
  color: #6b7280;
  font-size: 0.9rem;
}

.size-badge {
  background: var(--primary);
  color: white !important;
  padding: 0.25rem 0.5rem;
  border-radius: 12px;
  font-size: 0.8rem;
  font-weight: 500;
  align-self: flex-start;
}

/* Groomer Info Card */
.groomer-info-card {
    display: flex;
    gap: 1.5rem;
    padding: 1.5rem;
    background: linear-gradient(135deg, #faf5ff, #f3e8ff);
    border-radius: 12px;
    border: 2px solid #e9d5ff;
}

.groomer-avatar {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  overflow: hidden;
  /* border: 3px solid var(--primary);
  box-shadow: 0 4px 15px rgba(2, 132, 199, 0.2); */
  flex-shrink: 0;
}

.groomer-photo {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.groomer-placeholder {
  width: 100%;
  height: 100%;
  /* background: linear-gradient(135deg, #0284c7, #0369a1); */
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 2rem;
}

.groomer-details {
  flex: 1;
  
}

.groomer-details h4 {
  margin: 0; /* Remove default margins */
  font-size: 1.3rem;
  color: var(--primary);
  font-weight: 600;
  /* Center within its container */
  display: inline-flex; /* Changed to inline-flex */
  align-items: center; /* Vertical center */
  height: 100%; /* Match parent height */
  /* padding-left: 1rem; Maintain left alignment */
}

.no-groomer-message {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 1rem;
  background: #f3f4f6;
  border-radius: 8px;
  color: #6b7280;
  font-style: italic;
  font-size: 0.9rem;
}

/* Additional Services */
.additional-services-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.service-item {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 1rem;
  background: #f9fafb;
  border-radius: 8px;
  border-left: 4px solid var(--primary);
}

.service-info {
  flex: 1;
}

.service-name {
  font-weight: 600;
  color: #374151;
  margin-bottom: 0.5rem;
}

.service-category {
  font-size: 0.8rem;
  color: var(--primary);
  font-weight: 500;
  margin-bottom: 0.25rem;
}

.service-description {
  font-size: 0.9rem;
  color: #6b7280;
  line-height: 1.4;
}

.service-details {
  text-align: right;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.service-price {
  font-weight: 600;
  color: #059669;
  font-size: 1.1rem;
}

.service-payment {
  font-size: 0.8rem;
}

.payment-method {
  background: #f0f9ff;
  color: #3b82f6;
  padding: 0.25rem 0.5rem;
  border-radius: 12px;
  font-weight: 500;
}

.service-date {
  font-size: 0.8rem;
  color: #9ca3af;
}

.additional-services-total {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  background: #f3f4f6;
  border-radius: 8px;
  border-top: 2px solid var(--primary);
  margin-top: 1rem;
}

.total-label {
  font-weight: 600;
  color: #374151;
}

.total-price {
  font-weight: 600;
  color: var(--primary);
  font-size: 1.2rem;
}

/* Price styling */
.price-amount {
  color: #059669;
  font-weight: 600;
  font-size: 1rem;
}

.fee-amount {
  color: #d97706;
  font-weight: 600;
  font-size: 1rem;
}

.total-amount {
  color: var(--primary);
  font-weight: 700;
  font-size: 1.1rem;
}

/* Notes and descriptions */
.notes-content {
  padding: 1rem;
  background: #f0f9ff;
  border-radius: 8px;
  border-left: 4px solid #3b82f6;
  color: #374151;
  line-height: 1.5;
  font-style: italic;
  font-size: 0.9rem;
}

.service-description-content {
  padding: 1rem;
  background: #f8fafc;
  border-radius: 8px;
  border-left: 4px solid #64748b;
  color: #374151;
  line-height: 1.5;
  font-size: 0.9rem;
}
/* Before & After Images Styles */
.images-container {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
  margin-bottom: 1.5rem;
}

.image-group {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.image-title {
  margin: 0 0 1rem 0;
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--primary);
  text-align: center;
}

.image-wrapper {
  position: relative;
  width: 100%;
  max-width: 300px;
  aspect-ratio: 4/3;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
  /* border: 3px solid #e5e7eb; */
  transition: all 0.3s ease;
}

.image-wrapper:hover {
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
  transform: translateY(-2px);
}

.grooming-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  cursor: pointer;
  transition: transform 0.3s ease;
}

.grooming-image:hover {
  transform: scale(1.05);
}

.image-notes {
  grid-column: 1 / -1;
  padding: 1.5rem;
  background: linear-gradient(135deg, #f0f9ff, #e0f2fe);
  border-radius: 12px;
  border-left: 4px solid var(--primary);
  margin-top: 1rem;
}

.image-notes h4 {
  margin: 0 0 0.75rem 0;
  color: var(--primary);
  font-size: 1rem;
  font-weight: 600;
}

.image-notes p {
  margin: 0;
  color: #374151;
  line-height: 1.5;
  font-style: italic;
}

.loading-images {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  padding: 2rem;
  color: #6b7280;
  font-style: italic;
}

.loading-images i {
  color: var(--primary);
  font-size: 1.2rem;
}

.image-error {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 2rem;
  background: #fef2f2;
  color: #dc2626;
  border-radius: 8px;
  font-size: 0.9rem;
}

.image-error i {
  font-size: 1.1rem;
}
/* Modal Footer */
.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  padding: 1.5rem;
  border-top: 2px solid #f3f4f6;
  background: #f9fafb;
  border-radius: 0 0 16px 16px;
}

.secondary-btn {
  padding: 0.75rem 1.5rem;
  border: 2px solid #d1d5db;
  background: white;
  color: #374151;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.secondary-btn:hover {
  border-color: #9ca3af;
  background: #f9fafb;
}

.primary-btn {
  padding: 0.75rem 1.5rem;
  border: none;
  background: linear-gradient(135deg, var(--primary), #8b5cf6);
  color: white;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  box-shadow: 0 2px 8px rgba(107, 70, 193, 0.3);
}

.primary-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(107, 70, 193, 0.4);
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

/* Rating Prompt for Unrated Completed Appointments */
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

/* Reschedule History */
.reschedule-list {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
}

.reschedule-item {
    padding: 1.5rem;
    background: linear-gradient(135deg, #f0f9ff, #e0f2fe);
    border-radius: 12px;
    border: 2px solid #bae6fd;
    border-left: 4px solid #0284c7;
}

.reschedule-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1rem;
    padding-bottom: 0.75rem;
    border-bottom: 1px solid #bae6fd;
}

.reschedule-info {
    display: flex;
    align-items: center;
    gap: 0.5rem;
}

.reschedule-info i {
    color: #0284c7;
    font-size: 1rem;
}

.reschedule-title {
    font-weight: 600;
    color: #0284c7;
    font-size: 1.1rem;
}

.reschedule-date {
    font-size: 0.9rem;
    color: #64748b;
    font-style: italic;
}

.reschedule-details {
    display: flex;
    flex-direction: column;
    gap: 1rem;
}

.schedule-change {
    display: flex;
    align-items: center;
    gap: 1.5rem;
    padding: 1rem;
    background: white;
    border-radius: 8px;
    border: 1px solid #e2e8f0;
}

.old-schedule,
.new-schedule {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
}

.old-schedule label,
.new-schedule label {
    font-weight: 600;
    color: #374151;
    font-size: 0.85rem;
    margin-bottom: 0.25rem;
}

.schedule-info {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
}

.date-info {
    color: #1f2937;
    font-weight: 500;
    font-size: 0.95rem;
}

.time-info {
    color: #059669;
    font-weight: 600;
    font-size: 0.9rem;
}

.arrow-separator {
    display: flex;
    align-items: center;
    color: #6b7280;
    font-size: 1.2rem;
    padding: 0 0.5rem;
}

.reschedule-meta {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    padding: 0.75rem;
    background: #f8fafc;
    border-radius: 6px;
}

.reschedule-by,
.reschedule-reason {
    display: flex;
    align-items: flex-start;
    gap: 0.5rem;
    font-size: 0.9rem;
}

.reschedule-by i,
.reschedule-reason i {
    color: #6b7280;
    font-size: 0.8rem;
    margin-top: 0.3rem;
    flex-shrink: 0;
}

.reschedule-by span,
.reschedule-reason span {
    color: #374151;
    line-height: 1.4;
}
/* Cancellation Card Styles */
.cancellation-card {
  background: linear-gradient(135deg, #fef2f2, #fee2e2);
  border: 2px solid #fecaca;
  border-radius: 12px;
  padding: 1.5rem;
  margin-top: 1rem;
}

.cancellation-header {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 1.5rem;
  padding-bottom: 0.75rem;
  border-bottom: 2px solid #fecaca;
}

.cancellation-header i {
  color: #dc2626;
  font-size: 1.5rem;
}

.cancellation-header h4 {
  margin: 0;
  color: #dc2626;
  font-size: 1.2rem;
  font-weight: 600;
}

.cancellation-details {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.cancellation-item {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  padding: 0.75rem;
  background: rgba(255, 255, 255, 0.7);
  border-radius: 8px;
  border-left: 3px solid #dc2626;
}

.cancellation-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-width: 120px;
  flex-shrink: 0;
}

.cancellation-label i {
  color: #dc2626;
  font-size: 1rem;
  width: 16px;
}

.cancellation-label span {
  font-weight: 600;
  color: #374151;
  font-size: 0.9rem;
}

.cancellation-value {
  color: #6b7280;
  line-height: 1.4;
  flex: 1;
}

/* Role Badges */
.role-badge {
  padding: 0.4rem 0.8rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.role-badge.role-owner {
  background: #7c3aed;
  color: white;
}

.role-badge.role-staff {
  background: #0ea5e9;
  color: white;
}

.role-badge.role-pet_owner {
  background: #059669;
  color: white;
}

/* Refund Status Badges */
.refund-badge {
  padding: 0.4rem 0.8rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.refund-badge.not_refunded {
  background: #fef3c7;
  color: #d97706;
}

.refund-badge.refund_pending {
  background: #dbeafe;
  color: #1d4ed8;
}

.refund-badge.refunded {
  background: #d1fae5;
  color: #047857;
}

/* Session Timing Information - New Design */
.session-timing-section {
  background: linear-gradient(135deg, #f0fdf4, #dcfce7);
  border: 2px solid #bbf7d0;
  border-radius: 12px;
  padding: 1.5rem;
  margin: 1.5rem 0;
}

.session-timing-header {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 1rem;
  padding-bottom: 0.75rem;
  border-bottom: 2px solid #bbf7d0;
}

.session-timing-header i {
  color: #059669;
  font-size: 1.3rem;
}

.session-timing-header h3 {
  margin: 0;
  color: #059669;
  font-size: 1.2rem;
  font-weight: 600;
}

.session-timing-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
}

.session-timing-item {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 1rem;
  background: rgba(255, 255, 255, 0.8);
  border-radius: 8px;
  border-left: 4px solid #059669;
  transition: all 0.3s ease;
}

.session-timing-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(5, 150, 105, 0.15);
}

.session-timing-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 600;
  color: #374151;
  font-size: 0.9rem;
}

.session-timing-label i {
  color: #059669;
  font-size: 1rem;
  width: 16px;
}

.session-timing-value {
  color: #059669;
  font-size: 1rem;
  font-weight: 600;
  padding-left: 1.5rem;
}

/* Duration Badge Styling */
.duration-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  background: linear-gradient(135deg, #059669, #047857);
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 20px;
  font-size: 0.9rem;
  font-weight: 600;
  box-shadow: 0 2px 8px rgba(5, 150, 105, 0.3);
}

.duration-badge i {
  font-size: 0.8rem;
}

/* Mobile Responsive */
@media (max-width: 768px) {
  .modal-overlay {
    padding: 0.5rem;
  }
  
  .modal-container {
    max-height: 95vh;
    max-width: 100%;
  }
  
  .modal-header {
    padding: 1rem;
  }
  
  .modal-header h2 {
    font-size: 1.3rem;
  }
  
  .modal-body {
    padding: 1rem;
  }
  
  .detail-grid {
    grid-template-columns: 1fr;
  }
  
  .pet-info-card {
    flex-direction: column;
    gap: 1rem;
    padding: 1rem;
  }
  
  .groomer-info-card {
    flex-direction: column;
    gap: 1rem;
    padding: 1rem;
  }
  
  .pet-avatar,
  .groomer-avatar {
    width: 60px;
    height: 60px;
    align-self: center;
  }
  
  .pet-details h4,
  .groomer-details h4 {
    font-size: 1.2rem;
    text-align: center;
  }
  
  .pet-info-grid {
    grid-template-columns: 1fr;
  }
  
  .service-item {
    flex-direction: column;
    gap: 0.75rem;
  }
  
  .service-details {
    text-align: left;
  }
  
  .additional-services-total {
    flex-direction: column;
    gap: 0.5rem;
    text-align: center;
  }
 
  .modal-footer {
    padding: 1rem;
    flex-direction: column-reverse;
    gap: 0.75rem;
  }
  
  .secondary-btn,
  .primary-btn {
    width: 100%;
    justify-content: center;
    padding: 0.875rem;
  }
  .groomer-info-card {
    align-items: center; /* Center all content */
    text-align: center;
  }
  .groomer-avatar {
    align-self: center; /* Center avatar */
  }
  .groomer-details {
    text-align: center;
  }
  .groomer-details h4 {
    justify-content: center;
  }

  .session-timing-section {
    padding: 1rem;
    margin: 1rem 0;
  }
  
  .session-timing-grid {
    grid-template-columns: 1fr;
    gap: 0.75rem;
  }
  
  .session-timing-item {
    padding: 0.75rem;
  }
  
  .session-timing-header h3 {
    font-size: 1.1rem;
  }
 
}

@media (max-width: 480px) {
  .modal-overlay {
    padding: 0.25rem;
  }
  
  .modal-header {
    padding: 0.75rem;
  }
  
  .modal-header h2 {
    font-size: 1.2rem;
  }
  
  .modal-body {
    padding: 0.75rem;
  }
  
  .section-header {
    gap: 0.5rem;
  }
  
  .section-header h3 {
    font-size: 1.1rem;
  }
 
  .pet-info-card,
  .groomer-info-card {
    padding: 0.75rem;
  }
  
  .pet-avatar,
  .groomer-avatar {
    width: 50px;
    height: 50px;
  }
  
  .pet-details h4,
  .groomer-details h4 {
    font-size: 1.1rem;
  }
  
  .service-item {
    padding: 0.75rem;
  }
  .detail-grid {
    grid-template-columns: 1fr;
    gap: 0.75rem;
  }
  
  .session-timing-section {
    padding: 0.75rem;
  }
  
  .session-timing-header {
    gap: 0.5rem;
  }
  
  .session-timing-item {
    padding: 0.5rem;
  }
  
  .session-timing-label {
    font-size: 0.85rem;
  }
  
  .session-timing-value {
    font-size: 0.9rem;
  }
  .modal-footer {
    padding: 0.75rem;
  }
}
</style>