<!-- src/components/owner/GroomerAssignmentModal.vue -->
<template>
    <div v-if="show" class="groomer-modal-overlay" @click="handleOverlayClick">
      <div class="groomer-modal-container" @click.stop>
        <!-- Header -->
        <div class="groomer-modal-header">
          <h3 class="groomer-modal-title">
            <i class="fa-solid fa-user-tie"></i>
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
              <i class="fas fa-exclamation-triangle"></i>
              <p>{{ error }}</p>
              <button @click="retryLoadGroomers" class="groomer-retry-btn">
                <!-- <i class="fas fa-refresh"></i> -->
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
  
          <!-- Current assignment info -->
          <!-- <div v-if="appointment?.groomer_id && appointment?.groomer_name" class="groomer-current-assignment">
            <div class="groomer-current-header">
              <i class="fas fa-info-circle"></i>
              <span>Current Assigned</span>
            </div>
            <div class="groomer-current-name">
              {{ appointment.groomer_name }}
            </div>
          </div> -->
        </div>
  
        <!-- Footer -->
        <div class="groomer-modal-footer">
          <button 
            @click="confirmAssignment" 
            class="groomer-btn groomer-btn-primary"
            :disabled="!selectedGroomerId || isAssigning"
          >
            <i v-if="isAssigning" class="fas fa-spinner fa-spin"></i>
            <i v-else class="fas fa-check"></i>
            {{ isAssigning ? 'Assigning...' : (appointment?.groomer_id ? 'Change Groomer' : 'Assign Groomer') }}
          </button>
          
          <button @click="closeModal" class="groomer-btn groomer-btn-secondary">
            <i class="fas fa-times"></i>
            Cancel
          </button>
        </div>
      </div>
    </div>
  </template>
  
  <script>
  import axios from 'axios';
  import Swal from 'sweetalert2';
  
  export default {
    name: 'GroomerAssignmentModal',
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
  
          const response = await axios.get(
            'http://localhost:3000/api/owner/groomers',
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
  
          this.groomers = response.data.data.map(g => ({
            ...g,
            profile_picture: this.fixImageUrl(g.profile_picture)
          }));
        } catch (error) {
          console.error('Error loading groomers:', error);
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

        const response = await axios.patch(
            `http://localhost:3000/api/owner/appointments/${this.appointment.id}/assign-groomer`,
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

        // ✅ CLOSE THE MODAL FIRST
        this.closeModal();

        // ✅ THEN SHOW SUCCESS MESSAGE (without keeping modal open)
        await Swal.fire({
            icon: 'success',
            title: `${assignedGroomer?.name || 'Selected groomer'} assigned successfully!`,
            text: 'The appointment has been updated.',
            confirmButtonColor: 'var(--primary)',
            showConfirmButton: true,
            timer: 3000,
            timerProgressBar: true,
            // ✅ ADD Z-INDEX TO ENSURE IT APPEARS ABOVE OTHER ELEMENTS
            customClass: {
                container: 'swal2-container-zindex'
            }
        });

    } catch (error) {
        console.error('Error assigning groomer:', error);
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

        // ❌ Error modal (modal stays open for errors)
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
  event.target.onerror = null;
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

  .groomer-modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(0, 0, 0, 0.6);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 10000 !important;
    padding: 20px;
  }
  
  .groomer-modal-container {
    background-color: #ffffff;
    border-radius: 10px;
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
    max-width: 550px;
    width: 100%;
    max-height: 85vh;
    overflow-y: auto;
    animation: groomerModalSlideIn 0.3s ease-out;
  }
  .swal2-container.swal2-container-zindex {
  z-index: 99999 !important;
}

/* Ensure your modal overlay has proper z-index */
.groomer-modal-overlay {
  z-index: 9999;
}
  @keyframes groomerModalSlideIn {
    from {
      opacity: 0;
      transform: translateY(-50px) scale(0.9);
    }
    to {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }
  
  .groomer-modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 20px 24px;
    border-bottom: 1px solid #e9ecef;
    background-color: var(--primary-light);
    border-bottom: 1px solid rgba(98, 54, 105, 0.1);
  }
  
  .groomer-modal-title {
    font-size: 18px;
    font-weight: 600;
    color: var(--primary);
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0;
  }
  
  .groomer-modal-close {
    background: none;
    border: none;
    color: var(--primary);
    cursor: pointer;
    padding: 8px;
    border-radius: 4px;
    transition: all 0.2s ease;
    font-size: 16px;
  }
  
  .groomer-modal-close:hover {
    color: var(--primary-dark);
  }
  
  .groomer-modal-body {
    padding: 24px;
  }
  
  .groomer-appointment-info {
    background-color: var(--primary-light);
  border: 1px solid rgba(98, 54, 105, 0.1);
    border-radius: 8px;
    padding: 16px;
    margin-bottom: 20px;
  }
  
  .groomer-info-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 6px 0;
    border-bottom: 1px solid #dee2e6;
  }
  
  .groomer-info-row:last-child {
    border-bottom: none;
  }
  
  .groomer-info-label {
    font-weight: 500;
    color: var(--primary-dark);
    font-size: 14px;
  }
  
  .groomer-info-value {
    color: #212529;
    font-weight: 500;
    font-size: 14px;
  }
  
  .groomer-selection-section {
    margin-bottom: 20px;
  }
  
  .groomer-selection-label {
    display: flex;
    align-items: center;
    gap: 8px;
    font-weight: 500;
    color: var(--primary-dark);
    margin-bottom: 12px;
    font-size: 15px;
  }
  
  .groomer-loading-state {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    padding: 40px;
    color: #6c757d;
  }
  
  .groomer-error-state {
    text-align: center;
    padding: 40px 20px;
    color: #dc3545;
  }
  
  .groomer-error-state i {
    font-size: 32px;
    margin-bottom: 12px;
  }
  .groomer-loading-state,
.groomer-no-options {
  color: var(--primary-dark);
}
  .groomer-retry-btn {
    background: var(--primary);
    color: white;
    border: none;
    padding: 8px 16px;
    border-radius: 6px;
    cursor: pointer;
    margin-top: 10px;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 14px;
    transition: background-color 0.2s;
  }
  
  .groomer-retry-btn:hover {
    background: var(--primary-dark);
  }
  
  .groomer-options-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  
  .groomer-option-item {
    display: flex;
    align-items: center;
    padding: 16px;
    border: 2px solid #dee2e6;
    border-color: rgba(98, 54, 105, 0.2);
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.2s ease;
    background-color: #fff;
  }
  
  .groomer-option-item:hover {
    border-color: var(--primary);
    background-color: var(--primary-light);
    transform: translateY(-1px);
    box-shadow: 0 4px 8px rgba(98, 54, 105, 0.15);
  }
  
  .groomer-option-item.groomer-selected {
    border-color: var(--primary);
  background-color: var(--primary-light);
  box-shadow: 0 0 0 3px rgba(98, 54, 105, 0.1);
  }
  
  .groomer-option-item.groomer-current {
    border-color: #a871b1; /* Light purple border */
  background-color: rgba(245, 240, 247, 0.7); /* Semi-transparent light purple */
  box-shadow: 0 0 0 2px rgba(168, 113, 177, 0.2);
  }
  
  .groomer-option-avatar {
    margin-right: 16px;
  }
  
  .groomer-avatar-img {
    width: 48px;
    height: 48px;
    border-radius: 50%;
    object-fit: cover;
    /* border: 2px solid #fff; */
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  }
  
  .groomer-avatar-placeholder {
    width: 48px;
    height: 48px;
    border-radius: 50%;
    background-color: #e9ecef;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #6c757d;
    font-size: 20px;
    border: 2px solid #fff;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  }
  
  .groomer-option-details {
    flex: 1;
  }
  
  .groomer-option-name {
    font-weight: 600;
    color: var(--primary);
    margin: 0 0 4px 0;
    font-size: 16px;
  }
  
  .groomer-option-role {
    color: #6c757d;
    font-size: 13px;
    margin: 0 0 4px 0;
  }
  
  .groomer-specialties {
    color: #495057;
    font-size: 12px;
    font-style: italic;
    margin-bottom: 4px;
  }
  
  .groomer-current-indicator {
  background-color: #e8d4eb; /* Very light purple */
  color: #4a2a52; /* Dark purple text */
  border: 1px solid #c19bc7; /* Light purple border */
  font-size: 11px;
  font-weight: 500;
  padding: 4px 8px;
  border-radius: 12px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.groomer-current-indicator i {
  color: #7d4a85; /* Medium purple for icon */
}
  .groomer-option-check {
    color: var(--primary);
    font-size: 20px;
    opacity: 0;
    transition: opacity 0.2s ease;
  }
  
  .groomer-option-item.groomer-selected .groomer-option-check {
    opacity: 1;
  }
  
  .groomer-current-assignment {
  background-color: #f5f0f7; /* Light purple background */
  border: 1px solid #d9c3dd; /* Light purple border */
  border-radius: 6px;
  padding: 12px 16px;
  margin-top: 15px;
}
  
.groomer-current-header {
  display: flex;
  align-items: center;
  gap: 6px;
  font-weight: 500;
  color: #4a2a52; /* Dark purple text */
  margin-bottom: 4px;
  font-size: 13px;
}
  
.groomer-current-header i {
  color: #7d4a85; /* Medium purple for icon */
}

.groomer-current-name {
  color: #4a2a52; /* Dark purple text */
  font-weight: 600;
  font-size: 14px;
}
  
  .groomer-no-options {
    text-align: center;
    padding: 40px 20px;
    color: #6c757d;
  }
  
  .groomer-no-options i {
    font-size: 32px;
    margin-bottom: 12px;
    color: #dee2e6;
  }
  
  .groomer-no-options p {
    margin: 0 0 10px 0;
    font-size: 14px;
  }
  
  .groomer-modal-footer {
    display: flex;
    gap: 12px;
    padding: 20px 24px;
    border-top: 1px solid #e9ecef;
    justify-content: flex-end;
    background-color: #f8f9fa;
    border-radius: 0 0 10px 10px;
  }
  
  .groomer-btn {
    padding: 10px 20px;
    border-radius: 6px;
    font-weight: 500;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    cursor: pointer;
    transition: all 0.2s ease;
    border: none;
    font-size: 14px;
    min-width: 120px;
    justify-content: center;
  }
  
  .groomer-btn:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
  
  .groomer-btn-primary {
    background-color: var(--primary);
    color: #ffffff;
    box-shadow: 0 2px 4px rgba(0, 123, 255, 0.2);
  }
  
  .groomer-btn-primary:hover:not(:disabled) {
    background-color: var(--primary-dark);
  box-shadow: 0 4px 8px rgba(98, 54, 105, 0.3);
    transform: translateY(-1px);
  }
  
  .groomer-btn-secondary {
    background-color: #6c757d;
    color: #ffffff;
    box-shadow: 0 2px 4px rgba(108, 117, 125, 0.2);
  }
  
  .groomer-btn-secondary:hover {
    background-color: #545b62;
    transform: translateY(-1px);
    box-shadow: 0 4px 8px rgba(108, 117, 125, 0.3);
  }
  
  /* Responsive Design */
  @media (max-width: 576px) {
    .groomer-modal-overlay {
      padding: 10px;
    }
    
    .groomer-modal-container {
      max-height: 95vh;
    }
    
    .groomer-modal-header,
    .groomer-modal-body,
    .groomer-modal-footer {
      padding: 16px;
    }
    
    .groomer-modal-footer {
      flex-direction: column;
    }
    
    .groomer-btn {
      width: 100%;
    }
    
    .groomer-option-item {
      padding: 12px;
    }
    
    .groomer-option-avatar {
      margin-right: 12px;
    }
    
    .groomer-avatar-img,
    .groomer-avatar-placeholder {
      width: 40px;
      height: 40px;
    }
  }
  </style>