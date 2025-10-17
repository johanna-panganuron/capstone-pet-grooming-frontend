<!-- src/components/owner/Walk-InReschedule.vue -->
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
                <button
                  v-for="slot in availableTimeSlots"
                  :key="slot"
                  @click="selectTimeSlot(slot)"
                  :class="['time-slot-btn', { 
                    'selected': selectedTimeSlot === slot,
                    'current': booking?.time_slot === slot
                  }]"
                  :disabled="bookedTimeSlots.includes(slot) && booking?.time_slot !== slot"
                >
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
              <textarea
                id="reason"
                v-model="rescheduleReason"
                placeholder="Please provide a reason for changing the time slot..."
                rows="3"
                class="form-textarea"
                maxlength="300"
              ></textarea>
              <div class="char-counter">{{ rescheduleReason.length }}/300</div>
            </div>
          </div>
        </div>
  
        <div class="modal-footer">
          <button @click="closeModal" class="cancel-btn">
            <i class="fas fa-times"></i>
            Cancel
          </button>
          <button 
            @click="confirmReschedule" 
            :disabled="!canReschedule"
            class="confirm-btn"
          >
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
  .modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.7);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 1000;
    padding: 1rem;
  }
  
  .modal-container {
    background: white;
    border-radius: 16px;
    width: 100%;
    max-width: 600px;
    max-height: 90vh;
    overflow: hidden;
    position: relative;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  }
  
  .modal-header {
    background: #f8f1e7; 
  color: #6b4423; 
  border: 1px solid #e0c9a6; 
    padding: 1rem 1rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  
  .modal-header h2 {
    margin: 0;
    font-size: 1.3rem;
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }
  
  .close-btn {
    background: none;
    border: none;
    color: #6b4423; 
    font-size: 1.2rem;
    cursor: pointer;
    padding: 0.5rem;
    border-radius: 6px;
    transition: background 0.2s ease;
  }
  
  .close-btn:hover {
    color: black 
  }
  
  .modal-body {
    padding: 2rem;
    max-height: 60vh;
    overflow-y: auto;
  }
  
  .current-info-section {
    background: #f8f1e7;
    border-radius: 12px;
    padding: 1.5rem;
    margin-bottom: 2rem;
    border-left: 4px solid #6b4423;
  }
  
  .current-info-section h3 {
    margin: 0 0 1rem 0;
    color: #6b4423;
    font-size: 1.1rem;
  }
  
  .current-info-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1rem;
  }
  
  .info-item {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }
  
  .info-item label {
    font-size: 0.85rem;
    color: #6b7280;
    font-weight: 500;
  }
  
  .info-item span {
    /* color: #6b4423; */
    font-weight: 600;
  }

  .info1{
    color: #6b4423;
  }
  
  .queue-badge {
    background: var(--primary); 
    color: white;
    padding: 0.25rem 0.75rem;
    border-radius: 20px;
    font-size: 0.9rem;
    font-weight: 700;
    width: fit-content;
  }
  
  .current-time {
    color: var(--primary);
    font-weight: 700 !important;
  }
  
  .reschedule-form h3 {
    margin: 0 0 1.5rem 0;
    color: #6b4423;
    font-size: 1.1rem;
  }
  
  .form-group {
    margin-bottom: 1.5rem;
  }
  
  .form-group label {
    display: block;
    margin-bottom: 0.5rem;
    color: #374151;
    font-weight: 600;
    font-size: 0.9rem;
  }
  
  .time-slots-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(110px, 1fr));
    gap: 0.75rem;
    margin-top: 0.5rem;
  }
  
  .time-slot-btn {
    padding: 0.75rem;
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    background: white;
    color: #6b4423;
    cursor: pointer;
    transition: all 0.3s ease;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.25rem;
    position: relative;
  }
  
  .time-slot-btn:not(:disabled):hover{
    border-color: #6b4423;
    color: #6b4423;
    background: rgba(245, 158, 11, 0.05);
  }
  
  .time-slot-btn.selected {
    /* border-color: #f59e0b; */
    background: #6b4423;
    color: white;
  }
  
  .time-slot-btn.current {
    background: #e8d4eb;
    color: var(--primary);
    border-color: #c19bc7;
  }
  
  .time-slot-btn:disabled {
    background: #f3f4f6;
    border-color: #d1d5db;
    cursor: not-allowed;
    opacity: 0.6;
  }
  
  .time-text {
    font-weight: 600;
    font-size: 0.9rem;
  }
  
  .current-label {
    font-size: 0.7rem;
    color: var(--primary);
    font-weight: 500;
  }
  
  .booked-label {
    font-size: 0.7rem;
    color: #dc2626;
    font-weight: 500;
  }
  
  .selected-label {
    font-size: 0.7rem;
    color: rgba(255, 255, 255, 0.9);
    font-weight: 500;
  }
  
  .form-textarea {
    width: 100%;
    padding: 0.75rem;
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    font-size: 0.9rem;
    font-family: inherit;
    resize: vertical;
    min-height: 80px;
    transition: border-color 0.3s ease;
    box-sizing: border-box;
  }
  
  .form-textarea:focus {
    border-color: var(--primary);
    outline: none;
    /* box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.1); */
  }
  
  .char-counter {
    text-align: right;
    font-size: 0.8rem;
    color: #6b7280;
    margin-top: 0.25rem;
  }
  
  .modal-footer {
    background: #f8f1e7; 
    padding: 1rem;
    display: flex;
    justify-content: flex-end;
    gap: 1rem;
    border-top: 1px solid #e0c9a6; 
  }
  
  .cancel-btn, .confirm-btn {
    padding: 0.75rem 1.5rem;
    border-radius: 8px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s ease;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.9rem;
  }
  
  .cancel-btn {
    background: #f3f4f6;
    color: #6b7280;
    border: 1px solid #d1d5db;
  }
  
  .cancel-btn:hover {
    background: #e5e7eb;
    border-color: #9ca3af;
  }
  
  .confirm-btn {
    background: #6b4423; 
  color: #f8f1e7; 
  border: 1px solid #e0c9a6; 
  }
  
  .confirm-btn:hover:not(:disabled) {
    background: #f0e0c9;
  color: #5a3820; 
  border-color: #d2b48c; 
    transform: translateY(-1px);
  }
  
  .confirm-btn:disabled {
    background: #d1d5db;
    border-color: #d1d5db;
    cursor: not-allowed;
    transform: none;
  }
  
  .loading-overlay {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(255, 255, 255, 0.9);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 10;
  }
  
  .loading-spinner {
    text-align: center;
    color: #f59e0b;
  }
  
  .loading-spinner i {
    font-size: 2rem;
    margin-bottom: 1rem;
  }
  
  .loading-spinner p {
    font-weight: 600;
    margin: 0;
  }
  
  /* Mobile Responsive */
  @media (max-width: 768px) {
    .modal-container {
      max-width: 95vw;
      margin: 1rem;
    }
    
    .modal-header {
      padding: 1rem;
    }
    
    .modal-header h2 {
      font-size: 1.1rem;
    }
    
    .modal-body {
      padding: 1.5rem;
    }
    
    .current-info-grid {
      grid-template-columns: 1fr;
      gap: 0.75rem;
    }
    
    .time-slots-grid {
      grid-template-columns: repeat(auto-fit, minmax(90px, 1fr));
      gap: 0.5rem;
    }
    
    .time-slot-btn {
      padding: 0.6rem 0.4rem;
    }
    
    .modal-footer {
      padding: 1rem;
      flex-direction: column-reverse;
      gap: 0.75rem;
    }
    
    .cancel-btn, .confirm-btn {
      justify-content: center;
      padding: 0.75rem;
    }
  }
  
  @media (max-width: 480px) {
    .modal-container {
      max-width: 100vw;
      max-height: 100vh;
      margin: 0;
      border-radius: 0;
    }
    
    .modal-body {
      padding: 1rem;
      max-height: calc(100vh - 200px);
    }
    
    .current-info-section {
      padding: 1rem;
    }
    
    .time-slots-grid {
      grid-template-columns: repeat(2, 1fr);
    }
    
    .time-slot-btn {
      padding: 0.5rem 0.25rem;
    }
    
    .time-text {
      font-size: 0.8rem;
    }
  }
  </style>