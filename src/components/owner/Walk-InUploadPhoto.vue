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
        <div v-if="booking" class="booking-info">
          <p><strong>Customer:</strong> {{ booking.owner_name }}</p>
          <p><strong>Pet:</strong> {{ booking.pet_name }}</p>
          <p><strong>Services:</strong> {{ getServicesList() }}</p>
          <p v-if="booking.total_amount"><strong>Total Amount:</strong> ₱{{ parseFloat(booking.total_amount ||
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
  name: 'WalkInUploadModal',
  props: {
    show: {
      type: Boolean,
      default: false
    },
    booking: {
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
      if (!this.booking) return '';

      const services = [];

      // Check if booking has services array (new structure with add-ons)
      if (this.booking.services && Array.isArray(this.booking.services) && this.booking.services.length > 0) {
        this.booking.services.forEach(service => {
          // Format: "Service Name" or "Service Name (Add-on)"
          const serviceName = service.name || service.service_name;
          const serviceLabel = service.is_addon ? `${serviceName} (Add-on)` : serviceName;
          services.push(serviceLabel);
        });
      }
      // Fallback for old structure (single service)
      else if (this.booking.service_name) {
        services.push(this.booking.service_name);
      }

      // Add matted coat fee if applicable
      if (this.booking.matted_coat_fee && parseFloat(this.booking.matted_coat_fee) > 0) {
        services.push(`Matted Coat Fee (₱${parseFloat(this.booking.matted_coat_fee).toFixed(2)})`);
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
        formData.append('before_photo', this.beforeImage);
        formData.append('after_photo', this.afterImage);
        if (this.uploadNotes) {
          formData.append('notes', this.uploadNotes);
        }

        const token = localStorage.getItem('authToken');

        const response = await axios.post(
          `http://localhost:3000/api/owner/walk-in/bookings/${this.booking.id}/upload-photos`,
          formData,
          {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'multipart/form-data'
            }
          }
        );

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
            bookingId: this.booking.id,
            beforePhoto: response.data.data.before_photo,
            afterPhoto: response.data.data.after_photo
          });

          this.$emit('close');
        }
      } catch (error) {
        console.error('Error uploading images:', error);
        Swal.fire({
          toast: true,
          position: 'top-end',
          title: 'Upload Failed',
          text: error.response?.data?.message || 'Failed to upload images. Please try again.',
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
@import "@/assets/css/owner/components/walk-in-upload-photo.css";
</style>