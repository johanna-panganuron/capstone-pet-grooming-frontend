<template>
    <div class="modal-overlay" v-if="isVisible" @click.self="startClose">
        <transition name="modal-transition" appear @after-leave="finishClose">
            <div class="modal-content" v-if="internalShow" @click.stop>
                <div class="modal-header">
                    <h3>Account Information</h3>
                    <button class="close-btn" @click="startClose">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <div v-if="isLoading" class="spinner">
                        <i class="fas fa-spinner fa-spin"></i> Loading...
                    </div>
                    <div v-else>
                        <div class="profile-section">
                            <div class="profile-avatar-container">
                                <img :src="currentProfileImage" alt="Profile" class="profile-avatar"
                                    @error="handleImageError" :key="imageKey">
                                <input type="file" ref="fileInput" @change="handleImageUpload" accept="image/*"
                                    style="display: none;">
                                <button class="avatar-edit-btn" @click="$refs.fileInput.click()">
                                    <i class="fas fa-camera"></i>
                                </button>
                            </div>
                            <div class="profile-info">
                                <div class="floating-input-group">
                                    <input v-model="form.name" id="name" type="text" class="floating-input" placeholder=" "
                                        @input="checkForChanges" required>
                                    <label for="name" class="floating-label"><i class="fa-solid fa-user"></i> Name</label>
                                </div>
                            </div>
                        </div>
                        <div class="form-grid">
                            <div class="floating-input-group">
                                <input 
  v-model="form.email" 
  id="email" 
  type="email" 
  class="floating-input" 
  placeholder=" "
  @input="checkForChanges"
  @keypress="preventSpace"
  required
>
                                <label for="email" class="floating-label"><i class="fa-solid fa-envelope"></i> Email</label>
                            </div>
                            <div class="floating-input-group" :class="{ 'has-error': phoneError }">
                                <input v-model="form.contact_number" id="contact" type="tel" class="floating-input"
                                    placeholder=" " @input="validatePhoneNumber" maxlength="11" pattern="09[0-9]{9}"
                                    inputmode="numeric">
                                <label for="contact" class="floating-label"><i class="fa-solid fa-phone"></i> Contact Number
                                    (09XXXXXXXXX)</label>
                                <transition name="fade">
                                    <span v-if="phoneError" class="error-message">{{ phoneError }}</span>
                                </transition>
                            </div>
                            <div class="floating-input-group password-group">
                                <input 
  v-model="form.newPassword" 
  id="password" 
  :type="showPassword ? 'text' : 'password'"
  class="floating-input" 
  placeholder=" " 
  @input="checkForChanges"
  @keypress="preventSpace"
>
                                <label for="password" class="floating-label"><i class="fa-solid fa-lock"></i> Change
                                    Password (Optional)</label>
                                <button type="button" class="password-toggle" @click="showPassword = !showPassword">
                                    <i :class="showPassword ? 'fas fa-eye-slash' : 'fas fa-eye'"></i>
                                </button>
                            </div>
                            <div class="floating-input-group" v-if="hasCreatedDate()">
                                <input :value="getCreatedDate()" id="created" type="text"
                                    class="floating-input readonly filled" readonly placeholder=" ">
                                <label for="created" class="floating-label"><i class="fa-solid fa-user-plus"></i> Account
                                    Created</label>
                            </div>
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
import axios from 'axios';
import Swal from 'sweetalert2';
export default {
    name: 'UserProfileModal',
    props: {
        visible: {
            type: Boolean,
            required: true
        },
        userId: {
            type: Number,
            required: true
        },
        user: {
            type: Object,
            default: () => ({})
        }
    },
    data() {
        return {
            isLoading: false,
            form: {
                name: '',
                email: '',
                contact_number: '',
                newPassword: '',
                profile_photo_url: null,
                created_at: null
            },
            originalUser: {
                name: '',
                email: '',
                contact_number: '',
                newPassword: '',
                profile_photo_url: null,
                created_at: null
            },
            hasChanges: false,
            showPassword: false,
            isSaving: false,
            selectedImageFile: null,
            phoneError: null,
            imageKey: 0,
            internalShow: false,
            isVisible: false
        }
    },
    computed: {
        currentProfileImage() {
            if (this.selectedImageFile) {
                return URL.createObjectURL(this.selectedImageFile);
            }
            if (this.form.profile_photo_url && !this.form.profile_photo_url.includes('default-avatar')) {
                if (this.form.profile_photo_url.startsWith('http')) {
                    return this.form.profile_photo_url;
                }
                const cacheBuster = `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
                return `http://localhost:3000${this.form.profile_photo_url}?v=${cacheBuster}`;
            }
            return '/default-profile.png';
        }
    },
    watch: {
        visible(newVal) {
            if (newVal) {
                this.openModal();
                if (this.user && Object.keys(this.user).length > 0) {
                    this.initializeUserData();
                } else {
                    this.fetchUser();
                }
            } else {
                this.startClose();
            }
        },
        user: {
            handler(newUser) {
                if (newUser && Object.keys(newUser).length > 0) {
                    this.initializeUserData();
                }
            },
            deep: true,
            immediate: true
        }
    },
    mounted() {
        // Listen for escape key
        document.addEventListener('keydown', this.handleEscapeKey);
    },
    beforeUnmount() {
        // Cleanup
        document.removeEventListener('keydown', this.handleEscapeKey);

        // Clean up image URLs
        if (this.selectedImageFile) {
            URL.revokeObjectURL(URL.createObjectURL(this.selectedImageFile));
        }

        // Dispatch modal-closed event if modal is still open when unmounted
        if (this.isVisible) {
            document.dispatchEvent(new Event('modal-closed'));
        }
    },
    methods: {
        openModal() {
            this.isVisible = true;
            setTimeout(() => {
                this.internalShow = true;
                // Dispatch event when modal is fully opened
                document.dispatchEvent(new Event('modal-opened'));
            }, 10);
        },
        startClose() {
            this.internalShow = false;
        },
        finishClose() {
            this.isVisible = false;
            this.$emit('close');
            // Dispatch event when modal is fully closed
            document.dispatchEvent(new Event('modal-closed'));
        },
        closeModal() {
            if (this.selectedImageFile) {
                URL.revokeObjectURL(URL.createObjectURL(this.selectedImageFile));
                this.selectedImageFile = null;
            }
            this.startClose();
        },
        handleEscapeKey(event) {
            if (event.key === 'Escape' && this.isVisible) {
                console.log('Escape key pressed, closing modal');
                this.closeModal();
            }
        },
        hasCreatedDate() {
            const createdAt = this.form.created_at ||
                this.originalUser.created_at ||
                this.user?.created_at ||
                this.user?.createdAt ||
                this.user?.date_created;
            return !!createdAt;
        },
        initializeUserData() {
            console.log('=== INITIALIZING USER DATA ===');
            console.log('Received user prop:', this.user);
            // Create copies and ensure created_at is preserved
            this.form = {
                name: this.user.name || '',
                email: this.user.email || '',
                contact_number: this.user.contact_number ? String(this.user.contact_number) : '',
                newPassword: '',
                profile_photo_url: this.user.profile_photo_url || null,
                created_at: this.user.created_at || this.user.createdAt || this.user.date_created || null
            };
            console.log('Form after initialization:', this.form);
            this.originalUser = JSON.parse(JSON.stringify(this.form));
            this.hasChanges = false;
            this.selectedImageFile = null;
            this.imageKey = Date.now();
            // Force a re-render to ensure the date shows up
            this.$nextTick(() => {
                this.$forceUpdate();
            });
        },
        async fetchUser() {
            this.isLoading = true;
            try {
                const token = localStorage.getItem('authToken');
                const res = await axios.get(`http://localhost:3000/api/users/${this.userId}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                console.log('=== FETCHED USER DATA ===');
                console.log('API Response:', res.data);
                const userData = res.data;
                this.form = {
                    name: userData.name || '',
                    email: userData.email || '',
                    contact_number: userData.contact_number ? String(userData.contact_number) : '',
                    newPassword: '',
                    profile_photo_url: userData.profile_photo_url || null,
                    created_at: userData.created_at || userData.createdAt || userData.date_created || null
                };
                console.log('Form after fetch:', this.form);
                this.originalUser = JSON.parse(JSON.stringify(this.form));
                this.hasChanges = false;
                this.selectedImageFile = null;
                this.imageKey = Date.now();
                // Force a re-render
                this.$nextTick(() => {
                    this.$forceUpdate();
                });
            } catch (err) {
                console.error('Error fetching user:', err);
                Swal.fire({
                    toast: true,
                    position: 'top-end',
                    title: 'Failed to load user data',
                    showConfirmButton: false,
                    timer: 4000,
                    timerProgressBar: true,
                    didOpen: (toast) => {
                        toast.style.background = '#dc3545';
                        toast.style.color = '#fff';
                    },
                });
            } finally {
                this.isLoading = false;
            }
        },
        getCreatedDate() {
            // Try multiple fallback attempts to get the created date
            const createdAt = this.form.created_at ||
                this.originalUser.created_at ||
                this.user?.created_at ||
                this.user?.createdAt || // Try camelCase
                this.user?.date_created; // Try alternative field name
            if (!createdAt) {
                return 'Not available';
            }
            return this.formatDate(createdAt);
        },
        validatePhoneNumber(event) {
            let phone = event.target.value.replace(/\D/g, '');
            phone = phone.substring(0, 11);
            this.form.contact_number = phone;
            event.target.value = phone;
            if (phone && phone.length === 11) {
                if (!phone.startsWith('09')) {
                    this.phoneError = "Number must start with 09";
                } else {
                    this.phoneError = null;
                }
            } else if (phone && phone.length > 0) {
                this.phoneError = "Must be exactly 11 digits";
            } else {
                this.phoneError = null;
            }
            this.checkForChanges();
        },
        preventSpace(event) {
  if (event.key === ' ' || event.code === 'Space') {
    event.preventDefault();
  }
},
        handleImageUpload(event) {
            const file = event.target.files[0];
            if (!file) return;
            if (!file.type.startsWith('image/')) {
                Swal.fire({
                    toast: true,
                    position: 'top-end',
                    title: 'Please select a valid image file',
                    showConfirmButton: false,
                    timer: 3000,
                    timerProgressBar: true,
                    didOpen: (toast) => {
                        toast.style.background = '#dc3545';
                        toast.style.color = '#fff';
                    },
                });
                return;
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
                        toast.style.background = '#dc3545';
                        toast.style.color = '#fff';
                    },
                });
                return;
            }
            if (this.selectedImageFile) {
                URL.revokeObjectURL(URL.createObjectURL(this.selectedImageFile));
            }
            this.selectedImageFile = file;
            this.imageKey = Date.now();
            this.checkForChanges();
        },
        checkForChanges() {
            const currentFormState = {
                name: this.form.name,
                email: this.form.email,
                contact_number: this.form.contact_number,
                newPassword: this.form.newPassword
            };
            const originalFormState = {
                name: this.originalUser.name,
                email: this.originalUser.email,
                contact_number: this.originalUser.contact_number,
                newPassword: this.originalUser.newPassword || ''
            };
            const hasFormChanges = JSON.stringify(currentFormState) !== JSON.stringify(originalFormState);
            const hasImageChanges = this.selectedImageFile !== null;
            this.hasChanges = hasFormChanges || hasImageChanges;
        },
        async saveChanges() {
            if (this.form.contact_number &&
                (this.form.contact_number.length !== 11 ||
                    !this.form.contact_number.startsWith('09'))) {
                Swal.fire({
                    toast: true,
                    position: 'top-end',
                    title: 'Please enter a valid 11-digit phone number starting with 09',
                    showConfirmButton: false,
                    timer: 4000,
                    timerProgressBar: true,
                    didOpen: (toast) => {
                        toast.style.background = '#dc3545';
                        toast.style.color = '#fff';
                    },
                });
                return;
            }
            if (!this.hasChanges) return;
            this.isSaving = true;
            try {
                const formData = new FormData();
                formData.append('name', this.form.name);
                formData.append('email', this.form.email);
                formData.append('contact_number', this.form.contact_number);
                if (this.form.newPassword && this.form.newPassword.trim() !== '') {
                    formData.append('newPassword', this.form.newPassword);
                }
                if (this.selectedImageFile) {
                    formData.append('profile_photo', this.selectedImageFile);
                }
                const token = localStorage.getItem('authToken');
                const response = await axios.put(`http://localhost:3000/api/users/${this.userId}`, formData, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'multipart/form-data',
                    },
                });
                if (response.status === 200) {
                    Swal.fire({
                        toast: true,
                        position: 'top-end',
                        title: 'Profile updated successfully!',
                        showConfirmButton: false,
                        timer: 3000,
                        timerProgressBar: true,
                        didOpen: (toast) => {
                            toast.style.background = '#28a745';
                            toast.style.color = '#fff';
                        },
                    });
                    const updatedUser = response.data.user || response.data;
                    if (this.selectedImageFile) {
                        URL.revokeObjectURL(URL.createObjectURL(this.selectedImageFile));
                        this.selectedImageFile = null;
                    }
                    // Preserve the created_at when updating
                    this.form = {
                        ...updatedUser,
                        newPassword: '',
                        created_at: this.form.created_at || updatedUser.created_at
                    };
                    this.originalUser = JSON.parse(JSON.stringify(this.form));
                    this.hasChanges = false;
                    this.imageKey = Date.now();
                    setTimeout(() => {
                        this.$emit('updated', updatedUser);
                    }, 100);
                    setTimeout(() => {
                        this.closeModal();
                    }, 500);
                }
            } catch (error) {
                console.error('Failed to save changes:', error);
                Swal.fire({
                    toast: true,
                    position: 'top-end',
                    title: error.response?.data?.message || 'Update failed',
                    showConfirmButton: false,
                    timer: 4000,
                    timerProgressBar: true,
                    didOpen: (toast) => {
                        toast.style.background = '#dc3545';
                        toast.style.color = '#fff';
                    },
                });
            } finally {
                this.isSaving = false;
            }
        },
        formatDate(dateString) {
            if (!dateString) {
                return 'Not available';
            }
            try {
                const date = new Date(dateString);
                if (isNaN(date.getTime())) {
                    return 'Invalid date';
                }
                const options = { year: 'numeric', month: 'long', day: 'numeric' };
                return date.toLocaleDateString(undefined, options);
            } catch (error) {
                console.error('Date formatting error:', error);
                return 'Date format error';
            }
        },
        handleImageError(e) {
            e.target.src = '/default-profile.png';
        }
    }
}
</script>

<style scoped>
@import "@/assets/css/pet_owner/components/user-profile.css";
</style>