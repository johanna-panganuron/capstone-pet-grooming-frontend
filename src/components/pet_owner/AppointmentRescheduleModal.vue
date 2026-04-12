<template>
    <div v-if="show" class="modal-overlay" @click="closeModal">
      <div class="modal-container" @click.stop>
        <div class="modal-header">
          <h2>Reschedule Appointment</h2>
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
                <label>Pet Name:</label>
                <span class="current-value">{{ appointment.pet?.name }}</span>
              </div>
              <div class="info-item">
                <label>Services:</label>
      <span class="current-value">{{ getAllServiceNames }}</span>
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
             
             
            </div>
            <p class="edit-note">
              <i class="fas fa-exclamation-triangle"></i>
              Changes will be reviewed by our staff.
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
                <input type="date" id="preferred_date" v-model="formData.preferred_date" :min="minDate" :max="maxDate"
                  @change="onDateChange" required class="form-input" />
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
              <!-- ERROR MESSAGE -->
              <div v-if="reasonError" class="field-error">
                <i class="fas fa-exclamation-circle"></i>
                {{ reasonError }}
              </div>
            </div>
         
  
            <!-- Matted Coat Fee -->
            <!-- <div class="form-group">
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
            </div> -->
  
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
    today.setDate(today.getDate() + 1);
    return today.toISOString().split('T')[0];
  },
  maxDate() {
    const today = new Date();
    today.setMonth(today.getMonth() + 3);
    return today.toISOString().split('T')[0];
  },
  isMattedDisabled() {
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
  },
  calculatedMattedFee() {
    if (!this.formData.hasMatted && !this.isMattedDisabled) {
      return 0;
    }

    if (this.isMattedDisabled) {
      return this.originalMattedFee;
    }

    return 80;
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
            this.updateAvailableSlots();
          }
        }
      }
    },
    methods: {
      populateForm() {
        if (!this.appointment) return;
  
  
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
  
      async updateAvailableSlots() {
        // PREVENT MULTIPLE SIMULTANEOUS CALLS
        if (this.isLoadingSlots || this.isModalInitializing || this.isFormPopulating) {
          return;
        }
  
  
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
  
  
        } catch (error) {
          console.error('Error updating slots:', error);
  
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
  
      async onDateChange() {
        if (this.isModalInitializing || this.isFormPopulating) {
          console.log('Skipping date change - modal initializing');
          return;
        }
  
        console.log('Date changed to:', this.formData.preferred_date);
  
        // Update slots
        await this.updateAvailableSlots();
  
        // Clear selected time if it's no longer available
        if (this.formData.preferred_time) {
          const selectedSlot = this.availableTimeSlots.find(
            slot => slot.value === this.formData.preferred_time || slot.display === this.formData.preferred_time
          );
  
          if (selectedSlot && selectedSlot.disabled && !selectedSlot.isCurrent) {
            console.log('Clearing disabled time slot');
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

  // CHECK IF NOTHING IS CHANGING - EARLY EXIT
// CHECK IF NOTHING IS CHANGING - CLOSE MODAL THEN SHOW MESSAGE
if (!isDateChanging && !isTimeChanging) {
  this.closeModal();
  this.$nextTick(() => {
    Swal.fire({
      icon: 'info',
      title: 'No Changes Made',
      text: 'No changes were detected in the appointment details.',
      confirmButtonColor: '#623669'
    });
  });
  return; // Stop execution
}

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
    if (isTimeChanging) {
      updateData.preferred_time = this.convertTo24HourFormat(this.formData.preferred_time);
    }

    // Handle date change
    if (isDateChanging) {
      updateData.preferred_date = this.formData.preferred_date;
    }

    // ADD REASON - Always include when rescheduling
    updateData.reason = this.formData.reschedule_reason.trim();

    console.log('Sending reschedule request:', updateData);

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
      title: 'Appointment Rescheduled!',
      text: 'Your appointment has been successfully rescheduled.',
      confirmButtonColor: '#623669',
      timer: 2000,
      showConfirmButton: false
    });

    this.$emit('appointment-updated');
    this.closeModal();

  } catch (error) {
    console.error('Error rescheduling appointment:', error);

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
      const errorMessage = error.response?.data?.message || 'Unable to reschedule appointment. Please try again.';
      Swal.fire({
        icon: 'error',
        title: 'Reschedule Failed',
        text: errorMessage,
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
  
      async initializeModal() {
  
        if (this.isModalInitializing) {
          console.log('Already initializing, skipping...');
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
  
        } catch (error) {
          console.error('Error initializing modal:', error);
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
  @import "@/assets/css/pet_owner/components/appointment-reschedule.css";  
  </style>