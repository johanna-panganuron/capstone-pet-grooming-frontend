<template>
  <div v-if="show" class="modal-overlay" @click="closeModal">
    <div class="modal-container" @click.stop>
      <div class="modal-header">
        <h2>
          <i class="fas fa-clock"></i>
          Reschedule Time Slot
        </h2>
        <button @click="closeModal" class="close-btn">
          <i class="fas fa-times"></i>
        </button>
      </div>

      <div class="modal-body">
        <!-- Current Booking Info -->
        <div class="current-info-section">
          <h3>Current Booking Details</h3>
          <div class="current-info-grid">
            <div class="info-item">
              <label>Queue Number:</label>
              <span class="queue-badge">{{ booking?.queue_number }}</span>
            </div>
            <div class="info-item">
              <label>Pet:</label>
              <span class="info1">{{ booking?.pet_name }} ({{ booking?.breed }})</span>
            </div>
            <div class="info-item">
              <label>Owner:</label>
              <span class="info1">{{ booking?.owner_name }}</span>
            </div>
            <div class="info-item">
              <label>Current Time:</label>
              <span class="current-time">{{ booking?.time_slot }}</span>
            </div>
          </div>
        </div>

        <!-- Time Slot Selection -->
        <div class="reschedule-form">
          <h3>Select New Time Slot (Today)</h3>

          <div class="form-group">
            <label>Available Time Slots:</label>
            <div class="time-slots-grid">
              <button v-for="slot in availableTimeSlots" :key="slot" @click="selectTimeSlot(slot)" :class="['time-slot-btn', {
                'selected': selectedTimeSlot === slot,
                'current': booking?.time_slot === slot
              }]" :disabled="bookedTimeSlots.includes(slot) && booking?.time_slot !== slot">
                <span class="time-text">{{ slot }}</span>
                <span v-if="booking?.time_slot === slot" class="current-label">Current</span>
                <span v-else-if="bookedTimeSlots.includes(slot)" class="booked-label">Booked</span>
                <span v-else-if="selectedTimeSlot === slot" class="selected-label">Selected</span>
              </button>
            </div>
          </div>

          <!-- Reschedule Reason -->
          <div class="form-group">
            <label for="reason">Reason for Time Change:</label>
            <textarea id="reason" v-model="rescheduleReason"
              placeholder="Please provide a reason for changing the time slot..." rows="3" class="form-textarea"
              maxlength="300"></textarea>
            <div class="char-counter">{{ rescheduleReason.length }}/300</div>
          </div>
        </div>
      </div>

      <div class="modal-footer">
        <button @click="closeModal" class="cancel-btn">
          <i class="fas fa-times"></i>
          Cancel
        </button>
        <button @click="confirmReschedule" :disabled="!canReschedule" class="confirm-btn">
          <i class="fas fa-clock"></i>
          Update Time Slot
        </button>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="loading-overlay">
        <div class="loading-spinner">
          <i class="fas fa-spinner fa-spin"></i>
          <p>{{ loadingMessage }}</p>
        </div>
      </div>
    </div>
  </div>
</template>
  
<script>
import axios from 'axios';
import Swal from 'sweetalert2';

export default {
  name: 'WalkInRescheduleModal',
  props: {
    show: {
      type: Boolean,
      default: false
    },
    booking: {
      type: Object,
      default: () => ({})
    }
  },
  emits: ['close', 'booking-rescheduled'],
  data() {
    return {
      loading: false,
      loadingMessage: '',

      // Form data
      selectedTimeSlot: '',
      rescheduleReason: '',

      // Available options
      availableTimeSlots: [
        '8:00 AM', '9:00 AM', '10:00 AM', '11:00 AM',
        '1:00 PM', '2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM'
      ],
      bookedTimeSlots: []
    };
  },
  computed: {
    canReschedule() {
      return this.selectedTimeSlot &&
        this.selectedTimeSlot !== this.booking?.time_slot &&
        this.rescheduleReason.trim().length >= 10 &&
        !this.loading;
    }
  },
  watch: {
    show(newVal) {
      if (newVal) {
        this.initializeModal();
      } else {
        this.resetForm();
      }
    }
  },
  methods: {
    async initializeModal() {
      await this.fetchBookedTimeSlots();
    },

    async fetchBookedTimeSlots() {
      try {
        this.loading = true;
        this.loadingMessage = 'Checking available time slots...';

        const token = localStorage.getItem('authToken');
        const today = new Date().toISOString().split('T')[0];

        const response = await axios.get('http://localhost:3000/api/owner/walk-in/booked-slots', {
          headers: { Authorization: `Bearer ${token}` },
          params: { date: today }
        });

        this.bookedTimeSlots = response.data.data || [];

      } catch (error) {
        console.error('Error fetching booked time slots:', error);
        this.bookedTimeSlots = [];
        Swal.fire({
          icon: 'warning',
          title: 'Warning',
          text: 'Could not fetch booked time slots. Please proceed with caution.',
          timer: 3000
        });
      } finally {
        this.loading = false;
      }
    },

    selectTimeSlot(slot) {
      // Allow selecting current slot or available slots
      if (slot === this.booking?.time_slot || !this.bookedTimeSlots.includes(slot)) {
        this.selectedTimeSlot = slot;
      }
    },

    async confirmReschedule() {
      if (!this.canReschedule) return;

      try {
        // Show confirmation dialog
        const result = await Swal.fire({
          title: 'Confirm Time Change',
          html: `
              <div style="text-align: left; padding: 1rem;">
                <p><strong>Pet:</strong> ${this.booking.pet_name}</p>
                <p><strong>Owner:</strong> ${this.booking.owner_name}</p>
                <p><strong>Current Time:</strong> ${this.booking.time_slot}</p>
                <p><strong>New Time:</strong> ${this.selectedTimeSlot}</p>
                <p><strong>Reason:</strong> ${this.rescheduleReason}</p>
              </div>
            `,
          icon: 'question',
          showCancelButton: true,
          confirmButtonColor: '#6b4423',
          cancelButtonColor: '#6b7280',
          confirmButtonText: 'Yes, Update Time',
          cancelButtonText: 'Cancel'
        });

        if (!result.isConfirmed) return;

        this.loading = true;
        this.loadingMessage = 'Updating time slot...';

        const token = localStorage.getItem('authToken');
        const response = await axios.patch(
          `http://localhost:3000/api/owner/walk-in/bookings/${this.booking.id}/reschedule-time`,
          {
            new_time_slot: this.selectedTimeSlot,
            reschedule_reason: this.rescheduleReason.trim()
          },
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );

        if (response.data.success) {
          this.$emit('booking-rescheduled', response.data.data);
          this.closeModal();

          Swal.fire({
            icon: 'success',
            title: 'Time Slot Updated!',
            text: `Time changed to ${this.selectedTimeSlot}`,
            timer: 3000,
            showConfirmButton: false
          });
        }

      } catch (error) {
        console.error('Error updating time slot:', error);

        let errorMessage = 'Failed to update time slot';
        if (error.response?.data?.message) {
          errorMessage = error.response.data.message;
        }

        Swal.fire({
          icon: 'error',
          title: 'Update Failed',
          text: errorMessage
        });
      } finally {
        this.loading = false;
      }
    },

    resetForm() {
      this.selectedTimeSlot = '';
      this.rescheduleReason = '';
      this.bookedTimeSlots = [];
      this.loading = false;
    },

    closeModal() {
      this.$emit('close');
    }
  }
};
</script>
  
<style scoped>
@import "@/assets/css/owner/components/walk-in-reschedule.css";
</style>