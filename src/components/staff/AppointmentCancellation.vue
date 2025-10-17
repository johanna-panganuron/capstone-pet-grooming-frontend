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
            <h4>Appointment Details</h4>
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
              <textarea 
                id="cancellation-reason"
                v-model="cancellationReason"
                placeholder="Please provide a reason for cancelling this appointment..."
                rows="4"
                class="form-control"
                :class="{ 'error': !cancellationReason && showValidation }"
              ></textarea>
              <div v-if="!cancellationReason && showValidation" class="error-message">
                Cancellation reason is required
              </div>
            </div>
  
            <div class="form-group">
              <label for="cancelled-by">Cancelled By *</label>
              <select 
                id="cancelled-by" 
                v-model="cancelledByRole" 
                class="form-control"
                :class="{ 'error': !cancelledByRole && showValidation }"
              >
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
          <button 
            type="button" 
            class="btn btn-secondary" 
            @click="closeModal"
          >
            Cancel
          </button>
          <button 
            type="button" 
            class="btn btn-danger" 
            @click="confirmCancellation"
            :disabled="isProcessing"
          >
            <i v-if="isProcessing" class="fas fa-spinner fa-spin"></i>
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
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  border-radius: 12px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
  width: 90%;
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #e5e7eb;
}

.modal-title {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 600;
  color: #dc2626;
}

.close-btn {
  background: none;
  border: none;
  font-size: 1.2rem;
  color: #6b7280;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  transition: all 0.2s;
}

.close-btn:hover {
  background-color: #f3f4f6;
  color: #374151;
}

.modal-body {
  padding: 24px;
}

.appointment-info {
  background-color: #f8fafc;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 24px;
}

.appointment-info h4 {
  margin: 0 0 12px 0;
  font-size: 1.1rem;
  font-weight: 600;
  color: #374151;
}

.info-row {
  display: flex;
  justify-content: space-between;
  padding: 6px 0;
  border-bottom: 1px solid #e5e7eb;
}

.info-row:last-child {
  border-bottom: none;
}

.label {
  font-weight: 500;
  color: #6b7280;
}

.value {
  font-weight: 500;
  color: #111827;
}

.payment-pending {
  color: #d97706;
}

.payment-paid {
  color: #059669;
}

.payment-refunded {
  color: #dc2626;
}

.cancellation-form {
  space-y: 16px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 6px;
  font-weight: 500;
  color: #374151;
}

.form-control {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 0.9rem;
  transition: border-color 0.2s;
  box-sizing: border-box;
}

.form-control:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.form-control.error {
  border-color: #dc2626;
}

.error-message {
  color: #dc2626;
  font-size: 0.85rem;
  margin-top: 4px;
}

.refund-info {
  margin-top: 16px;
}

.info-card {
  display: flex;
  align-items: flex-start;
  padding: 12px;
  border-radius: 6px;
  border-left: 4px solid;
}

.refund-yes {
  background-color: #f0fdf4;
  border-left-color: #22c55e;
}

.refund-no {
  background-color: #fef2f2;
  border-left-color: #ef4444;
}

.info-card i {
  font-size: 1.2rem;
  margin-right: 12px;
  margin-top: 2px;
}

.refund-yes i {
  color: #22c55e;
}

.refund-no i {
  color: #ef4444;
}

.refund-details h5 {
  margin: 0 0 4px 0;
  font-size: 0.95rem;
  font-weight: 600;
  color: #374151;
}

.refund-details p {
  margin: 0;
  font-size: 0.85rem;
  color: #6b7280;
  line-height: 1.4;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 20px 24px;
  border-top: 1px solid #e5e7eb;
  background-color: #f8fafc;
}

.btn {
  padding: 10px 20px;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  border: none;
  font-size: 0.9rem;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-secondary {
  background-color: #6b7280;
  color: white;
}

.btn-secondary:hover:not(:disabled) {
  background-color: #5b6371;
}

.btn-danger {
  background-color: #dc2626;
  color: white;
}

.btn-danger:hover:not(:disabled) {
  background-color: #b91c1c;
}

@media (max-width: 768px) {
  .modal-content {
    width: 95%;
    margin: 20px;
  }
  
  .modal-header,
  .modal-body,
  .modal-footer {
    padding: 16px;
  }
  
  .info-row {
    flex-direction: column;
    gap: 4px;
  }
  
  .modal-footer {
    flex-direction: column;
  }
  
  .btn {
    width: 100%;
  }
}
</style>