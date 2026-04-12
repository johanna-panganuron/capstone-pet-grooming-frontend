<template>
  <div v-if="show" class="modal-overlay" @click.self="$emit('close')">
    <div class="modal-container">
      <div class="modal-header">
        <h3>
          <i class="fas fa-camera"></i>
          Upload Grooming Photos
        </h3>
        <p class="modal-subtitle">
          {{ booking.pet_name }} - Queue #{{ booking.queue_number }} - Owner: {{ booking.owner_name }}
        </p>
        <button @click="$emit('close')" class="close-btn">
          <i class="fas fa-times"></i>
        </button>
      </div>

      <div class="modal-body">
        <!-- Photo Sections Side by Side -->
        <div class="photos-container">
          <!-- Before Grooming Section -->
          <div class="photo-section">
            <h4><i class="fas fa-clock"></i> Before Grooming</h4>
            <div class="photo-upload-area">
              <div v-if="!beforePhoto" class="upload-placeholder" @click="triggerFileInput('before')" @dragover.prevent
                @drop.prevent="handleDrop($event, 'before')">
                <i class="fas fa-cloud-upload-alt"></i>
                <p>Click to upload or drag & drop</p>
                <small>Supports: JPG, JPEG, PNG (Max 5MB)</small>
              </div>
              <div v-else class="photo-preview">
                <img :src="beforePhoto.preview" alt="Before grooming" />
                <div class="photo-overlay">
                  <button @click="removePhoto('before')" class="remove-btn">
                    <i class="fas fa-trash"></i>
                  </button>
                  <button @click="triggerFileInput('before')" class="replace-btn">
                    <i class="fas fa-edit"></i>
                  </button>
                </div>
              </div>
            </div>
            <input ref="beforeFileInput" type="file" accept="image/*" @change="handleFileSelect($event, 'before')"
              style="display: none" />
          </div>

          <!-- After Grooming Section -->
          <div class="photo-section">
            <h4><i class="fas fa-check-circle"></i> After Grooming</h4>
            <div class="photo-upload-area">
              <div v-if="!afterPhoto" class="upload-placeholder" @click="triggerFileInput('after')" @dragover.prevent
                @drop.prevent="handleDrop($event, 'after')">
                <i class="fas fa-cloud-upload-alt"></i>
                <p>Click to upload or drag & drop</p>
                <small>Supports: JPG, JPEG, PNG (Max 5MB)</small>
              </div>
              <div v-else class="photo-preview">
                <img :src="afterPhoto.preview" alt="After grooming" />
                <div class="photo-overlay">
                  <button @click="removePhoto('after')" class="remove-btn">
                    <i class="fas fa-trash"></i>
                  </button>
                  <button @click="triggerFileInput('after')" class="replace-btn">
                    <i class="fas fa-edit"></i>
                  </button>
                </div>
              </div>
            </div>
            <input ref="afterFileInput" type="file" accept="image/*" @change="handleFileSelect($event, 'after')"
              style="display: none" />
          </div>
        </div>

        <!-- Upload Progress -->
        <div v-if="uploadProgress > 0 && uploadProgress < 100" class="upload-progress">
          <div class="progress-bar">
            <div class="progress-fill" :style="{ width: uploadProgress + '%' }"></div>
          </div>
          <p>Uploading... {{ uploadProgress }}%</p>
        </div>

        <!-- Error Message -->
        <div v-if="errorMessage" class="error-message">
          <i class="fas fa-exclamation-triangle"></i>
          {{ errorMessage }}
        </div>

        <!-- Groomer Info -->
        <div class="groomer-info">
          <i class="fas fa-user"></i>
          <span>Groomed by: {{ booking.groomer_name }}</span>
        </div>
      </div>

      <div class="modal-footer">
        <button @click="$emit('close')" class="cancel-btn" :disabled="isUploading">
          Cancel
        </button>
        <button @click="uploadPhotos" class="upload-btn" :disabled="!canUpload || isUploading">
          <i class="fas fa-upload"></i>
          {{ isUploading ? 'Uploading...' : 'Upload Photos' }}
        </button>
      </div>
    </div>
  </div>
</template>
  
<script>
import axios from 'axios';
import Swal from 'sweetalert2';

export default {
  name: 'StaffWalkInUploadPhoto',
  props: {
    show: {
      type: Boolean,
      default: false
    },
    booking: {
      type: Object,
      required: true
    }
  },
  emits: ['close', 'photos-uploaded'],
  data() {
    return {
      beforePhoto: null,
      afterPhoto: null,
      uploadProgress: 0,
      isUploading: false,
      errorMessage: ''
    };
  },
  computed: {
    canUpload() {
      return this.beforePhoto || this.afterPhoto;
    }
  },
  methods: {
    triggerFileInput(type) {
      if (type === 'before') {
        this.$refs.beforeFileInput.click();
      } else {
        this.$refs.afterFileInput.click();
      }
    },

    handleFileSelect(event, type) {
      const file = event.target.files[0];
      if (file) {
        this.validateAndSetFile(file, type);
      }
    },

    handleDrop(event, type) {
      event.preventDefault();
      const files = event.dataTransfer.files;
      if (files.length > 0) {
        this.validateAndSetFile(files[0], type);
      }
    },

    validateAndSetFile(file, type) {
      this.errorMessage = '';

      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
      if (!allowedTypes.includes(file.type)) {
        this.errorMessage = 'Please select a valid image file (JPG, JPEG, PNG)';
        return;
      }

      // Validate file size (5MB max)
      const maxSize = 5 * 1024 * 1024; // 5MB in bytes
      if (file.size > maxSize) {
        this.errorMessage = 'File size must be less than 5MB';
        return;
      }

      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        const photoData = {
          file: file,
          preview: e.target.result,
          name: file.name,
          size: file.size
        };

        if (type === 'before') {
          this.beforePhoto = photoData;
        } else {
          this.afterPhoto = photoData;
        }
      };
      reader.readAsDataURL(file);
    },

    removePhoto(type) {
      if (type === 'before') {
        this.beforePhoto = null;
        this.$refs.beforeFileInput.value = '';
      } else {
        this.afterPhoto = null;
        this.$refs.afterFileInput.value = '';
      }
    },

    async uploadPhotos() {
      if (!this.canUpload) return;

      this.isUploading = true;
      this.uploadProgress = 0;
      this.errorMessage = '';

      try {
        const formData = new FormData();
        formData.append('booking_id', this.booking.id);

        if (this.beforePhoto) {
          formData.append('before_photo', this.beforePhoto.file);
        }

        if (this.afterPhoto) {
          formData.append('after_photo', this.afterPhoto.file);
        }

        const token = localStorage.getItem('authToken');

        const response = await axios.post(
          `http://localhost:3000/api/staff/walk-in/bookings/${this.booking.id}/upload-photos`,
          formData,
          {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'multipart/form-data'
            },
            onUploadProgress: (progressEvent) => {
              this.uploadProgress = Math.round(
                (progressEvent.loaded * 100) / progressEvent.total
              );
            }
          }
        );

        if (response.data.success) {
          this.uploadProgress = 100;

          // Show success message
          await Swal.fire({
            icon: 'success',
            title: 'Photos Uploaded Successfully!',
            html: `
                <div style="text-align: left;">
                  <p><strong>Booking:</strong> #${this.booking.id}</p>
                  <p><strong>Pet:</strong> ${this.booking.pet_name}</p>
                  <p><strong>Owner:</strong> ${this.booking.owner_name}</p>
                  <p>The grooming photos have been uploaded and are now available for the customer to view.</p>
                </div>
              `,
            timer: 3000,
            showConfirmButton: true
          });

          // Emit success event
          this.$emit('photos-uploaded', response.data.data);

          // Reset and close
          this.resetForm();
          this.$emit('close');
        }
      } catch (error) {
        console.error('Error uploading photos:', error);
        this.errorMessage = error.response?.data?.message || 'Failed to upload photos';
        this.uploadProgress = 0;
      } finally {
        this.isUploading = false;
      }
    },

    resetForm() {
      this.beforePhoto = null;
      this.afterPhoto = null;
      this.uploadProgress = 0;
      this.errorMessage = '';
      if (this.$refs.beforeFileInput) this.$refs.beforeFileInput.value = '';
      if (this.$refs.afterFileInput) this.$refs.afterFileInput.value = '';
    }
  },

  watch: {
    show(newVal) {
      if (newVal) {
        this.resetForm();
      }
    }
  }
};
</script>
  
<style scoped>
@import "@/assets/css/staff/components/walk-in-upload-photo.css";
</style>