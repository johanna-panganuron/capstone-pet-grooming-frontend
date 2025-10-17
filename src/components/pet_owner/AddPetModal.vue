<template>
  <!-- Main Modal -->
  <transition name="fade">
    <div v-if="show" class="modal-overlay" @click.self="closeModal">
      <div class="modal-container">
        <div class="modal-header">
          <h2><i class="fa-solid fa-pen-to-square"></i> Tell Us About Your Pet</h2>
          <button class="close-btn" @click="closeModal">&times;</button>
        </div>

        <form @submit.prevent="handleSubmit" class="modal-form">
          <!-- Two Column Layout -->
          <div class="form-grid">
            <!-- Row 1 -->
            <div class="form-group">
              <label class="section-title">Pet Name</label>
              <input 
                type="text" 
                v-model="formData.name" 
                required
                placeholder="Lily"
                class="form-input"
              >
            </div>
            <div class="form-group">
              <label class="section-title">Pet Type</label>
              <select v-model="formData.type" required class="form-input">
                <option value="" disabled>Select pet type</option>
                <option value="dog">Dog</option>
                <option value="cat">Cat</option>
               
              </select>
            </div>

            <!-- Row 2 -->
            <div class="form-group">
              <label class="section-title">Breed</label>
              <input 
                type="text" 
                v-model="formData.breed"
                placeholder="Ragdoll"
                class="form-input"
              >
            </div>
            <div class="form-group">
              <label class="section-title">Gender</label>
              <div class="radio-row">
                <label class="radio-option">
                  <input 
                    type="radio" 
                    v-model="formData.gender" 
                    value="female"
                    required
                  >
                  <span>Female</span>
                </label>
                <label class="radio-option">
                  <input 
                    type="radio" 
                    v-model="formData.gender" 
                    value="male"
                  >
                  <span>Male</span>
                </label>
              </div>
            </div>

            <!-- Row 3 -->
            <div class="form-group">
              <label class="section-title">Date of Birth</label>
              <input 
                type="date" 
                v-model="formData.birthDate"
                required
                class="form-input"
                @change="calculateAge"
              >
            </div>
            <div class="form-group">
              <label class="section-title">Age</label>
              <input 
                type="text" 
                :value="calculatedAge"
                readonly
                class="form-input"
              >
            </div>

            <!-- Row 4 -->
            <div class="form-group">
              <label class="section-title">Weight (kg)</label>
              <input 
                type="number" 
                v-model="formData.weight"
                min="0"
                step="0.1"
                placeholder="12"
                required
                class="form-input"
                @input="calculateSize"
              >
            </div>
            <div class="form-group">
              <label class="section-title">Size</label>
              <input 
                type="text" 
                :value="calculatedSize"
                readonly
                class="form-input"
              >
              <div class="size-guide-container">
                <a href="#" @click.prevent="showSizeGuide = true" class="size-guide-link">
                  Size Guide <i class="fa-solid fa-circle-question"></i>
                </a>
              </div>
            </div>
          </div>

          <!-- Full Width Photo Upload -->
          <div class="form-group full-width">
            <label class="section-title">Pet Photo</label>
            <div class="upload-area" @click="triggerFileInput">
              <div v-if="previewImage" class="image-preview">
                <img :src="previewImage" alt="Pet preview">
              </div>
              <div v-else class="upload-placeholder">
                <i class="fas fa-camera"></i>
                <p>Choose a pet picture</p>
              </div>
              <input 
                type="file" 
                ref="photoInput"
                accept="image/*"
                @change="handleFileUpload"
                style="display: none"
              >
            </div>
          </div>

          <!-- Form Actions -->
          <div class="form-actions">
            <button type="button" class="cancel-btn" @click="closeModal">
              Cancel
            </button>
            <button type="submit" class="submit-btn" :disabled="isSubmitting">
              + Add Pet
            </button>
          </div>
        </form>
      </div>
    </div>
  </transition> <!-- END OF MAIN MODAL TRANSITION -->

  <!-- Size Guide Modal -->
  <transition name="fade">
    <div v-if="showSizeGuide" class="modal-overlay" @click.self="showSizeGuide = false">
      <div class="size-guide-modal">
        <div class="modal-header">
          <h2>Size Guide</h2>
          <button class="close-btn" @click="showSizeGuide = false">&times;</button>
        </div>
        <div class="modal-content">
          <table class="size-table">
            <thead>
              <tr>
                <th>Weight (kg)</th>
                <th>Size</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>≤ 3</td><td>XS</td></tr>
              <tr><td>3-5</td><td>SMALL</td></tr>
              <tr><td>5-10</td><td>MEDIUM</td></tr>
              <tr><td>10-20</td><td>LARGE</td></tr>
              <tr><td>20-30</td><td>XL</td></tr>
              <tr><td>30+</td><td>XXL</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </transition> <!-- END OF SIZE GUIDE MODAL TRANSITION -->
</template>

<script>
export default {
  name: 'AddPetModal',
  props: {
    show: Boolean
  },
  data() {
    return {
      formData: {
        name: '',
        type: '',
        breed: '',
        gender: '',
        weight: '',
        birthDate: '',
        photo: null
      },
      previewImage: null,
      isSubmitting: false,
      calculatedSize: '',
      calculatedAge: '',
      showSizeGuide: false
    }
  },
  watch: {
    show(newVal) {
      if (newVal) {
        document.body.style.overflow = 'hidden';
      } else {
        document.body.style.overflow = '';
      }
    }
  },
  methods: {
    closeModal() {
      document.body.style.overflow = '';
      this.$emit('close');
      this.resetForm();
    },
    triggerFileInput() {
      this.$refs.photoInput.click();
    },
    handleFileUpload(event) {
      const file = event.target.files[0];
      if (file) {
        this.formData.photo = file;
        this.previewImage = URL.createObjectURL(file);
      }
    },
    resetForm() {
      this.formData = {
        name: '',
        type: '',
        breed: '',
        gender: '',
        weight: '',
        birthDate: '',
        photo: null
      };
      this.previewImage = null;
      this.calculatedSize = '';
      this.calculatedAge = '';
      if (this.$refs.photoInput) {
        this.$refs.photoInput.value = '';
      }
    },
    calculateSize() {
      if (!this.formData.weight) {
        this.calculatedSize = '';
        return;
      }
      
      const weight = parseFloat(this.formData.weight);
      if (weight <= 3) this.calculatedSize = 'XS';
      else if (weight <= 5) this.calculatedSize = 'SMALL';
      else if (weight <= 10) this.calculatedSize = 'MEDIUM';
      else if (weight <= 20) this.calculatedSize = 'LARGE';
      else if (weight <= 30) this.calculatedSize = 'XL';
      else this.calculatedSize = 'XXL';
    },
    calculateAge() {
      if (!this.formData.birthDate) {
        this.calculatedAge = '';
        return;
      }
      
      const today = new Date();
      const birthDate = new Date(this.formData.birthDate);
      
      let years = today.getFullYear() - birthDate.getFullYear();
      let months = today.getMonth() - birthDate.getMonth();
      
      if (months < 0 || (months === 0 && today.getDate() < birthDate.getDate())) {
        years--;
        months += 12;
      }
      
      if (months > 0 && today.getDate() < birthDate.getDate()) {
        months--;
      }
      
      if (years > 0) {
        if (months > 0) {
          this.calculatedAge = `${years} year${years > 1 ? 's' : ''} and ${months} month${months > 1 ? 's' : ''}`;
        } else {
          this.calculatedAge = `${years} year${years > 1 ? 's' : ''}`;
        }
      } else {
        let totalMonths = (today.getFullYear() - birthDate.getFullYear()) * 12;
        totalMonths += today.getMonth() - birthDate.getMonth();
        
        if (today.getDate() < birthDate.getDate()) {
          totalMonths--;
        }
        
        if (totalMonths === 0) {
          const days = Math.floor((today - birthDate) / (1000 * 60 * 60 * 24));
          this.calculatedAge = `${days} day${days !== 1 ? 's' : ''} old`;
        } else {
          this.calculatedAge = `${totalMonths} month${totalMonths !== 1 ? 's' : ''} old`;
        }
      }
    },
    async handleSubmit() {
      this.isSubmitting = true;
      
      try {
        const formData = new FormData();
        formData.append('name', this.formData.name);
        formData.append('type', this.formData.type);
        formData.append('breed', this.formData.breed || '');
        formData.append('gender', this.formData.gender);
        formData.append('weight', this.formData.weight);
        formData.append('birthDate', this.formData.birthDate);
        formData.append('size', this.calculatedSize);
        formData.append('age', this.calculatedAge);
        
        if (this.formData.photo) {
          formData.append('photo', this.formData.photo);
        }

        const token = localStorage.getItem('authToken');
        if (!token) {
          throw new Error('Authentication token missing');
        }

        const response = await fetch('http://localhost:3000/api/pets', {
          method: 'POST',
          body: formData,
          headers: {
            'Authorization': `Bearer ${token}`
          },
          credentials: 'include'
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || 'Failed to add pet');
        }

        const data = await response.json();
        this.$emit('add-pet', {
          ...this.formData,
          id: data.petId,
          size: this.calculatedSize,
          age: this.calculatedAge,
          photo_url: data.photoUrl || null
        });
        
        this.closeModal();
      } catch (error) {
        console.error('Error adding pet:', error);
        alert(error.message || 'Error adding pet. Please try again.');
      } finally {
        this.isSubmitting = false;
      }
    }
  },
  beforeDestroy() {
    document.body.style.overflow = '';
  }
}
</script>
<style scoped>
@import "@/assets/css/pet-owner/add-edit-pet.css";  
</style>