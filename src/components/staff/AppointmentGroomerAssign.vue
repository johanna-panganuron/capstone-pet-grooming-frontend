<template>
    <div v-if="show" class="groomer-modal-overlay" @click="handleOverlayClick">
      <div class="groomer-modal-container" @click.stop>
        <!-- Header -->
        <div class="groomer-modal-header">
          <h3 class="groomer-modal-title">
            <!-- <i class="fa-solid fa-user-tie"></i> -->
            {{ appointment?.groomer_id ? 'Change Groomer' : 'Assign Groomer' }}
          </h3>
          <button @click="closeModal" class="groomer-modal-close">
            <i class="fas fa-times"></i>
          </button>
        </div>
  
        <!-- Body -->
        <div class="groomer-modal-body">
          <!-- Appointment Info -->
          <div class="groomer-appointment-info">
            <div class="groomer-info-row">
              <span class="groomer-info-label">Customer:</span>
              <span class="groomer-info-value">{{ appointment?.owner?.name || appointment?.owner_name }}</span>
            </div>
            <div class="groomer-info-row">
              <span class="groomer-info-label">Pet:</span>
              <span class="groomer-info-value">{{ appointment?.pet?.name }}</span>
            </div>
            <div class="groomer-info-row">
              <span class="groomer-info-label">Service:</span>
              <span class="groomer-info-value">{{ appointment?.service_name }}</span>
            </div>
            <div class="groomer-info-row">
              <span class="groomer-info-label">Date & Time:</span>
              <span class="groomer-info-value">{{ formatDate(appointment?.preferred_date) }} {{ formatTime(appointment?.preferred_time) }}</span>
            </div>
          </div>
  
          <!-- Groomer Selection -->
          <div class="groomer-selection-section">
            <div class="groomer-selection-label">
              <i class="fas fa-user"></i>
              Select Groomer *
            </div>
            
            <!-- Loading state -->
            <div v-if="isLoading" class="groomer-loading-state">
              <i class="fas fa-spinner fa-spin"></i>
              <span>Loading available groomers...</span>
            </div>
  
            <!-- Error state -->
            <div v-else-if="error" class="groomer-error-state">
              <p>{{ error }}</p>
              <button @click="retryLoadGroomers" class="groomer-retry-btn">
                Retry
              </button>
            </div>
  
            <!-- Groomer options -->
            <div v-else-if="groomers.length > 0" class="groomer-options-list">
              <div 
                v-for="groomer in groomers" 
                :key="groomer.id"
                class="groomer-option-item"
                :class="{ 
                  'groomer-selected': selectedGroomerId == groomer.id,
                  'groomer-current': appointment?.groomer_id == groomer.id 
                }"
                @click="selectGroomer(groomer.id)"
              >
                <div class="groomer-option-avatar">
                  <img 
                    v-if="groomer.profile_picture" 
                    :src="getProfilePictureUrl(groomer.profile_picture)" 
                    :alt="groomer.name"
                    class="groomer-avatar-img"
                    @error="handleImageError"
                  />
                  <div v-else class="groomer-avatar-placeholder">
                    <i class="fas fa-user"></i>
                  </div>
                </div>
                <div class="groomer-option-details">
                  <h4 class="groomer-option-name">{{ groomer.name }}</h4>
                  <div v-if="groomer.specialties" class="groomer-specialties">
                    {{ groomer.specialties }}
                  </div>
                  <div v-if="appointment?.groomer_id == groomer.id" class="groomer-current-indicator">
                    <i class="fas fa-star"></i>
                    Currently Assigned
                  </div>
                </div>
                <div class="groomer-option-check">
                  <i class="fas fa-check-circle"></i>
                </div>
              </div>
            </div>
  
            <!-- No groomers available -->
            <div v-else class="groomer-no-options">
              <i class="fas fa-info-circle"></i>
              <p>No groomers are currently available.</p>
              <button @click="retryLoadGroomers" class="groomer-retry-btn">
                <i class="fas fa-refresh"></i>
                Refresh
              </button>
            </div>
          </div>
        </div>
  
        <!-- Footer -->
        <div class="groomer-modal-footer">
          <button @click="closeModal" class="groomer-btn groomer-btn-secondary">
            <i class="fas fa-times"></i>
            Cancel
          </button>
          <button 
            @click="confirmAssignment" 
            class="groomer-btn groomer-btn-primary"
            :disabled="!selectedGroomerId || isAssigning"
          >
            <i v-if="isAssigning" class="fas fa-spinner fa-spin"></i>
            <i v-else class="fas fa-check"></i>
            {{ isAssigning ? 'Assigning...' : (appointment?.groomer_id ? 'Change Groomer' : 'Assign Groomer') }}
          </button>
          
         
        </div>
      </div>
    </div>
  </template>
  
  <script>
  import axios from 'axios';
  import Swal from 'sweetalert2';
  
  export default {
    name: 'StaffGroomerAssignmentModal',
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
    emits: ['close', 'groomer-assigned'],
    data() {
      return {
        groomers: [],
        selectedGroomerId: null,
        isLoading: false,
        isAssigning: false,
        error: null
      };
    },
    watch: {
      show(newVal) {
        if (newVal) {
          this.initModal();
        } else {
          this.resetModal();
        }
      }
    },
    methods: {
      async initModal() {
        this.selectedGroomerId = this.appointment?.groomer_id || null;
        await this.loadGroomers();
      },
  
      resetModal() {
        this.selectedGroomerId = null;
        this.isAssigning = false;
        this.error = null;
      },
  
      async loadGroomers() {
        this.isLoading = true;
        this.error = null;
        try {
          const token = localStorage.getItem('authToken');
          if (!token) throw new Error('No authentication token found');
  
          console.log('Staff: Loading available groomers...');
  
          const response = await axios.get(
            'http://localhost:3000/api/staff/appointments/groomers',
            {
              headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json'
              },
              timeout: 5000
            }
          );
  
          if (!response.data?.success) {
            throw new Error(response.data?.message || 'Invalid response format');
          }
  
          console.log('Staff: Groomers loaded successfully:', response.data.data);
  
          this.groomers = response.data.data.map(g => ({
            ...g,
            profile_picture: this.fixImageUrl(g.profile_picture)
          }));
        } catch (error) {
          console.error('Staff: Error loading groomers:', error);
          this.error = error.response?.data?.message || error.message || 'Failed to load groomers.';
        } finally {
          this.isLoading = false;
        }
      },
  
      fixImageUrl(url) {
        if (!url) return '/default-profile.png';
        if (url.startsWith('http')) return url;
        if (url.startsWith('uploads/')) return `http://localhost:3000/${url}`;
        return `http://localhost:3000${url.startsWith('/') ? '' : '/'}${url}`;
      },
  
      async retryLoadGroomers() {
        await this.loadGroomers();
      },
  
      selectGroomer(groomerId) {
        this.selectedGroomerId = groomerId;
      },
  
      async confirmAssignment() {
        if (!this.selectedGroomerId) {
          await Swal.fire({
            icon: 'warning',
            title: 'No Groomer Selected',
            text: 'Please select a groomer first.',
            confirmButtonColor: 'var(--primary)'
          });
          return;
        }
  
        const groomerName =
          this.groomers.find(g => g.id == this.selectedGroomerId)?.name ||
          'Selected groomer';
  
        const result = await Swal.fire({
          title: 'Confirm Assignment',
          text: `Assign ${groomerName} to this appointment?`,
          icon: 'question',
          showCancelButton: true,
          confirmButtonText: 'Yes, Assign',
          cancelButtonText: 'Cancel',
          confirmButtonColor: 'var(--primary)'
        });
  
        if (result.isConfirmed) {
          await this.assignGroomer();
        }
      },
  
      async assignGroomer() {
        if (this.isAssigning) return;
        this.isAssigning = true;
  
        try {
          const token = localStorage.getItem('authToken');
          if (!token) throw new Error('No authentication token found');
          if (!this.selectedGroomerId) throw new Error('No groomer selected');
          if (!this.appointment?.id) throw new Error('No appointment selected');
  
          console.log('Staff: Assigning groomer to appointment:', {
            appointment_id: this.appointment.id,
            groomer_id: this.selectedGroomerId
          });
  
          const response = await axios.patch(
            `http://localhost:3000/api/staff/appointments/${this.appointment.id}/assign-groomer`,
            { groomer_id: parseInt(this.selectedGroomerId) },
            {
              headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json'
              },
              timeout: 10000
            }
          );
  
          if (!response.data?.success) {
            throw new Error(response.data?.message || 'Assignment failed.');
          }
  
          console.log('Staff: Groomer assigned successfully:', response.data);
  
          const assignedGroomer = this.groomers.find(
            g => g.id == this.selectedGroomerId
          );
  
          this.$emit('groomer-assigned', {
            appointmentId: this.appointment.id,
            groomerId: this.selectedGroomerId,
            groomerName: assignedGroomer?.name || 'Unknown Groomer',
            groomerData: assignedGroomer,
            responseData: response.data.data,
            originalAppointment: this.appointment
          });
  
          // Close the modal first
          this.closeModal();
  
          // Then show success message
          await Swal.fire({
            icon: 'success',
            title: `${assignedGroomer?.name || 'Selected groomer'} assigned successfully!`,
            text: 'The appointment has been updated.',
            confirmButtonColor: 'var(--primary)',
            showConfirmButton: true,
            timer: 3000,
            timerProgressBar: true,
            customClass: {
              container: 'swal2-container-zindex'
            }
          });
  
        } catch (error) {
          console.error('Staff: Error assigning groomer:', error);
          let errorMessage =
            error.response?.data?.message ||
            error.message ||
            'Failed to assign groomer. Please try again.';
  
          if (error.code === 'ECONNABORTED') {
            errorMessage = 'Request timed out. Please check your connection.';
          } else if (error.response?.status === 401) {
            errorMessage = 'Authentication failed. Please log in again.';
          } else if (error.response?.status === 403) {
            errorMessage = 'You do not have permission to assign groomers.';
          } else if (error.response?.status === 404) {
            errorMessage = 'Appointment or groomer not found.';
          } else if (error.response?.status >= 500) {
            errorMessage = 'Server error. Please try again later.';
          }
  
          // Error modal (modal stays open for errors)
          await Swal.fire({
            icon: 'error',
            title: 'Failed to assign groomer',
            text: errorMessage,
            confirmButtonColor: 'var(--primary)',
            showConfirmButton: true
          });
        } finally {
          this.isAssigning = false;
        }
      },
  
      handleOverlayClick() {
        if (!this.isAssigning) {
          this.closeModal();
        }
      },
  
      closeModal() {
        this.$emit('close');
      },
      getProfilePictureUrl(picturePath) {
  if (!picturePath) return '/default-profile.png';
  if (picturePath.startsWith('http')) return picturePath;
  if (!picturePath.startsWith('/')) {
    return `http://localhost:3000/uploads/${picturePath}`;
  }
  return `http://localhost:3000${picturePath}`;
},

handleImageError(event) {
  event.target.src = '/default-profile.png';
},
  
      formatDate(date) {
        if (!date) return '';
        return new Date(date).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric'
        });
      },
  
      formatTime(time) {
        if (!time) return '';
        const [hours, minutes] = time.split(':');
        const hour = parseInt(hours);
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const displayHour = hour % 12 || 12;
        return `${displayHour}:${minutes} ${ampm}`;
      }
    }
  };
  </script>
<style scoped>
@import "@/assets/css/staff/components/appointment-assign-groomer.css";
</style>