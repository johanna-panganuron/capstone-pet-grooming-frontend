<!-- src/components/owner/AppointmentDetailsModal.vue -->
<template>
    <div v-if="show" class="modal-overlay" @click="closeModal">
        <div class="modal-container" @click.stop>
            <div class="modal-header">
                <h2>Appointment Details</h2>
                <button @click="closeModal" class="close-btn">
                    <i class="fas fa-times"></i>
                </button>
            </div>

            <div class="modal-body" v-if="appointment">
                <!-- Appointment Information -->
                <div class="detail-section">
                    <div class="section-header">
                        <i class="fas fa-info-circle"></i>
                        <h3>Appointment Information</h3>
                    </div>
                    <div class="detail-grid">
                        <div class="detail-item">
                            <label>Appointment ID:</label>
                            <span class="value">#{{ appointment.id }}</span>
                        </div>
                        <div class="detail-item" v-if="appointment.daily_queue_number">
                            <label>Queue Number:</label>
                            <span class="queue-badge">#{{ appointment.daily_queue_number }}</span>
                        </div>
                        <div class="detail-item">
                            <label>Status:</label>
                            <span class="status-badge" :class="appointment.status">
                                {{ formatStatus(appointment.status) }}
                            </span>
                        </div>
                        <div class="detail-item">
                            <label>Payment Status:</label>
                            <span class="status-badge" :class="getPaymentStatusClass(appointment)">
                                {{ getPaymentStatusDisplay(appointment) }}
                            </span>
                        </div>
                        <div class="detail-item" v-if="appointment.payment_method">
                            <label>Payment Method:</label>
                            <span class="value">{{ formatPaymentMethod(appointment.payment_method) }}</span>
                        </div>
                        <div class="detail-item">
                            <label>Preferred Date:</label>
                            <span class="value">{{ formatDate(appointment.preferred_date) }}</span>
                        </div>
                        <div class="detail-item">
                            <label>Preferred Time:</label>
                            <span class="value">{{ formatTime(appointment.preferred_time) }}</span>
                        </div>

                        <div class="detail-item" v-if="appointment.actual_date">
                            <label>Actual Date:</label>
                            <span class="value">{{ formatDate(appointment.actual_date) }}</span>
                        </div>
                        <div class="detail-item" v-if="appointment.actual_time">
                            <label>Actual Time:</label>
                            <span class="value">{{ formatTime(appointment.actual_time) }}</span>
                        </div>
                        <div class="detail-item">
                            <label>Created:</label>
                            <span class="value">{{ formatDateTime(appointment.created_at) }}</span>
                        </div>
                        <div class="detail-item" v-if="appointment.updated_at !== appointment.created_at">
                            <label>Last Updated:</label>
                            <span class="value">{{ formatDateTime(appointment.updated_at) }}</span>
                        </div>
                    </div>
                </div>
                <!-- Grooming Session Information -->
                <div class="detail-section"
                    v-if="appointment.queue_number || appointment.session_duration || appointment.session_data">
                    <div class="section-header">
                        <i class="fas fa-clock"></i>
                        <h3>Grooming Session Information</h3>
                    </div>
                    <div class="detail-grid">
                        <div class="detail-item" v-if="appointment.session_duration">
                            <label>Session Duration:</label>
                            <span class="value">{{ formatDuration(appointment.session_duration) }}</span>
                        </div>
                        <div class="detail-item" v-if="appointment.session_data?.start_time">
                            <label>Session Started:</label>
                            <span class="value">{{ formatDateTime(appointment.session_data.start_time) }}</span>
                        </div>
                        <div class="detail-item" v-if="appointment.session_data?.end_time">
                            <label>Session Ended:</label>
                            <span class="value">{{ formatDateTime(appointment.session_data.end_time) }}</span>
                        </div>
                    </div>
                </div>
                <!-- Cancellation Information -->
                <div class="detail-section" v-if="appointment.status === 'cancelled'">
                    <div class="section-header">
                        <i class="fas fa-ban"></i>
                        <h3>Cancellation Details</h3>
                    </div>

                    <div class="cancellation-card">
                        <div class="cancellation-header">
                            <i class="fas fa-exclamation-circle"></i>
                            <h4>Appointment Cancelled</h4>
                        </div>

                        <div class="cancellation-details">
                            <div class="cancellation-item" v-if="appointment.cancelled_reason">
                                <div class="cancellation-label">
                                    <i class="fas fa-comment"></i>
                                    <span>Reason:</span>
                                </div>
                                <div class="cancellation-value">{{ appointment.cancelled_reason }}</div>
                            </div>

                            <div class="cancellation-item" v-if="appointment.cancelled_by_role">
                                <div class="cancellation-label">
                                    <i class="fas fa-user"></i>
                                    <span>Cancelled By:</span>
                                </div>
                                <div class="cancellation-value">
                                    <span class="role-badge" :class="`role-${appointment.cancelled_by_role}`">
                                        {{ formatCancelledBy(appointment.cancelled_by_role) }}
                                    </span>
                                </div>
                            </div>

                            <div class="cancellation-item" v-if="appointment.cancelled_at">
                                <div class="cancellation-label">
                                    <i class="fas fa-clock"></i>
                                    <span>Cancelled On:</span>
                                </div>
                                <div class="cancellation-value">{{ formatDateTime(appointment.cancelled_at) }}</div>
                            </div>
                        </div>
                    </div>
                </div>
                <!-- Customer Information -->
                <div class="detail-section">
                    <div class="section-header">
                        <i class="fas fa-user"></i>
                        <h3>Customer Information</h3>
                    </div>

                    <div class="customer-info-card">
                        <div class="customer-avatar">
                            <img v-if="appointment.owner?.profile_photo_url || appointment.profile_photo_url"
                                :src="`http://localhost:3000${appointment.owner?.profile_photo_url || appointment.profile_photo_url}`"
                                :alt="appointment.owner?.name || appointment.owner_name" class="customer-photo"
                                @error="handleImageError"
                                @load="console.log('Customer image loaded:', appointment.owner?.profile_photo_url || appointment.profile_photo_url)" />
                            <div v-else class="customer-placeholder">
                                <i class="fas fa-user"></i>
                            </div>
                        </div>
                        <div class="customer-details">
                            <h4>{{ appointment.owner?.name || appointment.owner_name || 'Unknown Customer' }}</h4>
                            <div class="customer-info-grid">
                                <!-- <div class="customer-info-item" v-if="appointment.owner?.email || appointment.email">
                                    <label>Email:</label>
                                    <span>{{ appointment.owner?.email || appointment.email }}</span>
                                </div> -->
                                <div class="customer-info-item" v-if="appointment.owner?.phone || appointment.phone_number">
                                    <label>Phone:</label>
                                    <span>{{ appointment.owner?.phone || appointment.phone_number }}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Pet Information -->
                <div class="detail-section">
                    <div class="section-header">
                        <i class="fas fa-paw"></i>
                        <h3>Pet Information</h3>
                    </div>

                    <div class="pet-info-card">
                        <div class="pet-avatar">
                            <img v-if="appointment.pet?.photo_url"
                                :src="`http://localhost:3000${appointment.pet.photo_url}`" :alt="appointment.pet.name"
                                class="pet-photo" @error="handleImageError"
                                @load="console.log('Pet image loaded:', appointment.pet.photo_url)" />
                            <div v-else class="pet-placeholder">
                                <i class="fas fa-paw"></i>
                            </div>
                        </div>
                        <div class="pet-details">
                            <h4>{{ appointment.pet?.name || 'Unknown Pet' }}</h4>
                            <div class="pet-info-grid">
                                <div class="pet-info-item">
                                    <label>Species:</label>
                                    <span>{{ formatSpecies(appointment.pet?.species) }}</span>
                                </div>
                                <div class="pet-info-item">
                                    <label>Breed:</label>
                                    <span>{{ appointment.pet?.breed || 'Mixed' }}</span>
                                </div>
                                <div class="pet-info-item">
                                    <label>Size:</label>
                                    <span class="size-badge">{{ formatPetSize(appointment.pet?.size) || 'Medium' }}</span>
                                </div>
                                <div class="pet-info-item">
                                    <label>Gender:</label>
                                    <span>{{ formatGender(appointment.pet?.gender) }}</span>
                                </div>

                            </div>
                        </div>
                    </div>
                </div>

                <!-- Service Information -->
                <div class="detail-section">
                    <div class="section-header">
                        <i class="fas fa-cut"></i>
                        <h3>Service Information</h3>
                    </div>

                    <!-- Primary Service -->
                    <div class="service-card primary-service">
                        <div class="service-header">
                            <i class="fas fa-star"></i>
                            <h4>Primary Service</h4>
                        </div>
                        <div class="service-details-grid">
                            <div class="service-detail-item">
                                <label>Service:</label>
                                <span class="service-name">{{ appointment.service_name || 'Service not available' }}</span>
                            </div>
                            <div class="service-detail-item" v-if="appointment.service_category">
                                <label>Category:</label>
                                <span class="service-category">{{ appointment.service_category }}</span>
                            </div>
                            <div class="service-detail-item">
                                <label>Base Price:</label>
                                <span class="price-amount">₱{{ parseFloat(appointment.base_price || 0).toFixed(2) }}</span>
                            </div>
                            <div class="service-detail-item" v-if="appointment.service_duration">
                                <label>Duration:</label>
                                <span class="value">{{ appointment.service_duration }} minutes</span>
                            </div>
                        </div>

                        <!-- Service Description -->
                        <div v-if="appointment.service_description" class="service-description">
                            <label>Description:</label>
                            <p>{{ appointment.service_description }}</p>
                        </div>
                    </div>
                    <!-- Special Notes -->
                    <div class="detail-section" v-if="appointment.special_notes">
                        <div class="section-header">
                            <i class="fas fa-sticky-note"></i>
                            <h3>Special Notes</h3>
                        </div>
                        <div class="notes-content">{{ appointment.special_notes }}</div>
                    </div>
                    <!-- Additional Services -->
                    <div v-if="appointment.additional_services && appointment.additional_services.length > 0"
                        class="additional-services-section">
                        <div class="additional-services-header">
                            <i class="fas fa-plus-circle"></i>
                            <h4>Additional Services</h4>
                        </div>

                        <div class="additional-services-list">
                            <div v-for="service in appointment.additional_services"
                                :key="service.appointment_service_id || service.id" class="service-item">
                                <div class="service-info">
                                    <div class="service-name">{{ service.name || service.service_name }}</div>
                                    <div class="service-category" v-if="service.category">{{ service.category }}</div>
                                    <div class="service-description" v-if="service.description">{{ service.description }}
                                    </div>
                                </div>
                                <div class="service-details">
                                    <div class="service-price">₱{{ parseFloat(service.price || service.service_price ||
                                        0).toFixed(2) }}</div>
                                    <div class="service-payment" v-if="service.payment_method">
                                        <span class="payment-method">{{ formatPaymentMethod(service.payment_method)
                                        }}</span>
                                    </div>
                                    <div class="service-date" v-if="service.added_at">Added: {{
                                        formatDateTime(service.added_at) }}</div>
                                </div>
                            </div>
                        </div>

                        <div class="additional-services-total">
                            <div class="total-label">Additional Services Total:</div>
                            <div class="total-price">₱{{ calculateAdditionalServicesTotal().toFixed(2) }}</div>
                        </div>
                    </div>

                    <!-- Combined Service Summary -->
                    <div v-if="appointment.additional_services && appointment.additional_services.length > 0"
                        class="combined-summary">
                        <div class="summary-header">
                            <i class="fas fa-list"></i>
                            <h4>Combined Service</h4>
                        </div>
                        <div class="combined-service-name">{{ getCombinedServiceName() }}</div>
                    </div>
                </div>

                <!-- Pricing Breakdown -->
                <div class="detail-section">
                    <div class="section-header">
                        <i class="fas fa-calculator"></i>
                        <h3>Pricing Breakdown</h3>
                    </div>

                    <div class="pricing-card">
                        <div class="pricing-item">
                            <span class="pricing-label">Base Service:</span>
                            <span class="pricing-amount">₱{{ parseFloat(appointment.base_price || 0).toFixed(2) }}</span>
                        </div>

                        <div v-if="appointment.additional_services && appointment.additional_services.length > 0"
                            class="pricing-item">
                            <span class="pricing-label">Additional Services:</span>
                            <span class="pricing-amount">₱{{ calculateAdditionalServicesTotal().toFixed(2) }}</span>
                        </div>

                        <div v-if="appointment.matted_coat_fee && appointment.matted_coat_fee > 0"
                            class="pricing-item matted-fee">
                            <span class="pricing-label">Matted Coat Fee:</span>
                            <span class="pricing-amount">₱{{ parseFloat(appointment.matted_coat_fee).toFixed(2) }}</span>
                        </div>

                        <div class="pricing-separator"></div>

                        <div class="pricing-item total">
                            <span class="pricing-label">Total Amount:</span>
                            <span class="pricing-amount">₱{{ parseFloat(appointment.total_amount || 0).toFixed(2) }}</span>
                        </div>
                    </div>
                </div>



                <!-- Before & After Images Section -->
                <div class="detail-section"
                    v-if="appointment.has_images || appointment.before_image || appointment.after_image">
                    <div class="section-header">
                        <i class="fas fa-images"></i>
                        <h3>Before & After Photos</h3>

                    </div>

                    <div class="images-container">
                        <div class="image-group">
                            <h4 class="image-title">Before Grooming</h4>
                            <div class="image-wrapper">
                                <img v-if="appointmentImages?.beforeImage || appointment.before_image"
                                    :src="getImageUrl(appointmentImages?.beforeImage || appointment.before_image)"
                                    alt="Before grooming" class="grooming-image" @error="handleBeforeImageError"
                                    @click="openImageModal(appointmentImages?.beforeImage || appointment.before_image, 'before')" />
                                <div v-else class="image-placeholder">
                                    <i class="fas fa-image"></i>
                                    <span>No before image available</span>
                                </div>
                            </div>
                        </div>

                        <div class="image-group">
                            <h4 class="image-title">After Grooming</h4>
                            <div class="image-wrapper">
                                <img v-if="appointmentImages?.afterImage || appointment.after_image"
                                    :src="getImageUrl(appointmentImages?.afterImage || appointment.after_image)"
                                    alt="After grooming" class="grooming-image" @error="handleAfterImageError"
                                    @click="openImageModal(appointmentImages?.afterImage || appointment.after_image, 'after')" />
                                <div v-else class="image-placeholder">
                                    <i class="fas fa-image"></i>
                                    <span>No after image available</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div v-if="appointmentImages?.notes || appointment.upload_notes" class="image-notes">
                        <h4>Grooming Notes:</h4>
                        <p>{{ appointmentImages?.notes || appointment.upload_notes }}</p>
                    </div>
                </div>

                <!-- Groomer Information -->
                <div class="detail-section">
                    <div class="section-header">
                        <i class="fas fa-user-tie"></i>
                        <h3>Groomer Assigned</h3>
                    </div>

                    <div v-if="appointment.groomer || appointment.groomer_name || appointment.groomer_id"
                        class="groomer-info-card">
                        <div class="groomer-avatar">
                            <img v-if="appointment.groomer?.profile_picture"
                                :src="`http://localhost:3000${appointment.groomer.profile_picture}`"
                                :alt="appointment.groomer.name || appointment.groomer_name" class="groomer-photo"
                                @error="handleGroomerImageError" />
                            <div v-else class="groomer-placeholder">
                                <i class="fas fa-user-tie"></i>
                            </div>
                        </div>
                        <div class="groomer-details">
                            <h4>{{ appointment.groomer?.name || appointment.groomer_name || 'Assigned Groomer' }}</h4>
                            <div class="groomer-info-grid" v-if="appointment.groomer">
                                <!-- <div class="groomer-info-item" v-if="appointment.groomer.email">
                                    <label>Email:</label>
                                    <span>{{ appointment.groomer.email }}</span>
                                </div>
                                <div class="groomer-info-item" v-if="appointment.groomer.phone">
                                    <label>Phone:</label>
                                    <span>{{ appointment.groomer.phone }}</span>
                                </div> -->

                            </div>
                        </div>
                    </div>

                    <div v-else class="no-groomer-message">
                        <i class="fas fa-clock"></i>
                        <span>No groomer assigned yet</span>
                    </div>
                </div>

                <!-- Reschedule History -->
                <div class="detail-section"
                    v-if="appointment.reschedule_history && appointment.reschedule_history.length > 0">
                    <div class="section-header">
                        <i class="fas fa-calendar-alt"></i>
                        <h3>Reschedule History</h3>
                    </div>

                    <div class="reschedule-list">
                        <div v-for="(reschedule, index) in appointment.reschedule_history" :key="index"
                            class="reschedule-item">
                            <div class="reschedule-header">
                                <div class="reschedule-info">
                                    <i class="fas fa-clock"></i>
                                    <span class="reschedule-title">Reschedule #{{ index + 1 }}</span>
                                </div>
                                <span class="reschedule-date">{{ formatDateTime(reschedule.rescheduled_at) }}</span>
                            </div>

                            <div class="reschedule-details">
                                <div class="schedule-change">
                                    <div class="old-schedule">
                                        <label>Previous Schedule:</label>
                                        <div class="schedule-info">
                                            <span class="date-info">{{ formatDate(reschedule.old_date) }}</span>
                                            <span class="time-info">{{ formatTime(reschedule.old_time) }}</span>
                                        </div>
                                    </div>
                                    <div class="arrow-separator">
                                        <i class="fas fa-arrow-right"></i>
                                    </div>
                                    <div class="new-schedule">
                                        <label>New Schedule:</label>
                                        <div class="schedule-info">
                                            <span class="date-info">{{ formatDate(reschedule.new_date) }}</span>
                                            <span class="time-info">{{ formatTime(reschedule.new_time) }}</span>
                                        </div>
                                    </div>
                                </div>

                                <div class="reschedule-meta">
                                    <div class="reschedule-by" v-if="reschedule.rescheduled_by">
                                        <i class="fas fa-user"></i>
                                        <span>Rescheduled by: {{ formatRescheduleBy(reschedule.rescheduled_by) }}</span>
                                    </div>
                                    <div class="reschedule-reason" v-if="reschedule.reason">
                                        <i class="fas fa-comment"></i>
                                        <span>Reason: {{ reschedule.reason }}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>


                <!-- Rating Information -->
                <div class="detail-section" v-if="appointment.has_rating || appointment.rating_data">
                    <div class="section-header">
                        <i class="fas fa-star"></i>
                        <h3>Customer Rating & Review</h3>
                    </div>



                    <div class="rating-display-card" v-if="appointment.rating_data">
                        <!-- Rest of rating display code stays the same -->
                        <div class="rating-overview">
                            <div class="main-rating">
                                <div class="rating-stars">
                                    <i v-for="star in 5" :key="star" class="fas fa-star"
                                        :class="{ 'filled': star <= appointment.rating_data.rating }"></i>
                                </div>
                                <div class="rating-number">{{ appointment.rating_data.rating }}/5</div>
                                <div class="rating-date">Rated on {{ formatDateTime(appointment.rating_data.created_at) }}
                                </div>
                            </div>
                        </div>

                        <!-- Aspect Ratings -->
                        <div class="aspect-ratings" v-if="hasAspectRatings()">
                            <h4>Service Aspects</h4>
                            <div class="aspects-grid">
                                <div class="aspect-item" v-if="appointment.rating_data.staff_rating > 0">
                                    <label>Staff Friendliness</label>
                                    <div class="aspect-stars">
                                        <i v-for="star in 5" :key="`staff-${star}`" class="fas fa-star"
                                            :class="{ 'filled': star <= appointment.rating_data.staff_rating }"></i>
                                        <span class="aspect-score">{{ appointment.rating_data.staff_rating }}/5</span>
                                    </div>
                                </div>

                                <div class="aspect-item" v-if="appointment.rating_data.service_rating > 0">
                                    <label>Service Quality</label>
                                    <div class="aspect-stars">
                                        <i v-for="star in 5" :key="`service-${star}`" class="fas fa-star"
                                            :class="{ 'filled': star <= appointment.rating_data.service_rating }"></i>
                                        <span class="aspect-score">{{ appointment.rating_data.service_rating }}/5</span>
                                    </div>
                                </div>

                                <div class="aspect-item" v-if="appointment.rating_data.cleanliness_rating > 0">
                                    <label>Cleanliness</label>
                                    <div class="aspect-stars">
                                        <i v-for="star in 5" :key="`clean-${star}`" class="fas fa-star"
                                            :class="{ 'filled': star <= appointment.rating_data.cleanliness_rating }"></i>
                                        <span class="aspect-score">{{ appointment.rating_data.cleanliness_rating }}/5</span>
                                    </div>
                                </div>

                                <div class="aspect-item" v-if="appointment.rating_data.value_rating > 0">
                                    <label>Value for Money</label>
                                    <div class="aspect-stars">
                                        <i v-for="star in 5" :key="`value-${star}`" class="fas fa-star"
                                            :class="{ 'filled': star <= appointment.rating_data.value_rating }"></i>
                                        <span class="aspect-score">{{ appointment.rating_data.value_rating }}/5</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Review Text -->
                        <div class="review-display" v-if="appointment.rating_data.review">
                            <h4>Customer Review</h4>
                            <div class="review-content">
                                <i class="fas fa-quote-left"></i>
                                <p>{{ appointment.rating_data.review }}</p>
                                <i class="fas fa-quote-right"></i>
                            </div>
                        </div>
                    </div>
                </div>

            </div>

            <!-- In the modal-footer section -->
            <div class="modal-footer">
                <button @click="closeModal" class="secondary-btn">
                    <i class="fas fa-times"></i> Close
                </button>
                <!-- Download Receipt button - only show for completed appointments -->
    <button v-if="appointment.status === 'completed'" @click="downloadReceipt" class="receipt-btn">
        <i class="fas fa-download"></i> Download Receipt
    </button>
                <!-- Only show Assign Groomer button when status is 'confirmed' -->
                <button v-if="canAssignGroomer && appointment.status === 'confirmed'" @click="assignGroomer"
                    class="assign-btn">
                    <i class="fas fa-user-plus"></i> {{ appointment.groomer_id ? 'Change Groomer' : 'Assign Groomer' }}
                </button>
                <button v-if="canAddService" @click="addService" class="service-btn">
                    <i class="fas fa-plus"></i> Add Service
                </button>
            </div>
        </div>
    </div>

    <!-- Image Modal for fullscreen view -->
    <div v-if="showImageModal" class="image-modal-overlay" @click="closeImageModal">
        <div class="image-modal-container" @click.stop>
            <div class="image-modal-header">
                <h3>{{ imageModalType === 'before' ? 'Before Grooming' : 'After Grooming' }}</h3>
                <button @click="closeImageModal" class="image-modal-close">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="image-modal-body">
                <img :src="getImageUrl(selectedImage)" :alt="imageModalType + ' grooming'" class="modal-full-image" />
            </div>
        </div>
    </div>
</template>
  
<script>
export default {
    name: 'AppointmentDetailsModal',
    props: {
        show: {
            type: Boolean,
            required: true,
            handler(isShowing) {
                if (isShowing && this.appointment && this.appointment.id) {
                    this.fetchRatingData(this.appointment.id);
                }
            }
        },
        appointment: {
            type: Object,
            default: null
        }
    },
    emits: ['close', 'appointment-updated', 'edit', 'assign-groomer', 'add-service'],
    data() {
        return {
            showImageModal: false,
            selectedImage: null,
            imageModalType: null,
            appointmentImages: null,
            loadingImages: false,
            imageLoadError: false
        };
    },
    computed: {
        hasRescheduleHistory() {
            const hasHistory = this.appointment?.reschedule_history && this.appointment.reschedule_history.length > 0;
            return hasHistory;
        }
        ,
        canEditAppointment() {
            return this.appointment && ['pending', 'confirmed'].includes(this.appointment.status);
        },
        canAssignGroomer() {
            return this.appointment && this.appointment.status === 'confirmed';
        },
        shouldShowImages() {
            const hasImages = this.appointment?.has_images;
            const hasBefore = !!this.appointment?.before_image;
            const hasAfter = !!this.appointment?.after_image;

            console.log('Image debug:', {
                appointment_id: this.appointment?.id,
                has_images: hasImages,
                before_image: this.appointment?.before_image,
                after_image: this.appointment?.after_image,
                should_show: hasImages || hasBefore || hasAfter
            });

            return hasImages || hasBefore || hasAfter;
        },
        canAddService() {
            return this.appointment && ['confirmed'].includes(this.appointment.status);
        }

    },
    mounted() {
        if (this.appointment) {
            console.log('🔍 DEBUGGING: Appointment data on mount:', this.appointment);
            console.log('🔍 DEBUGGING: Reschedule history on mount:', this.appointment.reschedule_history);
            console.log('🔍 DEBUGGING: Reschedule history length:', this.appointment.reschedule_history?.length);
        }
    },
    watch: {
        show: {
            handler(isShowing) {
                if (isShowing && this.appointment && this.appointment.id) {
                    console.log('Modal opened for appointment:', this.appointment.id);
                    // Remove this line to prevent object mutation:
                    // this.fetchCompleteAppointmentDetails(this.appointment.id);

                    this.fetchRatingData(this.appointment.id);

                    if (this.appointment.status === 'completed' || this.appointment.has_images) {
                        this.loadAppointmentImages();
                    }
                }
            },
            immediate: true

        },
        appointment: {
            handler(newAppointment) {
                if (newAppointment && newAppointment.id) {
                    console.log('Appointment data updated:', newAppointment);
                    console.log('Reschedule history:', newAppointment.reschedule_history);
                }
            },
            immediate: true,
            deep: true // ✅ ADD DEEP WATCHING TO DETECT NESTED CHANGES
        }
    },
    methods: {
        downloadReceipt() {
    if (!this.appointment || this.appointment.status !== 'completed') {
        console.error('Cannot download receipt for non-completed appointment');
        return;
    }
    
    // Generate and download receipt
    this.generateReceiptPDF();
},

async generateReceiptPDF() {
    try {
        const token = localStorage.getItem('authToken');
        
        // Call your backend endpoint to generate receipt
        const response = await fetch(`http://localhost:3000/api/owner/appointments/${this.appointment.id}/receipt`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        
        if (response.ok) {
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `receipt-${this.appointment.id}-${this.appointment.pet?.name || 'appointment'}.pdf`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
        } else {
            throw new Error('Failed to generate receipt');
        }
    } catch (error) {
        console.error('Error downloading receipt:', error);
        // You can add a toast notification here
        alert('Error downloading receipt. Please try again.');
    }
},

        async fetchCompleteAppointmentDetails(appointmentId) {
            try {
                console.log('Fetching complete appointment details for ID:', appointmentId);

                const token = localStorage.getItem('authToken');
                if (!token) {
                    console.error('No auth token found');
                    return;
                }

                const response = await fetch(`http://localhost:3000/api/owner/appointments/${appointmentId}`, {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });

                if (response.ok) {
                    const result = await response.json();
                    console.log('Complete appointment data received:', result.data);

                    if (result.data) {
                        // Don't update the original appointment object - emit the updated data instead
                        this.$emit('appointment-updated', result.data);
                    }
                } else {
                    console.error('API Error:', response.status, response.statusText);
                }
            } catch (error) {
                console.error('Error fetching complete appointment details:', error);
            }
        },
        // ✅ ADD THIS METHOD TO FETCH RATING DATA
        async fetchRatingData(appointmentId) {
            try {
                console.log('🌟 Fetching rating for appointment:', appointmentId);

                // Use localStorage instead of store
                const token = localStorage.getItem('authToken');
                if (!token) {
                    console.error('❌ No auth token found in localStorage');
                    return;
                }

                const response = await fetch(`http://localhost:3000/api/owner/appointments/${appointmentId}/ratings`, {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });

                console.log('📡 Rating API response status:', response.status);

                if (response.ok) {
                    const result = await response.json();
                    console.log('✅ Rating data received:', result.data);

                    // Vue 3 compatible reactivity update
                    if (this.appointment) {
                        // Direct assignment works in Vue 3
                        this.appointment.rating_data = result.data;
                        this.appointment.has_rating = true;

                        console.log('🎯 Updated appointment with rating data:', {
                            has_rating: this.appointment.has_rating,
                            rating_data: this.appointment.rating_data
                        });
                    }
                } else if (response.status === 404) {
                    console.log('📝 No rating found for appointment:', appointmentId);
                    if (this.appointment) {
                        this.appointment.has_rating = false;
                        this.appointment.rating_data = null;
                    }
                } else {
                    console.error('❌ API Error:', response.status, response.statusText);
                }
            } catch (error) {
                console.error('❌ Error fetching rating data:', error);
            }
        },
        closeModal() {
            this.$emit('close');
        },

        editAppointment() {
            this.$emit('edit', this.appointment.id);
        },

        assignGroomer() {
            this.$emit('assign-groomer', this.appointment);
            this.closeModal();
        },

        addService() {
            this.$emit('add-service', this.appointment);
            this.closeModal();
        },

        // Image modal methods
        openImageModal(imagePath, type) {
            this.selectedImage = imagePath;
            this.imageModalType = type;
            this.showImageModal = true;
        },

        closeImageModal() {
            this.showImageModal = false;
            this.selectedImage = null;
            this.imageModalType = null;
        },

        formatStatus(status) {
            const statusMap = {
                'pending': 'Pending',
                'confirmed': 'Confirmed',
                'in_progress': 'In Session',
                'completed': 'Completed',
                'cancelled': 'Cancelled',
                'no_show': 'No Show'
            };
            return statusMap[status] || status;
        },

        formatPaymentStatus(status) {
            const statusMap = {
                'pending': 'Pending',
                'paid': 'Paid',
                'failed': 'Failed',
                'cancelled': 'Cancelled',
                'refunded': 'Refunded'
            };
            return statusMap[status] || status;
        },
        formatCancelledBy(role) {
            const roleMap = {
                'owner': 'Business Owner',
                'staff': 'Staff Member',
                'pet_owner': 'Customer'
            };
            return roleMap[role] || role;
        },
        formatPaymentMethod(method) {
            const methodMap = {
                'cash': 'Cash',
                'gcash': 'GCash'
            };
            return methodMap[method] || method;
        },

        formatSpecies(species) {
            if (!species) return 'Not specified';
            return species.charAt(0).toUpperCase() + species.slice(1);
        },

        formatGender(gender) {
            if (!gender) return 'Not specified';
            return gender.charAt(0).toUpperCase() + gender.slice(1);
        },

        formatDate(dateStr) {
            if (!dateStr) return 'Not set';
            const date = new Date(dateStr);
            return date.toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        },
        formatPaymentStatusWithRefund(appointment) {
            const status = this.formatPaymentStatus(appointment.payment_status || 'pending');

            if (appointment.payment_status === 'paid' && appointment.refund_status === 'not_refunded') {
                return `${status} (Not Refunded)`;
            } else if (appointment.payment_status === 'refunded') {
                return `${status} (Refunded)`;
            }

            return status;
        },
        // In both parent and modal components, replace the formatTime method with this:
        formatTime(timeStr) {
            if (!timeStr) return 'Not set';

            const cleanTimeStr = String(timeStr).trim();

            // If already in 12-hour format (contains AM/PM), return as-is without re-formatting
            if (cleanTimeStr.includes('AM') || cleanTimeStr.includes('PM')) {
                return cleanTimeStr;
            }

            // Handle 24-hour format conversion (like "13:00:00" or "13:00")
            if (cleanTimeStr.includes(':')) {
                const timeParts = cleanTimeStr.split(':');
                let hours = parseInt(timeParts[0]);
                const minutes = timeParts[1] || '00';

                if (isNaN(hours) || hours < 0 || hours > 23) {
                    return cleanTimeStr;
                }

                let displayHours = hours;
                let ampm = 'AM';

                if (hours === 0) {
                    displayHours = 12;
                } else if (hours === 12) {
                    displayHours = 12;
                    ampm = 'PM';
                } else if (hours > 12) {
                    displayHours = hours - 12;
                    ampm = 'PM';
                }

                return `${displayHours}:${minutes} ${ampm}`;
            }

            return cleanTimeStr;
        },

        formatDateTime(dateStr) {
            if (!dateStr) return 'Not set';
            const date = new Date(dateStr);
            return date.toLocaleString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: 'numeric',
                minute: '2-digit',
                hour12: true
            });
        },

        formatRescheduleBy(rescheduledBy) {
            const roleMap = {
                'owner': 'Mimis Pet Grooming Owner',
                'staff': 'Staff Member',
                'pet_owner': 'Pet Owner/Customer'
            };
            return roleMap[rescheduledBy] || rescheduledBy;
        },
        getPaymentStatusDisplay(appointment) {
            const status = this.formatPaymentStatus(appointment.payment_status || 'pending');

            // Add refund information for CANCELLED appointments
            if (appointment.status === 'cancelled' && appointment.refund_status) {
                if (appointment.refund_status === 'refunded') {
                    return `${status} (Refunded)`;
                } else if (appointment.refund_status === 'not_refunded') {
                    return `${status} (Not Refunded)`;
                } else if (appointment.refund_status === 'refund_pending') {
                    return `${status} (Refund Pending)`;
                }
            }

            return status;
        },

        getPaymentStatusClass(appointment) {
            const baseClass = `payment-${appointment.payment_status || 'pending'}`;

            // Add refund status class for CANCELLED appointments
            if (appointment.status === 'cancelled' && appointment.refund_status) {
                if (appointment.refund_status === 'refunded') {
                    return `${baseClass} refunded`;
                } else if (appointment.refund_status === 'not_refunded') {
                    return `${baseClass} not-refunded`;
                } else if (appointment.refund_status === 'refund_pending') {
                    return `${baseClass} refund-pending`;
                }
            }

            return baseClass;
        },

        formatPaymentStatus(status) {
            const statusMap = {
                'pending': 'Pending',
                'paid': 'Paid',
                'failed': 'Failed',
                'cancelled': 'Cancelled',
                'refunded': 'Refunded',
                'refund_pending': 'Refund Pending'
            };
            return statusMap[status] || status;

        },
        hasAspectRatings() {
            if (!this.appointment?.rating_data) {
                console.log('🔍 No rating data available for aspect ratings check');
                return false;
            }

            const { staff_rating, service_rating, cleanliness_rating, value_rating } = this.appointment.rating_data;
            const hasAspects = staff_rating > 0 || service_rating > 0 || cleanliness_rating > 0 || value_rating > 0;

            console.log('🎯 Aspect ratings check:', {
                staff_rating,
                service_rating,
                cleanliness_rating,
                value_rating,
                hasAspects
            });

            return hasAspects;
        },
        getImageUrl(imagePath) {
            if (!imagePath) return '';

            try {
                const filename = imagePath.split(/[\\/]/).pop();
                if (!filename) return '';

                // Use the same endpoint as pet_owner component
                return `http://localhost:3000/api/appointments/images/${filename}`;
            } catch (error) {
                console.error('Error processing image path:', imagePath, error);
                return '';
            }
        },
      // In AppointmentDetails.vue methods
formatDuration(minutes) {
    if (!minutes) return 'Not recorded';
    
    // Convert to number if it's a string
    const totalMinutes = typeof minutes === 'string' ? parseInt(minutes) : minutes;
    
    const hours = Math.floor(totalMinutes / 60);
    const mins = totalMinutes % 60;

    if (hours > 0 && mins > 0) {
        return `${hours}h ${mins}m`;
    } else if (hours > 0) {
        return `${hours}h`;
    } else if (mins > 0) {
        return `${mins} minutes`;
    } else {
        return '0 minutes';
    }
},
        formatPetSize(size) {
            if (!size) return 'Medium';
            const sizeMap = {
                'xs': 'Extra Small',
                'XS': 'Extra Small',
                'small': 'Small',
                'Small': 'Small',
                'medium': 'Medium',
                'Medium': 'Medium',
                'large': 'Large',
                'Large': 'Large',
                'xl': 'XL',
                'XL': 'XL',
                'xxl': 'XXL',
                'XXL': 'XXL'
            };
            return sizeMap[size] || size;
        },

        calculateAdditionalServicesTotal() {
            if (!this.appointment.additional_services) return 0;
            return this.appointment.additional_services.reduce((total, service) => {
                return total + parseFloat(service.price || service.service_price || 0);
            }, 0);
        },

        getCombinedServiceName() {
            const services = [];

            if (this.appointment.service_name) {
                services.push(this.appointment.service_name);
            }

            if (this.appointment.additional_services && this.appointment.additional_services.length > 0) {
                this.appointment.additional_services.forEach(service => {
                    const serviceName = service.name || service.service_name;
                    if (serviceName) {
                        services.push(serviceName);
                    }
                });
            }

            return services.join(' + ') || 'Unknown Service';
        },
        async loadAppointmentImages() {
            if (!this.appointment?.id || this.loadingImages) return;

            this.loadingImages = true;
            this.imageLoadError = false;

            try {
                const token = localStorage.getItem('authToken');
                if (!token) {
                    throw new Error('No auth token');
                }

                // Get the complete appointment details which should include image paths
                const response = await fetch(`http://localhost:3000/api/owner/appointments/${this.appointment.id}`, {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });

                if (response.ok) {
                    const result = await response.json();
                    console.log('Owner appointment data:', result.data); // Debug log

                    if (result.data && (result.data.before_image || result.data.after_image)) {
                        // Update the appointment object directly since owner component accesses images directly
                        Object.assign(this.appointment, {
                            before_image: result.data.before_image,
                            after_image: result.data.after_image,
                            upload_notes: result.data.upload_notes,
                            has_images: result.data.has_images
                        });
                    }
                }
            } catch (error) {
                console.log('No images available for this appointment');
                this.imageLoadError = true;
            } finally {
                this.loadingImages = false;
            }
        },
        handleImageError(event) {
            event.target.style.display = 'none';
            const placeholder = event.target.nextElementSibling;
            if (placeholder) {
                placeholder.style.display = 'flex';
            }
        },

        handleGroomerImageError(event) {
            event.target.style.display = 'none';
            const placeholder = event.target.nextElementSibling;
            if (placeholder) {
                placeholder.style.display = 'flex';
            }
        },

        handleBeforeImageError(event) {
            console.error('Before image failed to load:', event.target.src);
            event.target.style.display = 'none';
            const placeholder = event.target.nextElementSibling;
            if (placeholder) {
                placeholder.style.display = 'flex';
            }
        },

        handleAfterImageError(event) {
            console.error('After image failed to load:', event.target.src);
            event.target.style.display = 'none';
            const placeholder = event.target.nextElementSibling;
            if (placeholder) {
                placeholder.style.display = 'flex';
            }
        }
    }
};
</script>
  
<style scoped>
/* Base Modal Styles */
.modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.6);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1200;
    padding: 1rem;
}

.modal-container {
    background: white;
    border-radius: 16px;
    width: 100%;
    max-width: 900px;
    max-height: 90vh;
    overflow-y: auto;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
}

/* Modal Header */
.modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1rem 1.5rem;
    border-bottom: 2px solid #f3f4f6;
    background: var(--primary);
    color: white;
    border-radius: 16px 16px 0 0;
}

.modal-header h2 {
    margin: 0;
    font-size: 1.3rem;
    font-weight: 600;
}

.close-btn {
    background: none;
    border: none;
    color: white;
    font-size: 1.5rem;
    cursor: pointer;
    padding: 0.5rem;
    border-radius: 50%;
    transition: all 0.3s ease;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
}

.close-btn:hover {
    background: rgba(255, 255, 255, 0.2);
}
.receipt-btn {
    background: #10b981;
    color: white;
    border: none;
    padding: 10px 20px;
    border-radius: 5px;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 14px;
    transition: background-color 0.2s;
}

.receipt-btn:hover {
    background: #059669;
}

.receipt-btn i {
    font-size: 14px;
}
/* Modal Body */
.modal-body {
    padding: 2rem;
    max-height: calc(90vh - 180px);
    overflow-y: auto;
}

/* Section Styles */
.detail-section {
    margin-bottom: 2.5rem;
}

.section-header {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    margin-bottom: 1.5rem;
    padding-bottom: 0.75rem;
    border-bottom: 2px solid #f3f4f6;
}

.section-header i {
    color: var(--primary);
    font-size: 1.3rem;
}

.section-header h3 {
    margin: 0;
    color: var(--primary);
    font-size: 1.3rem;
    font-weight: 600;
}

/* Detail Grid */
.detail-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 1.5rem;
}

.detail-item {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
}

.detail-item label {
    font-weight: 600;
    color: #374151;
    font-size: 0.9rem;
}

.detail-item .value {
    color: #6b7280;
    font-size: 1rem;
}

/* Status Badges */
.status-badge {
    padding: 0.5rem 1rem;
    border-radius: 25px;
    font-size: 0.8rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    align-self: flex-start;
}


.status-badge.pending {
    background: #fff7ed;
    color: #ea580c;
}

.status-badge.confirmed {
    background: #dbeafe;
    color: #1d4ed8;
}

.status-badge.waiting {
    background: #fef3c7;
    color: #d97706;
}

.status-badge.in_progress {
    background: #d1fae5;
    color: #047857;
}

.status-badge.completed {
    background: #EADDF0;
    color: #623669;
}

.status-badge.cancelled {
    background: #fee2e2;
    color: #dc2626;
}

.status-badge.no_show {
    background: #fed7aa;
    color: #ea580c;
}

.status-badge.payment-pending {
    background: #fef3c7;
    color: #d97706;
}

.status-badge.payment-paid {
    background: #d1fae5;
    color: #047857;
}

.status-badge.payment-failed {
    background: #fee2e2;
    color: #dc2626;
}

.status-badge.payment-cancelled {
    background: #f3f4f6;
    color: #6b7280;
}

.status-badge.payment-paid.not_refunded {
    background: #ffedd5;
    color: #ea580c;
    border: 1px solid #fdba74;
}

.status-badge.payment-refunded {
    background: #f0f9ff;
    color: #0369a1;
    /* border: 1px solid #bae6fd; */
}

/* Customer Info Card */
.customer-info-card {
    display: flex;
    gap: 1.5rem;
    padding: 1.5rem;
    background: linear-gradient(135deg, #f8fafc, #f1f5f9);
    border-radius: 12px;
    border: 2px solid #e5e7eb;
}

.customer-avatar {
    width: 80px;
    height: 80px;
    border-radius: 50%;
    overflow: hidden;
    box-shadow: 0 4px 15px rgba(107, 70, 193, 0.2);
    flex-shrink: 0;
}

.customer-photo {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.customer-placeholder {
    width: 100%;
    height: 100%;
    background: var(--primary);
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-size: 2rem;
}

.customer-details {
    flex: 1;
}

.customer-details h4 {
    margin: 0 0 1rem 0;
    font-size: 1.3rem;
    color: var(--primary);
    font-weight: 600;
}

.customer-info-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 0.75rem;
}

.customer-info-item {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
}

.customer-info-item label {
    font-weight: 600;
    color: #374151;
    font-size: 0.85rem;
}

.customer-info-item span {
    color: #6b7280;
    font-size: 0.9rem;
}

/* Pet Info Card */
.pet-info-card {
    display: flex;
    gap: 1.5rem;
    padding: 1.5rem;
    background: linear-gradient(135deg, #f0fdf4, #ecfdf5);
    border-radius: 12px;
    border: 2px solid #d1fae5;
}

.pet-avatar {
    width: 80px;
    height: 80px;
    border-radius: 50%;
    overflow: hidden;
    flex-shrink: 0;
}

.pet-photo {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.pet-placeholder {
    width: 100%;
    height: 100%;
    background: linear-gradient(135deg, #10b981, #059669);
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-size: 2rem;
}

.pet-details {
    flex: 1;
}

.pet-details h4 {
    margin: 0 0 1rem 0;
    font-size: 1.3rem;
    color: #065f46;
    font-weight: 600;
}

.pet-info-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 0.75rem;
    margin-bottom: 1rem;
}

.pet-info-item {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
}

.pet-info-item label {
    font-weight: 600;
    color: #374151;
    font-size: 0.85rem;
}

.pet-info-item span {
    color: #6b7280;
    font-size: 0.9rem;
}

.size-badge {
    background: #10b981;
    color: white !important;
    padding: 0.25rem 0.9rem;
    border-radius: 50px;
    font-size: 0.8rem;
    font-weight: 500;
    align-self: flex-start;
}

/* Before & After Images Styles */
.images-container {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 2rem;
    margin-bottom: 1.5rem;
}

.image-group {
    display: flex;
    flex-direction: column;
    align-items: center;
}

.image-title {
    margin: 0 0 1rem 0;
    font-size: 1.1rem;
    font-weight: 600;
    color: var(--primary);
    text-align: center;
}

.image-wrapper {
    position: relative;
    width: 100%;
    max-width: 300px;
    aspect-ratio: 4/3;
    border-radius: 12px;
    overflow: hidden;
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
    transition: all 0.3s ease;
}

.image-wrapper:hover {
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
    transform: translateY(-2px);
}

.grooming-image {
    width: 100%;
    height: 100%;
    object-fit: cover;
    cursor: pointer;
    transition: transform 0.3s ease;
}

.grooming-image:hover {
    transform: scale(1.05);
}

.image-notes {
    grid-column: 1 / -1;
    padding: 1.5rem;
    background: linear-gradient(135deg, #f0f9ff, #e0f2fe);
    border-radius: 12px;
    border-left: 4px solid var(--primary);
    margin-top: 1rem;
}

.image-notes h4 {
    margin: 0 0 0.75rem 0;
    color: var(--primary);
    font-size: 1rem;
    font-weight: 600;
}

.image-notes p {
    margin: 0;
    color: #374151;
    line-height: 1.5;
    font-style: italic;
}

.loading-images {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.75rem;
    padding: 2rem;
    color: #6b7280;
    font-style: italic;
}

.loading-images i {
    color: var(--primary);
    font-size: 1.2rem;
}

.image-error {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    padding: 2rem;
    background: #fef2f2;
    color: #dc2626;
    border-radius: 8px;
    font-size: 0.9rem;
}

.image-error i {
    font-size: 1.1rem;
}

/* Image Modal Styles */
.image-modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.9);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 2000;
    padding: 2rem;
}

.image-modal-container {
    background: white;
    border-radius: 16px;
    max-width: 90vw;
    max-height: 90vh;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    box-shadow: 0 25px 75px rgba(0, 0, 0, 0.5);
}

.image-modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1rem 1.5rem;
    background: #f8fafc;
    border-bottom: 1px solid #e2e8f0;
}

.image-modal-header h3 {
    margin: 0;
    color: #374151;
    font-size: 1.2rem;
    font-weight: 600;
}

.image-modal-close {
    background: none;
    border: none;
    font-size: 1.5rem;
    color: #6b7280;
    cursor: pointer;
    padding: 0.5rem;
    border-radius: 50%;
    transition: all 0.3s ease;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
}

.image-modal-close:hover {
    background: #f3f4f6;
    color: #374151;
}

.image-modal-body {
    padding: 1rem;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #f8fafc;
}

.modal-full-image {
    max-width: 100%;
    max-height: 70vh;
    object-fit: contain;
    border-radius: 12px;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
}

/* Service Cards */
.service-card {
    padding: 1.5rem;
    border-radius: 12px;
    margin-bottom: 1.5rem;
}

.primary-service {
    background: linear-gradient(135deg, #f0f9ff, #e0f2fe);
    border: 2px solid #bae6fd;
}

.service-header {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-bottom: 1rem;
}

.service-header i {
    color: #0284c7;
}

.service-header h4 {
    margin: 0;
    color: #0284c7;
    font-size: 1.1rem;
    font-weight: 600;
}

.service-details-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 1rem;
    margin-bottom: 1rem;
}

.service-detail-item {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
}

.service-detail-item label {
    font-weight: 600;
    color: #374151;
    font-size: 0.85rem;
}

.service-name {
    color: #0284c7;
    font-weight: 600;
    font-size: 1rem;
}

.service-category {
    color: #0891b2;
    font-size: 0.9rem;
}

.service-description {
    margin-top: 1rem;
}

.service-description label {
    font-weight: 600;
    color: #374151;
    margin-bottom: 0.5rem;
    display: block;
}

.service-description p {
    color: #6b7280;
    line-height: 1.5;
    margin: 0;
}

/* Additional Services */
.additional-services-section {
    margin-top: 1.5rem;
}

.additional-services-header {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-bottom: 1rem;
}

.additional-services-header i {
    color: #059669;
}

.additional-services-header h4 {
    margin: 0;
    color: #059669;
    font-size: 1.1rem;
    font-weight: 600;
}

.additional-services-list {
    display: flex;
    flex-direction: column;
    gap: 1rem;
}

.service-item {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    padding: 1rem;
    background: #ecfdf5;
    border-radius: 8px;
    border-left: 4px solid #10b981;
}

.service-info {
    flex: 1;
}

.service-info .service-name {
    font-weight: 600;
    color: #374151;
    margin-bottom: 0.5rem;
}

.service-info .service-category {
    font-size: 0.8rem;
    color: #10b981;
    font-weight: 500;
    margin-bottom: 0.25rem;
}

.service-info .service-description {
    font-size: 0.9rem;
    color: #6b7280;
    line-height: 1.4;
}

.service-details {
    text-align: right;
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
}

.service-price {
    font-weight: 600;
    color: #059669;
    font-size: 1.1rem;
}

.service-payment {
    font-size: 0.8rem;
}

.payment-method {
    background: #f0f9ff;
    color: #3b82f6;
    padding: 0.25rem 0.5rem;
    border-radius: 12px;
    font-weight: 500;
}

.service-date {
    font-size: 0.8rem;
    color: #9ca3af;
}

.additional-services-total {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1rem;
    background: #f3f4f6;
    border-radius: 8px;
    border-top: 2px solid #10b981;
    margin-top: 1rem;
    margin-bottom: 1rem;
}

.total-label {
    font-weight: 600;
    color: #374151;
}

.total-price {
    font-weight: 600;
    color: #059669;
    font-size: 1.2rem;
}

/* Combined Summary */
.combined-summary {
    padding: 1rem;
    background: #eff6ff;
    border-radius: 8px;
    border-left: 4px solid #3b82f6;
}

.summary-header {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-bottom: 0.5rem;
}

.summary-header i {
    color: #3b82f6;
}

.summary-header h4 {
    margin: 0;
    color: #3b82f6;
    font-size: 1rem;
    font-weight: 600;
}

.combined-service-name {
    color: #1e40af;
    font-weight: 500;
}

/* Pricing Card */
.pricing-card {
    background: #f8fafc;
    border-radius: 12px;
    padding: 1.5rem;
    border: 2px solid #e2e8f0;
}

.pricing-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.5rem 0;
}

.pricing-item.matted-fee {
    color: #d97706;
}

.pricing-item.discount {
    color: #059669;
}

.pricing-item.total {
    border-top: 2px solid #cbd5e1;
    margin-top: 0.5rem;
    padding-top: 1rem;
    font-weight: 600;
    font-size: 1.1rem;
}

.pricing-label {
    color: #374151;
}

.pricing-amount {
    font-weight: 600;
}

.pricing-item.total .pricing-amount {
    color: var(--primary);
    font-size: 1.2rem;
}

.price-amount {
    color: #059669;
    font-weight: 600;
    font-size: 1rem;
}

.fee-amount {
    color: #d97706;
    font-weight: 600;
    font-size: 1rem;
}

.total-amount {
    color: var(--primary);
    font-weight: 700;
    font-size: 1.1rem;
}

/* Groomer Info Card */
.groomer-info-card {
    display: flex;
    gap: 1.5rem;
    padding: 1.5rem;
    background: linear-gradient(135deg, #faf5ff, #f3e8ff);
    border-radius: 12px;
    border: 2px solid #e9d5ff;
}

.groomer-avatar {
    width: 80px;
    height: 80px;
    border-radius: 50%;
    overflow: hidden;
    flex-shrink: 0;
}

.groomer-photo {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.groomer-placeholder {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-size: 2rem;
}

.groomer-details {
    flex: 1;
}

.groomer-details h4 {
    margin: 0 0 1rem 0;
    font-size: 1.3rem;
    color: var(--primary);
    font-weight: 600;
}

.groomer-info-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 0.75rem;
}

.groomer-info-item {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
}

.groomer-info-item label {
    font-weight: 600;
    color: #374151;
    font-size: 0.85rem;
}

.groomer-info-item span {
    color: #6b7280;
    font-size: 0.9rem;
}

.no-groomer-message {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 1rem;
    background: #f3f4f6;
    border-radius: 8px;
    color: #6b7280;
    font-style: italic;
    font-size: 0.9rem;
}

/* Session Card */
.session-card {
    background: #f0fdf4;
    border-radius: 12px;
    padding: 1.5rem;
    border: 2px solid #bbf7d0;
}

.session-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.5rem 0;
    border-bottom: 1px solid #d1fae5;
}

.session-item:last-child {
    border-bottom: none;
}

.session-item label {
    font-weight: 600;
    color: #374151;
}

/* Notes Content */
.notes-content {
    padding: 1rem;
    background: #f0f9ff;
    border-radius: 8px;
    border-left: 4px solid #3b82f6;
    color: #374151;
    line-height: 1.5;
    font-style: italic;
    font-size: 0.85rem;
}

.internal-notes-content {
    padding: 1rem;
    background: #fef3c7;
    border-radius: 8px;
    border-left: 4px solid #f59e0b;
    color: #92400e;
    line-height: 1.5;
    font-weight: 500;
}

/* History List */
.history-list {
    display: flex;
    flex-direction: column;
    gap: 1rem;
}

.history-item {
    padding: 1rem;
    background: #f9fafb;
    border-radius: 8px;
    border-left: 4px solid #6b7280;
}

.history-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 0.5rem;
}

.history-action {
    font-weight: 600;
    color: #374151;
}

.history-date {
    font-size: 0.8rem;
    color: #9ca3af;
}

.history-details {
    color: #6b7280;
    margin-bottom: 0.5rem;
    line-height: 1.4;
}

.history-user {
    font-size: 0.8rem;
    color: #9ca3af;
    font-style: italic;
}

/* Reschedule History */
.reschedule-list {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
}

.reschedule-item {
    padding: 1.5rem;
    background: linear-gradient(135deg, #f0f9ff, #e0f2fe);
    border-radius: 12px;
    border: 2px solid #bae6fd;
    border-left: 4px solid #0284c7;
}

.reschedule-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1rem;
    padding-bottom: 0.75rem;
    border-bottom: 1px solid #bae6fd;
}

.reschedule-info {
    display: flex;
    align-items: center;
    gap: 0.5rem;
}

.reschedule-info i {
    color: #0284c7;
    font-size: 1rem;
}

.reschedule-title {
    font-weight: 600;
    color: #0284c7;
    font-size: 1.1rem;
}

.reschedule-date {
    font-size: 0.9rem;
    color: #64748b;
    font-style: italic;
}

.reschedule-details {
    display: flex;
    flex-direction: column;
    gap: 1rem;
}

.schedule-change {
    display: flex;
    align-items: center;
    gap: 1.5rem;
    padding: 1rem;
    background: white;
    border-radius: 8px;
    border: 1px solid #e2e8f0;
}

.old-schedule,
.new-schedule {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
}

.old-schedule label,
.new-schedule label {
    font-weight: 600;
    color: #374151;
    font-size: 0.85rem;
    margin-bottom: 0.25rem;
}

.schedule-info {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
}

.date-info {
    color: #1f2937;
    font-weight: 500;
    font-size: 0.95rem;
}

.time-info {
    color: #059669;
    font-weight: 600;
    font-size: 0.9rem;
}

.arrow-separator {
    display: flex;
    align-items: center;
    color: #6b7280;
    font-size: 1.2rem;
    padding: 0 0.5rem;
}

.reschedule-meta {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    padding: 0.75rem;
    background: #f8fafc;
    border-radius: 6px;
}

.reschedule-by,
.reschedule-reason {
    display: flex;
    align-items: flex-start;
    gap: 0.5rem;
    font-size: 0.9rem;
}

.reschedule-by i,
.reschedule-reason i {
    color: #6b7280;
    font-size: 0.8rem;
    margin-top: 0.1rem;
    flex-shrink: 0;
}

.reschedule-by span,
.reschedule-reason span {
    color: #374151;
    line-height: 1.4;
}

/* Modal Footer */
.modal-footer {
    display: flex;
    justify-content: flex-end;
    gap: 1rem;
    padding: 1.5rem 1rem;
    border-top: 2px solid #f3f4f6;
    background: #f9fafb;
    border-radius: 0 0 16px 16px;
}

.secondary-btn {
    padding: 0.75rem 1.5rem;
    border: 1px solid #d1d5db;
    background: white;
    color: #374151;
    border-radius: 8px;
    cursor: pointer;
    font-weight: 500;
    transition: all 0.3s ease;
    display: flex;
    align-items: center;
    gap: 0.5rem;
}

.secondary-btn:hover {
    border-color: #9ca3af;
    background: #f9fafb;
}

.assign-btn {
    padding: 0.75rem 1.5rem;
    background: #f5f0f7;
    color: #4a2a52;
    border: 1px solid #d9c3dd;
    transition: all 0.2s ease;
    border-radius: 8px;
    cursor: pointer;
    font-weight: 500;
    transition: all 0.3s ease;
    display: flex;
    align-items: center;
    gap: 0.5rem;
}

.assign-btn:hover {
    background: #e8d4eb;
    color: #4a2a52;
    border-color: #c19bc7;
}

.service-btn {
    padding: 0.75rem 1.5rem;
    background: #ecfeff;
    color: #155e75;
    border: 1px solid #a5f3fc;
    border-radius: 8px;
    cursor: pointer;
    font-weight: 500;
    transition: all 0.3s ease;
    display: flex;
    align-items: center;
    gap: 0.5rem;
}

.service-btn:hover {
    background: #cffafe;
    color: #155e75;
    border-color: #67e8f9;
}

/* Rating Display Styles */
.rating-display-card {
    background: linear-gradient(135deg, #fef7e0, #fef3c7);
    border: 2px solid #f59e0b;
    border-radius: 12px;
    padding: 1.5rem;
    margin-bottom: 1rem;
}

.rating-overview {
    text-align: center;
    margin-bottom: 1.5rem;
}

.main-rating {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.5rem;
}

.rating-stars {
    display: flex;
    gap: 0.25rem;
    font-size: 1.8rem;
}

.rating-stars .fa-star {
    color: #d1d5db;
    transition: color 0.2s ease;
}

.rating-stars .fa-star.filled {
    color: #fbbf24;
}

.rating-number {
    font-size: 1.4rem;
    font-weight: 700;
    color: #f59e0b;
}

.rating-date {
    font-size: 0.85rem;
    color: #6b7280;
    font-style: italic;
}

/* Aspect Ratings */
.aspect-ratings {
    margin-bottom: 1.5rem;
}

.aspect-ratings h4 {
    margin: 0 0 1rem 0;
    color: #f59e0b;
    font-size: 1rem;
    font-weight: 600;
    text-align: center;
}

.aspects-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 1rem;
}

.aspect-item {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
}

.aspect-item label {
    font-size: 0.9rem;
    color: #374151;
    font-weight: 500;
}

.aspect-stars {
    display: flex;
    align-items: center;
    gap: 0.5rem;
}

.aspect-stars .fa-star {
    color: #d1d5db;
    font-size: 0.9rem;
}

.aspect-stars .fa-star.filled {
    color: #fbbf24;
}

.aspect-score {
    font-size: 0.8rem;
    color: #6b7280;
    font-weight: 500;
}

/* Review Display */
.review-display h4 {
    margin: 0 0 1rem 0;
    color: #f59e0b;
    font-size: 1rem;
    font-weight: 600;
    text-align: center;
}

.review-content {
    position: relative;
    background: white;
    border-radius: 8px;
    padding: 1.5rem;
    border-left: 4px solid #fbbf24;
}

.review-content .fa-quote-left,
.review-content .fa-quote-right {
    color: #fbbf24;
    font-size: 1.2rem;
    opacity: 0.6;
}

.review-content .fa-quote-left {
    position: absolute;
    top: 0.5rem;
    left: 0.5rem;
}

.review-content .fa-quote-right {
    position: absolute;
    bottom: 0.5rem;
    right: 0.5rem;
}

.review-content p {
    margin: 0;
    color: #374151;
    line-height: 1.5;
    font-style: italic;
    padding: 0 1rem;
}

/* Cancellation Card Styles */
.cancellation-card {
    background: linear-gradient(135deg, #fef2f2, #fee2e2);
    border: 2px solid #fecaca;
    border-radius: 12px;
    padding: 1.5rem;
    margin-top: 1rem;
}

.cancellation-header {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    margin-bottom: 1.5rem;
    padding-bottom: 0.75rem;
    border-bottom: 2px solid #fecaca;
}

.cancellation-header i {
    color: #dc2626;
    font-size: 1.5rem;
}

.cancellation-header h4 {
    margin: 0;
    color: #dc2626;
    font-size: 1.2rem;
    font-weight: 600;
}

.cancellation-details {
    display: flex;
    flex-direction: column;
    gap: 1rem;
}

.cancellation-item {
    display: flex;
    align-items: flex-start;
    gap: 1rem;
    padding: 0.75rem;
    background: rgba(255, 255, 255, 0.7);
    border-radius: 8px;
    border-left: 3px solid #dc2626;
}

.cancellation-label {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    min-width: 120px;
    flex-shrink: 0;
}

.cancellation-label i {
    color: #dc2626;
    font-size: 1rem;
    width: 16px;
}

.cancellation-label span {
    font-weight: 600;
    color: #374151;
    font-size: 0.9rem;
}

.cancellation-value {
    color: #6b7280;
    line-height: 1.4;
    flex: 1;
}

/* Role Badges */
.role-badge {
    padding: 0.4rem 0.8rem;
    border-radius: 20px;
    font-size: 0.8rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.5px;
}

.role-badge.role-owner {
    background: #7c3aed;
    color: white;
}

.role-badge.role-staff {
    background: #0ea5e9;
    color: white;
}

.role-badge.role-pet_owner,
.role-badge.role-customer {
    background: #059669;
    color: white;
}

/* Mobile Responsive */
@media (max-width: 768px) {
    .modal-overlay {
        padding: 0.5rem;
    }

    .modal-container {
        max-height: 95vh;
        max-width: 100%;
    }

    .modal-header {
        padding: 1rem 1.5rem;
    }

    .modal-header h2 {
        font-size: 1.2rem;
    }

    .modal-body {
        padding: 1rem;
    }

    .detail-grid {
        grid-template-columns: 1fr;
    }

    .service-details-grid {
        grid-template-columns: 1fr;
    }

    .customer-info-card,
    .pet-info-card,
    .groomer-info-card {
        flex-direction: column;
        gap: 1rem;
        padding: 1rem;
    }

    .customer-avatar,
    .pet-avatar,
    .groomer-avatar {
        width: 60px;
        height: 60px;
        align-self: center;
    }

    .customer-details h4,
    .pet-details h4,
    .groomer-details h4 {
        font-size: 1.2rem;
        text-align: center;
    }

    .customer-info-grid,
    .pet-info-grid,
    .groomer-info-grid {
        grid-template-columns: 1fr;
    }

    .service-item {
        flex-direction: column;
        gap: 0.75rem;
    }

    .service-details {
        text-align: left;
    }

    .additional-services-total {
        flex-direction: column;
        gap: 0.5rem;
        text-align: center;
    }

    .modal-footer {
        padding: 1rem 1.5rem;
        flex-direction: column-reverse;
        gap: 0.75rem;
    }

    .secondary-btn,
    .assign-btn,
    .service-btn {
        width: 100%;
        justify-content: center;
        padding: 0.875rem;
    }

    /* Mobile responsive for images */
    .images-container {
        padding: 1rem;
    }

    .image-comparison {
        grid-template-columns: 1fr;
        gap: 1.5rem;
    }

    .image-separator {
        order: 2;
        transform: rotate(90deg);
    }

    .after-section {
        order: 3;
    }

    .image-wrapper {
        width: 200px;
        height: 200px;
    }

    .image-modal-overlay {
        padding: 1rem;
    }

    .modal-full-image {
        max-height: 60vh;
    }
}

@media (max-width: 480px) {
    .modal-overlay {
        padding: 0.25rem;
    }

    .modal-header {
        padding: 0.75rem 1rem;
    }

    .modal-header h2 {
        font-size: 1.1rem;
    }

    .modal-body {
        padding: 0.75rem;
    }

    .section-header {
        gap: 0.5rem;
    }

    .section-header h3 {
        font-size: 1.1rem;
    }

    .customer-info-card,
    .pet-info-card,
    .groomer-info-card {
        padding: 0.75rem;
    }

    .customer-avatar,
    .pet-avatar,
    .groomer-avatar {
        width: 50px;
        height: 50px;
    }

    .customer-details h4,
    .pet-details h4,
    .groomer-details h4 {
        font-size: 1.1rem;
    }

    .service-item {
        padding: 0.75rem;
    }

    .modal-footer {
        padding: 0.75rem 1rem;
    }

    /* Small mobile responsive for images */
    .image-wrapper {
        width: 150px;
        height: 150px;
    }

    .arrow-circle {
        width: 40px;
        height: 40px;
        font-size: 1rem;
    }

    .images-container {
        padding: 0.75rem;
    }

    .image-modal-overlay {
        padding: 0.5rem;
    }

    .modal-full-image {
        max-height: 50vh;
    }
}</style>