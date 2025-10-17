<!-- src/components/staff/Walk-InCancellation.vue -->
<template>
    <div v-if="show" class="modal-overlay" @click.self="closeModal">
      <div class="modal-container">
        <div class="modal-header">
          <h2 class="modal-title">
            <i class="fas fa-exclamation-triangle"></i>
            Cancel Walk-In Booking
          </h2>
          <button @click="closeModal" class="close-button">
            <i class="fas fa-times"></i>
          </button>
        </div>
  
        <div class="modal-content">
          <!-- Booking Information -->
          <div class="booking-summary">
            <h3>Booking Details</h3>
            <div class="booking-details">
              <p><strong>Booking ID:</strong> #{{ booking?.id }}</p>
              <p><strong>Owner:</strong> {{ booking?.owner_name }}</p>
              <p><strong>Pet:</strong> {{ booking?.pet_name }} ({{ booking?.breed }})</p>
              <p><strong>Queue #:</strong> {{ booking?.queue_number }}</p>
              <p><strong>Groomer:</strong> {{ booking?.groomer_name }}</p>
              <p><strong>Services:</strong> {{ getServicesText() }}</p>
              <p><strong>Total Amount:</strong> ₱{{ parseFloat(booking?.total_amount || 0).toFixed(2) }}</p>
            </div>
          </div>
  
          <form @submit.prevent="submitCancellation" class="cancellation-form">
            <!-- Cancellation Reason -->
            <div class="form-group">
              <label for="cancellation_reason" class="form-label">
                <i class="fas fa-edit"></i>
                Cancellation Reason *
              </label>
              <textarea 
                id="cancellation_reason"
                v-model="form.cancellation_reason"
                :class="['form-textarea', { error: errors.cancellation_reason }]"
                placeholder="Please provide a detailed reason for cancellation..."
                rows="4"
                required
              ></textarea>
              <div v-if="errors.cancellation_reason" class="error-message">
                {{ errors.cancellation_reason }}
              </div>
            </div>
  
            <!-- Cancelled By -->
            <div class="form-group">
              <label for="cancelled_by" class="form-label">
                <i class="fas fa-user"></i>
                Cancelled By *
              </label>
              <select 
                id="cancelled_by"
                v-model="form.cancelled_by"
                :class="['form-select', { error: errors.cancelled_by }]"
                @change="updateRefundInfo"
                required
              >
                <option value="">Select who cancelled</option>
                <option value="owner">Owner</option>
                <option value="staff">Staff</option>
                <option value="customer">Customer</option>
              </select>
              <div v-if="errors.cancelled_by" class="error-message">
                {{ errors.cancelled_by }}
              </div>
            </div>
  
            <!-- Refund Information -->
            <div v-if="form.cancelled_by === 'owner' || form.cancelled_by === 'staff'" class="info-box refund-eligible">
              <i class="fas fa-info-circle"></i>
              <div>
                <strong>Refund Eligible</strong>
                <p>This cancellation will result in a <strong>REFUND</strong> for the customer.</p>
              </div>
            </div>
  
            <div v-if="form.cancelled_by === 'customer'" class="info-box no-refund">
              <i class="fas fa-exclamation-triangle"></i>
              <div>
                <strong>No Refund</strong>
                <p>This cancellation will result in <strong>NO REFUND</strong> for the customer.</p>
              </div>
            </div>
          </form>
        </div>
  
        <div class="modal-footer">
          <button @click="closeModal" type="button" class="btn-secondary">
            <i class="fas fa-arrow-left"></i>
            Keep Booking
          </button>
          <button @click="submitCancellation" type="submit" class="btn-danger" :disabled="isSubmitting">
            <i v-if="isSubmitting" class="fas fa-spinner fa-spin"></i>
            <i v-else class="fas fa-ban"></i>
            {{ isSubmitting ? 'Cancelling...' : 'Cancel Booking' }}
          </button>
        </div>
      </div>
    </div>
  </template>
  
  <script>
  import axios from 'axios';
  
  export default {
    name: 'StaffWalkInCancellation',
    props: {
      show: {
        type: Boolean,
        required: true
      },
      booking: {
        type: Object,
        default: null
      }
    },
    emits: ['close', 'booking-cancelled', 'error'],
    data() {
      return {
        form: {
          cancellation_reason: '',
          cancelled_by: ''
        },
        errors: {},
        isSubmitting: false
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
        this.form = {
          cancellation_reason: '',
          cancelled_by: ''
        };
        this.errors = {};
        this.isSubmitting = false;
      },
  
      updateRefundInfo() {
        // Clear cancelled_by error when user selects an option
        if (this.form.cancelled_by) {
          this.$delete(this.errors, 'cancelled_by');
        }
      },
  
      getServicesText() {
        if (!this.booking) return 'No services';
        
        if (this.booking.services && this.booking.services.length > 0) {
          return this.booking.services.map(s => s.name).join(', ');
        }
        
        return this.booking.service_name || 'No services';
      },
  
      validateForm() {
        this.errors = {};
  
        if (!this.form.cancellation_reason || this.form.cancellation_reason.trim().length === 0) {
          this.errors.cancellation_reason = 'Please provide a cancellation reason';
        } else if (this.form.cancellation_reason.trim().length < 10) {
          this.errors.cancellation_reason = 'Please provide a more detailed reason (at least 10 characters)';
        }
  
        if (!this.form.cancelled_by) {
          this.errors.cancelled_by = 'Please select who cancelled the booking';
        }
  
        return Object.keys(this.errors).length === 0;
      },
  
      async submitCancellation() {
        if (!this.validateForm()) {
          return;
        }
  
        this.isSubmitting = true;
  
        try {
          const token = localStorage.getItem('authToken');
          const response = await axios.patch(
            `http://localhost:3000/api/staff/walk-in/bookings/${this.booking.id}/cancel`, 
            {
              cancellation_reason: this.form.cancellation_reason.trim(),
              cancelled_by: this.form.cancelled_by,
              refund_eligible: ['staff', 'owner'].includes(this.form.cancelled_by)
            }, 
            {
              headers: { Authorization: `Bearer ${token}` }
            }
          );
  
          if (response.data.success) {
            const refundMessage = ['staff', 'owner'].includes(this.form.cancelled_by)
              ? 'Customer is eligible for a REFUND.' 
              : 'Customer is NOT eligible for refund.';
  
            this.$emit('booking-cancelled', {
              booking: this.booking,
              cancelled_by: this.form.cancelled_by,
              refund_eligible: ['staff', 'owner'].includes(this.form.cancelled_by),
              refund_message: refundMessage
            });
  
            this.closeModal();
          }
        } catch (error) {
          console.error('Error cancelling booking:', error);
          this.$emit('error', error.response?.data?.message || 'Failed to cancel booking. Please try again.');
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
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.75);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 1200;
  }
  
  .modal-container {
    background: white;
    border-radius: 12px;
    width: 90%;
    max-width: 600px;
    max-height: 90vh;
    overflow-y: auto;
    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
  }
  
  .modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1.5rem;
    border-bottom: 1px solid #e5e7eb;
    background: #fef2f2;
    border-radius: 12px 12px 0 0;
  }
  
  .modal-title {
    font-size: 1.25rem;
    font-weight: 600;
    color: #dc2626;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin: 0;
  }
  
  .close-button {
    background: none;
    border: none;
    font-size: 1.25rem;
    color: #6b7280;
    cursor: pointer;
    padding: 0.25rem;
    border-radius: 4px;
    transition: all 0.2s;
  }
  
  .close-button:hover {
    color: #dc2626;
    background: rgba(220, 38, 38, 0.1);
  }
  
  .modal-content {
    padding: 1.5rem;
  }
  
  .booking-summary {
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    padding: 1rem;
    margin-bottom: 1.5rem;
  }
  
  .booking-summary h3 {
    margin: 0 0 0.75rem 0;
    color: #374151;
    font-size: 1rem;
    font-weight: 600;
  }
  
  .booking-details p {
    margin: 0.25rem 0;
    color: #4b5563;
    font-size: 0.875rem;
  }
  
  .cancellation-form .form-group {
    margin-bottom: 1.5rem;
  }
  
  .form-label {
    display: block;
    font-weight: 600;
    color: #374151;
    margin-bottom: 0.5rem;
    font-size: 0.875rem;
  }
  
  .form-label i {
    margin-right: 0.5rem;
    color: #6b7280;
  }
  
  .form-textarea,
  .form-select {
    width: 100%;
    padding: 0.75rem;
    border: 1px solid #d1d5db;
    border-radius: 8px;
    font-size: 0.875rem;
    transition: border-color 0.2s;
  }
  
  .form-textarea:focus,
  .form-select:focus {
    outline: none;
    border-color: #7c3aed;
  }
  
  .form-textarea.error,
  .form-select.error {
    border-color: #dc2626;
  }
  
  .form-textarea {
    resize: vertical;
    min-height: 100px;
  }
  
  .error-message {
    color: #dc2626;
    font-size: 0.75rem;
    margin-top: 0.25rem;
  }
  
  .info-box {
    display: flex;
    align-items: flex-start;
    gap: 0.75rem;
    padding: 1rem;
    border-radius: 8px;
    margin-top: 1rem;
  }
  
  .info-box i {
    margin-top: 0.125rem;
  }
  
  .refund-eligible {
    background: #f0f9ff;
    border: 1px solid #bae6fd;
    color: #0369a1;
  }
  
  .no-refund {
    background: #fef2f2;
    border: 1px solid #fecaca;
    color: #dc2626;
  }
  
  .modal-footer {
    display: flex;
    justify-content: flex-end;
    gap: 0.75rem;
    padding: 1.5rem;
    border-top: 1px solid #e5e7eb;
    background: #f9fafb;
    border-radius: 0 0 12px 12px;
  }
  
  .btn-secondary,
  .btn-danger {
    padding: 0.625rem 1.25rem;
    font-weight: 500;
    border-radius: 8px;
    border: none;
    cursor: pointer;
    transition: all 0.2s;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.875rem;
  }
  
  .btn-secondary {
    background: #f3f4f6;
    color: #374151;
  }
  
  .btn-secondary:hover {
    background: #e5e7eb;
  }
  
  .btn-danger {
    background: #dc2626;
    color: white;
  }
  
  .btn-danger:hover:not(:disabled) {
    background: #b91c1c;
  }
  
  .btn-danger:disabled {
    background: #9ca3af;
    cursor: not-allowed;
  }
  </style>