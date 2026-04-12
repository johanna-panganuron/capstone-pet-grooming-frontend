<template>
    <div v-if="show" class="modal-overlay" @click="closeModal">
        <div class="modal-container cancellation-modal" @click.stop>
            <div class="modal-header">
                <h2>Cancel Appointment</h2>
                <button @click="closeModal" class="close-btn">
                    <i class="fas fa-times"></i>
                </button>
            </div>

            <div class="modal-body">
                <!-- Warning Message -->
                <div class="warning-box">
                    <i class="fas fa-exclamation-triangle"></i>
                    <div class="warning-content">
                        <h4>Are you sure you want to cancel this appointment?</h4>
                        <p>This action cannot be undone. Please provide a reason for cancellation.</p>
                    </div>
                </div>

                <!-- Appointment Summary -->
                <div class="appointment-summary current-info-section" v-if="appointment">
                    <div class="section-header">
                        <i class="fas fa-info-circle"></i>
                        <h3>Appointment Details</h3>
                    </div>
                    <div class="summary-grid current-info-grid">
                        <div class="summary-item info-item">
                            <label>Appointment ID:</label>
                            <span class="appointment-id">#{{ appointment.id }}</span>
                        </div>
                        <div class="summary-item info-item">
                            <label>Status:</label>
                            <span class="status-badge" :class="appointment.status">
                                {{ formatStatus(appointment.status) }}
                            </span>
                        </div>
                        <div class="summary-item info-item">
                            <label>Pet Name:</label>
                            <span class="current-value">{{ appointment.pet?.name }}</span>
                        </div>
                        <div class="summary-item info-item">
                            <label>Services:</label>
                            <span class="current-value">{{ getAllServiceNames }}</span>
                        </div>
                        <div class="summary-item info-item">
                            <label>Date:</label>
                            <span class="current-value">{{ formatDate(appointment.preferred_date) }}</span>
                        </div>
                        <div class="summary-item info-item">
                            <label>Time:</label>
                            <span class="current-value">{{ formatTime(appointment.preferred_time) }}</span>
                        </div>
                    </div>
                </div>

                <!-- Cancellation Form -->
                <form @submit.prevent="handleSubmit">
                    <div class="form-group">
                        <label for="cancellation_reason" class="form-label required">
                            <i class="fas fa-comment-dots"></i>
                            Reason for Cancellation
                        </label>
                        <textarea id="cancellation_reason" v-model="cancellationReason" class="form-textarea" rows="4"
                            placeholder="Please tell us why you're cancelling this appointment..." required></textarea>
                        <span class="char-count">{{ cancellationReason.length }}/500</span>
                    </div>

                    <div class="form-group">
                        <label class="form-label">Cancelled By</label>
                        <div class="cancelled-by-display">
                            <i class="fas fa-user"></i>
                            <span>You (Pet Owner)</span>
                        </div>
                    </div>

                    <!-- Refund Notice -->
                    <div class="refund-notice" v-if="shouldShowRefundNotice">
                        <i :class="getRefundIconClass"></i>
                        <div class="notice-content">
                            <h5>{{ getRefundTitle }}</h5>
                            <p>{{ getRefundMessage }}</p>
                        </div>
                    </div>
                </form>
            </div>

            <div class="modal-footer">
                <button @click="closeModal" class="btn btn-secondary" :disabled="isSubmitting">
                    <i class="fas fa-times"></i>
                    Cancel
                </button>
                <button @click="handleSubmit" class="btn btn-danger" :disabled="isSubmitting || !cancellationReason.trim()">
                    <i v-if="isSubmitting" class="fas fa-spinner fa-spin"></i>
                    <i v-else class="fas fa-ban"></i>
                    {{ isSubmitting ? 'Cancelling...' : 'Confirm Cancellation' }}
                </button>
            </div>
        </div>
    </div>
</template>
  
<script>
import axios from 'axios';
import Swal from 'sweetalert2';

export default {
    name: 'AppointmentCancellationModal',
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
            cancellationReason: '',
            isSubmitting: false
        };
    },
    watch: {
        show(newVal) {
            if (newVal) {
                this.cancellationReason = '';
            }
        }
    },
    computed: {
        shouldShowRefundNotice() {
            return this.appointment?.payment_status === 'paid';
        },

        getRefundIconClass() {
            if (this.appointment?.status === 'pending') {
                return 'fas fa-check-circle refund-eligible';
            }
            return 'fas fa-exclamation-triangle refund-not-eligible';
        },

        getRefundTitle() {
            if (this.appointment?.status === 'pending') {
                return 'Refund Available';
            } else if (this.appointment?.status === 'confirmed') {
                return 'Non-Refundable';
            }
            return 'Payment Information';
        },

        getRefundMessage() {
            if (this.appointment?.status === 'pending') {
                return 'Since this appointment is still in Pending status, a full refund will be processed automatically. Please allow 3-5 business days for the refund to reflect in your account.';
            } else if (this.appointment?.status === 'confirmed') {
                return 'This appointment has been confirmed. As per our cancellation policy, confirmed appointments are non-refundable. Your payment will not be returned.';
            }
            return 'Refund status will be determined based on our cancellation policy.';
        },

        getAllServiceNames() {
            if (!this.appointment) return '';

            const services = [this.appointment.service_name];

            if (this.appointment.additional_services && this.appointment.additional_services.length > 0) {
                const additionalNames = this.appointment.additional_services.map(s => s.name);
                services.push(...additionalNames);
            }

            return services.join(' + ');
        }
    },
    methods: {
        closeModal() {
            if (!this.isSubmitting) {
                this.$emit('close');
            }
        },

        async handleSubmit() {
            if (!this.cancellationReason.trim()) {
                Swal.fire({
                    icon: 'warning',
                    title: 'Reason Required',
                    text: 'Please provide a reason for cancellation',
                    confirmButtonColor: 'var(--primary)'
                });
                return;
            }

            if (this.cancellationReason.length > 500) {
                Swal.fire({
                    icon: 'warning',
                    title: 'Reason Too Long',
                    text: 'Please limit your reason to 500 characters',
                    confirmButtonColor: 'var(--primary)'
                });
                return;
            }

            this.isSubmitting = true;

            try {
                const token = localStorage.getItem('authToken');

                await axios.patch(
                    `http://localhost:3000/api/appointments/${this.appointment.id}/cancel`,
                    {
                        reason: this.cancellationReason.trim(),
                        cancelled_by_role: 'pet_owner'
                    },
                    {
                        headers: { Authorization: `Bearer ${token}` }
                    }
                );

                this.$emit('cancelled');
                this.closeModal();

                await Swal.fire({
                    icon: 'success',
                    title: 'Appointment Cancelled',
                    text: 'Your appointment has been successfully cancelled.',
                    confirmButtonColor: 'var(--primary)'
                });

            } catch (error) {
                console.error('Error cancelling appointment:', error);

                Swal.fire({
                    icon: 'error',
                    title: 'Cancellation Failed',
                    text: error.response?.data?.message || 'Failed to cancel appointment. Please try again.',
                    confirmButtonColor: '#ef4444'
                });
            } finally {
                this.isSubmitting = false;
            }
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
        formatStatus(status) {
            const statusMap = {
                'pending': 'Pending',
                'confirmed': 'Confirmed',
                'in_progress': 'In Progress',
                'completed': 'Completed',
                'cancelled': 'Cancelled'
            };
            return statusMap[status] || status;
        }
        ,
        formatTime(timeStr) {
            if (!timeStr) return 'Not set';
            if (timeStr.includes('AM') || timeStr.includes('PM')) {
                return timeStr;
            }

            const timeParts = timeStr.split(':');
            const hours = parseInt(timeParts[0]);
            const minutes = timeParts[1] || '00';

            if (isNaN(hours) || hours < 0 || hours > 23) {
                return timeStr;
            }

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
    }
};
</script>
  
<style scoped>
@import "@/assets/css/pet_owner/components/appointment-cancellation.css";  
</style>