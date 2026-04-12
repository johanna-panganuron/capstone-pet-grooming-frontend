<template>
  <div v-if="show" class="modal-overlay" @click="closeModal">
    <div class="modal-content" @click.stop>
      <div class="modal-header">
        <h2>Add Pet</h2>
        <button @click="closeModal" class="close-btn">
          <i class="fas fa-times"></i>
        </button>
      </div>

      <form @submit.prevent="submitForm" class="modal-body">
        <!-- Pet Owner Search -->
        <div class="form-group">
          <label for="ownerSearch">Pet Owner Name</label>
          <div class="search-container">
            <input 
              type="text" 
              id="ownerSearch"
              v-model="ownerSearchQuery"
              @input="searchOwners"
              placeholder="Search the Pet Owner Name..."
              class="form-input"
              required
            >
            <i class="fas fa-search search-icon"></i>
          </div>
          
          <!-- Owner Search Results -->
          <div v-if="ownerSearchResults.length > 0 && !selectedOwner" class="search-results">
            <div 
              v-for="owner in ownerSearchResults" 
              :key="owner.id"
              @click="selectOwner(owner)"
              class="search-result-item"
            >
              <div class="owner-info">
                <strong>{{ owner.name }}</strong>
                <span class="owner-email">{{ owner.email }}</span>
              </div>
              <div class="owner-contact">{{ owner.contact_number || 'No contact' }}</div>
            </div>
          </div>
          
          <!-- No results message -->
          <div v-if="ownerSearchQuery && ownerSearchResults.length === 0 && !searchingOwners && !selectedOwner" class="no-results">
            No pet owners found matching "{{ ownerSearchQuery }}"
          </div>
          
          <!-- Loading message -->
          <div v-if="searchingOwners" class="searching">
            <i class="fas fa-spinner fa-spin"></i> Searching...
          </div>

          <!-- Selected Owner Display -->
          <div v-if="selectedOwner" class="selected-owner">
            <div class="selected-owner-info">
              <i class="fas fa-check-circle"></i>
              <div class="owner-details">
                <strong>{{ selectedOwner.name }}</strong>
                <span>{{ selectedOwner.email }}</span>
              </div>
            </div>
            <button type="button" @click="clearSelectedOwner" class="clear-selection">
              <i class="fas fa-times"></i>
            </button>
          </div>
        </div>

        <!-- Pet Name and Type Row -->
        <div class="form-row">
          <div class="form-group">
            <label for="petName">Pet Name</label>
            <input 
              type="text" 
              id="petName"
              v-model="formData.name" 
              required 
              placeholder="Kuma"
              class="form-input"
            >
          </div>

          <div class="form-group">
            <label for="petType">Pet Type</label>
            <select v-model="formData.type" id="petType" required class="form-select">
              <option value="Dog">Dog</option>
              <option value="Cat">Cat</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>

        <!-- Breed and Gender Row -->
        <div class="form-row">
          <div class="form-group">
            <label for="petBreed">Breed</label>
            <input 
              type="text" 
              id="petBreed"
              v-model="formData.breed" 
              placeholder="Pomeranian"
              class="form-input"
            >
          </div>

          <div class="form-group">
            <label for="petGender">Gender</label>
            <div class="gender-options">
              <label class="radio-option">
                <input type="radio" v-model="formData.gender" value="Male" required>
                <span class="radio-custom"></span>
                Male
              </label>
              <label class="radio-option">
                <input type="radio" v-model="formData.gender" value="Female" required>
                <span class="radio-custom"></span>
                Female
              </label>
            </div>
          </div>
        </div>

        <!-- Date of Birth and Age Row -->
        <div class="form-row">
          <div class="form-group">
            <label for="birthDate">Date of Birth</label>
            <input 
              type="date" 
              id="birthDate"
              v-model="formData.birth_date" 
              :max="maxDate"
              class="form-input"
              @change="calculateAge"
            >
          </div>

          <div class="form-group">
            <label for="petAge">Age</label>
            <input 
              type="text" 
              id="petAge"
              v-model="calculatedAge" 
              placeholder="8"
              class="form-input"
              readonly
            >
          </div>
        </div>

        <!-- Weight and Size Row -->
        <div class="form-row">
          <div class="form-group">
            <label for="petWeight">Weight (kg)</label>
            <input 
              type="number" 
              id="petWeight"
              v-model="formData.weight" 
              step="0.1"
              min="0"
              placeholder="20"
              class="form-input"
              @input="calculateSize"
            >
          </div>

          <div class="form-group">
            <label for="petSize">Size</label>
            <input 
              type="text" 
              id="petSize"
              v-model="calculatedSize" 
              placeholder="Small"
              class="form-input"
              readonly
            >
          </div>
        </div>

        <!-- Pet Photo -->
        <div class="form-group">
          <label>Pet Photo</label>
          <div class="photo-upload-container">
            <div class="photo-preview" @click="triggerFileInput">
              <img v-if="photoPreview" :src="photoPreview" alt="Pet preview" class="preview-image">
              <div v-else class="photo-placeholder">
                <i class="fas fa-camera"></i>
                <span>choose a pet picture</span>
              </div>
            </div>
            <input 
              ref="fileInput" 
              type="file" 
              accept="image/*" 
              @change="handlePhotoUpload" 
              class="hidden-file-input"
            >
          </div>
        </div>

        <div class="modal-footer">
          <button type="button" @click="closeModal" class="cancel-btn" :disabled="submitting">
            Close
          </button>
          <button type="submit" class="submit-btn" :disabled="submitting || !selectedOwner">
            <i v-if="submitting" class="fas fa-spinner fa-spin"></i>
            {{ submitting ? 'Adding Pet...' : 'Add Pet' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script>
import axios from 'axios';
import Swal from 'sweetalert2';

export default {
  name: 'AddPetModal',
  props: {
    show: {
      type: Boolean,
      default: false
    }
  },
  emits: ['close', 'success', 'error'],
  data() {
    return {
      formData: {
        name: '',
        type: 'Dog', 
        breed: '',
        gender: '',
        birth_date: '',
        weight: '',
        size: '',
        user_id: null
      },
      calculatedAge: '',
      calculatedSize: '',
      selectedPhoto: null,
      photoPreview: null,
      ownerSearchQuery: '',
      ownerSearchResults: [],
      selectedOwner: null,
      searchingOwners: false,
      submitting: false,
      searchTimeout: null
    };
  },
  computed: {
    maxDate() {
      return new Date().toISOString().split('T')[0];
    }
  },
  watch: {
    show(newVal) {
      if (newVal) {
        document.body.style.overflow = 'hidden';
      } else {
        document.body.style.overflow = 'auto';
        this.resetForm();
      }
    }
  },
  methods: {
    closeModal() {
      this.$emit('close');
    },

showSuccessToast(message) {
  Swal.fire({
    toast: true,
    position: 'top-end',
    title: message,
    showConfirmButton: false,
    timer: 3000,
    timerProgressBar: true,
    target: document.body, 
    customClass: {
      container: 'custom-toast-container',
      popup: 'custom-toast-popup'
    },
    didOpen: (toast) => {
      // Style the toast
      toast.style.background = '#28a745';
      toast.style.color = '#fff';
      toast.style.zIndex = '9999';
      
      const container = toast.closest('.swal2-container');
      if (container) {
        container.style.zIndex = '9999';
      }
    },
    didClose: () => {
      // Optional: cleanup if needed
    }
  });
},

    resetForm() {
      this.formData = {
        name: '',
        type: 'Dog',
        breed: '',
        gender: '',
        birth_date: '',
        weight: '',
        size: '',
        user_id: null
      };
      this.calculatedAge = '';
      this.calculatedSize = '';
      this.selectedPhoto = null;
      this.photoPreview = null;
      this.ownerSearchQuery = '';
      this.ownerSearchResults = [];
      this.selectedOwner = null;
      this.searchingOwners = false;
      this.submitting = false;
      
      if (this.$refs.fileInput) {
        this.$refs.fileInput.value = '';
      }
    },

    triggerFileInput() {
      this.$refs.fileInput.click();
    },

    handlePhotoUpload(event) {
      const file = event.target.files[0];
      if (file) {
        // Check file size (5MB limit)
        if (file.size > 5 * 1024 * 1024) {
          this.$emit('error', { message: 'Photo size must be less than 5MB' });
          return;
        }

        // Check file type
        if (!file.type.startsWith('image/')) {
          this.$emit('error', { message: 'Please select a valid image file' });
          return;
        }

        this.selectedPhoto = file;
        
        // Create preview
        const reader = new FileReader();
        reader.onload = (e) => {
          this.photoPreview = e.target.result;
        };
        reader.readAsDataURL(file);
      }
    },

    calculateAge() {
      if (!this.formData.birth_date) {
        this.calculatedAge = '';
        return;
      }

      const birthDate = new Date(this.formData.birth_date);
      const today = new Date();
      
      let years = today.getFullYear() - birthDate.getFullYear();
      let months = today.getMonth() - birthDate.getMonth();
      
      if (months < 0) {
        years--;
        months += 12;
      }
      
      if (years >= 1) {
        this.calculatedAge = `${years} ${years === 1 ? 'year' : 'years'}`;
        if (months > 0) {
          this.calculatedAge += `, ${months} ${months === 1 ? 'month' : 'months'}`;
        }
      } else if (months >= 1) {
        this.calculatedAge = `${months} ${months === 1 ? 'month' : 'months'}`;
      } else {
        const days = Math.floor((today - birthDate) / (1000 * 60 * 60 * 24));
        this.calculatedAge = `${days} ${days === 1 ? 'day' : 'days'}`;
      }
    },

    calculateSize() {
      const weight = parseFloat(this.formData.weight);
      if (!weight || isNaN(weight)) {
        this.calculatedSize = '';
        this.formData.size = '';
        return;
      }

      let size = '';
      if (weight < 2) {
        size = 'XS';
      } else if (weight >= 2 && weight < 10) {
        size = 'Small';
      } else if (weight >= 10 && weight < 25) {
        size = 'Medium';
      } else if (weight >= 25 && weight < 45) {
        size = 'Large';
      } else if (weight >= 45 && weight < 70) {
        size = 'XL';
      } else {
        size = 'XXL';
      }

      this.calculatedSize = size;
      this.formData.size = size;
    },

    searchOwners() {
      // Clear previous timeout
      if (this.searchTimeout) {
        clearTimeout(this.searchTimeout);
      }

      // Clear results if query is too short
      if (this.ownerSearchQuery.length < 2) {
        this.ownerSearchResults = [];
        return;
      }

      // Don't search if owner is already selected and query matches
      if (this.selectedOwner && this.ownerSearchQuery === this.selectedOwner.name) {
        return;
      }

      // Clear selected owner if query doesn't match
      if (this.selectedOwner && this.ownerSearchQuery !== this.selectedOwner.name) {
        this.selectedOwner = null;
        this.formData.user_id = null;
      }

      // Debounce search
      this.searchTimeout = setTimeout(async () => {
        try {
          this.searchingOwners = true;
          const token = localStorage.getItem('authToken');
          
          const response = await axios.get(`http://localhost:3000/api/owner/pet-records/search-pet-owners`, {
            params: { q: this.ownerSearchQuery },
            headers: { Authorization: `Bearer ${token}` }
          });

          this.ownerSearchResults = response.data.owners || [];
        } catch (error) {
          console.error('Owner search error:', error);
          this.ownerSearchResults = [];
        } finally {
          this.searchingOwners = false;
        }
      }, 300);
    },

    selectOwner(owner) {
      this.selectedOwner = owner;
      this.formData.user_id = owner.id;
      this.ownerSearchQuery = owner.name;
      this.ownerSearchResults = [];
    },

    clearSelectedOwner() {
      this.selectedOwner = null;
      this.formData.user_id = null;
      this.ownerSearchQuery = '';
      this.ownerSearchResults = [];
    },

    async submitForm() {
      try {
        this.submitting = true;

        // Validate required fields
        if (!this.formData.name || !this.formData.type || !this.formData.gender || !this.selectedOwner) {
          this.$emit('error', { message: 'Please fill in all required fields and select an owner' });
          return;
        }

        // Create FormData for file upload
        const formData = new FormData();
        formData.append('name', this.formData.name);
        formData.append('type', this.formData.type);
        formData.append('gender', this.formData.gender);
        formData.append('user_id', this.formData.user_id);

        // Optional fields
        if (this.formData.breed) formData.append('breed', this.formData.breed);
        if (this.formData.birth_date) formData.append('birth_date', this.formData.birth_date);
        if (this.formData.weight) formData.append('weight', this.formData.weight);
        if (this.formData.size) formData.append('size', this.formData.size);
        if (this.selectedPhoto) formData.append('photo', this.selectedPhoto);

        const token = localStorage.getItem('authToken');
        
        const response = await axios.post('http://localhost:3000/api/owner/pet-records/pets', formData, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
        });

        if (response.data.success) {
          // Show success toast instead of emitting success event
          this.showSuccessToast(response.data.message || 'Pet added successfully!');
          
          // Still emit success for parent component to refresh data
          this.$emit('success', { 
            message: response.data.message || 'Pet added successfully!',
            pet: response.data.pet 
          });
          
          this.closeModal();
        } else {
          this.$emit('error', { message: response.data.message || 'Failed to add pet' });
        }

      } catch (error) {
        console.error('Submit pet error:', error);
        const errorMessage = error.response?.data?.message || 'Failed to add pet. Please try again.';
        this.$emit('error', { message: errorMessage });
      } finally {
        this.submitting = false;
      }
    }
  }
};
</script>

<style scoped>
@import "@/assets/css/owner/components/pet-add.css";
</style>