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
              <img :src="currentGroomerPhoto" :alt="booking?.groomer_name" @error="handleImageError" />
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
            <div v-for="groomer in availableGroomers" :key="groomer.id" class="groomer-card"
              :class="{ 'selected': selectedGroomerId === groomer.id }" @click="selectGroomer(groomer.id)">
              <div class="groomer-avatar">
                <img :src="getGroomerPhoto(groomer)" :alt="groomer.name" @error="handleImageError" />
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
          <textarea id="changeReason" v-model="changeReason"
            placeholder="Enter reason for groomer change (e.g., groomer unavailable, customer preference, etc.)" rows="3"
            maxlength="500"></textarea>
          <div class="char-count">{{ changeReason.length }}/500</div>
        </div>
      </div>

      <div class="modal-footer">
        <button @click="closeModal" class="btn-secondary">
          <i class="fas fa-times"></i>
          Cancel
        </button>
        <button @click="confirmChange" :disabled="!selectedGroomerId || submitting" class="btn-primary">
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
@import "@/assets/css/owner/components/walk-in-change-groomer.css";
</style>