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
      <img v-else :src="imagePreview || getFullImageUrl(service.image_url)" alt="Service image" class="preview-image">
    </div>
    <input 
      type="file" 
      @change="handleFileUpload" 
      accept="image/*" 
      ref="fileInput"
      style="display: none;"
    >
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
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1200;
}

.modal-container {
  background-color: white;
  border-radius: 0.5rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  width: 90%;
  max-width: 800px;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-header {
  padding: 1.5rem;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-header h2 {
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--primary);
  margin: 0;
}

.close-btn {
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #64748b;
}

.close-btn:hover {
  color: #475569;
}

.modal-body {
  padding: 1.5rem;
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  margin-bottom: 1rem;
}

.price-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
  margin-bottom: 1rem;
}

.form-group {
  margin-bottom: 1rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: #334155;
  font-size: 0.875rem;
}

.preview-image {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  border-radius: 6px;
}

.form-group input:focus,
.form-group textarea:focus,
.form-group select:focus {
  outline: none;
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(107, 70, 193, 0.1);
}

.form-group input:hover,
.form-group textarea:hover,
.form-group select:hover {
  border-color: var(--primary);
}

.form-group textarea {
  min-height: 5rem;
}

.form-group input[type="file"] {
  padding: 0.25rem;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  margin-top: 1.5rem;
}

.cancel-btn {
  padding: 0.5rem 1rem;
  background-color: white;
  border: 1px solid #cbd5e1;
  border-radius: 0.25rem;
  color: #334155;
  cursor: pointer;
  font-weight: 500;
}

.cancel-btn:hover {
  background-color: #f8fafc;
}

.submit-btn {
  padding: 0.5rem 1rem;
  background-color: var(--primary);
  border: none;
  border-radius: 0.25rem;
  color: white;
  cursor: pointer;
  font-weight: 500;
}

.submit-btn:hover {
  background-color: var(--primary-hover);
}

.submit-btn:disabled {
  background-color: #a78bfa;
  cursor: not-allowed;
}

.image-upload-container {
  margin-top: 0.5rem;
}

.image-preview-box {
  width: 100%;
  height: 200px;
  border: 2px dashed #cbd5e1;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  background-color: #f8fafc;
  position: relative;
  overflow: hidden;
}

.image-preview-box:hover {
  border-color: var(--primary, #6b46c1);
  background-color: #f1f5f9;
}

.upload-placeholder {
  text-align: center;
  color: #64748b;
}

.upload-icon {
  margin-bottom: 0.5rem;
  color: #9ca3af;
}

.upload-placeholder p {
  margin: 0;
  font-size: 0.875rem;
  font-weight: 500;
}

.form-group input,
.form-group textarea,
.form-group select {
  width: 100%;
  padding: 0.5rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.25rem;
  font-size: 0.875rem;
  transition: border-color 0.3s ease, box-shadow 0.3s ease;
}
.required-asterisk {
  color: #dc3545;
  font-weight: bold;
  margin-left: 0.25rem;
}

.error-text {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #dc3545;
  font-size: 0.875rem;
  margin-top: 0.5rem;
  font-weight: 500;
}
</style>