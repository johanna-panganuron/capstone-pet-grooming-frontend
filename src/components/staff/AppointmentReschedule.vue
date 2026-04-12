<template>
    <div v-if="show" class="modal-overlay" @click="handleOverlayClick">
        <div class="modal-container" @click.stop>
            <div class="modal-header">
                <h2>Reschedule Appointment</h2>
                <button @click="closeModal" class="close-btn">
                    <i class="fas fa-times"></i>
                </button>
            </div>

            <div class="modal-body">
                <div v-if="appointment" class="appointment-summary">
                    <div class="summary-card">
                        <h3>Appointment Details</h3>
                        <div class="detail-row">
                            <span class="label">Customer:</span>
                            <span class="value">{{ appointment.owner?.name || appointment.owner_name }}</span>
                        </div>
                        <div class="detail-row">
                            <span class="label">Pet:</span>
                            <span class="value">{{ appointment.pet?.name }} ({{ appointment.pet?.breed }})</span>
                        </div>
                        <div class="detail-row">
                            <span class="label">Service:</span>
                            <span class="value">{{ appointment.service_name }}</span>
                        </div>
                        <div class="detail-row">
                            <span class="label">Current Schedule:</span>
                            <span class="value current-schedule">
                                {{ formatDate(appointment.preferred_date) }} at {{ formatTime(appointment.preferred_time) }}
                            </span>
                        </div>
                    </div>
                </div>

                <form @submit.prevent="handleReschedule" class="reschedule-form">
                    <div class="form-row">
                        <div class="form-group date-group">
                            <label for="reschedule-date" class="form-label">
                                <i class="fas fa-calendar"></i>
                                New Date
                            </label>
                            <input 
                                id="reschedule-date"
                                type="date" 
                                v-model="form.date" 
                                :min="minDate"
                                class="form-input"
                                @change="onDateChange"
                                required
                            />
                            <small class="form-help">Select a new date</small>
                        </div>

                        <div class="form-group time-group">
                            <label for="reschedule-time" class="form-label">
                                <i class="fas fa-clock"></i>
                                New Time
                            </label>
                            
                            <select 
                                id="reschedule-time"
                                v-model="form.time" 
                                class="form-select"
                                required
                            >
                                <option value="">Select a time</option>
                                <option 
                                    v-for="timeSlot in availableTimeSlots" 
                                    :key="timeSlot.value" 
                                    :value="timeSlot.value"
                                    :disabled="timeSlot.disabled"
                                    :class="{
                                        'current-time': timeSlot.isCurrent && !timeSlot.disabled,
                                        'disabled-option': timeSlot.disabled
                                    }"
                                >
                                    {{ timeSlot.label }}
                                    <template v-if="timeSlot.disabled && timeSlot.isCurrent">
                                        (Your Current Time)
                                    </template>
                                    <template v-else-if="timeSlot.disabled">
                                        (Booked/Unavailable)
                                    </template>
                                    <template v-else-if="timeSlot.isCurrent">
                                        (Current)
                                    </template>
                                </option>
                            </select>
                            <small class="form-help">Choose available time</small>
                            <div v-if="isLoadingSlots" class="loading-slots">
                                <i class="fas fa-spinner fa-spin"></i> Checking available slots...
                            </div>
                        </div>
                    </div>

                    <div class="form-group">
                        <label for="reschedule-notes" class="form-label">
                            <i class="fas fa-comment-dots"></i>
                            Reason for Reschedule (Optional)
                        </label>
                        <textarea 
                            id="reschedule-notes"
                            v-model="form.notes" 
                            placeholder="Enter reason for rescheduling..."
                            class="form-textarea"
                            rows="3"
                        ></textarea>
                        <small class="form-help">This will be added to the appointment notes</small>
                    </div>

                    <div v-if="form.date && form.time" class="new-schedule-preview">
                        <div class="preview-card">
                            <h4>New Schedule Preview</h4>
                            <div class="schedule-comparison">
                                <div class="schedule-item old">
                                    <span class="schedule-label">Current:</span>
                                    <span class="schedule-value">
                                        {{ formatDate(appointment?.preferred_date) }} at {{ formatTime(appointment?.preferred_time) }}
                                    </span>
                                </div>
                                <div class="schedule-arrow">
                                    <i class="fas fa-arrow-down"></i>
                                </div>
                                <div class="schedule-item new">
                                    <span class="schedule-label">New:</span>
                                    <span class="schedule-value">
                                        {{ formatDate(form.date) }} at {{ formatTimeFromValue(form.time) }}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </form>
            </div>

            <div class="modal-footer">
                <button @click="closeModal" type="button" class="btn btn-cancel">
                    <i class="fas fa-times"></i>
                    Cancel
                </button>
                <button 
                    @click="handleReschedule" 
                    type="button" 
                    class="btn btn-confirm"
                    :disabled="!isFormValid || isRescheduling"
                >
                    <i class="fas fa-spinner fa-spin" v-if="isRescheduling"></i>
                    <i class="fas fa-calendar-alt" v-else></i>
                    {{ isRescheduling ? 'Rescheduling...' : 'Reschedule Appointment' }}
                </button>
            </div>
        </div>
    </div>
</template>

<script>
import axios from 'axios';
import Swal from 'sweetalert2';

export default {
    name: 'StaffRescheduleModal',
    props: {
        show: {
            type: Boolean,
            default: false
        },
        appointment: {
            type: Object,
            default: null
        }
    },
    data() {
        return {
            form: {
                date: '',
                time: '',
                notes: ''
            },
            isRescheduling: false,
            isLoadingSlots: false,
            baseTimeSlots: [
                { value: '9:00 AM', label: '9:00 AM' },
                { value: '10:00 AM', label: '10:00 AM' },
                { value: '11:00 AM', label: '11:00 AM' },
                { value: '1:00 PM', label: '1:00 PM' },
                { value: '2:00 PM', label: '2:00 PM' },
                { value: '3:00 PM', label: '3:00 PM' },
                { value: '4:00 PM', label: '4:00 PM' },
                { value: '5:00 PM', label: '5:00 PM' },
            ],
            availableTimeSlots: []
        };
    },
    computed: {
        minDate() {
            // Staff can reschedule to today or future dates
            const today = new Date();
            return today.toISOString().split('T')[0];
        },
        isFormValid() {
            return this.form.date && this.form.time;
        }
    },
    watch: {
        show(newVal) {
            if (newVal && this.appointment) {
                this.initializeForm();
            }
        },
        appointment(newVal) {
            if (newVal && this.show) {
                this.initializeForm();
            }
        }
    },
    methods: {
        async initializeForm() {
            if (this.appointment) {
                console.log('Staff: Initializing form with appointment:', this.appointment);
                
                // Initialize with base structure first
                this.availableTimeSlots = this.baseTimeSlots.map(slot => ({
                    ...slot,
                    disabled: false,
                    isCurrent: false
                }));
                
                // Format date properly - ensure it's in YYYY-MM-DD format for date input
                this.form.date = this.appointment.preferred_date ? 
                    this.formatDateForInput(this.appointment.preferred_date) : '';
                    
                // Keep time in 12-hour format
                this.form.time = this.appointment.preferred_time ? 
                    this.formatTime(this.appointment.preferred_time) : '';
                    
                this.form.notes = '';
                
                console.log('Staff: Form initialized with (12-hour format):', {
                    originalDate: this.appointment.preferred_date,
                    formattedDate: this.form.date,
                    originalTime: this.appointment.preferred_time,
                    formattedTime: this.form.time
                });

                // Update available slots for the current date
                await this.$nextTick();
                if (this.form.date) {
                    await this.updateAvailableSlots();
                }
            }
        },
        
        async fetchTimeSlots(date) {
            if (!date) return { booked: [], available: [] };
            
            try {
                const token = localStorage.getItem('authToken');
                const response = await axios.get(
                    `http://localhost:3000/api/staff/appointments/time-slots/${date}`,
                    {
                        headers: { Authorization: `Bearer ${token}` },
                        params: { 
                            exclude_appointment: this.appointment?.id 
                        }
                    }
                );
                
                console.log('Staff: Time slots response:', response.data);
                
                if (response.data.success) {
                    // Use 12-hour format from API
                    return {
                        booked: response.data.data.bookedTimeSlots || response.data.data.bookedTimeSlots12h || [],
                        available: response.data.data.availableTimeSlots || response.data.data.availableTimeSlots12h || [],
                        allSlots: response.data.data.allTimeSlots || []
                    };
                }
                
                return { booked: [], available: [] };
            } catch (error) {
                console.error('Staff: Error fetching time slots:', error);
                return { booked: [], available: [] };
            }
        },

        async updateAvailableSlots() {
            console.log('Staff: Updating available slots for date:', this.form.date);
            
            // Always initialize with base structure first
            this.availableTimeSlots = this.baseTimeSlots.map(slot => ({
                ...slot,
                disabled: false,
                isCurrent: false
            }));

            if (!this.form.date) {
                console.log('Staff: No date selected, showing base slots');
                return;
            }

            this.isLoadingSlots = true;
            
            try {
                const timeSlotData = await this.fetchTimeSlots(this.form.date);
                const bookedSlots = timeSlotData.booked;
                
                // Get the original appointment time in 12-hour format
                const originalTime = this.appointment?.preferred_time;
                const originalTime12hr = originalTime ? this.formatTime(originalTime) : null;
                
                console.log('Staff: Processing slots (12-hour format):', {
                    bookedSlots,
                    originalTime12hr,
                    baseSlotValues: this.baseTimeSlots.map(s => s.value)
                });
                
                // Process slots - exclude current user's appointment from booked slots
                this.availableTimeSlots = this.baseTimeSlots.map(slot => {
                    const isBooked = bookedSlots.includes(slot.value);
                    const isOriginalTime = originalTime12hr === slot.value;
                    
                    // Don't mark as disabled if it's the user's current appointment time
                    const shouldBeDisabled = isBooked && !isOriginalTime;
                    
                    console.log(`Staff: Processing slot ${slot.value}:`, {
                        isBooked,
                        isOriginalTime,
                        shouldBeDisabled,
                        exactMatch: bookedSlots.includes(slot.value)
                    });
                    
                    return {
                        ...slot,
                        disabled: shouldBeDisabled,
                        isCurrent: isOriginalTime
                    };
                });
                
                // Add original time if it's not in base slots
                if (originalTime12hr && !this.baseTimeSlots.some(slot => slot.value === originalTime12hr)) {
                    console.log('Staff: Adding original time slot that is not in base slots:', originalTime12hr);
                    
                    const isBookedByOthers = bookedSlots.includes(originalTime12hr);
                    
                    this.availableTimeSlots.unshift({
                        value: originalTime12hr,
                        label: originalTime12hr,
                        disabled: isBookedByOthers,
                        isCurrent: true
                    });
                }
                
                console.log('Staff: Final available slots:', this.availableTimeSlots);
                
            } catch (error) {
                console.error('Staff: Error updating slots:', error);
                // Keep base structure on error
                const originalTime12hr = this.appointment?.preferred_time ? 
                    this.formatTime(this.appointment.preferred_time) : null;
                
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
            console.log('Staff: Date changed to:', this.form.date);
            await this.updateAvailableSlots();
            
            // Clear selected time if it's no longer available (but keep current appointment time)
            if (this.form.time) {
                const selectedSlot = this.availableTimeSlots.find(slot => slot.value === this.form.time);
                if (selectedSlot && selectedSlot.disabled && !selectedSlot.isCurrent) {
                    console.log('Staff: Clearing disabled time slot');
                    this.form.time = '';
                }
            }
        },
        
        // Helper method to format date for HTML date input (YYYY-MM-DD)
        formatDateForInput(dateStr) {
            if (!dateStr) return '';
            
            try {
                const date = new Date(dateStr);
                if (isNaN(date.getTime())) return '';
                
                // Format as YYYY-MM-DD for HTML date input
                const year = date.getFullYear();
                const month = String(date.getMonth() + 1).padStart(2, '0');
                const day = String(date.getDate()).padStart(2, '0');
                
                return `${year}-${month}-${day}`;
            } catch (error) {
                console.error('Staff: Error formatting date for input:', error);
                return '';
            }
        },
        
        async handleReschedule() {
            const originalDate = this.appointment.preferred_date ? 
                this.formatDateForInput(this.appointment.preferred_date) : '';
            const originalTime = this.appointment.preferred_time ? 
                this.formatTime(this.appointment.preferred_time) : '';
            
            if (this.form.date === originalDate && this.form.time === originalTime) {
                await Swal.fire({
                    icon: 'info',
                    title: 'No Changes Made',
                    text: 'You selected the same date and time as the current appointment.',
                    confirmButtonText: 'OK',
                    confirmButtonColor: 'var(--primary)',
                    willClose: () => {
                        this.closeModal();
                    }
                });
                return;
            }

            if (!this.isFormValid) {
                Swal.fire({
                    icon: 'warning',
                    title: 'Incomplete Form',
                    text: 'Please select both date and time for the new schedule.'
                });
                return;
            }

            // Check if selected time slot is disabled
            const selectedSlot = this.availableTimeSlots.find(slot => slot.value === this.form.time);
            if (selectedSlot && selectedSlot.disabled) {
                Swal.fire({
                    icon: 'warning',
                    title: 'Time Slot Unavailable',
                    text: 'The selected time slot is no longer available. Please choose a different time.'
                });
                return;
            }

            // Show confirmation dialog
            const result = await Swal.fire({
                title: 'Confirm Reschedule',
                html: `
                    <div style="text-align: left; margin: 1rem 0;">
                        <p><strong>Customer:</strong> ${this.appointment?.owner?.name || this.appointment?.owner_name}</p>
                        <p><strong>Pet:</strong> ${this.appointment?.pet?.name}</p>
                        <p><strong>Service:</strong> ${this.appointment?.service_name}</p>
                        <hr style="margin: 1rem 0;">
                        <p><strong>Current:</strong> ${this.formatDate(this.appointment?.preferred_date)} at ${this.formatTime(this.appointment?.preferred_time)}</p>
                        <p><strong>New:</strong> ${this.formatDate(this.form.date)} at ${this.formatTimeFromValue(this.form.time)}</p>
                        ${this.form.notes ? `<p><strong>Reason:</strong> ${this.form.notes}</p>` : ''}
                    </div>
                `,
                icon: 'question',
                showCancelButton: true,
                confirmButtonText: 'Yes, Reschedule',
                cancelButtonText: 'Cancel',
                confirmButtonColor: 'var(--primary)'
            });

            if (!result.isConfirmed) return;

            this.isRescheduling = true;

            try {
                const token = localStorage.getItem('authToken');
                
                const rescheduleData = {
                    preferred_date: this.form.date,
                    preferred_time: this.form.time,
                    reschedule_reason: this.form.notes,
                    send_notification: true
                };

                console.log('Staff: Sending reschedule request:', rescheduleData);

                const response = await axios.put(
                    `http://localhost:3000/api/staff/appointments/${this.appointment.id}/reschedule`,
                    rescheduleData,
                    {
                        headers: { Authorization: `Bearer ${token}` }
                    }
                );

                console.log('Staff: Reschedule response:', response.data);

                // Store form data before clearing for success message
                const newDate = this.form.date;
                const newTime = this.form.time;

                // Reset form immediately to prevent any UI glitches
                this.form = {
                    date: '',
                    time: '',
                    notes: ''
                };
                
                // Reset available slots
                this.availableTimeSlots = this.baseTimeSlots.map(slot => ({
                    ...slot,
                    disabled: false,
                    isCurrent: false
                }));

                // Emit events to parent
                this.$emit('appointment-rescheduled', {
                    appointmentId: this.appointment.id,
                    newDate: newDate,
                    newTime: newTime,
                    notes: this.form.notes,
                    updatedAppointment: response.data.data || response.data.appointment
                });

                // Force close modal with a slight delay to ensure state is updated
                this.$nextTick(() => {
                    console.log('Staff: Emitting close event to parent...');
                    this.$emit('close');
                });
                
                // Show success message 
                Swal.fire({
                    icon: 'success',
                    title: 'Appointment Rescheduled!',
                    text: `Successfully rescheduled to ${this.formatDate(newDate)} at ${this.formatTimeFromValue(newTime)}`,
                    showConfirmButton: true,
                    confirmButtonText: 'OK',
                    confirmButtonColor: 'var(--primary)'
                });

            } catch (error) {
                console.error('Staff: Error rescheduling appointment:', error);
                
                if (error.response?.status === 409) {
                    // Clear the conflicted time and refresh slots
                    this.form.time = '';
                    
                    Swal.fire({
                        icon: 'warning',
                        title: 'Time Slot Unavailable',
                        text: 'The selected time slot is no longer available. Please choose a different time.',
                        confirmButtonColor: 'var(--primary)'
                    });
                    await this.updateAvailableSlots();
                } else {
                    const errorMessage = error.response?.data?.message || 'Failed to reschedule appointment. Please try again.';
                    
                    Swal.fire({
                        icon: 'error',
                        title: 'Reschedule Failed',
                        text: errorMessage
                    });
                }
            } finally {
                this.isRescheduling = false;
            }
        },

        closeModal() {
            if (this.isRescheduling) return; // Prevent closing while processing
            
            this.form = {
                date: '',
                time: '',
                notes: ''
            };
            
            // Reset to base structure
            this.availableTimeSlots = this.baseTimeSlots.map(slot => ({
                ...slot,
                disabled: false,
                isCurrent: false
            }));
            
            this.$emit('close');
        },
        
        handleOverlayClick() {
            if (!this.isRescheduling) {
                this.closeModal();
            }
        },
        
        formatDate(date) {
            if (!date) return '';
            const dateObj = new Date(date);
            return dateObj.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
        },
        
        formatTime(timeStr) {
            if (!timeStr) return 'Not set';
            
            console.log('Staff: Formatting time input:', timeStr);
            
            // If already in 12-hour format (contains AM/PM), return as-is
            if (timeStr.includes('AM') || timeStr.includes('PM')) {
                console.log('Staff: Already 12-hour format:', timeStr);
                return timeStr;
            }
            
            // Handle 24-hour format conversion (like "13:00:00" or "13:00")
            if (timeStr.includes(':')) {
                const timeParts = timeStr.split(':');
                const hours = parseInt(timeParts[0]);
                const minutes = timeParts[1] || '00';
                
                console.log('Staff: Converting 24-hour format:', { 
                    original: timeStr, 
                    hours: hours, 
                    minutes: minutes 
                });
                
                // Validate hours
                if (isNaN(hours) || hours < 0 || hours > 23) {
                    console.error('Staff: Invalid hours:', hours);
                    return timeStr; // Return original if invalid
                }
                
                // Convert to 12-hour format
                let displayHours = hours;
                let ampm = 'AM';
                
                if (hours === 0) {
                    displayHours = 12; // 00:xx becomes 12:xx AM
                } else if (hours === 12) {
                    displayHours = 12; // 12:xx stays 12:xx PM
                    ampm = 'PM';
                } else if (hours > 12) {
                    displayHours = hours - 12; // 13:xx becomes 1:xx PM
                    ampm = 'PM';
                }
                // hours 1-11 stay the same with AM
                
                const formattedTime = `${displayHours}:${minutes} ${ampm}`;
                
                console.log('Staff: Converted to 12-hour:', {
                    input: timeStr,
                    output: formattedTime
                });
                
                return formattedTime;
            }
            
            // If all else fails, return the original string
            console.log('Staff: Returning original time string:', timeStr);
            return timeStr;
        },
        
        formatTimeFromValue(timeValue) {
            // Convert 24-hour format to 12-hour format for display
            return this.formatTime(timeValue);
        }
    }
};
</script>
<style scoped>
@import "@/assets/css/staff/components/appointment-reschedule.css";
</style>