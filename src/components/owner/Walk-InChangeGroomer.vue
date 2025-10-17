<!-- src/components/owner/ChangeGroomerWalk-In.vue -->
<template>
    <div v-if="show" class="modal-overlay" @click="closeModal">
      <div class="modal-container" @click.stop>
        <div class="modal-header">
          <h3>
            <i class="fas fa-user-edit"></i>
            Change Groomer
          </h3>
          <button @click="closeModal" class="close-btn">
            <i class="fas fa-times"></i>
          </button>
        </div>
  
        <div class="modal-body">
          <!-- Current Assignment -->
          <div class="current-assignment">
            <h4>Currently Assigned To</h4>
            <div class="current-groomer-card">
              <div class="groomer-avatar current-avatar">
                <img 
                  :src="currentGroomerPhoto" 
                  :alt="booking?.groomer_name"
                  @error="handleImageError"
                />
                <div class="avatar-overlay">
                  <i class="fas fa-user"></i>
                </div>
              </div>
              <div class="groomer-info">
                <span class="groomer-name">{{ booking?.groomer_name }}</span>
                <span class="pet-info">{{ booking?.pet_name }} ({{ booking?.breed }})</span>
                <span class="assignment-label">Current Groomer</span>
              </div>
            </div>
          </div>
  
          <!-- Available Groomers -->
          <div class="groomer-selection">
            <h4>Select New Groomer</h4>
            
            <!-- Loading State -->
            <div v-if="loading" class="loading-state">
              <div class="spinner"></div>
              <span>Loading available groomers...</span>
            </div>
  
            <!-- No Other Groomers -->
            <div v-else-if="availableGroomers.length === 0" class="no-groomers">
              <i class="fas fa-info-circle"></i>
              <span>No other groomers are currently available</span>
            </div>
  
            <!-- Groomer List -->
            <div v-else class="groomers-grid">
              <div 
                v-for="groomer in availableGroomers" 
                :key="groomer.id"
                class="groomer-card"
                :class="{ 'selected': selectedGroomerId === groomer.id }"
                @click="selectGroomer(groomer.id)"
              >
                <div class="groomer-avatar">
                  <img 
                    :src="getGroomerPhoto(groomer)" 
                    :alt="groomer.name"
                    @error="handleImageError"
                  />
                </div>
                <div class="groomer-details">
                  <h5>{{ groomer.name }}</h5>
                  <!-- <span class="groomer-contact">{{ groomer.contact_number }}</span> -->
                  <div v-if="groomer.specialties" class="specialties">
                    <span v-for="specialty in groomer.specialties" :key="specialty" class="specialty-tag">
                      {{ specialty }}
                    </span>
                  </div>
                </div>
                <div v-if="selectedGroomerId === groomer.id" class="selected-indicator">
                  <i class="fas fa-check-circle"></i>
                </div>
              </div>
            </div>
          </div>
  
          <!-- Change Reason -->
          <div class="reason-section">
            <label for="changeReason">Reason for Change (Optional)</label>
            <textarea
              id="changeReason"
              v-model="changeReason"
              placeholder="Enter reason for groomer change (e.g., groomer unavailable, customer preference, etc.)"
              rows="3"
              maxlength="500"
            ></textarea>
            <div class="char-count">{{ changeReason.length }}/500</div>
          </div>
        </div>
  
        <div class="modal-footer">
          <button @click="closeModal" class="btn-secondary">
            <i class="fas fa-times"></i>
            Cancel
          </button>
          <button 
            @click="confirmChange" 
            :disabled="!selectedGroomerId || submitting"
            class="btn-primary"
          >
            <i v-if="submitting" class="fas fa-spinner fa-spin"></i>
            <i v-else class="fas fa-check"></i>
            {{ submitting ? 'Changing...' : 'Confirm Change' }}
          </button>
        </div>
      </div>
    </div>
  </template>
  
  <script>
  import axios from 'axios';
  
  export default {
    name: 'ChangeGroomerWalkIn',
    props: {
      show: {
        type: Boolean,
        required: true
      },
      booking: {
        type: Object,
        default: null
      }
    },
    data() {
      return {
        availableGroomers: [],
        selectedGroomerId: null,
        changeReason: '',
        loading: false,
        submitting: false
      };
    },
    computed: {
      currentGroomerPhoto() {
        const photoUrl = this.booking?.groomer_photo_url || 
                        this.booking?.profile_photo_url ||
                        this.booking?.photo_url;
        
        if (!photoUrl) {
          return this.getDefaultAvatar(this.booking?.groomer_name);
        }
        
        // Convert relative path to full URL
        return this.getFullImageUrl(photoUrl);
      }
    },
    watch: {
      show(newVal) {
        if (newVal) {
          this.resetModal();
          this.fetchAvailableGroomers();
          
          // Debug current booking data
          console.log('Change Groomer Modal - Booking data:', this.booking);
          console.log('Current groomer photo URL:', this.booking?.groomer_photo_url);
        }
      }
    },
    methods: {
      async fetchAvailableGroomers() {
        this.loading = true;
        try {
          const token = localStorage.getItem('authToken');
          const response = await axios.get('http://localhost:3000/api/owner/walk-in/groomers', {
            headers: { Authorization: `Bearer ${token}` }
          });
          
          // Filter out current groomer
          this.availableGroomers = (response.data.data || []).filter(
            groomer => groomer.id !== this.booking?.groomer_id
          );
          
        } catch (error) {
          console.error('Error fetching groomers:', error);
          this.$emit('error', 'Failed to load available groomers');
        } finally {
          this.loading = false;
        }
      },
  
      selectGroomer(groomerId) {
        this.selectedGroomerId = groomerId;
      },
  
      async confirmChange() {
        if (!this.selectedGroomerId) return;
  
        this.submitting = true;
        try {
          const token = localStorage.getItem('authToken');
          const selectedGroomer = this.availableGroomers.find(g => g.id === this.selectedGroomerId);
          
          await axios.patch(
            `http://localhost:3000/api/owner/walk-in/bookings/${this.booking.id}/groomer`,
            { 
              groomer_id: this.selectedGroomerId,
              change_reason: this.changeReason.trim() || null
            },
            { headers: { Authorization: `Bearer ${token}` } }
          );
  
          this.$emit('groomer-changed', {
            bookingId: this.booking.id,
            newGroomer: selectedGroomer,
            reason: this.changeReason
          });
  
          this.closeModal();
          
        } catch (error) {
          console.error('Error changing groomer:', error);
          this.$emit('error', 'Failed to change groomer');
        } finally {
          this.submitting = false;
        }
      },
  
      getGroomerPhoto(groomer) {
        const photoUrl = groomer.profile_photo_url || 
                        groomer.photo_url || 
                        groomer.image_url;
        
        console.log('Groomer photo check:', {
          groomer_id: groomer.id,
          groomer_name: groomer.name,
          profile_photo_url: groomer.profile_photo_url,
          photo_url: groomer.photo_url,
          final_url: photoUrl
        });
        
        if (photoUrl) {
          return this.getFullImageUrl(photoUrl);
        }
        return this.getDefaultAvatar(groomer.name);
      },
  
      getFullImageUrl(photoPath) {
        if (!photoPath) return null;
        
        // If it's already a full URL, return as is
        if (photoPath.startsWith('http://') || photoPath.startsWith('https://') || photoPath.startsWith('data:')) {
          return photoPath;
        }
        
        // Convert relative path to full URL
        const baseUrl = 'http://localhost:3000';
        const fullUrl = `${baseUrl}${photoPath.startsWith('/') ? '' : '/'}${photoPath}`;
        
        console.log('Converting image path:', {
          original: photoPath,
          fullUrl: fullUrl
        });
        
        return fullUrl;
      },
  
      getDefaultAvatar(name) {
        if (!name) return '/default-avatar.png';
        
        // Generate a consistent color based on name
        const colors = [
          '#6B46C1', '#7C3AED', '#8B5CF6', '#A855F7', '#C084FC',
          '#10B981', '#059669', '#047857', '#065F46',
          '#F59E0B', '#D97706', '#B45309', '#92400E',
          '#EF4444', '#DC2626', '#B91C1C', '#991B1B',
          '#3B82F6', '#2563EB', '#1D4ED8', '#1E40AF'
        ];
        
        const initials = name.split(' ')
          .map(word => word.charAt(0).toUpperCase())
          .join('')
          .substring(0, 2);
        
        const colorIndex = name.length % colors.length;
        const backgroundColor = colors[colorIndex];
        
        return `data:image/svg+xml,${encodeURIComponent(
          `<svg width="80" height="80" xmlns="http://www.w3.org/2000/svg">
            <circle cx="40" cy="40" r="40" fill="${backgroundColor}"/>
            <text x="40" y="48" font-family="Arial, sans-serif" font-size="28" font-weight="bold" 
                  text-anchor="middle" fill="white">${initials}</text>
          </svg>`
        )}`;
      },
  
      handleImageError(event) {
        // If image fails to load, replace with default avatar
        const img = event.target;
        const name = img.alt || 'Unknown';
        img.src = this.getDefaultAvatar(name);
      },
  
      resetModal() {
        this.selectedGroomerId = null;
        this.changeReason = '';
        this.availableGroomers = [];
        this.loading = false;
        this.submitting = false;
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
    background: rgba(0, 0, 0, 0.5);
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
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
    display: flex;
    flex-direction: column;
  }
  
  .modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1rem 1.2rem;
    border-bottom: 1px solid #e5e7eb;
    background: #f8fafc;
  }
  
  .modal-header h3 {
    margin: 0;
    color: var(--primary);
    font-size: 1.2rem;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
  
  .close-btn {
    background: none;
    border: none;
    font-size: 1.2rem;
    color: #6b7280;
    cursor: pointer;
    padding: 0.5rem;
    border-radius: 6px;
    transition: all 0.2s ease;
  }
  
  .close-btn:hover {
    /* background: #f3f4f6; */
    color: var(--primary);
  }
  
  .modal-body {
    flex: 1;
    overflow-y: auto;
    padding: 1.5rem;
  }
  
  .current-assignment {
    margin-bottom: 2rem;
  }
  
  .current-assignment h4 {
    margin: 0 0 1rem 0;
    color: var(--primary);
    font-size: 1rem;
    font-weight: 600;
  }
  
  .current-groomer-card {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 1rem;
    background: #f3f4f6;
    border-radius: 12px;
    border: 1px solid #e5e7eb;
  }
  
  .groomer-selection h4 {
    margin: 0 0 1rem 0;
    color: var(--primary);
    font-size: 1rem;
    font-weight: 600;
  }
  
  .loading-state {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.75rem;
    padding: 2rem;
    color: #6b7280;
  }
  
  .spinner {
    width: 20px;
    height: 20px;
    border: 2px solid #e5e7eb;
    border-top: 2px solid var(--primary);
    border-radius: 50%;
    animation: spin 1s linear infinite;
  }
  
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
  
  .no-groomers {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    padding: 2rem;
    color: #6b7280;
    background: #f9fafb;
    border-radius: 8px;
    border: 1px dashed #d1d5db;
  }
  
  .groomers-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 0.75rem;
    max-height: 300px;
    overflow-y: auto;
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    padding: 0.5rem;
  }
  
  .groomer-card {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 1rem;
    border: 2px solid #e5e7eb;
    border-radius: 12px;
    cursor: pointer;
    transition: all 0.3s ease;
    background: white;
    position: relative;
  }
  
  .groomer-card:hover {
    border-color: var(--primary);
    background: #faf9ff;
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(107, 70, 193, 0.1);
  }
  
  .groomer-card.selected {
    border-color: var(--primary);
    background: #f3f0ff;
    box-shadow: 0 0 0 3px rgba(107, 70, 193, 0.1);
  }
  
  .groomer-avatar {
    flex-shrink: 0;
    width: 60px;
    height: 60px;
    border-radius: 50%;
    overflow: hidden;
    /* border: 3px solid #e5e7eb; */
    transition: border-color 0.3s ease;
  }
  
  .groomer-card.selected .groomer-avatar {
    border-color: var(--primary);
  }
  
  .groomer-avatar img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  
  .groomer-details {
    flex: 1;
    min-width: 0;
  }
  
  .groomer-details h5 {
    margin: 0 0 0.25rem 0;
    color: var(--primary);
    font-size: 1rem;
    font-weight: 600;
  }
  
  .groomer-contact {
    color: #6b7280;
    font-size: 0.85rem;
    display: block;
    margin-bottom: 0.5rem;
  }
  
  .specialties {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem;
  }
  
  .specialty-tag {
    background: #e0e7ff;
    color: #4338ca;
    padding: 0.125rem 0.375rem;
    border-radius: 4px;
    font-size: 0.7rem;
    font-weight: 500;
  }
  
  .selected-indicator {
    position: absolute;
    top: 0.75rem;
    right: 0.75rem;
    color: var(--primary);
    font-size: 1.2rem;
  }
  
  .groomer-info {
    display: flex;
    flex-direction: column;
  }
  
  .groomer-name {
    font-weight: 600;
    color: var(--primary);
    font-size: 1rem;
  }
  .pet-info{
    color: #6b7280;
    font-size: 0.9rem;
    /* font-weight: 500; */
    font-style: italic;
    margin-top: 0.25rem;
  }
  .assignment-label {
    color: var(--primary);
    font-size: 0.75rem;
    font-weight: 500;
    margin-top: 0.25rem;
  }
  
  .reason-section {
    margin-top: 2rem;
  }
  
  .reason-section label {
    display: block;
    margin-bottom: 0.5rem;
    color: var(--primary);
    font-weight: 500;
    font-size: 0.9rem;
  }
  
  .reason-section textarea {
    width: 100%;
    padding: 0.75rem;
    border: 1px solid #d1d5db;
    border-radius: 8px;
    font-size: 0.9rem;
    resize: vertical;
    min-height: 80px;
    transition: border-color 0.3s ease, box-shadow 0.3s ease;
  }
  
  .reason-section textarea:focus {
    border-color: var(--primary);
    box-shadow: 0 0 0 3px rgba(107, 70, 193, 0.1);
    outline: none;
  }
  
  .char-count {
    text-align: right;
    color: #9ca3af;
    font-size: 0.75rem;
    margin-top: 0.25rem;
  }
  
  .modal-footer {
    display: flex;
    justify-content: flex-end;
    gap: 0.75rem;
    padding: 1rem;
    border-top: 1px solid #e5e7eb;
    background: #f8fafc;
  }
  
  .btn-secondary {
    padding: 0.75rem 1.5rem;
    border: 1px solid #d1d5db;
    background: white;
    color: #374151;
    border-radius: 8px;
    cursor: pointer;
    font-weight: 500;
    transition: all 0.3s ease;
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
  
  .btn-secondary:hover {
    background: #f9fafb;
    border-color: #9ca3af;
  }
  
  .btn-primary {
    padding: 0.75rem 1.5rem;
    background: var(--primary);
    color: white;
    border: none;
    border-radius: 8px;
    cursor: pointer;
    font-weight: 500;
    transition: all 0.3s ease;
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
  
  .btn-primary:hover:not(:disabled) {
    background: var(--primary-hover);
    transform: translateY(-1px);
  }
  
  .btn-primary:disabled {
    background: #9ca3af;
    cursor: not-allowed;
    transform: none;
  }
  
  /* Mobile Responsive */
  @media (max-width: 768px) {
    .modal-overlay {
      padding: 0.5rem;
    }
    
    .modal-container {
      max-width: 95vw;
      max-height: 95vh;
    }
    
    .modal-header {
      padding: 1rem;
    }
    
    .modal-header h3 {
      font-size: 1.1rem;
    }
    
    .modal-body {
      padding: 1rem;
    }
    
    .groomer-card {
      padding: 0.75rem;
      gap: 0.75rem;
    }
    
    .groomer-avatar {
      width: 50px;
      height: 50px;
    }
    
    .groomer-details h5 {
      font-size: 0.9rem;
    }
    
    .groomer-contact {
      font-size: 0.8rem;
    }
    
    .modal-footer {
      padding: 1rem;
      flex-direction: column;
    }
    
    .btn-secondary,
    .btn-primary {
      width: 100%;
      justify-content: center;
    }
  }
  
  @media (max-width: 480px) {
    .modal-header {
      padding: 0.75rem;
    }
    
    .modal-header h3 {
      font-size: 1rem;
    }
    
    .modal-body {
      padding: 0.75rem;
    }
    
    .current-groomer-card,
    .groomer-card {
      padding: 0.5rem;
      gap: 0.5rem;
    }
    
    .groomer-avatar {
      width: 40px;
      height: 40px;
    }
    
    .groomer-details h5 {
      font-size: 0.85rem;
    }
    
    .groomer-contact {
      font-size: 0.75rem;
    }
    
    .specialty-tag {
      font-size: 0.65rem;
      padding: 0.1rem 0.3rem;
    }
    
    .modal-footer {
      padding: 0.75rem;
    }
    
    .btn-secondary,
    .btn-primary {
      padding: 0.6rem 1rem;
      font-size: 0.85rem;
    }
  }
  </style>