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
          <p v-if="appointment.total_amount"><strong>Total Amount:</strong> ₱{{ parseFloat(appointment.total_amount ||
            0).toFixed(2) }}</p>
        </div>

        <form @submit.prevent="uploadImages">
          <div class="upload-section">
            <div class="upload-group">
              <label class="upload-label">Before Grooming Session Image *</label>
              <div class="upload-area" :class="{ 'has-file': beforeImage }">
                <input type="file" ref="beforeInput" @change="handleBeforeImageChange" accept="image/*" class="file-input"
                  required />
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
                <input type="file" ref="afterInput" @change="handleAfterImageChange" accept="image/*" class="file-input"
                  required />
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
            <textarea id="notes" v-model="uploadNotes" rows="3" placeholder="Add any notes about the grooming session..."
              class="form-control"></textarea>
          </div>

          <div class="modal-actions">
            <button type="button" @click="$emit('close')" class="btn-secondary">
              Cancel
            </button>
            <button type="submit" class="btn-primary" :disabled="isUploading || !beforeImage || !afterImage">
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
@import "@/assets/css/staff/components/appointment-upload-photo.css";
</style>