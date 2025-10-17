<!-- src\views\owner\Gallery.vue -->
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
            <input 
              type="file" 
              @change="handleFileChange" 
              accept="image/*" 
              class="file-input"
              ref="fileInput"
              id="file-input"
            />
            <label for="file-input" class="file-label">
              <i class="fas fa-image"></i> Choose Image
            </label>
          </div>
          <button 
            @click="uploadImage" 
            class="upload-btn desktop-only" 
            :disabled="!selectedFile"
            :class="{ 'disabled': !selectedFile }"
          >
            <i class="fas fa-upload"></i> Upload Image
          </button>

          <!-- Mobile: Stack vertically -->
          <div class="mobile-controls mobile-only">
            <div class="file-container">
              <input 
                type="file" 
                @change="handleFileChange" 
                accept="image/*" 
                class="file-input"
                ref="fileInputMobile"
                id="file-input-mobile"
              />
              <label for="file-input-mobile" class="file-label">
                <i class="fas fa-image"></i> Choose Image
              </label>
            </div>
            <button 
              @click="uploadImage" 
              class="upload-btn" 
              :disabled="!selectedFile"
              :class="{ 'disabled': !selectedFile }"
            >
              <i class="fas fa-upload"></i> Upload Image
            </button>
          </div>
        </div>
      </div>

      <div class="gallery-grid" v-if="gallery.length > 0">
        <div v-for="image in gallery" :key="image.id" class="gallery-card">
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
            </div>
          </div>
        </div>
      </div>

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
  </div> </div>
</template>

<script>
import axios from 'axios';
import OwnerSidebar from '@/components/owner/OwnerSidebar.vue';
import OwnerNavbar from '@/components/owner/OwnerNavbar.vue';
import Swal from 'sweetalert2';

export default {
  components: { OwnerSidebar, OwnerNavbar },
  data() {
    return {
      gallery: [],
      selectedFile: null
    };
  },
  async created() {
    await this.fetchGallery();
  },
  methods: {
    // ✅ FIXED: Proper URL construction
    getImageUrl(imagePath) {
      if (!imagePath) {
        console.warn('No image path provided');
        return null; // Don't try to load anything
      }
      
      console.log('🔗 Original image path:', imagePath);
      
      // If it's already a full URL, return as is
      if (imagePath.startsWith('http')) {
        return imagePath;
      }
      
      // Construct URL - handle both /uploads/... and uploads/... formats
      const cleanPath = imagePath.startsWith('/') ? imagePath : `/${imagePath}`;
      const fullUrl = `http://localhost:3000${cleanPath}`;
      
      console.log('🔗 Final image URL:', fullUrl);
      return fullUrl;
    },
    // ✅ Added: Handle image loading errors
    handleImageError(event) {
      console.error('❌ Image failed to load:', event.target.src);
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
        
        console.log('Gallery response:', res.data); // ✅ Debug log
        this.gallery = res.data.data || [];
      } catch (err) {
        console.error('Error fetching gallery:', err);
        if (err.response?.status === 401) this.$router.push('/login');
      }
    },

    handleFileChange(e) {
      this.selectedFile = e.target.files[0];
      console.log('Selected file:', this.selectedFile); // ✅ Debug log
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
        console.log('Uploading image...'); // ✅ Debug log
        
        const response = await axios.post('http://localhost:3000/api/owner/gallery/upload', formData, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
        });

        console.log('Upload response:', response.data); // ✅ Debug log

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
        console.error('Error details:', err.response?.data); // ✅ Debug log
        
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
  /* Fixed CSS for Gallery.vue - Matching GroomingServices.vue */
  
  .gallery-layout {
    display: flex;
    min-height: 100vh;
  }
  
  .content-wrapper {
  flex: 1;
  display: flex;
  flex-direction: column;
  margin-left: 250px;
  transition: margin-left 0.3s ease;
}

.main-content {
  flex: 1;
  padding: 2rem;
  background: #f8f9fa;
  padding-top: 100px;
  display: flex;
  flex-direction: column;
  max-width: 100%;
  overflow-x: hidden;
}
  
  .gallery-header {
    display: flex;
    justify-content: space-between;
    margin-bottom: 2rem;
  }
  
  .gallery-header h1 {
    font-size: 1.6rem;
    color: var(--primary);
    margin: 0;
  }
  
  .header-controls {
    display: flex;
    align-items: center;
    gap: 1rem;
  }
  
  .file-container {
    position: relative;
  }
  
  .file-input {
    position: absolute;
    opacity: 0;
    width: 0.1px;
    height: 0.1px;
    overflow: hidden;
  }
  
  .file-label {
    padding: 0.6rem 1.2rem;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    font-size: 0.9rem;
    background: white;
    cursor: pointer;
    height: 45px;
    box-sizing: border-box;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    transition: border-color 0.3s ease, box-shadow 0.3s ease;
    font-weight: 500;
    color: #374151;
  }
  
  .file-label:hover {
    border-color: var(--primary);
    background: #f9fafb;
  }
  
  .file-label:focus-within {
    border-color: var(--primary);
    box-shadow: 0 0 0 3px rgba(107, 70, 193, 0.1);
  }
  
  .upload-btn {
    background: var(--primary);
    color: white;
    border: none;
    padding: 0.6rem 1.2rem;
    border-radius: 8px;
    cursor: pointer;
    font-weight: 500;
    height: 45px;
    box-sizing: border-box;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    transition: background-color 0.3s ease;
  }
  
  .upload-btn:hover:not(.disabled) {
    background: var(--primary-hover);
  }
  
  .upload-btn.disabled {
    background: #cbd5e1;
    color: #9ca3af;
    cursor: not-allowed;
  }
  
  .gallery-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 2rem;
    flex: 1;
    align-content: start;
  }
  
  .gallery-card {
    background: white;
    border-radius: 12px;
    overflow: hidden;
    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    transition: transform 0.3s ease, box-shadow 0.3s ease;
    height: fit-content;
    position: relative;
  }
  
  .gallery-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 16px rgba(0,0,0,0.15);
  }
  
  .card-image {
    height: 300px;
    overflow: hidden;
    position: relative;
  }
  
  .card-image img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.3s;
  }
  
  .gallery-card:hover .card-image img {
    transform: scale(1.05);
  }
  
  .delete-btn {
    position: absolute;
    top: 10px;
    right: 10px;
    background: rgba(220, 53, 69, 0.9);
    color: white;
    border: none;
    border-radius: 50%;
    width: 36px;
    height: 36px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.3s ease;
    backdrop-filter: blur(4px);
  }
  
  .delete-btn:hover {
    background: rgba(220, 53, 69, 1);
    transform: scale(1.1);
  }
  
  .card-body {
    padding: 1rem;
  }
  
  .image-info {
    display: flex;
    align-items: center;
    justify-content: center;
  }
  
  .upload-date {
    font-size: 0.8rem;
    color: #636e72;
    display: flex;
    align-items: center;
    gap: 0.25rem;
  }
  
  /* Empty State Styles */
  .empty-state {
    flex: 1;
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 500px;
    padding: 3rem 2rem;
  }
  
  .empty-state-content {
    text-align: center;
    max-width: 450px;
  }
  
  .empty-icon {
    width: 180px;
    height: 180px;
    /* margin: 0 auto 2rem; */
    filter: grayscale(20%);
  }
  
  .empty-state-content .title {
    font-size: 1.5rem;
    color: var(--primary);
    margin-bottom: 0.5rem;
    font-weight: 600;
  }
  
  .empty-state-content .subtitle {
    color: #636e72;
    margin-bottom: 2rem;
    line-height: 1.5;
  }
  
  .primary-btn {
    background: var(--primary);
    color: white;
    border: none;
    padding: 0.75rem 1.5rem;
    border-radius: 8px;
    cursor: pointer;
    font-weight: 500;
    transition: background-color 0.3s ease;
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
  }
  
  .primary-btn:hover {
    background: var(--primary-hover);
  }
  
  /* Desktop/Mobile visibility classes */
  .desktop-only {
    display: flex;
  }
  
  .mobile-only {
    display: none;
  }
  
  /* MOBILE RESPONSIVE STYLES */
  @media (max-width: 900px) {
    /* Toggle visibility classes */
    .desktop-only {
      display: none;
    }
  
    .mobile-only {
      display: flex;
    }
  
    .content-wrapper {
    margin-left: 0;
    width: 100%;
  }

  .main-content {
    margin-left: 0;
    width: 100%;
    padding: 1rem;
    padding-top: 80px;
    box-sizing: border-box;
  }
    .gallery-header {
      flex-direction: column;
      gap: 1rem;
      align-items: center; /* Center the title */
    }
  
    .gallery-header h1 {
      text-align: center; /* Center the title text */
      width: 100%;
    }
  
    .header-controls {
      flex-direction: column;
      gap: 0.5rem;
      width: 100%;
    }
  
    .mobile-controls {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      width: 100%;
    }
  
    .file-label {
      width: 100%;
      justify-content: center;
    }
  
    .upload-btn {
      width: 100%; /* Full width button on mobile */
      justify-content: center;
    }
    
    .gallery-grid {
      grid-template-columns: 1fr;
      gap: 1.5rem;
    }
  }
  
  /* Very small mobile devices */
  @media (max-width: 480px) {
    .main-content {
      padding: 1rem;
      padding-top: 4rem;
    }
    
    .gallery-header h1 {
      font-size: 1.4rem;
    }
    
    .gallery-grid {
      gap: 1rem;
    }
  
    .gallery-grid {
      grid-template-columns: 1fr;
    }
  }
  </style>