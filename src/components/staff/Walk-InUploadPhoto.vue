<!-- src/components/staff/Walk-InUploadPhoto.vue -->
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
                <div 
                  v-if="!beforePhoto" 
                  class="upload-placeholder"
                  @click="triggerFileInput('before')"
                  @dragover.prevent
                  @drop.prevent="handleDrop($event, 'before')"
                >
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
              <input 
                ref="beforeFileInput"
                type="file" 
                accept="image/*" 
                @change="handleFileSelect($event, 'before')"
                style="display: none"
              />
            </div>
    
            <!-- After Grooming Section -->
            <div class="photo-section">
              <h4><i class="fas fa-check-circle"></i> After Grooming</h4>
              <div class="photo-upload-area">
                <div 
                  v-if="!afterPhoto" 
                  class="upload-placeholder"
                  @click="triggerFileInput('after')"
                  @dragover.prevent
                  @drop.prevent="handleDrop($event, 'after')"
                >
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
              <input 
                ref="afterFileInput"
                type="file" 
                accept="image/*" 
                @change="handleFileSelect($event, 'after')"
                style="display: none"
              />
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
          <button 
            @click="uploadPhotos" 
            class="upload-btn"
            :disabled="!canUpload || isUploading"
          >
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
    background: white;
    border-radius: 12px;
    width: 90%;
    max-width: 900px;
    max-height: 90vh;
    overflow-y: auto;
    box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
  }
  
  .modal-header {
    padding: 1.5rem;
    border-bottom: 1px solid #e5e7eb;
    position: relative;
    background: #f8fafc;
  }
  
  .modal-header h3 {
    margin: 0;
    font-size: 1.5rem;
    font-weight: 600;
    color: #623669;
  }
  
  .modal-header h3 i {
    color: #623669;
    margin-right: 0.5rem;
  }
  
  .modal-subtitle {
    margin: 0.5rem 0 0 0;
    color: #6b7280;
    font-size: 0.9rem;
  }
  
  .close-btn {
    position: absolute;
    top: 1rem;
    right: 1rem;
    background: none;
    border: none;
    font-size: 1.5rem;
    color: #9ca3af;
    cursor: pointer;
    padding: 0.5rem;
    border-radius: 6px;
    transition: all 0.2s;
  }
  
  .close-btn:hover {
    background-color: #f3f4f6;
    color: #374151;
  }
  
  .modal-body {
    padding: 1.5rem;
  }
  
  .photos-container {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 2rem;
  }
  
  .photo-section {
    margin-bottom: 0;
  }
  
  .photo-section h4 {
    margin: 0 0 1rem 0;
    font-size: 1.1rem;
    font-weight: 600;
    color: #623669;
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
  
  .photo-section h4 i {
    color: #623669;
  }
  
  .photo-upload-area {
    position: relative;
    border-radius: 8px;
    overflow: hidden;
    height: 400px;
  }
  
  .upload-placeholder {
    border: 2px dashed #d1d5db;
    border-radius: 8px;
    padding: 3rem 2rem;
    text-align: center;
    cursor: pointer;
    transition: all 0.3s ease;
    background-color: #f9fafb;
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
  }
  
  .upload-placeholder:hover {
    border-color: #623669;
    background-color: #f4f1f5;
  }
  
  .upload-placeholder i {
    font-size: 3rem;
    color: #9ca3af;
    margin-bottom: 1rem;
    display: block;
  }
  
  .upload-placeholder p {
    margin: 0 0 0.5rem 0;
    font-weight: 500;
    color: #374151;
  }
  
  .upload-placeholder small {
    color: #6b7280;
  }
  
  .photo-preview {
    position: relative;
    border-radius: 8px;
    overflow: hidden;
    background: #f3f4f6;
    height: 100%;
  }
  
  .photo-preview img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
  
  .photo-overlay {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 1rem;
    opacity: 0;
    transition: opacity 0.3s ease;
  }
  
  .photo-preview:hover .photo-overlay {
    opacity: 1;
  }
  
  .remove-btn,
  .replace-btn {
    background: rgba(255, 255, 255, 0.9);
    border: none;
    border-radius: 50%;
    width: 40px;
    height: 40px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.2s;
  }
  
  .remove-btn {
    color: #dc2626;
  }
  
  .remove-btn:hover {
    background: #dc2626;
    color: white;
  }
  
  .replace-btn {
    color: #623669;
  }
  
  .replace-btn:hover {
    background: #623669;
    color: white;
  }
  
  .upload-progress {
    margin-top: 2rem;
    padding: 1rem;
    background: #f0f9ff;
    border-radius: 8px;
    border: 1px solid #bfdbfe;
  }
  
  .progress-bar {
    width: 100%;
    height: 8px;
    background: #e5e7eb;
    border-radius: 4px;
    overflow: hidden;
    margin-bottom: 0.5rem;
  }
  
  .progress-fill {
    height: 100%;
    background: #623669;
    transition: width 0.3s ease;
  }
  
  .upload-progress p {
    margin: 0;
    text-align: center;
    font-weight: 500;
    color: #1e40af;
  }
  
  .error-message {
    margin-top: 2rem;
    padding: 1rem;
    background: #fef2f2;
    border: 1px solid #fecaca;
    border-radius: 8px;
    color: #dc2626;
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
  
  .groomer-info {
    margin-top: 2rem;
    padding: 1rem;
    background: #f4f1f5;
    border-radius: 8px;
    color: #623669;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-weight: 500;
  }
  
  .modal-footer {
    padding: 1.5rem;
    border-top: 1px solid #e5e7eb;
    display: flex;
    justify-content: flex-end;
    gap: 1rem;
    background: #f9fafb;
    border-radius: 0 0 12px 12px;
  }
  
  .cancel-btn,
  .upload-btn {
    padding: 0.75rem 1.5rem;
    border-radius: 8px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s;
    border: none;
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
  
  .cancel-btn {
    background: #f3f4f6;
    color: #374151;
  }
  
  .cancel-btn:hover:not(:disabled) {
    background: #e5e7eb;
  }
  
  .upload-btn {
    background: #623669;
    color: white;
  }
  
  .upload-btn:hover:not(:disabled) {
    background: #4a2752;
  }
  
  .upload-btn:disabled,
  .cancel-btn:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
  
  /* Responsive Design */
  @media (max-width: 768px) {
    .modal-container {
      width: 95%;
      margin: 1rem;
      max-width: none;
    }
    
    .photos-container {
      grid-template-columns: 1fr;
      gap: 1.5rem;
    }
    
    .photo-upload-area {
      height: 300px;
    }
    
    .modal-header,
    .modal-body,
    .modal-footer {
      padding: 1rem;
    }
    
    .upload-placeholder {
      padding: 2rem 1rem;
    }
    
    .modal-footer {
      flex-direction: column;
    }
    
    .cancel-btn,
    .upload-btn {
      justify-content: center;
    }
  }
  </style>