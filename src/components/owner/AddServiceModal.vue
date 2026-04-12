<template>
  <div class="modal-overlay">
    <div class="modal-container">
      <div class="modal-header">
        <h2>{{ editingService ? 'Edit' : 'Add New' }} Grooming Service</h2>
        <button class="close-btn" @click="closeModal">
          <i class="fas fa-times"></i>
        </button>
      </div>

      <div class="modal-body">
        <form @submit.prevent="submitForm">
          <div class="form-grid">
            <div class="form-group">
              <label>Service Name</label>
              <input v-model="service.name" type="text" required>
            </div>

            <div class="form-group">
              <label>Category</label>
              <input v-model="service.category" type="text" required>
            </div>
          </div>

          <div class="form-group">
            <label>Description</label>
            <textarea v-model="service.description" rows="3" required></textarea>
          </div>

          <div class="price-grid">
            <div class="form-group" v-for="size in ['xs', 'small', 'medium', 'large', 'xl', 'xxl']" :key="size">
              <label>Price ({{ size.toUpperCase() }})</label>
              <input v-model.number="service[`price_${size}`]" type="number" step="0.01" min="0" required>
            </div>
          </div>

          <div class="form-grid">
            <div class="form-group">
              <label>Time Description</label>
              <input v-model="service.time_description" type="text" required>
            </div>

            <div class="form-group">
              <label>Status</label>
              <select v-model="service.status">
                <option value="available">Available</option>
                <option value="unavailable">Unavailable</option>
              </select>
            </div>
          </div>

          <div class="form-group">
            <label>Service Image <span class="required-asterisk">*</span></label>
            <div class="image-upload-container">
              <div class="image-preview-box" @click="triggerFileInput">
                <div v-if="!service.image_url && !imagePreview" class="upload-placeholder">
                  <div class="upload-icon">
                    <i class="fas fa-camera fa-2x"></i>
                  </div>
                  <p>Choose a grooming service picture</p>
                </div>
                <img v-else :src="imagePreview || getFullImageUrl(service.image_url)" alt="Service image"
                  class="preview-image">
              </div>
              <input type="file" @change="handleFileUpload" accept="image/*" ref="fileInput" style="display: none;">
            </div>
            <span v-if="imageError" class="error-text">
              <i class="fas fa-exclamation-circle"></i> {{ imageError }}
            </span>

          </div>

          <div class="form-actions">
            <button type="button" class="cancel-btn" @click="closeModal">
              Cancel
            </button>
            <button type="submit" class="submit-btn" :disabled="isSubmitting">
              {{ isSubmitting ? 'Saving...' : 'Save Service' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios';
import Swal from 'sweetalert2';

export default {
  props: {
    editingService: {
      type: Object,
      default: null
    }
  },
  // Update data() method
  data() {
    return {
      service: {
        name: '',
        description: '',
        price_xs: '',
        price_small: '',
        price_medium: '',
        price_large: '',
        price_xl: '',
        price_xxl: '',
        time_description: '',
        category: '',
        status: 'available',
        image_url: ''
      },
      imageFile: null,
      imagePreview: null,
      isSubmitting: false,
      imageError: ''  // Add this
    };
  },
  created() {
    if (this.editingService) {
      this.service = { ...this.editingService };
    }
  },
  methods: {
    getFullImageUrl(imagePath) {
      if (!imagePath) return '/default-service.jpg';
      if (imagePath.startsWith('http')) return imagePath;
      // Add cache busting to prevent cached images
      return `http://localhost:3000${imagePath}?t=${Date.now()}`;
    },

    closeModal() {
      this.$emit('close');
    },

    triggerFileInput() {
      this.$refs.fileInput.click();
    },

    // Update handleFileUpload() method
    handleFileUpload(event) {
      this.imageFile = event.target.files[0];
      this.imageError = ''; // Clear error when file is selected

      if (this.imageFile) {
        const reader = new FileReader();
        reader.onload = (e) => {
          this.imagePreview = e.target.result;
        };
        reader.readAsDataURL(this.imageFile);
      }
    },

    showSuccessToast(message) {
      Swal.fire({
        toast: true,
        position: 'top-end',
        title: message,
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
        didOpen: (toast) => {
          toast.style.background = '#28a745'
          toast.style.color = '#fff'
        },
      });
    },

    showErrorToast(message) {
      Swal.fire({
        toast: true,
        position: 'top-end',
        title: message,
        showConfirmButton: false,
        timer: 4000,
        timerProgressBar: true,
        didOpen: (toast) => {
          toast.style.background = '#dc3545'
          toast.style.color = '#fff'
        },
      });
    },

    // Update submitForm() method
    async submitForm() {
      // Clear previous error
      this.imageError = '';

      // Validate image
      if (!this.imageFile && !this.editingService?.image_url) {
        this.imageError = 'Service image is need';
        Swal.fire({
          icon: 'error',
          title: 'Validation Error',
          text: 'Please upload a service image',
          confirmButtonColor: 'var(--primary)'
        });
        return;
      }

      this.isSubmitting = true;

      try {
        const token = localStorage.getItem('authToken');
        if (!token) throw new Error('No authentication token found');

        const formData = new FormData();

        // Append all service data
        Object.keys(this.service).forEach(key => {
          if (key !== 'image_url') {
            formData.append(key, this.service[key]);
          }
        });

        if (this.imageFile) {
          formData.append('image', this.imageFile);
        } else if (this.editingService?.image_url) {
          formData.append('image_url', this.service.image_url);
        }

        const config = {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
        };

        let response;
        if (this.editingService) {
          response = await axios.put(
            `http://localhost:3000/api/owner/services/${this.editingService.id}`,
            formData,
            config
          );
          this.$emit('service-updated', response.data);
          this.showSuccessToast('Service updated successfully!');
        } else {
          response = await axios.post(
            'http://localhost:3000/api/owner/services',
            formData,
            config
          );
          this.$emit('service-created', response.data);
          this.showSuccessToast('Service created successfully!');
        }

        this.$refs.fileInput.value = '';

      } catch (error) {
        console.error('Error saving service:', error);
        let errorMessage = error.response?.data?.message || error.message;

        if (error.response?.data?.errors) {
          errorMessage = Object.values(error.response.data.errors).join(', ');
        }

        this.showErrorToast(`Error: ${errorMessage}`);

        if (error.response?.status === 401) {
          this.$router.push('/login');
        }
      } finally {
        this.isSubmitting = false;
      }
    }
  }
};
</script>

<style scoped>
@import "@/assets/css/owner/components/grooming-service-add.css";
</style>