<!-- src/components/pet_owner/GCashPaymentModal.vue -->
<template>
  <div v-if="show" class="modal-overlay" @click="handleOverlayClick">
    <div class="modal-container" @click.stop>
      <!-- Modal Header -->
      <div class="modal-header">
        <h2 class="modal-title">

          GCash Payment
        </h2>
        <button @click="closeModal" class="close-btn">
          <i class="fas fa-times"></i>
        </button>
      </div>

      <!-- Modal Content -->
      <div class="modal-content">

        <!-- Step 1: Payment Details -->
        <div v-if="currentStep === 'details'" class="payment-step">
          <div class="appointment-summary">
            <h3 class="section-title">
              <i class="fas fa-receipt"></i>
              Payment Details
            </h3>

            <div class="summary-card">
              <!-- Pet & Service Info -->
              <div class="summary-row">
                <div class="summary-item">
                  <div class="item-header">
                    <i class="fas fa-paw"></i>
                    <span>Pet & Service</span>
                  </div>
                  <div class="item-content">
                    <div class="pet-service-info">
                      <div class="pet-info">
                        <div class="pet-avatar">
                          <img v-if="appointment.pet?.photo || appointment.pet?.photo_url"
                            :src="getPhotoUrl(appointment.pet.photo || appointment.pet.photo_url)"
                            :alt="appointment.pet?.name" class="pet-photo" @error="handleImageError" />
                          <div v-else class="pet-placeholder">
                            <i class="fas fa-paw"></i>
                          </div>
                        </div>
                        <div class="pet-details">
                          <h4>{{ appointment.pet?.name }}</h4>
                          <p>{{ formatPetType(appointment.pet?.type || appointment.pet?.species) }} • {{
                            appointment.pet?.breed }}</p>
                        </div>
                      </div>
                      <!-- In the Payment Details section -->
                      <div class="service-info">
                        <h4>{{ appointment.service_name }}</h4>
                        <p class="service-category">{{ appointment.service_category }}</p>

                        <!-- Additional Services in Payment Breakdown -->
                        <div v-if="appointment.additional_services && appointment.additional_services.length > 0"
                          class="addon-services-wrapper">

                          <!-- Header -->
                          <div class="addon-header">
                            <h5 class="addon-title">Additional Services</h5>
                            <span class="addon-count">{{ appointment.additional_services.length }} service{{
                              appointment.additional_services.length > 1 ? 's' : '' }}</span>
                          </div>

                          <!-- Services List -->
                          <div class="addon-list">
                            <div v-for="(additionalService, index) in appointment.additional_services"
                              :key="`payment-service-${additionalService.service_id || index}`" class="addon-item">

                              <div class="addon-left">
                                <div class="addon-icon">
                                  <i class="fas fa-star"></i>
                                </div>

                                <div class="addon-info">
                                  <div class="addon-name">{{ additionalService.service_name }}</div>
                                  <!-- <span class="addon-type">Add-on</span> -->
                                </div>
                              </div>

                              <div class="addon-right">
                                <div class="addon-price">
                                  ₱{{ formatMoney(additionalService.price) }}
                                </div>
                              </div>
                            </div>
                          </div>

                          <!-- Total -->
                          <div class="addon-total">
                            <div class="addon-total-label">Additional Services Total:</div>
                            <div class="addon-total-amount">₱{{ formatMoney(getTotalAdditionalServicesPrice()) }}</div>
                          </div>
                        </div>

                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Schedule Info -->
              <div class="summary-row">
                <div class="summary-item">
                  <div class="item-header">
                    <i class="fas fa-calendar-check"></i>
                    <span>Schedule</span>
                  </div>
                  <div class="item-content">
                    <div class="schedule-info">
                      <div class="schedule-item">
                        <i class="fas fa-calendar-day"></i>
                        <span>{{ formatDateLong(appointment.preferred_date) }}</span>
                      </div>
                      <div class="schedule-item">
                        <i class="fas fa-clock"></i>
                        <span>{{ formatTime(appointment.preferred_time) }}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Payment Breakdown -->
              <div class="summary-row">
                <div class="summary-item">
                  <div class="item-header">
                    <i class="fas fa-calculator"></i>
                    <span>Payment Breakdown</span>
                  </div>
                  <div class="item-content">
                    <div class="payment-breakdown">
                      <div class="breakdown-row">
                        <span class="breakdown-label">Primary Service Price:</span>
                        <span class="breakdown-value">₱{{ formatMoney(appointment.base_price) }}</span>
                      </div>
                      <div class="breakdown-row">
                        <span class="breakdown-label">Additional Services Total:</span>
                        <span class="breakdown-value">₱{{ formatMoney(getTotalAdditionalServicesPrice()) }}</span>
                      </div>
                      <div v-if="appointment.matted_coat_fee > 0" class="breakdown-row">
                        <span class="breakdown-label">Matted Coat Fee:</span>
                        <span class="breakdown-value">₱{{ formatMoney(appointment.matted_coat_fee) }}</span>
                      </div>
                      <div class="breakdown-row total">
                        <span class="breakdown-label">Total Amount:</span>
                        <span class="breakdown-value">₱{{ formatMoney(appointment.total_amount) }}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Payment Method -->
              <div class="summary-row">
                <div class="summary-item">
                  <div class="item-header">
                    <i class="fas fa-credit-card"></i>
                    <span>Payment Method</span>
                  </div>
                  <div class="item-content">
                    <div class="payment-method-selected">
                      <div class="gcash-info">
                        <div class="gcash-icon">
                          <img src="/gcash.png" alt="GCash" class="gcash-icon-img" />
                        </div>
                        <div class="method-details">
                          <h4>GCash</h4>
                          <p>Secure and convenient mobile payment</p>
                        </div>
                        <div class="method-badge">
                          <i class="fas fa-shield-alt"></i>
                          Secure
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Payment Notice -->
            <div class="payment-notice">
              <i class="fas fa-info-circle"></i>
              <div class="notice-content">
                <h4>Important Payment Information</h4>
                <ul>
                  <li>You will be redirected to GCash to complete the payment</li>
                  <li>Please ensure you have sufficient GCash balance.</li>
                  <li>Payment confirmation may take a few minutes to process</li>
                  <li>Do not close this window until payment is confirmed</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <!-- Step 2: Processing Payment -->
        <div v-if="currentStep === 'processing'" class="payment-step">
          <div class="processing-container">
            <div class="processing-animation">
              <div class="spinner-ring"></div>
              <img src="/gcash.png" alt="GCash" class="processing-icon" />
            </div>
            <h3>Processing Payment</h3>
            <p class="processing-message">{{ processingMessage }}</p>
            <div class="processing-details">
              <div class="detail-item">
                <span class="detail-label">Amount:</span>
                <span class="detail-value">₱{{ formatMoney(appointment.total_amount) }}</span>
              </div>
              <div class="detail-item" v-if="paymentData.gcash_reference">
                <span class="detail-label">Reference:</span>
                <span class="detail-value">{{ paymentData.gcash_reference }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Step 3: Payment Success -->
        <div v-if="currentStep === 'success'" class="payment-step">
          <div class="success-container">
            <div class="success-icon">
              <i class="fas fa-check-circle"></i>
            </div>
            <h3>Payment Successful!</h3>
            <p class="success-message">Your appointment has been confirmed and payment has been processed.</p>

            <div class="payment-summary">
              <div class="summary-item">
                <span class="label">Payment Reference:</span>
                <span class="value">{{ paymentData.gcash_reference }}</span>
              </div>
              <div class="summary-item">
                <span class="label">Amount Paid:</span>
                <span class="value">₱{{ formatMoney(appointment.total_amount) }}</span>
              </div>
              <div class="summary-item">
                <span class="label">Payment Date:</span>
                <span class="value">{{ formatDateTime(new Date()) }}</span>
              </div>
            </div>

            <div class="next-steps">
              <h4>What's Next?</h4>
              <ul>
                <li>You will receive a confirmation email shortly</li>
                <li>Our team will prepare for your appointment</li>
                <li>Please arrive 10 minutes before your scheduled time</li>
                <li>Bring your pet and any special instructions</li>
              </ul>
            </div>
          </div>
        </div>

        <!-- Step 4: Payment Failed -->
        <div v-if="currentStep === 'failed'" class="payment-step">
          <div class="error-container">
            <div class="error-icon">
              <i class="fas fa-times-circle"></i>
            </div>
            <h3>Payment Failed</h3>
            <p class="error-message">{{ errorMessage || 'There was an issue processing your payment. Please try again.' }}
            </p>

            <div class="error-details" v-if="paymentData.gcash_reference">
              <div class="detail-item">
                <span class="detail-label">Reference:</span>
                <span class="detail-value">{{ paymentData.gcash_reference }}</span>
              </div>
            </div>

            <div class="error-actions">
              <h4>What you can do:</h4>
              <ul>
                <li>Check your GCash balance and try again</li>
                <li>Ensure you have a stable internet connection</li>
                <li>Contact our support team if the issue persists</li>
                <li>Try using a different payment method</li>
              </ul>
            </div>
          </div>
        </div>

        <!-- Modal Actions -->
        <div class="modal-actions">
          <button v-if="currentStep === 'details'" @click="processPayment" class="btn btn-primary"
            :disabled="isProcessing">
            <i v-if="isProcessing" class="fas fa-spinner fa-spin"></i>
            <!-- <img v-else src="/gcash.png" alt="GCash" class="btn-gcash-icon" /> -->
            {{ isProcessing ? 'Processing...' : `Pay ₱${formatMoney(appointment.total_amount)}` }}
          </button>

          <!-- <button v-if="currentStep === 'processing'" @click="checkPaymentStatus" class="btn btn-secondary"
            :disabled="isCheckingStatus">
            <i v-if="isCheckingStatus" class="fas fa-spinner fa-spin"></i>
            <i v-else class="fas fa-sync"></i>
            {{ isCheckingStatus ? 'Checking...' : 'Check Status' }}
          </button> -->

          <button v-if="currentStep === 'success'" @click="handleSuccess" class="btn btn-success">
            <i class="fas fa-check"></i>
            Done
          </button>

          <div v-if="currentStep === 'failed'" class="error-actions-buttons">
            <button @click="retryPayment" class="btn btn-primary">
              <i class="fas fa-redo"></i>
              Try Again
            </button>
            <button @click="closeModal" class="btn btn-secondary">
              <i class="fas fa-times"></i>
              Cancel
            </button>
          </div>

          <button v-if="['details'].includes(currentStep)" @click="closeModal" class="btn btn-ghost">
            Cancel
          </button>
        </div>

      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios';
import Swal from 'sweetalert2';

export default {
  name: 'GCashPaymentModal',
  props: {
    show: {
      type: Boolean,
      default: false
    },
    appointment: {
      type: Object,
      required: true
    }
  },
  emits: ['close', 'payment-success'],
  data() {
    return {
      currentStep: 'details', // details, processing, success, failed
      isProcessing: false,
      isCheckingStatus: false,
      processingMessage: 'Initializing payment...',
      errorMessage: '',
      paymentData: {
        payment_id: null,
        gcash_payment_url: '',
        gcash_reference: '',
        amount: 0,
        expires_at: null
      },
      statusCheckInterval: null,
      statusCheckCount: 0,
      maxStatusChecks: 30, // Maximum 5 minutes (30 checks * 10 seconds)
      paymentEmitted: false, // Add flag to prevent double emission
      isClosing: false
    };
  },
  computed: {

  },
  watch: {
    show(newVal) {
      if (newVal) {
        this.resetModal();
      }
    }
  },
  beforeUnmount() {
    this.clearStatusCheck();
  },
  methods: {
    resetModal() {
      this.currentStep = 'details';
      this.isProcessing = false;
      this.isCheckingStatus = false;
      this.errorMessage = '';
      this.paymentEmitted = false;
      this.isClosing = false; // Reset the closing flag

      this.paymentData = {
        payment_id: null,
        gcash_payment_url: '',
        gcash_reference: '',
        amount: 0,
        expires_at: null
      };
      this.clearStatusCheck();
    },


    async processPayment() {
      if (this.isProcessing) return;

      this.isProcessing = true;
      this.processingMessage = 'Initializing GCash payment...';

      try {
        const token = localStorage.getItem('authToken');
        const response = await axios.post('http://localhost:3000/api/payments/create', {
          appointment_id: this.appointment.id,
          payment_method: 'gcash'
        }, {
          headers: { Authorization: `Bearer ${token}` }
        });

        console.log('Payment creation response:', response.data);

        if (response.data.success) {
          this.paymentData = {
            payment_id: response.data.data.payment_id,
            gcash_payment_url: response.data.data.gcash_payment_url,
            gcash_reference: response.data.data.gcash_reference,
            amount: response.data.data.amount,
            expires_at: response.data.data.expires_at
          };

          this.currentStep = 'processing';
          this.processingMessage = 'Redirecting to GCash...';

          // Start the enhanced payment simulation with automatic status checking
          await this.simulateGCashPaymentWithStatusCheck();
        } else {
          throw new Error(response.data.message || 'Failed to initialize payment');
        }

      } catch (error) {
        console.error('Error processing payment:', error);
        this.handlePaymentError(error);
      } finally {
        this.isProcessing = false;
      }
    },

    // Enhanced simulation with automatic status checking
    async simulateGCashPaymentWithStatusCheck() {
      const steps = [
        { message: 'Opening GCash payment portal...', delay: 2000 },
        { message: 'Authenticating with GCash...', delay: 2000 },
        { message: 'Processing payment...', delay: 2000 },
        { message: 'Confirming transaction...', delay: 2000 }
      ];

      // Show the simulation steps
      for (const step of steps) {
        this.processingMessage = step.message;
        await new Promise(resolve => setTimeout(resolve, step.delay));
      }

      // Start checking payment status automatically
      this.processingMessage = 'Verifying payment status...';
      this.startAutomaticStatusCheck();
    },
    // Enhanced status checking with better timing
    startAutomaticStatusCheck() {
      this.statusCheckCount = 0;
      this.maxStatusChecks = 20; // Check for up to 3+ minutes

      // First check immediately
      setTimeout(() => {
        this.checkPaymentStatusAutomatically();
      }, 1000);

      // Then check every 3 seconds
      this.statusCheckInterval = setInterval(() => {
        this.checkPaymentStatusAutomatically();
      }, 3000);
    },// Enhanced status checking with better timing
    startAutomaticStatusCheck() {
      this.statusCheckCount = 0;
      this.maxStatusChecks = 20; // Check for up to 3+ minutes

      // First check immediately
      setTimeout(() => {
        this.checkPaymentStatusAutomatically();
      }, 1000);

      // Then check every 3 seconds
      this.statusCheckInterval = setInterval(() => {
        this.checkPaymentStatusAutomatically();
      }, 3000);
    },
    // Simulate GCash payment process (replace with actual GCash integration)
    async simulateGCashPayment() {
      const steps = [
        { message: 'Opening GCash payment portal...', delay: 2000 },
        { message: 'Authenticating with GCash...', delay: 3000 },
        { message: 'Processing payment...', delay: 3000 },
        { message: 'Confirming transaction...', delay: 2000 }
      ];

      for (const step of steps) {
        this.processingMessage = step.message;
        await new Promise(resolve => setTimeout(resolve, step.delay));
      }

      // Simulate payment result
      const isSuccess = Math.random() > 0.2;

      if (isSuccess) {
        this.currentStep = 'success';
        // Don't emit here - only emit when user clicks "Done"
      } else {
        this.currentStep = 'failed';
        this.errorMessage = 'Payment was cancelled or failed in GCash. Please try again.';
      }
    },

    async checkPaymentStatus() {
      if (!this.paymentData.payment_id || this.isCheckingStatus) return;

      this.isCheckingStatus = true;
      console.log(`🔍 Manual status check for payment ${this.paymentData.payment_id}`);

      try {
        const token = localStorage.getItem('authToken');
        const response = await axios.get(
          `http://localhost:3000/api/payments/${this.paymentData.payment_id}/status`,
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );

        if (response.data.success) {
          const paymentStatus = response.data.data.status;

          console.log(`📊 Manual check - Payment status: ${paymentStatus}`);

          switch (paymentStatus) {
            case 'completed':
              this.currentStep = 'success';
              this.clearStatusCheck(); // Stop automatic checking
              break;

            case 'failed':
            case 'cancelled':
              this.currentStep = 'failed';
              this.errorMessage = `Payment ${paymentStatus}. Please try again.`;
              this.clearStatusCheck(); // Stop automatic checking
              break;

            case 'pending':
            case 'processing':
              this.processingMessage = `Payment is ${paymentStatus}. Please wait...`;
              // Continue automatic checking
              break;
          }
        }
      } catch (error) {
        console.error('❌ Error in manual status check:', error);
        this.errorMessage = 'Unable to check payment status. Please try again.';
      } finally {
        this.isCheckingStatus = false;
      }
    },
    async checkPaymentStatusAutomatically() {
      if (!this.paymentData.payment_id || this.currentStep !== 'processing') {
        this.clearStatusCheck();
        return;
      }

      this.statusCheckCount++;

      console.log(`🔍 Auto status check #${this.statusCheckCount} for payment ${this.paymentData.payment_id}`);

      try {
        const token = localStorage.getItem('authToken');
        const response = await axios.get(
          `http://localhost:3000/api/payments/${this.paymentData.payment_id}/status`,
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );

        if (response.data.success) {
          const paymentStatus = response.data.data.status;
          const timeElapsed = Math.round(this.statusCheckCount * 3); // Approximate seconds

          console.log(`📊 Payment status: ${paymentStatus} (${timeElapsed}s elapsed)`);

          switch (paymentStatus) {
            case 'completed':
              console.log('✅ Payment completed successfully!');
              this.clearStatusCheck();
              this.currentStep = 'success';
              return; // Stop checking

            case 'failed':
            case 'cancelled':
              console.log(`❌ Payment ${paymentStatus}`);
              this.clearStatusCheck();
              this.currentStep = 'failed';
              this.errorMessage = `Payment ${paymentStatus}. Please try again.`;
              return; // Stop checking

            case 'pending':
            case 'processing':
              // Update progress message
              this.processingMessage = `Payment is ${paymentStatus}... (${timeElapsed}s)`;
              console.log(`⏳ Payment still ${paymentStatus} after ${timeElapsed}s`);

              // Continue checking if within limits
              if (this.statusCheckCount >= this.maxStatusChecks) {
                console.log('⏰ Status check timeout reached');
                this.clearStatusCheck();
                this.currentStep = 'failed';
                this.errorMessage = 'Payment verification timed out. Please check your GCash app or contact support.';
                return;
              }
              break;

            default:
              console.warn(`⚠️ Unknown payment status: ${paymentStatus}`);
              this.processingMessage = `Checking payment status... (${timeElapsed}s)`;
          }
        }
      } catch (error) {
        console.error('❌ Error in auto status check:', error);

        // Don't fail immediately on API errors, just update message
        if (this.statusCheckCount < 5) {
          this.processingMessage = 'Retrying payment verification...';
        } else {
          this.clearStatusCheck();
          this.currentStep = 'failed';
          this.errorMessage = 'Unable to verify payment status. Please try again or contact support.';
        }
      }
    },
    startStatusCheck() {
      this.statusCheckCount = 0;
      this.statusCheckInterval = setInterval(async () => {
        this.statusCheckCount++;

        if (this.statusCheckCount >= this.maxStatusChecks) {
          this.clearStatusCheck();
          this.currentStep = 'failed';
          this.errorMessage = 'Payment verification timed out. Please check your GCash app or contact support.';
          return;
        }

        await this.checkPaymentStatus();

        // Stop checking if we've moved to success or failed
        if (['success', 'failed'].includes(this.currentStep)) {
          this.clearStatusCheck();
        }
      }, 10000); // Check every 10 seconds
    },


    // Enhanced clear status check
    clearStatusCheck() {
      if (this.statusCheckInterval) {
        console.log('🛑 Stopping automatic status checks');
        clearInterval(this.statusCheckInterval);
        this.statusCheckInterval = null;
      }
      this.statusCheckCount = 0;
    },

    retryPayment() {
      this.resetModal();
    },

    handlePaymentError(error) {
      this.currentStep = 'failed';

      if (error.response) {
        this.errorMessage = error.response.data?.message || 'Payment processing failed';
      } else if (error.message) {
        this.errorMessage = error.message;
      } else {
        this.errorMessage = 'An unexpected error occurred. Please try again.';
      }
    },

    // New method to handle success - only emit once when user clicks "Done"
    handleSuccess() {
      // Prevent multiple emissions
      if (this.paymentEmitted || this.isClosing) {
        console.log('Payment success already handled, ignoring duplicate');
        return;
      }

      this.paymentEmitted = true;
      this.isClosing = true;

      // Emit the success event
      this.$emit('payment-success', {
        appointment_id: this.appointment.id,
        payment_id: this.paymentData.payment_id,
        reference: this.paymentData.gcash_reference,
        amount: this.paymentData.amount,
        timestamp: new Date().toISOString()
      });

      // Close modal after a short delay to ensure event is processed
      setTimeout(() => {
        this.closeModal();
      }, 100);
    },
    handleOverlayClick() {
      if (!this.isProcessing && this.currentStep !== 'processing') {
        this.closeModal();
      }
    },

    closeModal() {
      if (this.isClosing) return; // Prevent double closing

      this.isClosing = true;
      this.clearStatusCheck();

      // Use nextTick to ensure DOM updates are complete
      this.$nextTick(() => {
        this.$emit('close');
      });
    },

    // Utility methods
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
      const placeholder = event.target.nextElementSibling;
      if (placeholder && placeholder.classList.contains('pet-placeholder')) {
        placeholder.style.display = 'flex';
      }
    },
    getTotalAdditionalServicesPrice() {
      if (!this.appointment.additional_services || !Array.isArray(this.appointment.additional_services)) {
        return 0;
      }

      return this.appointment.additional_services.reduce((total, service) => {
        return total + parseFloat(service.price || 0);
      }, 0);
    },

    // Helper method to format payment method
    formatPaymentMethod(method) {
      const methodMap = {
        'cash': 'Cash Payment',
        'gcash': 'GCash',
        'card': 'Credit Card',
        'online': 'Online Payment'
      };
      return methodMap[method?.toLowerCase()] || method || 'Not Specified';
    },
    formatPetType(type) {
      if (!type) return '';
      const typeMap = {
        'dog': 'Dog',
        'cat': 'Cat'     
      };
      return typeMap[type.toLowerCase()] || type.charAt(0).toUpperCase() + type.slice(1);
    },

    formatMoney(amount) {
      return parseFloat(amount).toFixed(2);
    },

    formatTime(timeString) {
      if (!timeString) return '';

      const cleanTime = timeString.trim();

      // If it already contains AM/PM, return as-is
      if (cleanTime.match(/[AP]M/i)) {
        return cleanTime;
      }

      // Only convert if it's in 24-hour format (no AM/PM)
      const [hours, minutes] = cleanTime.split(':');
      const hour = parseInt(hours);

      const ampm = hour >= 12 ? 'PM' : 'AM';
      const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;

      return `${displayHour}:${minutes || '00'} ${ampm}`;
    },

    formatDateLong(dateString) {
      if (!dateString) return '';

      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    },

    formatDateTime(date) {
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    }
  }
};
</script>
  
<style scoped>
/* Modal Base Styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  backdrop-filter: blur(4px);
}

.modal-container {
  background: white;
  border-radius: 20px;
  width: 95%;
  max-width: 600px;
  max-height: 90vh;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  animation: modalSlideIn 0.3s ease-out;
}

@keyframes modalSlideIn {
  from {
    opacity: 0;
    transform: translateY(-30px) scale(0.95);
  }

  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

/* Header Styles */
.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem 2rem;
  background: #007dff;
  color: white;
}

.modal-title {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.gcash-logo {
  /* background: #fff; */
  padding: 0.1rem;
  border-radius: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
}

.gcash-icon-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  max-width: 100%;
  display: block;
  background: #007dff;
}

.close-btn {
  background: rgba(255, 255, 255, 0.2);
  border: none;
  color: white;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.close-btn:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: scale(1.1);
}

/* Content Styles */
.modal-content {
  max-height: calc(90vh - 80px);
  overflow-y: auto;
}

.payment-step {
  padding: 2rem;
}

/* Section Titles */
.section-title {
  font-size: 1.25rem;
  color: #007dff;
  margin-bottom: 1.5rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

/* Summary Card */
.summary-card {
  background: #f8fafc;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid #e2e8f0;
  margin-bottom: 1.5rem;
}

.summary-row {
  border-bottom: 1px solid #e2e8f0;
}

.summary-row:last-child {
  border-bottom: none;
}

.summary-item {
  padding: 1.5rem;
}

.item-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 600;
  color: #374151;
  margin-bottom: 1rem;
}

.item-header i {
  color: #007dff;
  width: 20px;
}

/* Pet & Service Info */
.pet-service-info {
  display: flex;
  flex-direction: column;
  /* Changed from row to column */
  gap: 2rem;
  width: 100%;
}

.pet-info {
  display: flex;
  align-items: center;
  gap: 1rem;
  width: 100%;
  /* Full width */
}

.pet-avatar {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  overflow: hidden;
  /* border: 3px solid #007dff; */
}

.pet-photo {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.pet-placeholder {
  width: 100%;
  height: 100%;
  background: #007dff;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 1.2rem;
}

.pet-details h4 {
  margin: 0 0 0.25rem 0;
  color: #007dff;
  font-size: 1.1rem;
}

.pet-details p {
  margin: 0;
  color: #6b7280;
  font-size: 0.9rem;
}

.service-info {
  width: 100%;
  /* Full width instead of flex: 1 */
  text-align: left;
  /* Changed from right to left */
}

.service-info h4 {
  margin: 0 0 0.25rem 0;
  color: #007dff;
  font-size: 1.1rem;
}

.service-category {
  background: #e0f2fe;
  color: #007dff;
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 500;
  display: inline-block;
  margin-bottom: 1rem;
}

/* Additional Services - Plain Style with Fixed Width */
.addon-services-wrapper {
  margin-top: 1rem;
  width: 100%;
  /* Ensure full width */
  background: #fafbfc;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 1rem;
}

.addon-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.75rem;
}

.addon-title {
  font-size: 0.95rem;
  font-weight: 600;
  margin: 0;
  color: #374151;
}

.addon-count {
  color: #6b7280;
  font-size: 0.8rem;
}

.addon-list {
  margin: 0;
  padding: 0;
  width: 100%;
}

.addon-item {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 0.5rem 0;
  border-bottom: 1px solid #f3f4f6;
  width: 100%;
  gap: 0.75rem;
}

.addon-item:last-child {
  border-bottom: none;
}

.addon-left {
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
  flex: 1;
  min-width: 0;
}

.addon-icon {
  color: #3b82f6;
  font-size: 0.9rem;
  flex-shrink: 0;
  /* margin-top: 0.1rem; */
}

.addon-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
  flex: 1;
}

.addon-name {
  font-size: 0.95rem;
  color: #374151;
  margin: 0;
  line-height: 1.3;
}

.addon-type {
  font-size: 0.75rem;
  color: #6b7280;
  margin-top: 0.2rem;
}

.addon-right {
  text-align: right;
  flex-shrink: 0;
  margin-left: 0.5rem;
}

.addon-price {
  font-size: 0.95rem;
  font-weight: 600;
  color: #059669;
  white-space: nowrap;
}

.addon-total {
  margin-top: 0.75rem;
  padding-top: 0.75rem;
  border-top: 1px solid #e5e7eb;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.addon-total-label {
  font-size: 0.95rem;
  font-weight: 600;
  color: #374151;
}

.addon-total-amount {
  font-size: 1.05rem;
  font-weight: 700;
  color: #059669;
}


/* Schedule Info */
.schedule-info {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.schedule-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 0.95rem;
}

.schedule-item i {
  color: #007dff;
  width: 20px;
}

/* Payment Breakdown */
.payment-breakdown {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.breakdown-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.5rem 0;
}

.breakdown-row.total {
  border-top: 2px solid #e2e8f0;
  padding-top: 0.75rem;
  margin-top: 0.5rem;
  font-weight: 800;
  font-size: 1.1rem;
}

.breakdown-label {
  color: #6b7280;
}

.breakdown-value {
  font-weight: 600;
  color: #007dff;
}

.ok {
  font-weight: 900;
  color: #007dff;
}
/* Payment Method */
.payment-method-selected {
  background: white;
  border: 2px solid #007dff;
  border-radius: 10px;
  padding: 1rem;
}

.gcash-info {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.gcash-icon {
  width: 50px;
  height: 50px;
  background: #007dff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8px;
  /* border: 2px solid #007dff; */
}

.gcash-icon .gcash-icon-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.method-details {
  flex: 1;
}

.method-details h4 {
  margin: 0 0 0.25rem 0;
  color: #007dff;
  font-size: 1.1rem;
}

.method-details p {
  margin: 0;
  color: #6b7280;
  font-size: 0.86rem;
}

.method-badge {
  background: #dcfce7;
  color: #166534;
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

/* Payment Notice */
.payment-notice {
  background: #fff7ed;
  border: 1px solid #fed7aa;
  border-radius: 10px;
  padding: 1.5rem;
  display: flex;
  gap: 1rem;
  align-items: flex-start;
}

.payment-notice i {
  color: #ea580c;
  font-size: 1.5rem;
  margin-top: 0.25rem;
  flex-shrink: 0;
}

.notice-content h4 {
  margin: 0 0 0.75rem 0;
  color: #9a3412;
  font-size: 1rem;
}

.notice-content ul {
  margin: 0;
  padding-left: 1.25rem;
  color: #9a3412;
}

.notice-content li {
  margin-bottom: 0.5rem;
  line-height: 1.4;
  font-size: 0.9rem;
}

/* Processing Styles */
.processing-container {
  text-align: center;
  padding: 2rem 0;
}

.processing-animation {
  position: relative;
  width: 100px;
  height: 100px;
  margin: 0 auto 2rem auto;
}

.spinner-ring {
  position: absolute;
  top: 0;
  left: 0;
  width: 100px;
  height: 100px;
  border: 4px solid #e2e8f0;
  border-top: 4px solid #007dff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }

  100% {
    transform: rotate(360deg);
  }
}

.processing-icon {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 50px;
  height: 50px;
  animation: pulse 2s ease-in-out infinite;
}

@keyframes pulse {

  0%,
  100% {
    opacity: 1;
  }

  50% {
    opacity: 0.5;
  }
}

.processing-container h3 {
  font-size: 1.5rem;
  color: #007dff;
  margin-bottom: 1rem;
}

.processing-message {
  color: #6b7280;
  font-size: 1.1rem;
  margin-bottom: 2rem;
}

.processing-details {
  background: #f8fafc;
  border-radius: 10px;
  padding: 1.5rem;
  max-width: 300px;
  margin: 0 auto;
}

.detail-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.5rem 0;
  border-bottom: 1px solid #e2e8f0;
}

.detail-item:last-child {
  border-bottom: none;
}

.detail-label {
  color: #6b7280;
  font-size: 0.9rem;
}

.detail-value {
  font-weight: 600;
  color: #007dff;
}

/* Success Styles */
.success-container {
  text-align: center;
  padding: 2rem 0;
}

.success-icon {
  width: 100px;
  height: 100px;
  background: #dcfce7;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 2rem auto;
  animation: successBounce 0.6s ease-out;
}

@keyframes successBounce {
  0% {
    transform: scale(0);
  }

  50% {
    transform: scale(1.1);
  }

  100% {
    transform: scale(1);
  }
}

.success-icon i {
  font-size: 3rem;
  color: #16a34a;
}

.success-container h3 {
  font-size: 1.75rem;
  color: #16a34a;
  margin-bottom: 1rem;
}

.success-message {
  color: #6b7280;
  font-size: 1.1rem;
  margin-bottom: 2rem;
  line-height: 1.5;
}

.payment-summary {
  background: #f0fdf4;
  border: 1px solid #bbf7d0;
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 2rem;
  max-width: 400px;
  margin-left: auto;
  margin-right: auto;
}

.payment-summary .summary-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 0;
  border-bottom: 1px solid #bbf7d0;
}

.payment-summary .summary-item:last-child {
  border-bottom: none;
}

.payment-summary .label {
  color: #166534;
  font-weight: 500;
}

.payment-summary .value {
  color: #15803d;
  font-weight: 600;
}

.next-steps {
  background: #f8fafc;
  border-radius: 12px;
  padding: 1.5rem;
  text-align: left;
  max-width: 500px;
  margin: 0 auto;
}

.next-steps h4 {
  color: #0077b6;
  margin-bottom: 1rem;
  text-align: center;
}

.next-steps ul {
  margin: 0;
  padding-left: 1.25rem;
  color: #374151;
}

.next-steps li {
  margin-bottom: 0.75rem;
  line-height: 1.4;
}

/* Error Styles */
.error-container {
  text-align: center;
  padding: 2rem 0;
}

.error-icon {
  width: 100px;
  height: 100px;
  background: #fef2f2;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 2rem auto;
  animation: errorShake 0.6s ease-out;
}

@keyframes errorShake {

  0%,
  100% {
    transform: translateX(0);
  }

  25% {
    transform: translateX(-10px);
  }

  75% {
    transform: translateX(10px);
  }
}

.error-icon i {
  font-size: 3rem;
  color: #dc2626;
}

.error-container h3 {
  font-size: 1.75rem;
  color: #dc2626;
  margin-bottom: 1rem;
}

.error-message {
  color: #6b7280;
  font-size: 1.1rem;
  margin-bottom: 2rem;
  line-height: 1.5;
}

.error-details {
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 10px;
  padding: 1rem;
  max-width: 300px;
  margin: 0 auto 2rem auto;
}

.error-actions {
  background: #f8fafc;
  border-radius: 12px;
  padding: 1.5rem;
  text-align: left;
  max-width: 500px;
  margin: 0 auto;
}

.error-actions h4 {
  color: #dc2626;
  margin-bottom: 1rem;
  text-align: center;
}

.error-actions ul {
  margin: 0;
  padding-left: 1.25rem;
  color: #374151;
}

.error-actions li {
  margin-bottom: 0.75rem;
  line-height: 1.4;
}

.error-actions-buttons {
  display: flex;
  gap: 1rem;
  justify-content: center;
  margin-top: 1rem;
}

/* Button Styles */
.modal-actions {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 1rem;
  padding: 1.5rem 2rem;
  background: #f8fafc;
  border-top: 1px solid #e2e8f0;
}

.btn {
  padding: 0.75rem 1.5rem;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  transition: all 0.3s ease;
  font-size: 0.95rem;
  border: none;
  text-decoration: none;
  min-width: 120px;
  justify-content: center;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none !important;
}

.btn-large {
  padding: 1rem 2rem;
  font-size: 1.1rem;
  min-width: 200px;
}

.btn-primary {
  background: #007dff;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: #007dff;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 119, 182, 0.3);
}

.btn-secondary {
  background: #6b7280;
  color: white;
}

.btn-secondary:hover:not(:disabled) {
  background: #4b5563;
  transform: translateY(-2px);
}

.btn-success {
  background: linear-gradient(135deg, #16a34a, #22c55e);
  color: white;
}

.btn-success:hover:not(:disabled) {
  background: linear-gradient(135deg, #15803d, #16a34a);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(22, 163, 74, 0.3);
}

.btn-ghost {
  background: transparent;
  color: #6b7280;
  border: 1px solid #d1d5db;
}

.btn-ghost:hover {
  background: #f9fafb;
  border-color: #9ca3af;
}

/* Button GCash Icon */
.btn-gcash-icon {
  width: 20px;
  height: 20px;
  object-fit: contain;
}

/* Debug Section Styles (Development Only) */
.debug-section {
  background: #fff3cd;
  border: 2px dashed #ffc107;
  border-radius: 10px;
  padding: 1rem;
  margin: 1rem 2rem;
  text-align: center;
}

.debug-header h4 {
  color: #856404;
  margin: 0 0 0.5rem 0;
  font-size: 1rem;
}

.debug-header p {
  color: #856404;
  margin: 0 0 1rem 0;
  font-size: 0.85rem;
}

.debug-actions {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
}

.btn-small {
  padding: 0.5rem 1rem;
  font-size: 0.8rem;
  min-width: 100px;
}

.btn-danger {
  background: linear-gradient(135deg, #dc2626, #ef4444);
  color: white;
}

.btn-danger:hover:not(:disabled) {
  background: linear-gradient(135deg, #b91c1c, #dc2626);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(220, 38, 38, 0.3);
}

.debug-info {
  background: rgba(255, 255, 255, 0.8);
  border-radius: 5px;
  padding: 0.5rem;
  margin-top: 0.5rem;
}

.debug-info small {
  color: #856404;
  line-height: 1.4;
}


/* Responsive Design */
@media (max-width: 768px) {
  .modal-container {
    width: 98%;
    max-height: 95vh;
  }

  .modal-header {
    padding: 1rem 1.5rem;
  }

  .modal-title {
    font-size: 1.25rem;
  }

  .payment-step {
    padding: 1.5rem;
  }

  .pet-service-info {
    flex-direction: column;
    gap: 1.5rem;
  }

  .service-info {
    text-align: left;
  }

  .processing-animation {
    width: 80px;
    height: 80px;
  }

  .spinner-ring {
    width: 80px;
    height: 80px;
  }

  .processing-icon {
    width: 40px;
    height: 40px;
  }

  .success-icon,
  .error-icon {
    width: 80px;
    height: 80px;
  }

  .success-icon i,
  .error-icon i {
    font-size: 2.5rem;
  }

  .modal-actions {
    padding: 1rem 1.5rem;
    flex-wrap: wrap;
  }

  .btn {
    flex: 1;
    min-width: 100px;
  }

  .error-actions-buttons {
    flex-direction: column;
    gap: 0.75rem;
  }

  .error-actions-buttons .btn {
    width: 100%;
  }

  .additional-services-header {
    padding: 0.875rem 1rem;
    gap: 0.75rem;
  }

  .header-icon {
    width: 32px;
    height: 32px;
    font-size: 1rem;
  }

  .section-subtitle {
    font-size: 1rem;
  }

  .additional-service-item {
    padding: 0.875rem 1rem;
    gap: 0.75rem;
  }

  .service-icon {
    width: 32px;
    height: 32px;
    font-size: 0.8rem;
  }

  .service-meta {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.25rem;
  }

  .additional-services-summary {
    padding: 0.875rem 1rem;
  }
}

@media (max-width: 480px) {
  .modal-container {
    width: 100%;
    height: 100%;
    max-height: 100vh;
    border-radius: 0;
  }

  .modal-header {
    padding: 1rem;
  }

  .modal-title {
    font-size: 1.1rem;
  }

  .payment-step {
    padding: 1rem;
  }

  .section-title {
    font-size: 1.1rem;
  }

  .summary-item {
    padding: 1rem;
  }

  .pet-info {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.75rem;
  }

  .pet-avatar {
    width: 40px;
    height: 40px;
  }

  .processing-container h3,
  .success-container h3,
  .error-container h3 {
    font-size: 1.4rem;
  }

  .btn-large {
    padding: 0.875rem 1.5rem;
    font-size: 1rem;
    min-width: 150px;
  }
}

/* Loading and Animation States */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* Custom Scrollbar */
.modal-content::-webkit-scrollbar {
  width: 6px;
}

.modal-content::-webkit-scrollbar-track {
  background: #f1f5f9;
}

.modal-content::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 3px;
}

.modal-content::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}</style>