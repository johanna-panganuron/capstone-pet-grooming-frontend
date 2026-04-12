<template>
  <div class="modal-overlay" @click="closeModal" v-if="isVisible">
    <div class="modal-content" @click.stop>
      <div class="modal-header">
        <h3 class="modal-title">Cancel Appointment</h3>
        <button class="close-btn" @click="closeModal">
          <i class="fas fa-times"></i>
        </button>
      </div>

      <div class="modal-body">
        <div class="appointment-info">
          <h4> Appointment Details</h4>
          <div class="info-row">
            <span class="label">Pet:</span>
            <span class="value">{{ appointment.pet?.name || 'Unknown Pet' }}</span>
          </div>
          <div class="info-row">
            <span class="label">Owner:</span>
            <span class="value">{{ appointment.owner_name || 'Unknown Owner' }}</span>
          </div>

          <div class="info-row">
            <span class="label">Total Amount:</span>
            <span class="value">₱{{ parseFloat(appointment.total_amount || 0).toFixed(2) }}</span>
          </div>
          <div class="info-row">
            <span class="label">Payment Status:</span>
            <span class="value" :class="`payment-${appointment.payment_status}`">
              {{ appointment.payment_status?.toUpperCase() || 'PENDING' }}
            </span>
          </div>
        </div>

        <div class="cancellation-form">
          <div class="form-group">
            <label for="cancellation-reason">Cancellation Reason *</label>
            <textarea id="cancellation-reason" v-model="cancellationReason"
              placeholder="Please provide a reason for cancelling this appointment..." rows="4" class="form-control"
              :class="{ 'error': !cancellationReason && showValidation }"></textarea>
            <div v-if="!cancellationReason && showValidation" class="error-message">
              Cancellation reason is required
            </div>
          </div>

          <div class="form-group">
            <label for="cancelled-by">Cancelled By *</label>
            <select id="cancelled-by" v-model="cancelledByRole" class="form-control"
              :class="{ 'error': !cancelledByRole && showValidation }">
              <option value="">Select who is cancelling</option>
              <option value="owner">Business Owner</option>
              <option value="staff">Staff Member</option>
              <option value="pet_owner">Pet Owner/Customer</option>
            </select>
            <div v-if="!cancelledByRole && showValidation" class="error-message">
              Please select who is cancelling the appointment
            </div>
          </div>

          <div class="refund-info" v-if="cancelledByRole">
            <div class="info-card" :class="refundStatus.class">
              <i :class="refundStatus.icon"></i>
              <div class="refund-details">
                <h5>{{ refundStatus.title }}</h5>
                <p>{{ refundStatus.message }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" @click="closeModal">
          <i class="fas fa-times"></i> Cancel
        </button>
        <button type="button" class="btn btn-danger" @click="confirmCancellation" 
  :disabled="!cancellationReason.trim() || !cancelledByRole || isProcessing">
  <i v-if="isProcessing" class="fas fa-spinner fa-spin"></i>
  <i v-else class="fas fa-ban"></i>
  {{ isProcessing ? 'Processing...' : 'Confirm Cancellation' }}
</button>
      </div>
    </div>
  </div>
</template>
  
<script>
import Swal from 'sweetalert2';

export default {
  name: 'StaffAppointmentCancellation',
  props: {
    isVisible: {
      type: Boolean,
      default: false
    },
    appointment: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      cancellationReason: '',
      cancelledByRole: '',
      isProcessing: false,
      showValidation: false
    }
  },
  computed: {
    refundStatus() {
      if (!this.cancelledByRole) return {};

      const isPaid = this.appointment.payment_status === 'paid';

      if (this.cancelledByRole === 'pet_owner') {
        return {
          class: 'refund-no',
          icon: 'fas fa-times-circle',
          title: 'No Refund',
          message: isPaid
            ? 'Customer cancellations are not eligible for refund. Payment will remain as paid.'
            : 'No refund applicable as payment is still pending.'
        };
      } else {
        return {
          class: 'refund-yes',
          icon: 'fas fa-check-circle',
          title: 'Refund Eligible',
          message: isPaid
            ? 'Business/Staff cancellation will result in a refund. Payment status will be updated to refunded.'
            : 'Payment status will remain as pending since no payment was made.'
        };
      }
    }
  },
  methods: {
    closeModal() {
      this.resetForm();
      this.$emit('close');
    },

    resetForm() {
      this.cancellationReason = '';
      this.cancelledByRole = '';
      this.isProcessing = false;
      this.showValidation = false;
    },

    validateForm() {
      this.showValidation = true;
      return this.cancellationReason.trim() && this.cancelledByRole;
    },

    async confirmCancellation() {
      if (!this.validateForm()) {
        return;
      }

      this.isProcessing = true;

      try {
        const token = localStorage.getItem('authToken');
        if (!token) {
          throw new Error('Authentication token not found. Please login again.');
        }

        // Get user ID properly for staff
        let cancelledByUserId = null;
        try {
          const authData = localStorage.getItem('authData');
          const userData = localStorage.getItem('userData');

          console.log('Staff: localStorage contents:', {
            authData: authData ? JSON.parse(authData) : null,
            userData: userData ? JSON.parse(userData) : null
          });

          if (authData) {
            const auth = JSON.parse(authData);
            cancelledByUserId = auth.user?.id || auth.id;
            console.log('Staff: Got user ID from authData:', cancelledByUserId);
          }

          if (!cancelledByUserId && userData) {
            const user = JSON.parse(userData);
            cancelledByUserId = user.id;
            console.log('Staff: Got user ID from userData:', cancelledByUserId);
          }
        } catch (e) {
          console.error('Staff: Error parsing user data from localStorage:', e);
        }

        console.log('Staff: Final user ID to send:', cancelledByUserId);

        const cancellationData = {
          cancelled_reason: this.cancellationReason.trim(),
          cancelled_by_role: this.cancelledByRole,
          cancelled_by_user_id: cancelledByUserId,
          payment_status: this.appointment.payment_status
        };

        console.log('Staff: Sending cancellation request:', {
          appointment_id: this.appointment.id,
          cancellationData
        });

        const response = await fetch(`http://localhost:3000/api/staff/appointments/${this.appointment.id}/cancel-with-reason`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(cancellationData)
        });

        // Check if response is OK first
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
        }

        const result = await response.json();

        console.log('Staff: Cancellation response:', result);

        // Check for success property
        if (result.success) {
          Swal.fire({
            title: 'Appointment Cancelled',
            html: `
                <div style="text-align: left;">
                  <p>Appointment cancelled successfully.</p>
                  <p><strong>Payment Status:</strong> ${result.data.payment_status}</p>
                  <p><strong>Refund Status:</strong> ${result.data.refund_status === 'refunded' ? '✅ REFUNDED' : '❌ NOT REFUNDED'}</p>
                  <p><strong>Cancelled by:</strong> ${this.formatCancelledByRole(this.cancelledByRole)}</p>
                </div>
              `,
            icon: 'success',
            timer: 4000
          });

          this.$emit('appointment-cancelled', {
            appointmentId: this.appointment.id,
            updatedStatus: 'cancelled',
            paymentStatus: result.data.payment_status,
            refundStatus: result.data.refund_status,
            cancelledBy: this.cancelledByRole,
            cancelledByUserId: cancelledByUserId
          });

          this.closeModal();
        }
        else {
          // Handle backend success: false responses
          throw new Error(result.message || 'Cancellation failed');
        }
      } catch (error) {
        console.error('Staff: Error cancelling appointment:', error);
        Swal.fire({
          title: 'Error',
          text: error.message || 'Failed to cancel appointment. Please try again.',
          icon: 'error'
        });
      } finally {
        this.isProcessing = false;
      }
    },

    // Add this helper method
    formatCancelledByRole(role) {
      const roleMap = {
        'owner': 'Business Owner',
        'staff': 'Staff Member',
        'pet_owner': 'Customer'
      };
      return roleMap[role] || role;
    }
  },

  watch: {
    isVisible(newVal) {
      if (!newVal) {
        this.resetForm();
      }
    }
  }
}
</script>
<style scoped>
@import "@/assets/css/staff/components/appointment-cancellation.css";
</style>