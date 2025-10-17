<template>
    <div v-if="show" class="modal-overlay" @click="handleOverlayClick">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>Upload Before & After Images</h3>
          <button @click="$emit('close')" class="close-btn">
            <i class="fas fa-times"></i>
          </button>
        </div>

        <div class="modal-body">
          <div v-if="appointment" class="appointment-info">
            <p><strong>Customer:</strong> {{ appointment.owner?.name || appointment.owner_name }}</p>
            <p><strong>Pet:</strong> {{ appointment.pet?.name }}</p>
            <p><strong>Services:</strong> {{ getServicesList() }}</p>
            <p v-if="appointment.total_amount"><strong>Total Amount:</strong> ₱{{ parseFloat(appointment.total_amount || 0).toFixed(2) }}</p>
          </div>

          <form @submit.prevent="uploadImages">
            <div class="upload-section">
              <div class="upload-group">
                <label class="upload-label">Before Grooming Session Image *</label>
                <div class="upload-area" :class="{ 'has-file': beforeImage }">
                  <input
                    type="file"
                    ref="beforeInput"
                    @change="handleBeforeImageChange"
                    accept="image/*"
                    class="file-input"
                    required
                  />
                  <div class="upload-content">
                    <div v-if="!beforeImage" class="upload-placeholder">
                      <i class="fas fa-cloud-upload-alt"></i>
                      <p>Click to upload before image</p>
                      <span class="file-info">JPG, PNG, GIF up to 5MB</span>
                    </div>
                    <div v-else class="upload-preview">
                      <img :src="beforeImagePreview" alt="Before preview" class="preview-image" />
                      <p class="file-name">{{ beforeImage.name }}</p>
                      <button type="button" @click="removeBeforeImage" class="remove-btn">
                        <i class="fas fa-times"></i>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div class="upload-group">
                <label class="upload-label">After Grooming Session Image *</label>
                <div class="upload-area" :class="{ 'has-file': afterImage }">
                  <input
                    type="file"
                    ref="afterInput"
                    @change="handleAfterImageChange"
                    accept="image/*"
                    class="file-input"
                    required
                  />
                  <div class="upload-content">
                    <div v-if="!afterImage" class="upload-placeholder">
                      <i class="fas fa-cloud-upload-alt"></i>
                      <p>Click to upload after image</p>
                      <span class="file-info">JPG, PNG, GIF up to 5MB</span>
                    </div>
                    <div v-else class="upload-preview">
                      <img :src="afterImagePreview" alt="After preview" class="preview-image" />
                      <p class="file-name">{{ afterImage.name }}</p>
                      <button type="button" @click="removeAfterImage" class="remove-btn">
                        <i class="fas fa-times"></i>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div class="form-group">
              <label for="notes">Additional Notes (Optional)</label>
              <textarea
                id="notes"
                v-model="uploadNotes"
                rows="3"
                placeholder="Add any notes about the grooming session..."
                class="form-control"
              ></textarea>
            </div>

            <div class="modal-actions">
              <button type="button" @click="$emit('close')" class="btn-secondary">
                Cancel
              </button>
              <button
                type="submit"
                class="btn-primary"
                :disabled="isUploading || !beforeImage || !afterImage"
              >
                <i v-if="isUploading" class="fas fa-spinner fa-spin"></i>
                <i v-else class="fas fa-upload"></i>
                {{ isUploading ? 'Uploading...' : 'Upload Images' }}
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
    name: 'StaffUploadModal',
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
        beforeImage: null,
        afterImage: null,
        beforeImagePreview: null,
        afterImagePreview: null,
        uploadNotes: '',
        isUploading: false
      };
    },
    watch: {
      show(newVal) {
        if (newVal) {
          this.resetForm();
        }
      }
    },
    methods: {
      getServicesList() {
        if (!this.appointment) return '';
        
        const services = [];
        
        // Add primary service
        if (this.appointment.service_name) {
          services.push(this.appointment.service_name);
        }
        
        // Add additional services
        if (this.appointment.additional_services && this.appointment.additional_services.length > 0) {
          this.appointment.additional_services.forEach(service => {
            services.push(service.name || service.service_name);
          });
        }
        
        return services.length > 0 ? services.join(', ') : 'No services specified';
      },

      handleOverlayClick(event) {
        if (event.target === event.currentTarget && !this.isUploading) {
          this.$emit('close');
        }
      },

      handleBeforeImageChange(event) {
        const file = event.target.files[0];
        if (file) {
          if (this.validateFile(file)) {
            this.beforeImage = file;
            this.beforeImagePreview = URL.createObjectURL(file);
          }
        }
      },

      handleAfterImageChange(event) {
        const file = event.target.files[0];
        if (file) {
          if (this.validateFile(file)) {
            this.afterImage = file;
            this.afterImagePreview = URL.createObjectURL(file);
          }
        }
      },

      validateFile(file) {
        // Check file size (5MB limit)
        if (file.size > 5 * 1024 * 1024) {
          Swal.fire({
            toast: true,
            position: 'top-end',
            title: 'File Too Large',
            text: 'Please select an image smaller than 5MB',
            icon: 'error',
            showConfirmButton: false,
            timer: 3000,
            timerProgressBar: true,
            didOpen: (toast) => {
              toast.style.background = '#dc3545'
              toast.style.color = '#fff'
            },
          });
          return false;
        }

        // Check file type
        if (!file.type.startsWith('image/')) {
          Swal.fire({
            toast: true,
            position: 'top-end',
            title: 'Invalid File Type',
            text: 'Please select a valid image file',
            icon: 'error',
            showConfirmButton: false,
            timer: 3000,
            timerProgressBar: true,
            didOpen: (toast) => {
              toast.style.background = '#dc3545'
              toast.style.color = '#fff'
            },
          });
          return false;
        }

        return true;
      },

      removeBeforeImage() {
        this.beforeImage = null;
        this.beforeImagePreview = null;
        this.$refs.beforeInput.value = '';
      },

      removeAfterImage() {
        this.afterImage = null;
        this.afterImagePreview = null;
        this.$refs.afterInput.value = '';
      },

      async uploadImages() {
        if (!this.beforeImage || !this.afterImage) {
          Swal.fire({
            toast: true,
            position: 'top-end',
            title: 'Missing Images',
            text: 'Please select both before and after images',
            icon: 'warning',
            showConfirmButton: false,
            timer: 3000,
            timerProgressBar: true,
            didOpen: (toast) => {
              toast.style.background = '#ffc107'
              toast.style.color = '#fff'
            },
          });
          return;
        }

        this.isUploading = true;

        try {
          const formData = new FormData();
          formData.append('beforeImage', this.beforeImage);
          formData.append('afterImage', this.afterImage);
          formData.append('notes', this.uploadNotes || '');

          const token = localStorage.getItem('authToken');

          console.log('Staff: Uploading appointment images:', {
            appointment_id: this.appointment.id,
            has_before_image: !!this.beforeImage,
            has_after_image: !!this.afterImage,
            notes_length: this.uploadNotes?.length || 0
          });
          
          const response = await axios.post(
            `http://localhost:3000/api/staff/appointments/${this.appointment.id}/upload-images`,
            formData,
            {
              headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'multipart/form-data'
              }
            }
          );

          console.log('Staff: Upload response:', response.data);

          if (response.data.success) {
            Swal.fire({
              toast: true,
              position: 'top-end',
              title: 'Images Uploaded Successfully!',
              text: 'Before and after images have been saved',
              icon: 'success',
              showConfirmButton: false,
              timer: 3000,
              timerProgressBar: true,
              didOpen: (toast) => {
                toast.style.background = '#28a745'
                toast.style.color = '#fff'
              },
            });

            this.$emit('images-uploaded', {
              appointmentId: this.appointment.id,
              beforeImage: response.data.data.beforeImage,
              afterImage: response.data.data.afterImage,
              notes: response.data.data.notes
            });

            this.$emit('close');
          }
        } catch (error) {
          console.error('Staff: Error uploading images:', error);
          
          let errorMessage = 'Failed to upload images. Please try again.';
          
          if (error.response) {
            errorMessage = error.response.data?.message || `Server error: ${error.response.status}`;
          } else if (error.request) {
            errorMessage = 'No response from server. Please check your connection.';
          } else {
            errorMessage = error.message;
          }

          Swal.fire({
            toast: true,
            position: 'top-end',
            title: 'Upload Failed',
            text: errorMessage,
            icon: 'error',
            showConfirmButton: false,
            timer: 3000,
            timerProgressBar: true,
            didOpen: (toast) => {
              toast.style.background = '#dc3545'
              toast.style.color = '#fff'
            },
          });
        } finally {
          this.isUploading = false;
        }
      },

      resetForm() {
        this.beforeImage = null;
        this.afterImage = null;
        this.beforeImagePreview = null;
        this.afterImagePreview = null;
        this.uploadNotes = '';
        this.isUploading = false;
        
        // Reset file inputs
        if (this.$refs.beforeInput) this.$refs.beforeInput.value = '';
        if (this.$refs.afterInput) this.$refs.afterInput.value = '';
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
      align-items: center;
      justify-content: center;
      z-index: 500;
    }
  
    .modal-content {
      background: white;
      border-radius: 12px;
      max-width: 800px;
      width: 90%;
      max-height: 90vh;
      overflow-y: auto;
    }
  
    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1.5rem;
      border-bottom: 1px solid #e5e7eb;
      background: var(--primary);
      color: white;
    }
  
    .modal-header h3 {
      margin: 0;
      color: white;
      font-size: 1.3rem;
      font-weight: 600;
    }
  
    .close-btn {
      background: none;
      border: none;
      font-size: 1.5rem;
      cursor: pointer;
      color: #9ca3af;
      padding: 0;
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      /* border-radius: 4px; */
      transition: all 0.2s;
    }
  
    .close-btn:hover {
      color: white;
      /* background: #f3f4f6; */
    }
  
    .modal-body {
      padding: 1.5rem;
    }
  
    .appointment-info {
      background: #f8fafc;
      padding: 1rem;
      border-radius: 8px;
      margin-bottom: 1.5rem;
      border-left: 4px solid var(--primary);
    }
  
    .appointment-info p {
      margin: 0.25rem 0;
      color: #374151;
      font-size: 0.9rem;
    }
  
    .upload-section {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1.5rem;
      margin-bottom: 1.5rem;
    }
  
    .upload-group {
      display: flex;
      flex-direction: column;
    }
  
    .upload-label {
      font-weight: 600;
      color: #374151;
      margin-bottom: 0.5rem;
      font-size: 0.95rem;
    }
  
    .upload-area {
      border: 2px dashed #d1d5db;
      border-radius: 12px;
      padding: 1rem;
      transition: all 0.3s ease;
      cursor: pointer;
      position: relative;
      min-height: 200px;
    }
  
    .upload-area:hover {
      border-color: var(--primary);
      background: #fafbfc;
    }
  
    .upload-area.has-file {
      border-color: var(--primary);
      background: #f0f9ff;
      border-style: solid;
    }
  
    .file-input {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      opacity: 0;
      cursor: pointer;
    }
  
    .upload-content {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      height: 100%;
    }
  
    .upload-placeholder {
      text-align: center;
      color: #6b7280;
    }
  
    .upload-placeholder i {
      font-size: 2.5rem;
      color: #9ca3af;
      margin-bottom: 1rem;
    }
  
    .upload-placeholder p {
      font-weight: 500;
      margin-bottom: 0.5rem;
      color: #374151;
    }
  
    .file-info {
      font-size: 0.8rem;
      color: #9ca3af;
    }
  
    .upload-preview {
      text-align: center;
      position: relative;
    }
  
    .preview-image {
      max-width: 100%;
      max-height: 150px;
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      margin-bottom: 0.5rem;
    }
  
    .file-name {
      font-size: 0.85rem;
      color: #374151;
      font-weight: 500;
      margin: 0;
      word-break: break-all;
    }
  
    .remove-btn {
      position: absolute;
      top: -8px;
      right: -8px;
      background: #ef4444;
      color: white;
      border: none;
      width: 24px;
      height: 24px;
      border-radius: 50%;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.8rem;
      transition: all 0.2s;
    }
  
    .remove-btn:hover {
      background: #dc2626;
      transform: scale(1.1);
    }
  
    .form-group {
      margin-bottom: 1.5rem;
    }
  
    .form-group label {
      display: block;
      font-weight: 600;
      color: #374151;
      margin-bottom: 0.5rem;
      font-size: 0.95rem;
    }
  
    .form-control {
      width: 100%;
      padding: 0.75rem;
      border: 2px solid #e5e7eb;
      border-radius: 8px;
      font-size: 0.9rem;
      transition: border-color 0.3s;
      font-family: inherit;
      resize: vertical;
    }
  
    .form-control:focus {
      border-color: var(--primary);
      outline: none;
      box-shadow: 0 0 0 3px rgba(107, 70, 193, 0.1);
    }
  
    .modal-actions {
      display: flex;
      gap: 1rem;
      justify-content: flex-end;
      padding-top: 1.5rem;
      border-top: 1px solid #e5e7eb;
    }
  
    .btn-secondary, .btn-primary {
      padding: 0.75rem 1.5rem;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 500;
      transition: all 0.3s;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.9rem;
    }
  
    .btn-secondary {
      border: 2px solid #e5e7eb;
      background: white;
      color: #374151;
    }
  
    .btn-secondary:hover {
      background: #f3f4f6;
      border-color: #d1d5db;
    }
  
    .btn-primary {
      border: none;
      background: var(--primary);
      color: white;
    }
  
    .btn-primary:hover {
      background: var(--primary-hover);
    }
  
    .btn-primary:disabled {
      background: #d1d5db;
      cursor: not-allowed;
      opacity: 0.7;
    }
  
    .btn-primary:disabled:hover {
      background: #d1d5db;
    }
  
    /* Responsive design */
    @media (max-width: 768px) {
      .upload-section {
        grid-template-columns: 1fr;
        gap: 1rem;
      }
      
      .modal-content {
        width: 95%;
        margin: 1rem;
      }
      
      .modal-actions {
        flex-direction: column;
      }
      
      .btn-secondary, .btn-primary {
        width: 100%;
        justify-content: center;
      }
    }
    </style>