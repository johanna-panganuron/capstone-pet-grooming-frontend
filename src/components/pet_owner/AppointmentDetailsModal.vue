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
        <div class="session-timing-section"
          v-if="appointment.session_data?.start_time || appointment.session_data?.end_time || appointment.session_duration || appointment.duration_minutes">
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
      <!-- Cancellation Reason -->
      <div class="cancellation-item" v-if="appointment.cancelled_reason">
        <div class="cancellation-label">
          <i class="fas fa-comment"></i>
          <span>Reason:</span>
        </div>
        <div class="cancellation-value">{{ appointment.cancelled_reason }}</div>
      </div>

      <!-- Cancelled By -->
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

      <!-- Cancelled Date -->
      <div class="cancellation-item" v-if="appointment.cancelled_at">
        <div class="cancellation-label">
          <i class="fas fa-clock"></i>
          <span>Cancelled On:</span>
        </div>
        <div class="cancellation-value">{{ formatDateTime(appointment.cancelled_at) }}</div>
      </div>

      <!-- Previous Status -->
      <div class="cancellation-item" v-if="appointment.previous_status">
        <div class="cancellation-label">
          <i class="fas fa-history"></i>
          <span>Status Before Cancellation:</span>
        </div>
        <div class="cancellation-value">
          <span class="status-badge" :class="appointment.previous_status">
            {{ formatStatus(appointment.previous_status) }}
          </span>
        </div>
      </div>

      <!-- Refund Status -->
      <div class="cancellation-item">
        <div class="cancellation-label">
          <i class="fas fa-money-bill-wave"></i>
          <span>Refund Status:</span>
        </div>
        <div class="cancellation-value">
          <span class="refund-badge" :class="getRefundStatusClass(appointment)">
            {{ getRefundStatusText(appointment) }}
          </span>
        </div>
      </div>

      <!-- Refund Explanation -->
      <div class="refund-explanation" :class="getRefundExplanationClass(appointment)">
        <i :class="getRefundExplanationIcon(appointment)"></i>
        <p>{{ getRefundExplanation(appointment) }}</p>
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
            <div v-for="service in appointment.additional_services" :key="service.appointment_service_id"
              class="service-item">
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
              <img v-if="appointment.groomer.profile_picture"
                :src="`http://localhost:3000${appointment.groomer.profile_picture}`" :alt="appointment.groomer.name"
                class="groomer-photo" @error="handleGroomerImageError" />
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
                <img :src="getImageUrl(appointmentImages.beforeImage)" alt="Before grooming" class="grooming-image"
                  @error="handleImageError" />
              </div>
            </div>

            <div class="image-group">
              <h4 class="image-title">After Grooming</h4>
              <div class="image-wrapper">
                <img :src="getImageUrl(appointmentImages.afterImage)" alt="After grooming" class="grooming-image"
                  @error="handleImageError" />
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
            <div v-for="(change, index) in appointment.reschedule_history" :key="index" class="reschedule-item">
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
                  <i v-for="star in 5" :key="star" class="fas fa-star"
                    :class="{ 'filled': star <= appointment.rating_data.rating }"></i>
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
                    <i v-for="star in 5" :key="`staff-${star}`" class="fas fa-star"
                      :class="{ 'filled': star <= appointment.rating_data.staff_rating }"></i>
                    <span class="aspect-score">{{ appointment.rating_data.staff_rating }}/5</span>
                  </div>
                </div>

                <div class="aspect-item" v-if="appointment.rating_data.service_rating > 0">
                  <label>Service Quality</label>
                  <div class="aspect-stars">
                    <i v-for="star in 5" :key="`service-${star}`" class="fas fa-star"
                      :class="{ 'filled': star <= appointment.rating_data.service_rating }"></i>
                    <span class="aspect-score">{{ appointment.rating_data.service_rating }}/5</span>
                  </div>
                </div>

                <div class="aspect-item" v-if="appointment.rating_data.cleanliness_rating > 0">
                  <label>Cleanliness</label>
                  <div class="aspect-stars">
                    <i v-for="star in 5" :key="`clean-${star}`" class="fas fa-star"
                      :class="{ 'filled': star <= appointment.rating_data.cleanliness_rating }"></i>
                    <span class="aspect-score">{{ appointment.rating_data.cleanliness_rating }}/5</span>
                  </div>
                </div>

                <div class="aspect-item" v-if="appointment.rating_data.value_rating > 0">
                  <label>Value for Money</label>
                  <div class="aspect-stars">
                    <i v-for="star in 5" :key="`value-${star}`" class="fas fa-star"
                      :class="{ 'filled': star <= appointment.rating_data.value_rating }"></i>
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

      console.log('Original image path:', imagePath);

      try {
        let filename;

        // Extract just the filename
        if (imagePath.includes('\\') || imagePath.includes('/')) {
          filename = imagePath.split(/[\\\/]/).pop();
        } else {
          filename = imagePath;
        }

        if (!filename) {
          console.error('Could not extract filename from:', imagePath);
          return '';
        }

        // Use the new authenticated route
        const imageUrl = `http://localhost:3000/api/appointments/image-file/${filename}`;
        console.log('Generated image URL:', imageUrl);

        return imageUrl;
      } catch (error) {
        console.error('Error processing image path:', imagePath, error);
        return '';
      }
    },
    getRefundStatusText(appointment) {
  // If never paid, no refund needed
  if (appointment.payment_status !== 'paid') {
    return 'No Refund (Not Paid)';
  }

  // Use refund_status if available
  if (appointment.refund_status) {
    const statusMap = {
      'refunded': 'Refunded',
      'refund_pending': 'Refund Pending',
      'not_refunded': 'Not Refunded'
    };
    return statusMap[appointment.refund_status] || appointment.refund_status;
  }

  // Fallback: determine based on previous status
  if (appointment.previous_status === 'pending') {
    return 'Refund Pending';
  } else if (appointment.previous_status === 'confirmed') {
    return 'Not Refunded (Non-refundable)';
  }

  return 'Pending Review';
},

getRefundStatusClass(appointment) {
  if (appointment.payment_status !== 'paid') {
    return 'not-applicable';
  }

  if (appointment.refund_status === 'refunded') {
    return 'refunded';
  }

  if (appointment.refund_status === 'refund_pending') {
    return 'refund-pending';
  }

  if (appointment.refund_status === 'not_refunded') {
    return 'not-refunded';
  }

  // Fallback to previous_status
  if (appointment.previous_status === 'pending') {
    return 'refund-pending';
  } else if (appointment.previous_status === 'confirmed') {
    return 'not-refunded';
  }

  return 'pending-review';
},

getRefundExplanation(appointment) {
  if (appointment.payment_status !== 'paid') {
    return 'This appointment was not paid, so no refund is applicable.';
  }

  if (appointment.refund_status === 'refunded') {
    return 'Your payment has been refunded. Please allow 3-5 business days for the amount to reflect in your account.';
  }

  if (appointment.refund_status === 'refund_pending') {
    return 'Your refund is being processed. The full payment amount will be returned to your account within 3-5 business days.';
  }

  if (appointment.refund_status === 'not_refunded') {
    if (appointment.previous_status === 'confirmed') {
      return 'This appointment was cancelled after confirmation. As per our cancellation policy, confirmed appointments are non-refundable.';
    }
    return 'This appointment is not eligible for a refund based on our cancellation policy.';
  }

  // Fallback based on previous_status
  if (appointment.previous_status === 'pending') {
    return 'Since this appointment was cancelled while in Pending status, a full refund will be processed within 3-5 business days.';
  } else if (appointment.previous_status === 'confirmed') {
    return 'This appointment was cancelled after confirmation. As per our policy, confirmed appointments are non-refundable.';
  }

  return 'Refund status is being reviewed. Please contact support for more information.';
},

getRefundExplanationClass(appointment) {
  if (appointment.payment_status !== 'paid') {
    return 'explanation-neutral';
  }

  const status = appointment.refund_status || 
    (appointment.previous_status === 'pending' ? 'refund_pending' : 'not_refunded');

  if (status === 'refunded' || status === 'refund_pending') {
    return 'explanation-success';
  } else if (status === 'not_refunded') {
    return 'explanation-warning';
  }

  return 'explanation-info';
},

getRefundExplanationIcon(appointment) {
  if (appointment.payment_status !== 'paid') {
    return 'fas fa-info-circle';
  }

  const status = appointment.refund_status || 
    (appointment.previous_status === 'pending' ? 'refund_pending' : 'not_refunded');

  if (status === 'refunded') {
    return 'fas fa-check-circle';
  } else if (status === 'refund_pending') {
    return 'fas fa-clock';
  } else if (status === 'not_refunded') {
    return 'fas fa-exclamation-triangle';
  }

  return 'fas fa-info-circle';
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
      console.log('DEBUG formatRescheduledBy input role:', role); 

      const roleMap = {
        'pet_owner': 'You',
        'staff': 'Staff Member',
        'owner': 'Mimi\'s Pet Grooming Owner'
      };

      // Handle null/undefined/empty roles
      if (!role || role === '') {
        console.log('No role provided, defaulting to System');
        return 'System';
      }

      const result = roleMap[role] || role;
      console.log('formatRescheduledBy result:', result);
      return result;
    },

    formatRescheduledByWithName(change) {
      // console.log('DEBUG formatRescheduledByWithName input:', change);

      // Check the role from the change object
      const role = change.rescheduled_by_role || change.rescheduled_by || change.user_role;

      // console.log('DEBUG detected role:', role, 'staff_type:', change.staff_type);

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
@import "@/assets/css/pet_owner/components/appointment-details.css";  
</style>