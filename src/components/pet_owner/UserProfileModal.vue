<template>
    <div class="modal-overlay" v-if="isVisible" @click.self="startClose">
        <transition name="modal-transition" appear @after-leave="finishClose">
            <div class="modal-content" v-if="internalShow" @click.stop>
                <div class="modal-header">
                    <h3>Edit Profile</h3>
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
                                <input v-model="form.email" id="email" type="email" class="floating-input" placeholder=" "
                                    @input="checkForChanges" required>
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
                                <input v-model="form.newPassword" id="password" :type="showPassword ? 'text' : 'password'"
                                    class="floating-input" placeholder=" " @input="checkForChanges">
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
        console.log('🎯 Modal component mounted');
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
        console.log('🧹 Modal component cleanup completed');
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
                console.log('⌨️ Escape key pressed, closing modal');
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
/* OVERLAY - NO TRANSITION - Same as AccountModal */
.modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(0, 0, 0, 0.5);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 1200;
    transition: none !important;
    padding: 1rem;
}

/* MODAL TRANSITION STYLES - BOTH DIRECTIONS */
.modal-transition-enter-active,
.modal-transition-leave-active {
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    will-change: transform, opacity;
}

.modal-transition-enter-from,
.modal-transition-leave-to {
    opacity: 0;
    transform: scale(0.95) translateY(10px);
}

.modal-transition-enter-to,
.modal-transition-leave-from {
    opacity: 1;
    transform: scale(1) translateY(0);
}

/* MODAL CONTENT STYLES */
.modal-content {
    background-color: white;
    border-radius: 12px;
    width: 90%;
    max-width: 700px;
    max-height: calc(100vh - 2rem);
    overflow-y: auto;
    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
    transform-origin: center center;
}

.modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1.1rem 2rem;
    background-color: var(--primary);
    color: white;
}

.modal-header h3 {
    margin: 0;
    font-size: 1.2rem;
    font-weight: 500;
}

.close-btn {
    background: none;
    border: none;
    color: white;
    font-size: 1.2rem;
    cursor: pointer;
    padding: 0.3rem;
    border-radius: 4px;
    transition: background-color 0.2s;
}

.close-btn:hover {
    background-color: rgba(255, 255, 255, 0.1);
}

.modal-body {
    padding: 2rem;
}

.spinner {
    text-align: center;
    margin: 2rem 0;
    color: var(--primary);
    font-size: 1.2rem;
}

.profile-section {
    display: flex;
    align-items: flex-start;
    gap: 2rem;
    margin-bottom: 2rem;
    padding-bottom: 1.5rem;
    border-bottom: 1px solid #eee;
}

.profile-avatar-container {
    position: relative;
    flex-shrink: 0;
}

.profile-avatar {
    width: 100px;
    height: 100px;
    border-radius: 50%;
    object-fit: cover;
    border: 2px solid var(--primary);
    background-color: #f5f5f5;
}

.avatar-edit-btn {
    position: absolute;
    bottom: 4px;
    right: 4px;
    background-color: var(--primary);
    color: white;
    border: none;
    border-radius: 50%;
    width: 28px;
    height: 28px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    font-size: 0.8rem;
    transition: background-color 0.2s;
}

.avatar-edit-btn:hover {
    background-color: #4e2a54;
}

.profile-info {
    flex: 1;
    margin-top: 1.3rem;
}

.form-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1.5rem;
}

.floating-input-group {
    position: relative;
    margin-bottom: 0.5rem;
    transition: margin-bottom 0.2s ease;
}

.floating-input-group.has-error {
    margin-bottom: 1.8rem;
}

.floating-input {
    width: 100%;
    padding: 1rem;
    border: 1px solid #ddd;
    border-radius: 8px;
    font-size: 0.8rem;
    background-color: white;
    transition: border-color 0.2s;
    box-sizing: border-box;
}

.floating-input:focus {
    outline: none;
    border-color: var(--primary);
}

.floating-input.readonly {
    background-color: #f8f9fa;
    color: #6c757d;
    cursor: not-allowed;
}

.floating-label {
    position: absolute;
    left: 1rem;
    top: 1rem;
    font-size: 0.8rem;
    color: #999;
    pointer-events: none;
    transition: all 0.2s;
    background-color: white;
    padding: 0 0.3rem;
}

.floating-input:focus+.floating-label,
.floating-input:not(:placeholder-shown)+.floating-label {
    top: -0.5rem;
    left: 0.8rem;
    font-size: 0.8rem;
    color: var(--primary);
}

/* Force readonly fields to always show label above */
.floating-input.readonly+.floating-label {
    top: -0.5rem !important;
    left: 0.8rem !important;
    font-size: 0.8rem !important;
    color: var(--primary) !important;
    background-color: #f8f9fa !important;
}

/* Additional class for filled readonly inputs */
.floating-input.filled+.floating-label {
    top: -0.5rem;
    left: 0.8rem;
}

.password-group {
    position: relative;
}

.password-toggle {
    position: absolute;
    right: 1rem;
    top: 50%;
    transform: translateY(-50%);
    background: none;
    border: none;
    color: #999;
    cursor: pointer;
    padding: 0.3rem;
}

.password-toggle:hover {
    color: var(--primary);
}

.modal-footer {
    display: flex;
    justify-content: flex-end;
    gap: 1rem;
    padding: 1.5rem 2rem;
    border-top: 1px solid #eee;
    background-color: #fafafa;
}

.error-message {
    position: absolute;
    bottom: -1.2rem;
    left: 0;
    color: #dc3545;
    font-size: 0.75rem;
    padding: 0.1rem 0.5rem;
    opacity: 0;
    transform: translateY(-5px);
    transition: all 0.2s ease;
}

.floating-input-group.has-error .error-message {
    opacity: 1;
    transform: translateY(0);
}

.btn {
    padding: 0.8rem 1.5rem;
    border-radius: 8px;
    font-size: 0.9rem;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    transition: all 0.2s;
    border: none;
    font-weight: 500;
}

.btn:disabled {
    opacity: 0.6;
    cursor: not-allowed;
}

.btn-save {
    background-color: var(--primary);
    color: white;
    margin-left: auto;
}

.btn-save:hover:not(:disabled) {
    background-color: #4e2a54;
}

.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.2s;
}

.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}

/* Mobile Responsive - Clean and Simple */
@media (max-width: 768px) {
    .modal-overlay {
        padding: 0.5rem;
        align-items: flex-start;
        padding-top: 2rem;
    }

    .modal-content {
        width: 100%;
        max-width: none;
        border-radius: 8px;
        max-height: calc(100vh - 4rem);
    }

    .modal-header {
        padding: 1rem 1.5rem;
    }

    .modal-header h3 {
        font-size: 1.1rem;
    }

    .modal-body {
        padding: 1.5rem;
    }

    .profile-section {
        flex-direction: column;
        align-items: center;
        text-align: center;
        gap: 1rem;
    }

    .profile-info {
        width: 100%;
        margin-top: 0;
    }

    .form-grid {
        grid-template-columns: 1fr;
        gap: 1.2rem;
    }

    .modal-footer {
        padding: 1.2rem 1.5rem;
        flex-direction: column;
        gap: 0.8rem;
    }

    .btn {
        width: 100%;
        margin-left: 0;
        justify-content: center;
    }
}

@media (max-width: 480px) {
    .modal-overlay {
        padding: 0.25rem;
        padding-top: 1rem;
    }

    .modal-content {
        border-radius: 6px;
        max-height: calc(100vh - 2rem);
    }

    .modal-header {
        padding: 0.9rem 1.2rem;
    }

    .modal-body {
        padding: 1.2rem;
    }

    .profile-avatar {
        width: 80px;
        height: 80px;
    }

    .avatar-edit-btn {
        width: 24px;
        height: 24px;
        font-size: 0.7rem;
    }

    .floating-input {
        padding: 0.9rem;
        font-size: 0.85rem;
    }

    .floating-label {
        font-size: 0.8rem;
    }

    .modal-footer {
        padding: 1rem 1.2rem;
    }

    .btn {
        padding: 0.9rem 1.2rem;
        font-size: 0.85rem;
    }
}
</style>