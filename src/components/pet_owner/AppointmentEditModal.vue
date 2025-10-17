<!-- src/components/pet_owner/EditAppointmentModal.vue -->
<template>
  <div v-if="show" class="modal-overlay" @click="closeModal">
    <div class="modal-container" @click.stop>
      <div class="modal-header">
        <h2>Edit Appointment</h2>
        <button @click="closeModal" class="close-btn">
          <i class="fas fa-times"></i>
        </button>
      </div>

      <form @submit.prevent="updateAppointment" class="modal-body">
        <!-- Current Appointment Info -->
        <div class="current-info-section" v-if="appointment">
          <div class="section-header">
            <i class="fas fa-info-circle"></i>
            <h3>Current Appointment Details</h3>
          </div>
          <div class="current-info-grid">
            <div class="info-item">
              <label>Appointment ID:</label>
              <span class="appointment-id">#{{ appointment.id }}</span>
            </div>
            <div class="info-item">
              <label>Status:</label>
              <span class="status-badge" :class="appointment.status">
                {{ formatStatus(appointment.status) }}
              </span>
            </div>
            <div class="info-item">
              <label>Current Date:</label>
              <span class="current-value">{{ formatDate(appointment.preferred_date || appointment.actual_date) }}</span>
            </div>
            <div class="info-item">
              <label>Current Time:</label>
              <span class="current-value">
                {{ formatTime12Hour(appointment.preferred_time || appointment.actual_time) }}
              </span>
            </div>
            <div class="info-item">
              <label>Service:</label>
              <span class="current-value">{{ appointment.service_name }}</span>
            </div>
            <div class="info-item">
              <label>Pet:</label>
              <span class="current-value">{{ appointment.pet?.name }}</span>
            </div>
          </div>
          <p class="edit-note">
            <i class="fas fa-exclamation-triangle"></i>
            You can only modify pending appointments. Changes will be reviewed by our staff.
          </p>
        </div>

        <!-- Edit Form -->
        <div class="form-section">
          <div class="section-header">
            <i class="fas fa-edit"></i>
            <h3>Update Information</h3>
          </div>

          <!-- Date and Time Row -->
          <div class="form-row">
            <!-- Preferred Date -->
            <div class="form-group">
              <label for="preferred_date">
                <i class="fas fa-calendar-day"></i>
                Preferred Date *
              </label>
              <input 
  type="date" 
  id="preferred_date" 
  v-model="formData.preferred_date" 
  :min="minDate"
  :max="maxDate"
  @change="onDateChange" 
  required 
  class="form-input" 
/>
              <span class="help-text">Select your new preferred appointment date</span>
            </div>

            <!-- Preferred Time -->
            <div class="form-group">
              <label for="preferred_time">
                <i class="fas fa-clock"></i>
                Preferred Time *
              </label>
              <select id="preferred_time" v-model="formData.preferred_time" required class="form-select">
                <option v-for="time in availableTimeSlots" :key="time.value" :value="time.display"
                  :disabled="time.disabled" :class="{
                    'current-time': time.isCurrent && !time.disabled,
                    'disabled-option': time.disabled
                  }">
                  {{ time.display }}
                  <span v-if="time.disabled && time.isCurrent"> (Your Current Time)</span>
                  <span v-else-if="time.disabled"> (Booked/Unavailable)</span>
                  <span v-else-if="time.isCurrent"> (Current)</span>
                </option>
              </select>

              <span class="help-text">Choose your new preferred time slot</span>
              <div v-if="isLoadingSlots" class="loading-slots">
                <i class="fas fa-spinner fa-spin"></i> Checking available slots...
              </div>
            </div>
          </div>
          <!-- Reason for Reschedule -->
          <div class="form-group">
            <label for="reschedule_reason">
              <i class="fas fa-comment-dots"></i>
              Reason for Reschedule *
            </label>
            <textarea id="reschedule_reason" v-model="formData.reschedule_reason" rows="3"
              placeholder="Please provide a reason for rescheduling this appointment..." class="form-textarea"
              required></textarea>
            <span class="help-text">Required: Please explain why you need to reschedule</span>
            <!-- ADD THIS ERROR MESSAGE -->
  <div v-if="reasonError" class="field-error">
    <i class="fas fa-exclamation-circle"></i>
    {{ reasonError }}
  </div>
          </div>
          <!-- Special Notes -->
          <div class="form-group">
            <label for="special_notes">
              <i class="fas fa-sticky-note"></i>
              Special Notes
            </label>
            <textarea id="special_notes" v-model="formData.special_notes" rows="4"
              placeholder="Any special instructions or notes for our groomers..." class="form-textarea"></textarea>
            <span class="help-text">Optional: Add any special instructions or concerns</span>
          </div>

          <!-- Matted Coat Fee -->
          <div class="form-group">
            <div class="checkbox-group">
              <label class="checkbox-label">
                <input type="checkbox" v-model="formData.hasMatted" :disabled="isMattedDisabled" class="form-checkbox" />
                <span class="checkbox-text">
                  <i class="fas fa-scissors"></i>
                  Pet has matted coat (Additional fee of ₱80 will apply) - this is only for Package
                </span>
              </label>
              <div v-if="isMattedDisabled && originalMattedFee > 0" class="disabled-note">
                <i class="fas fa-info-circle"></i>
                This was already selected during booking and cannot be changed.
              </div>
            </div>

            <div v-if="formData.hasMatted || isMattedDisabled" class="matted-fee-display">
              <div class="fee-info">
                <span class="fee-label">Matted Coat Fee:</span>
                <span class="fee-amount">₱{{ formatCurrency(calculatedMattedFee) }}</span>
              </div>
              <div class="fee-description">
                This is a fixed additional fee of ₱80 for matted coat regardless of pet size.
              </div>
            </div>
          </div>

          <!-- Form Validation Errors -->
          <div v-if="validationErrors.length > 0" class="validation-errors">
            <h4><i class="fas fa-exclamation-circle"></i> Please fix the following:</h4>
            <ul>
              <li v-for="error in validationErrors" :key="error">{{ error }}</li>
            </ul>
          </div>
        </div>
      </form>

      <div class="modal-footer">
        <div class="button-group">
          <button @click="closeModal" type="button" class="secondary-btn">
            <i class="fas fa-times"></i>
            <span>Cancel</span>
          </button>
          <button @click="updateAppointment" type="submit" class="primary-btn" :disabled="isSubmitting">
            <i class="fas fa-spinner fa-spin" v-if="isSubmitting"></i>
            <i class="fas fa-save" v-else></i>
            <span>{{ isSubmitting ? 'Updating...' : 'Update Appointment' }}</span>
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
  name: 'EditAppointmentModal',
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
      formData: {
        preferred_date: '',
        preferred_time: '',
        special_notes: '',
        reschedule_reason: '',
        hasMatted: false
      },
      baseTimeSlots: [
        { value: '8:00 AM', display: '8:00 AM' },
        { value: '9:00 AM', display: '9:00 AM' },
        { value: '10:00 AM', display: '10:00 AM' },
        { value: '11:00 AM', display: '11:00 AM' },
        { value: '1:00 PM', display: '1:00 PM' },
        { value: '2:00 PM', display: '2:00 PM' },
        { value: '3:00 PM', display: '3:00 PM' },
        { value: '4:00 PM', display: '4:00 PM' },
        { value: '5:00 PM', display: '5:00 PM' }
      ],
      // FIX: Initialize with proper structure
      availableTimeSlots: [],
      bookedSlots: [],
      validationErrors: [],
      isSubmitting: false,
      isLoadingSlots: false,
      isModalInitializing: false,
      isFormPopulating: false,
      originalMattedFee: 0,
      mattedFeeRates: {
        'xs': 80, 'small': 80, 'medium': 80, 'large': 80, 'xl': 80, 'xxl': 80
      }
    };
  },
  computed: {
    minDate() {
    const today = new Date();
    today.setDate(today.getDate() + 1); // Tomorrow
    return today.toISOString().split('T')[0];
  },
  maxDate() {
    const today = new Date();
    today.setMonth(today.getMonth() + 3); // 4 months from today
    return today.toISOString().split('T')[0];
  },
    isMattedDisabled() {
      // Disable if original appointment had matted coat fee
      return this.originalMattedFee > 0;
    },
    reasonError() {
      const currentDate = this.formatDateForInput(this.appointment.preferred_date || this.appointment.actual_date);
      const currentTime = this.appointment.preferred_time || this.appointment.actual_time;
      const currentTime12hr = currentTime ? this.formatTime12Hour(currentTime) : '';
      
      const isDateChanging = this.formData.preferred_date !== currentDate;
      const isTimeChanging = this.formData.preferred_time !== currentTime12hr;
      
      if ((isDateChanging || isTimeChanging) && !this.formData.reschedule_reason.trim()) {
        return 'Reason for reschedule is required when changing date or time';
      }
      return null;
    }
  ,
    calculatedMattedFee() {
      if (!this.formData.hasMatted && !this.isMattedDisabled) {
        return 0;
      }

      if (this.isMattedDisabled) {
        return this.originalMattedFee;
      }

      // Fixed fee of 80 for all pet sizes
      return 80;
    }
  },
  watch: {
    appointment: {
      handler(newAppointment) {
        if (newAppointment) {
          this.populateForm();
        }
      },
      immediate: false
    },
    show: {
      handler(newValue) {
        if (newValue && this.appointment) {
          this.initializeModal();
        }
      },
      immediate: false
    },
    'formData.preferred_date': {
      handler(newDate, oldDate) {
        // PREVENT WATCHING DURING INITIALIZATION
        if (this.isModalInitializing || this.isFormPopulating) {
          return;
        }
        
        if (newDate && newDate !== oldDate) {
          console.log('Date changed from', oldDate, 'to', newDate);
          this.updateAvailableSlots();
        }
      }
    }
  },
  methods: {
    populateForm() {
      if (!this.appointment) return;

      console.log('Populating form with appointment:', this.appointment);

      this.originalMattedFee = parseFloat(this.appointment.matted_coat_fee || 0);

      // Get the appointment time in 24-hour format from API
      const appointmentTime = this.appointment.preferred_time || this.appointment.actual_time;

      this.formData = {
        preferred_date: this.formatDateForInput(this.appointment.preferred_date || this.appointment.actual_date),
        preferred_time: appointmentTime ? this.formatTime12Hour(appointmentTime) : '', // Convert to 12-hour for display
        special_notes: this.appointment.special_notes || '',
        reschedule_reason: '',
        hasMatted: this.originalMattedFee > 0
      };

      console.log('Form data populated:', this.formData);
    },


    async fetchBookedSlots(date) {
      if (!date) return [];

      try {
        const token = localStorage.getItem('authToken');
        const response = await axios.get(`http://localhost:3000/api/appointments/booked-slots`, {
          headers: { Authorization: `Bearer ${token}` },
          params: { date }
        });

        return response.data.bookedSlots || [];
      } catch (error) {
        console.error('Error fetching booked slots:', error);
        return [];
      }
    },

   // FIX: Improved slot updating with better error handling
   async updateAvailableSlots() {
      // PREVENT MULTIPLE SIMULTANEOUS CALLS
      if (this.isLoadingSlots || this.isModalInitializing || this.isFormPopulating) {
        console.log('🚫 Skipping slot update - already loading or initializing');
        return;
      }

      console.log('🔄 Updating available slots for date:', this.formData.preferred_date);

      // Always start with base structure
      this.availableTimeSlots = this.baseTimeSlots.map(slot => ({
        ...slot,
        disabled: false,
        isCurrent: false
      }));

      if (!this.formData.preferred_date) {
        console.log('ℹ️ No date selected, showing base slots');
        return;
      }

      this.isLoadingSlots = true;

      try {
        const formattedDate = new Date(this.formData.preferred_date).toISOString().split('T')[0];
        const token = localStorage.getItem('authToken');

        const response = await axios.get(
          `http://localhost:3000/api/appointments/booked-slots`,
          {
            headers: { Authorization: `Bearer ${token}` },
            params: { date: formattedDate }
          }
        );

        const bookedSlots = response.data.bookedSlots || [];

        // Get original appointment time in 12-hour format
        const originalTime = this.appointment?.preferred_time || this.appointment?.actual_time;
        const originalTime12hr = originalTime ? this.formatTime12Hour(originalTime) : null;

        // Process slots
        this.availableTimeSlots = this.baseTimeSlots.map(slot => {
          const isBooked = bookedSlots.includes(slot.value);
          const isOriginalTime = originalTime12hr === slot.value;
          const shouldBeDisabled = isBooked && !isOriginalTime;

          return {
            ...slot,
            disabled: shouldBeDisabled,
            isCurrent: isOriginalTime
          };
        });

        // Add original time if not in base slots
        if (originalTime12hr && !this.baseTimeSlots.some(slot => slot.value === originalTime12hr)) {
          const isBookedByOthers = bookedSlots.includes(originalTime12hr);
          
          this.availableTimeSlots.unshift({
            value: originalTime12hr,
            display: originalTime12hr,
            disabled: isBookedByOthers,
            isCurrent: true
          });
        }

        console.log('✅ Slots updated successfully');

      } catch (error) {
        console.error('❌ Error updating slots:', error);
        
        // Fallback: keep basic structure with current time marked
        const originalTime = this.appointment?.preferred_time || this.appointment?.actual_time;
        const originalTime12hr = originalTime ? this.formatTime12Hour(originalTime) : null;

        this.availableTimeSlots = this.baseTimeSlots.map(slot => ({
          ...slot,
          disabled: false,
          isCurrent: slot.value === originalTime12hr
        }));
        
      } finally {
        this.isLoadingSlots = false;
      }
    },

    // FIX: Better date change handler
    async onDateChange() {
      if (this.isModalInitializing || this.isFormPopulating) {
        console.log('🚫 Skipping date change - modal initializing');
        return;
      }

      console.log('📅 Date changed to:', this.formData.preferred_date);
      
      // Update slots
      await this.updateAvailableSlots();

      // Clear selected time if it's no longer available
      if (this.formData.preferred_time) {
        const selectedSlot = this.availableTimeSlots.find(
          slot => slot.value === this.formData.preferred_time || slot.display === this.formData.preferred_time
        );
        
        if (selectedSlot && selectedSlot.disabled && !selectedSlot.isCurrent) {
          console.log('⚠️ Clearing disabled time slot');
          this.formData.preferred_time = '';
        }
      }
    },

    formatCurrency(amount) {
      return parseFloat(amount || 0).toFixed(2);
    },

    formatDateForInput(dateString) {
      if (!dateString) return '';

      try {
        // Handle both date strings and date objects
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return '';

        // Format as YYYY-MM-DD for input[type="date"]
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');

        return `${year}-${month}-${day}`;
      } catch (error) {
        console.error('Error formatting date for input:', error);
        return '';
      }
    },

    formatDate(dateString) {
      if (!dateString) return 'Not set';

      try {
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return 'Invalid date';

        return date.toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        });
      } catch (error) {
        console.error('Error formatting date:', error);
        return 'Invalid date';
      }
    },

    formatTime12Hour(timeString) {
      if (!timeString) return 'Not set';

      // If already in 12-hour format (contains AM/PM), return as-is
      if (timeString.includes('AM') || timeString.includes('PM')) {
        return timeString;
      }

      // Handle 24-hour format conversion
      const timeParts = timeString.split(':');
      if (timeParts.length < 2) return timeString;

      let hours = parseInt(timeParts[0]);
      const minutes = timeParts[1];

      if (isNaN(hours)) return timeString;

      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12;
      hours = hours ? hours : 12; // Convert 0 to 12

      return `${hours}:${minutes} ${ampm}`;
    },

    // UPDATE the validateForm() method to include reason validation:
    validateForm() {
  this.validationErrors = [];
  
  // Check if appointment details are actually changing
  const currentDate = this.formatDateForInput(this.appointment.preferred_date || this.appointment.actual_date);
  const currentTime = this.appointment.preferred_time || this.appointment.actual_time;
  const currentTime12hr = currentTime ? this.formatTime12Hour(currentTime) : '';
  
  const isDateChanging = this.formData.preferred_date !== currentDate;
  const isTimeChanging = this.formData.preferred_time !== currentTime12hr;
  
  // If date or time is changing, reason is required
  if ((isDateChanging || isTimeChanging) && !this.formData.reschedule_reason.trim()) {
    this.validationErrors.push('Reason for reschedule is required when changing date or time');
  }
  
  // Existing validations...
  if (!this.formData.preferred_date) {
    this.validationErrors.push('Preferred date is required');
  }
  
  if (!this.formData.preferred_time) {
    this.validationErrors.push('Preferred time is required');
  }
  
  // Check if selected time slot is disabled
  if (this.formData.preferred_time) {
    const selectedSlot = this.availableTimeSlots.find(
      slot => slot.value === this.formData.preferred_time
    );
    
    if (selectedSlot && selectedSlot.disabled) {
      this.validationErrors.push('Selected time slot is no longer available');
    }
  }
  
  // UPDATED DATE VALIDATION WITH MAX DATE
  if (this.formData.preferred_date) {
    const selectedDate = new Date(this.formData.preferred_date);
    const today = new Date();
    const maxDate = new Date();
    
    today.setHours(0, 0, 0, 0);
    maxDate.setMonth(maxDate.getMonth() + 3);
    maxDate.setHours(23, 59, 59, 999);
    
    if (selectedDate < today) {
      this.validationErrors.push('Preferred date cannot be in the past');
    }
    
    // ADD MAX DATE VALIDATION
    if (selectedDate > maxDate) {
      this.validationErrors.push('Preferred date cannot be more than 4 months in advance');
    }
  }
  
  return this.validationErrors.length === 0;
},

    validateSelectedTime() {
      const selectedTime12hr = this.formData.preferred_time;
      const selectedTime24hr = this.convertTo24HourFormat(selectedTime12hr);

      console.log('Validating time:', { selectedTime12hr, selectedTime24hr });

      // Find the corresponding slot using 24-hour format for comparison
      const selectedSlot = this.availableTimeSlots.find(
        slot => slot.value === selectedTime24hr
      );

      console.log('Found slot:', selectedSlot);

      if (selectedSlot && selectedSlot.disabled) {
        return false;
      }
      return true;
    },
    convertTo24HourFormat(timeString) {
      if (!timeString) return '';

      console.log('Converting to 24hr format:', timeString);

      // If already in 24-hour format (no AM/PM), return as-is
      if (!timeString.includes('AM') && !timeString.includes('PM')) {
        const parts = timeString.split(':');
        const result = `${parts[0].padStart(2, '0')}:${parts[1] || '00'}`;
        console.log('Already 24hr format, result:', result);
        return result;
      }

      // Parse 12-hour format
      const [time, modifier] = timeString.trim().split(' ');
      let [hours, minutes] = time.split(':');

      if (modifier.toUpperCase() === 'PM' && hours !== '12') {
        hours = String(parseInt(hours) + 12);
      } else if (modifier.toUpperCase() === 'AM' && hours === '12') {
        hours = '00';
      }

      const result = `${hours.padStart(2, '0')}:${minutes || '00'}`;
      console.log('24hr conversion result:', result);
      return result;
    },
    async updateAppointment() {
  // CHECK FOR REASON FIRST - BEFORE OTHER VALIDATIONS
  const currentDate = this.formatDateForInput(this.appointment.preferred_date || this.appointment.actual_date);
  const currentTime = this.appointment.preferred_time || this.appointment.actual_time;
  const currentTime12hr = currentTime ? this.formatTime12Hour(currentTime) : '';
  
  const isDateChanging = this.formData.preferred_date !== currentDate;
  const isTimeChanging = this.formData.preferred_time !== currentTime12hr;
  
  // SHOW ALERT IF REASON IS MISSING WHEN DATE/TIME IS CHANGING
  if ((isDateChanging || isTimeChanging) && !this.formData.reschedule_reason.trim()) {
    Swal.fire({
      icon: 'warning',
      title: 'Reason Required',
      text: 'Please provide a reason for rescheduling when changing the date or time.',
      confirmButtonText: 'OK',
      confirmButtonColor: '#623669',
      customClass: {
        popup: 'swal-custom-popup'
      }
    });
    
    // Focus on the reason field
    this.$nextTick(() => {
      const reasonField = document.getElementById('reschedule_reason');
      if (reasonField) {
        reasonField.focus();
        reasonField.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
    
    return; // Stop execution
  }

  // CONTINUE WITH EXISTING VALIDATION
  if (!this.validateForm()) {
    return;
  }

  this.isSubmitting = true;
  
  try {
    const updateData = {};
    
    // Convert 12-hour format back to 24-hour for API
    if (this.formData.preferred_time && this.formData.preferred_time !== currentTime) {
      updateData.preferred_time = this.convertTo24HourFormat(this.formData.preferred_time);
    }

    // Handle other fields
    if (this.formData.preferred_date !== currentDate) {
      updateData.preferred_date = this.formData.preferred_date;
    }

    if (this.formData.special_notes !== (this.appointment.special_notes || '')) {
      updateData.special_notes = this.formData.special_notes;
    }

    // Handle matted coat fee if not disabled
    if (!this.isMattedDisabled) {
      const newFee = this.calculatedMattedFee;
      const currentFee = parseFloat(this.appointment.matted_coat_fee || 0);
      
      if (newFee !== currentFee) {
        updateData.matted_coat_fee = newFee;
      }
    }

    // ADD REASON - Always include if provided
    if (this.formData.reschedule_reason.trim()) {
      updateData.reason = this.formData.reschedule_reason.trim();
    } else {
      updateData.reason = 'Updated by customer';
    }

    // Check if there are actually changes (excluding reason)
    const hasRealChanges = Object.keys(updateData).some(key => key !== 'reason');
    if (!hasRealChanges) {
      Swal.fire({
        icon: 'info',
        title: 'No Changes Made',
        text: 'No changes were detected in the appointment details.',
        confirmButtonColor: '#623669'
      });
      this.closeModal();
      return;
    }

    // Send update request
    const token = localStorage.getItem('authToken');
    const response = await axios.put(
      `http://localhost:3000/api/appointments/${this.appointment.id}`, 
      updateData,
      {
        headers: { Authorization: `Bearer ${token}` }
      }
    );

    // Handle success
    Swal.fire({
      icon: 'success',
      title: 'Success!',
      text: 'Your appointment has been successfully updated.',
      confirmButtonColor: '#623669'
    });

    this.$emit('appointment-updated');
    this.closeModal();

  } catch (error) {
    console.error('Error updating appointment:', error);
    
    if (error.response?.status === 409) {
      this.formData.preferred_time = '';
      
      Swal.fire({
        icon: 'warning',
        title: 'Time Slot Unavailable',
        text: 'The selected time slot is no longer available. Please choose a different time.',
        confirmButtonColor: '#623669'
      });
      await this.updateAvailableSlots();
    } else {
      Swal.fire({
        icon: 'error',
        title: 'Update Failed',
        text: 'Unable to update appointment. Please try again.',
        confirmButtonColor: '#623669'
      });
    }
  } finally {
    this.isSubmitting = false;
  }
},

    async onModalShow() {
      if (this.appointment) {
        this.populateForm();
        // Small delay to ensure form is populated before updating slots
        await this.$nextTick();
        if (this.formData.preferred_date) {
          await this.updateAvailableSlots();
        }
      }
    },

   // FIX: Better modal initialization
   async initializeModal() {
      console.log('🔄 Initializing modal...');
      
      if (this.isModalInitializing) {
        console.log('⏳ Already initializing, skipping...');
        return;
      }
      
      this.isModalInitializing = true;
      
      try {
        // Reset everything first
        this.availableTimeSlots = this.baseTimeSlots.map(slot => ({
          ...slot,
          disabled: false,
          isCurrent: false
        }));
        
        // Populate form data
        await this.populateForm();
        
        // Wait for DOM updates
        await this.$nextTick();
        
        // Update available slots after form is populated
        if (this.formData.preferred_date) {
          await this.updateAvailableSlots();
        }
        
        console.log('✅ Modal initialization complete');
        
      } catch (error) {
        console.error('❌ Error initializing modal:', error);
      } finally {
        // Small delay to ensure everything is settled
        setTimeout(() => {
          this.isModalInitializing = false;
        }, 100);
      }
    },
    closeModal() {
      console.log('Closing modal');
      this.validationErrors = [];
      this.isSubmitting = false;
      // Reset to base structure
      this.availableTimeSlots = this.baseTimeSlots.map(slot => ({
        ...slot,
        disabled: false,
        isCurrent: false
      }));
      this.$emit('close');
    }
    ,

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
  background: rgba(0, 0, 0, 0.5);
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
  max-width: 700px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.6rem;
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

/* Current Info Section */
.current-info-section {
  margin-bottom: 2rem;
  padding: 1.5rem;
  background: linear-gradient(135deg, #f8fafc, #f1f5f9);
  border-radius: 12px;
  border: 2px solid #e5e7eb;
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

.current-info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1rem;
  margin-bottom: 1rem;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.info-item label {
  font-size: 0.85rem;
  font-weight: 600;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.05em;

}

.appointment-id {
  background: var(--primary);
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 20px;
  font-size: 0.9rem;
  font-weight: 600;
  display: inline-block;
  width: fit-content;
}

.status-badge {
  padding: 0.375rem 0.75rem;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  display: inline-block;
  width: fit-content;
}

.status-badge.pending {
  background: #fef3c7;
  color: #d97706;
}

.status-badge.confirmed {
  background: #dbeafe;
  color: #2563eb;
}

.status-badge.in_progress {
  background: #fde68a;
  color: #d97706;
}

.status-badge.completed {
  background: #d1fae5;
  color: #059669;
}

.current-value {
  font-weight: 600;
  color: #374151;
}

.edit-note {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #f59e0b;
  font-size: 0.8rem;
  background: #fffbeb;
  padding: 0.75rem;
  border-radius: 8px;
  border-left: 4px solid #f59e0b;
  margin: 0;
}

.edit-note i {
  color: #f59e0b;
}

/* Form Section */
.form-section {
  margin-bottom: 1rem;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.form-group {
  margin-bottom: 1.5rem;
}

.form-group label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 600;
  color: #374151;
  margin-bottom: 0.5rem;
  font-size: 0.95rem;
}

.form-group label i {
  color: var(--primary);
}

.form-input,
.form-select,
.form-textarea {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  font-size: 0.9rem;
  transition: all 0.3s ease;
  background: white;

}

.form-input:focus,
.form-select:focus,
.form-textarea:focus {
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(107, 70, 193, 0.1);
  outline: none;
}

.form-input:disabled,
.form-select:disabled,
.form-textarea:disabled {
  background: #f9fafb;
  color: #6b7280;
  cursor: not-allowed;
}

.form-textarea {
  resize: vertical;
  min-height: 100px;
  font-family: inherit;
}

.help-text {
  display: block;
  font-size: 0.8rem;
  color: #6b7280;
  margin-top: 0.25rem;
  font-style: italic;
}

/* Checkbox styling */
.checkbox-group {
  margin-bottom: 1rem;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  cursor: pointer;
  font-weight: 500;
  color: #374151;
}

.checkbox-label input[type="checkbox"]:disabled {
  cursor: not-allowed;
}

.form-checkbox {
  width: 18px;
  height: 18px;
  accent-color: var(--primary);
}

.checkbox-text {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9rem;
}

.disabled-note {
  margin-top: 0.5rem;
  padding: 0.5rem 0.75rem;
  background: #f3f4f6;
  border-radius: 6px;
  font-size: 0.85rem;
  color: #6b7280;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.matted-fee-display {
  margin-top: 1rem;
  padding: 1rem;
  background: linear-gradient(135deg, #f0f9ff, #e0f2fe);
  border-radius: 8px;
  border: 2px solid #0ea5e9;
}

.fee-info {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
}

.fee-info i {
  color: #0ea5e9;
}

.fee-label {
  font-weight: 600;
  color: #0c4a6e;
}

.fee-amount {
  font-size: 1.2rem;
  font-weight: 700;
  color: #0ea5e9;
}

.fee-description {
  font-size: 0.85rem;
  color: #0c4a6e;
  font-style: italic;
}

/* Validation Errors */
.validation-errors {
  background: #fef2f2;
  border: 2px solid #fecaca;
  border-radius: 8px;
  padding: 1rem;
  margin: 1rem 0;
}

.validation-errors h4 {
  color: #dc2626;
  margin: 0 0 0.5rem 0;
  font-size: 0.9rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.validation-errors ul {
  margin: 0;
  padding-left: 1.5rem;
  color: #dc2626;
}

.validation-errors li {
  font-size: 0.85rem;
  margin-bottom: 0.25rem;
}

/* Modal Footer */
.modal-footer {
  padding: 1.5rem;
  border-top: 2px solid #f3f4f6;
  background: #f9fafb;
  border-radius: 0 0 16px 16px;
}

.button-group {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
}

.secondary-btn,
.primary-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.3s ease;
}

.secondary-btn {
  border: 2px solid #d1d5db;
  background: white;
  color: #374151;
}

.secondary-btn:hover {
  border-color: #9ca3af;
  background: #f9fafb;
}

.primary-btn {
  border: none;
  background: var(--primary);
  color: white;
  /* box-shadow: 0 2px 8px rgba(107, 70, 193, 0.3); */
}

.primary-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  /* box-shadow: 0 4px 12px rgba(107, 70, 193, 0.4); */
}

.primary-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.disabled-option {
  color: #999;
  background-color: #f5f5f5;
}

.loading-slots {
  margin-top: 5px;
  color: #666;
  font-size: 0.9em;
}

.loading-slots i {
  margin-right: 5px;
}

.current-time {
  font-weight: bold;
  color: #623669;
  /* Your theme color */
  background-color: #f8f1f9;
  /* Light background */
}

.disabled-option {
  color: #ccc;
  cursor: not-allowed;
}

option:not(.disabled-option):hover {
  background-color: #f0e6f2;
}
.error-field {
  border-color: #dc2626 !important;
  box-shadow: 0 0 0 3px rgba(220, 38, 38, 0.1) !important;
}

.field-error {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 0.5rem;
  padding: 0.5rem 0.75rem;
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 6px;
  color: #dc2626;
  font-size: 0.85rem;
  font-weight: 500;
}

.field-error i {
  color: #dc2626;
  flex-shrink: 0;
}
/* Mobile Responsive */
@media (max-width: 768px) {
  .modal-overlay {
    padding: 0.5rem;
  }

  .modal-container {
    max-height: 95vh;
  }

  .modal-header {
    padding: 1rem;
  }

  .modal-header h2 {
    font-size: 1.2rem;
  }

  .modal-body {
    padding: 1rem;
  }

  .current-info-grid {
    grid-template-columns: 1fr;
    gap: 0.75rem;
  }

  .form-row {
    grid-template-columns: 1fr;
    gap: 0.5rem;
  }

  .modal-footer {
    padding: 1rem;
  }

  .button-group {
    flex-direction: row;
    gap: 0.75rem;
  }

  .secondary-btn,
  .primary-btn {
    flex: 1;
    justify-content: center;
    padding: 0.875rem 1rem;
  }

  .secondary-btn span,
  .primary-btn span {
    display: none;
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
    font-size: 1.1rem;
  }

  .modal-body {
    padding: 0.75rem;
  }

  .current-info-section {
    padding: 1rem;
  }

  .section-header {
    gap: 0.5rem;
  }

  .section-header h3 {
    font-size: 1.1rem;
  }

  .form-group {
    margin-bottom: 1.25rem;
  }

  .form-input,
  .form-select,
  .form-textarea {
    padding: 0.625rem;
  }

  .modal-footer {
    padding: 0.75rem;
  }

  .button-group {
    flex-direction: row;
    gap: 0.5rem;
  }

  .secondary-btn,
  .primary-btn {
    flex: 1;
    justify-content: center;
  }

  .secondary-btn span,
  .primary-btn span {
    display: inline;
  }
}
</style>