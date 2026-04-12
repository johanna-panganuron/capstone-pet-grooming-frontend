<template>
  <div class="modal-overlay" v-if="isVisible" @click.self="startClose">
    <!-- Transition wrapper -->
    <transition name="modal-transition" appear @after-leave="finishClose">
      <!-- Modal content -->
      <div class="modal-content" v-if="internalShow">
        <div class="modal-header">
          <h3>Account Information</h3>
          <button class="close-btn" @click="startClose">
            <i class="fas fa-times"></i>
          </button>
        </div>

        <div class="modal-body">
          <div class="profile-section">
            <div class="profile-avatar-container">
              <img :src="currentProfileImage" alt="Profile" class="profile-avatar" @error="handleImageError"
                :key="imageKey">
              <input type="file" ref="fileInput" @change="handleImageUpload" accept="image/*" style="display: none;">
              <button class="avatar-edit-btn" @click="$refs.fileInput.click()">
                <i class="fas fa-camera"></i>
              </button>
            </div>
            <div class="profile-info">
              <div class="floating-input-group">
                <input v-model="editableUser.name" id="name" type="text" class="floating-input" placeholder=" "
                  @input="checkForChanges">
                <label for="name" class="floating-label"><i class="fa-solid fa-user"></i> Name</label>
              </div>
            </div>
          </div>

          <div class="form-grid">
            <div class="floating-input-group">
              <input v-model="editableUser.email" id="email" type="email" class="floating-input" placeholder=" "
                @input="checkForChanges" @keypress="preventSpace">
              <label for="email" class="floating-label"><i class="fa-solid fa-envelope"></i> Email</label>
            </div>

            <div class="floating-input-group" :class="{ 'has-error': phoneError }">
              <input v-model="editableUser.contact_number" id="contact" type="tel" class="floating-input" placeholder=" "
                @input="validatePhoneNumber" maxlength="11" pattern="09[0-9]{9}" inputmode="numeric">
              <label for="contact" class="floating-label"><i class="fa-solid fa-phone"></i> Contact Number
                (09XXXXXXXXX)</label>
              <transition name="fade">
                <span v-if="phoneError" class="error-message">{{ phoneError }}</span>
              </transition>
            </div>

            <div class="floating-input-group password-group">
              <input v-model="editableUser.password" id="password" :type="showPassword ? 'text' : 'password'"
                class="floating-input" placeholder=" " @input="checkForChanges" @keypress="preventSpace">
              <label for="password" class="floating-label"><i class="fa-solid fa-lock"></i> Change Password
                (Optional)</label>
              <button type="button" class="password-toggle" @click="showPassword = !showPassword">
                <i :class="showPassword ? 'fas fa-eye-slash' : 'fas fa-eye'"></i>
              </button>
            </div>

            <div class="floating-input-group">
              <input :value="formatDate(editableUser.created_at || user.created_at)" id="created" type="text"
                class="floating-input readonly" readonly placeholder=" ">
              <label for="created" class="floating-label"><i class="fa-solid fa-user-plus"></i> Account Created</label>
            </div>
          </div>
        </div>

        <div class="modal-footer">
          <button class="btn btn-save" @click="saveChanges" :disabled="!hasChanges || isSaving">
            <i class="fas fa-spinner fa-spin" v-if="isSaving"></i>
            <i class="fas fa-save" v-else></i>
            {{ isSaving ? 'Saving...' : 'Save Changes' }}
          </button>
        </div>
      </div>
    </transition>
  </div>
</template>

<script>
import axios from 'axios'
import Swal from 'sweetalert2'

export default {
  name: 'AccountModal',
  props: {
    show: {
      type: Boolean,
      required: true
    },
    user: {
      type: Object,
      required: true,
      default: () => ({
        name: '',
        email: '',
        contact_number: '',
        profile_photo_url: '',
        role: '',
        created_at: '',
        password: ''
      })
    }
  },
  data() {
    return {
      editableUser: {},
      originalUser: {},
      hasChanges: false,
      showPassword: false,
      isSaving: false,
      selectedImageFile: null,
      phoneError: null,
      imageKey: 0,
      // New transition control variables
      internalShow: false,
      isVisible: false
    }
  },
  watch: {
    show(newVal) {
      if (newVal) {
        this.openModal()
      } else {
        this.startClose()
      }
    },
    user: {
      handler(newUser) {
        if (newUser && Object.keys(newUser).length > 0) {
          this.editableUser = {
            ...newUser,
            password: '',
            // Ensure contact_number is a string
            contact_number: newUser.contact_number ? String(newUser.contact_number) : ''
          }
          this.originalUser = {
            ...newUser,
            password: '',
            contact_number: newUser.contact_number ? String(newUser.contact_number) : ''
          }
          this.hasChanges = false
          this.selectedImageFile = null
          this.imageKey = Date.now()
        }
      },
      deep: true,
      immediate: true
    }
  },
  created() {
    // Initialize data when component is created  
    if (this.user && Object.keys(this.user).length > 0) {
      this.editableUser = {
        ...this.user,
        password: '',
        contact_number: this.user.contact_number ? String(this.user.contact_number) : ''
      }
      this.originalUser = {
        ...this.user,
        password: '',
        contact_number: this.user.contact_number ? String(this.user.contact_number) : ''
      }
    }
  },
  methods: {
    openModal() {
      this.isVisible = true
      setTimeout(() => {
        this.internalShow = true
      }, 10)
    },
    startClose() {
      this.internalShow = false
    },
    finishClose() {
      this.isVisible = false
      this.$emit('modal-close')
    },
    closeModal() {
      if (this.selectedImageFile) {
        URL.revokeObjectURL(URL.createObjectURL(this.selectedImageFile))
        this.selectedImageFile = null
      }
      this.startClose()
    },
    preventSpace(event) {
  if (event.key === ' ' || event.code === 'Space') {
    event.preventDefault()
  }
},
    validatePhoneNumber(event) {
      let phone = event.target.value.replace(/\D/g, '')
      phone = phone.substring(0, 11)
      this.editableUser.contact_number = phone
      event.target.value = phone

      if (phone && phone.length === 11) {
        if (!phone.startsWith('09')) {
          this.phoneError = "Number must start with 09"
        } else {
          this.phoneError = null
        }
      } else if (phone && phone.length > 0) {
        this.phoneError = "Must be exactly 11 digits"
      } else {
        this.phoneError = null
      }

      this.checkForChanges()
    },
    async saveChanges() {
      if (this.editableUser.contact_number &&
        (this.editableUser.contact_number.length !== 11 ||
          !this.editableUser.contact_number.startsWith('09'))) {
        Swal.fire({
          toast: true,
          position: 'top-end',
          title: 'Please enter a valid 11-digit phone number starting with 09',
          showConfirmButton: false,
          timer: 4000,
          timerProgressBar: true,
          didOpen: (toast) => {
            toast.style.background = '#dc3545'
            toast.style.color = '#fff'
          },
        })
        return
      }

      if (!this.hasChanges) return
      this.isSaving = true

      try {
        const formData = new FormData()
        formData.append('name', this.editableUser.name)
        formData.append('email', this.editableUser.email)
        formData.append('contact_number', this.editableUser.contact_number)

        if (this.editableUser.password && this.editableUser.password.trim() !== '') {
          formData.append('newPassword', this.editableUser.password)
        }

        if (this.selectedImageFile) {
          formData.append('profile_photo', this.selectedImageFile)
        }

        const token = localStorage.getItem('authToken')
        const response = await axios.put(`http://localhost:3000/api/users/${this.user.id}`, formData, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data',
          },
        })

        if (response.status === 200) {
          Swal.fire({
            toast: true,
            position: 'top-end',
            title: 'Profile updated successfully!',
            showConfirmButton: false,
            timer: 3000,
            timerProgressBar: true,
            didOpen: (toast) => {
              toast.style.background = '#28a745'
              toast.style.color = '#fff'
            },
          })

          const updatedUser = response.data.user || response.data
          if (this.selectedImageFile) {
            URL.revokeObjectURL(URL.createObjectURL(this.selectedImageFile))
            this.selectedImageFile = null
          }

          this.editableUser = { ...updatedUser }
          this.originalUser = { ...updatedUser }
          this.hasChanges = false
          this.imageKey = Date.now()

          localStorage.setItem('user', JSON.stringify(updatedUser))

          setTimeout(() => {
            this.$emit('user-updated', updatedUser)
          }, 100)

          setTimeout(() => {
            this.closeModal()
          }, 500)
        }
      } catch (error) {
        console.error('Failed to save changes:', error)
        Swal.fire({
          toast: true,
          position: 'top-end',
          title: error.response?.data?.message || 'Update failed',
          showConfirmButton: false,
          timer: 4000,
          timerProgressBar: true,
          didOpen: (toast) => {
            toast.style.background = '#dc3545'
            toast.style.color = '#fff'
          },
        })
      } finally {
        this.isSaving = false
      }
    },
    handleImageUpload(event) {
      const file = event.target.files[0]
      if (!file) return

      if (!file.type.startsWith('image/')) {
        Swal.fire({
          toast: true,
          position: 'top-end',
          title: 'Please select a valid image file',
          showConfirmButton: false,
          timer: 3000,
          timerProgressBar: true,
          didOpen: (toast) => {
            toast.style.background = '#dc3545'
            toast.style.color = '#fff'
          },
        })
        return
      }

      if (file.size > 5 * 1024 * 1024) {
        Swal.fire({
          toast: true,
          position: 'top-end',
          title: 'Image size should be less than 5MB',
          showConfirmButton: false,
          timer: 3000,
          timerProgressBar: true,
          didOpen: (toast) => {
            toast.style.background = '#dc3545'
            toast.style.color = '#fff'
          },
        })
        return
      }

      if (this.selectedImageFile) {
        URL.revokeObjectURL(URL.createObjectURL(this.selectedImageFile))
      }

      this.selectedImageFile = file
      this.imageKey = Date.now()
      this.checkForChanges()
    },
    checkForChanges() {
      const hasFormChanges = JSON.stringify(this.editableUser) !== JSON.stringify(this.originalUser)
      const hasImageChanges = this.selectedImageFile !== null
      this.hasChanges = hasFormChanges || hasImageChanges
    },
    formatDate(dateString) {
      if (!dateString) {
        return 'Not available'
      }

      try {
        const date = new Date(dateString)

        if (isNaN(date.getTime())) {
          return 'Invalid date'
        }

        const options = { year: 'numeric', month: 'long', day: 'numeric' }
        return date.toLocaleDateString(undefined, options)
      } catch (error) {
        console.error('Date formatting error:', error)
        return 'Date format error'
      }
    },
    handleImageError(e) {
      e.target.src = '/default-profile.png'
    }
  },
  computed: {
    currentProfileImage() {
      if (this.selectedImageFile) {
        return URL.createObjectURL(this.selectedImageFile)
      }

      if (this.editableUser.profile_photo_url && !this.editableUser.profile_photo_url.includes('default-avatar')) {
        if (this.editableUser.profile_photo_url.startsWith('http')) {
          return this.editableUser.profile_photo_url
        }

        const cacheBuster = `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
        return `http://localhost:3000${this.editableUser.profile_photo_url}?v=${cacheBuster}`
      }

      return '/default-profile.png'
    }
  },
  beforeDestroy() {
    if (this.selectedImageFile) {
      URL.revokeObjectURL(URL.createObjectURL(this.selectedImageFile))
    }
  }
}
</script>

<style scoped>
@import "@/assets/css/staff/components/user-account.css";
</style>