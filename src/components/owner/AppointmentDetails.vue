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
                        <i class="fas fa-camera"></i>
                        <h3>Grooming Photos</h3>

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
                    <i class="fas fa-plus"></i> Service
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
            console.log('DEBUGGING: Appointment data on mount:', this.appointment);
            console.log('DEBUGGING: Reschedule history on mount:', this.appointment.reschedule_history);
            console.log('DEBUGGING: Reschedule history length:', this.appointment.reschedule_history?.length);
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
            deep: true // DEEP WATCHING TO DETECT NESTED CHANGES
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
                        this.$emit('appointment-updated', result.data);
                    }
                } else {
                    console.error('API Error:', response.status, response.statusText);
                }
            } catch (error) {
                console.error('Error fetching complete appointment details:', error);
            }
        },
        async fetchRatingData(appointmentId) {
            try {
                console.log('Fetching rating for appointment:', appointmentId);

                // Use localStorage instead of store
                const token = localStorage.getItem('authToken');
                if (!token) {
                    console.error('No auth token found in localStorage');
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
                    console.log('Rating data received:', result.data);

                    // Vue 3 compatible reactivity update
                    if (this.appointment) {
                        // Direct assignment works in Vue 3
                        this.appointment.rating_data = result.data;
                        this.appointment.has_rating = true;

                        console.log('Updated appointment with rating data:', {
                            has_rating: this.appointment.has_rating,
                            rating_data: this.appointment.rating_data
                        });
                    }
                } else if (response.status === 404) {
                    console.log('No rating found for appointment:', appointmentId);
                    if (this.appointment) {
                        this.appointment.has_rating = false;
                        this.appointment.rating_data = null;
                    }
                } else {
                    console.error('API Error:', response.status, response.statusText);
                }
            } catch (error) {
                console.error('Error fetching rating data:', error);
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

            // refund information for CANCELLED appointments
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

            // refund status class for CANCELLED appointments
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
                console.log('No rating data available for aspect ratings check');
                return false;
            }

            const { staff_rating, service_rating, cleanliness_rating, value_rating } = this.appointment.rating_data;
            const hasAspects = staff_rating > 0 || service_rating > 0 || cleanliness_rating > 0 || value_rating > 0;

            console.log('Aspect ratings check:', {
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
                let filename;

                if (imagePath.includes('uploads/appointments/')) {
                    filename = imagePath.split('uploads/appointments/')[1];
                }
                else if (imagePath.includes('/') || imagePath.includes('\\')) {
                    filename = imagePath.split(/[\\/]/).pop();
                }
                else {
                    filename = imagePath;
                }

                if (!filename) return '';

                // Use the public appointments route (same as pet_owner)
                return `http://localhost:3000/api/appointments/images/${filename}`;
            } catch (error) {
                console.error('Error processing image path:', error);
                return '';
            }
        },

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
@import "@/assets/css/owner/components/appointment-details.css";
</style>