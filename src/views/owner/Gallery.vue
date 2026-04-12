<template>
  <div class="gallery-layout">
    <OwnerSidebar />

    <div class="content-wrapper">
      <OwnerNavbar />
      <div class="main-content">
        <div class="gallery-header">
          <h1>Gallery ({{ gallery.length }})</h1>
          <div class="header-controls">
            <!-- Desktop: All controls in a row -->
            <div class="file-container desktop-only">
              <input type="file" @change="handleFileChange" accept="image/*" class="file-input" ref="fileInput"
                id="file-input" />
              <label for="file-input" class="file-label">
                <i class="fas fa-image"></i> Choose Image
              </label>
            </div>
            <button @click="uploadImage" class="upload-btn desktop-only" :disabled="!selectedFile"
              :class="{ 'disabled': !selectedFile }">
              <i class="fas fa-upload"></i> Upload Image
            </button>

            <!-- Mobile: Stack vertically -->
            <div class="mobile-controls mobile-only">
              <div class="file-container">
                <input type="file" @change="handleFileChange" accept="image/*" class="file-input" ref="fileInputMobile"
                  id="file-input-mobile" />
                <label for="file-input-mobile" class="file-label">
                  <i class="fas fa-image"></i> Choose Image
                </label>
              </div>
              <button @click="uploadImage" class="upload-btn" :disabled="!selectedFile"
                :class="{ 'disabled': !selectedFile }">
                <i class="fas fa-upload"></i> Upload Image
              </button>
            </div>
          </div>
        </div>

        <div class="gallery-grid" v-if="paginatedGallery.length > 0">
          <div v-for="image in paginatedGallery" :key="image.id" class="gallery-card">
            <div class="card-image">
              <img :src="getImageUrl(image.image_url)" alt="Gallery image" @error="handleImageError" />
              <button @click="deleteImage(image.id)" class="delete-btn">
                <i class="fas fa-trash-alt"></i>
              </button>
            </div>
            <div class="card-body">
              <div class="image-info">
                <span class="upload-date">
                  <i class="fas fa-calendar"></i>
                  {{ formatDate(image.created_at) }}
                </span>
                <span v-if="image.uploader_name" class="uploader-info">
                  <i class="fas fa-user"></i>
                  {{ image.uploader_name }}
                </span>
              </div>
            </div>
          </div>
        </div>
        <Pagination v-if="gallery.length > 0" :total-items="gallery.length" :items-per-page="itemsPerPage"
          :current-page="currentPage" item-label="images" @page-changed="handlePageChange" />
        <!-- Show when no images -->
        <div v-if="gallery.length === 0" class="empty-state">
          <div class="empty-state-content">
            <img src="/gallery.png" alt="No images" class="empty-icon" />
            <h2 class="title">No Images in Gallery</h2>
            <p class="subtitle">
              Upload your first image to showcase your grooming services.
            </p>
            <button @click="triggerFileInput" class="primary-btn">
              <i class="fas fa-upload"></i> Upload First Image
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios';
import OwnerSidebar from '@/components/owner/OwnerSidebar.vue';
import OwnerNavbar from '@/components/owner/OwnerNavbar.vue';
import Pagination from '@/components/Pagination.vue';

import Swal from 'sweetalert2';

export default {
  components: { OwnerSidebar, OwnerNavbar, Pagination },
  data() {
    return {
      gallery: [],
      selectedFile: null,
      currentPage: 1,
      itemsPerPage: 10
    };
  },
  computed: {
    paginatedGallery() {
      const start = (this.currentPage - 1) * this.itemsPerPage;
      const end = start + this.itemsPerPage;
      return this.gallery.slice(start, end);
    }
  },
  async created() {
    await this.fetchGallery();
  },
  methods: {
    handlePageChange(page) {
      this.currentPage = page;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    // Proper URL construction
    getImageUrl(imagePath) {
      if (!imagePath) {
        console.warn('No image path provided');
        return null; // Don't try to load anything
      }

      console.log('Original image path:', imagePath);

      // If it's already a full URL, return as is
      if (imagePath.startsWith('http')) {
        return imagePath;
      }

      // Construct URL - handle both /uploads/... and uploads/... formats
      const cleanPath = imagePath.startsWith('/') ? imagePath : `/${imagePath}`;
      const fullUrl = `http://localhost:3000${cleanPath}`;

      console.log('Final image URL:', fullUrl);
      return fullUrl;
    },
    // Handle image loading errors
    handleImageError(event) {
      console.error('Image failed to load:', event.target.src);
      // Hide the image instead of showing broken fallback
      event.target.style.display = 'none';
      event.target.parentElement.style.backgroundColor = '#f0f0f0';
      event.target.parentElement.innerHTML = '<div style="display: flex; align-items: center; justify-content: center; height: 100%; color: #666;"><i class="fas fa-image" style="font-size: 3rem;"></i></div>';
    },

    async fetchGallery() {
      try {
        const token = localStorage.getItem('authToken');
        const res = await axios.get('http://localhost:3000/api/owner/gallery', {
          headers: { Authorization: `Bearer ${token}` }
        });

        console.log('Gallery response:', res.data); // Debug log
        this.gallery = res.data.data || [];
      } catch (err) {
        console.error('Error fetching gallery:', err);
        if (err.response?.status === 401) this.$router.push('/login');
      }
    },

    handleFileChange(e) {
      this.selectedFile = e.target.files[0];
      console.log('Selected file:', this.selectedFile); // Debug log
    },

    triggerFileInput() {
      this.$refs.fileInput?.click() || this.$refs.fileInputMobile?.click();
    },

    async uploadImage() {
      if (!this.selectedFile) {
        console.log('No file selected');
        return;
      }

      const formData = new FormData();
      formData.append('image', this.selectedFile);

      try {
        const token = localStorage.getItem('authToken');
        console.log('Uploading image...'); // Debug log

        const response = await axios.post('http://localhost:3000/api/owner/gallery/upload', formData, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
        });

        console.log('Upload response:', response.data); // Debug log

        this.selectedFile = null;
        // Reset file inputs
        if (this.$refs.fileInput) this.$refs.fileInput.value = '';
        if (this.$refs.fileInputMobile) this.$refs.fileInputMobile.value = '';

        await this.fetchGallery();

        Swal.fire({
          toast: true,
          position: 'top-end',
          title: 'Image uploaded successfully!',
          showConfirmButton: false,
          timer: 3000,
          timerProgressBar: true,
          didOpen: (toast) => {
            toast.style.background = '#28a745'
            toast.style.color = '#fff'
          },
        });
      } catch (err) {
        console.error('Upload error:', err);
        console.error('Error details:', err.response?.data); // Debug log

        Swal.fire({
          toast: true,
          position: 'top-end',
          title: err.response?.data?.message || 'Error uploading image!',
          showConfirmButton: false,
          timer: 4000,
          timerProgressBar: true,
          didOpen: (toast) => {
            toast.style.background = '#dc3545'
            toast.style.color = '#fff'
          },
        });
      }
    },

    async deleteImage(id) {
      const result = await Swal.fire({
        title: 'Are you sure?',
        text: 'You won\'t be able to revert this!',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: 'var(--primary)',
        confirmButtonText: 'Yes, delete it!',
        cancelButtonText: 'Cancel'
      });

      if (result.isConfirmed) {
        try {
          const token = localStorage.getItem('authToken');
          await axios.delete(`http://localhost:3000/api/owner/gallery/${id}`, {
            headers: { Authorization: `Bearer ${token}` }
          });

          Swal.fire({
            toast: true,
            position: 'top-end',
            title: 'Image deleted successfully!',
            showConfirmButton: false,
            timer: 3000,
            timerProgressBar: true,
            didOpen: (toast) => {
              toast.style.background = '#28a745'
              toast.style.color = '#fff'
            },
          });

          await this.fetchGallery();
        } catch (err) {
          console.error('Delete error:', err);

          Swal.fire({
            toast: true,
            position: 'top-end',
            title: 'Error deleting image!',
            showConfirmButton: false,
            timer: 4000,
            timerProgressBar: true,
            didOpen: (toast) => {
              toast.style.background = '#dc3545'
              toast.style.color = '#fff'
            },
          });
        }
      }
    },

    formatDate(dateString) {
      if (!dateString) return 'Unknown';
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    }
  }
};
</script>
  
<style scoped>
@import "@/assets/css/owner/views/gallery.css";
</style>