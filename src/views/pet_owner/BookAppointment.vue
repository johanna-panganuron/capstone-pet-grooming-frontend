<template>
  <div class="book-appointment-layout">
    <PetOwnerSidebar />
    <div class="main-area">
      <PetOwnerNavbar :user="user" @refresh="refreshUser" @user-updated="handleUserUpdated" />

      <div class="main-content">

        <!-- Main Container -->
        <div class="appointment-container">
          <!-- Appointment Booking Form -->
          <div v-if="!showPaymentStep" class="booking-form-container">
            <!-- Form Header -->
            <div class="form-header">
              <h2 class="form-title">
                <i class="fas fa-calendar-plus"></i>
                {{ isRescheduling ? 'Reschedule Appointment' : 'Book New Appointment' }}
              </h2>
            </div>

            <!-- Form Content -->
            <div class="form-content">
              <form @submit.prevent="submitAppointment" class="appointment-form">

                <!-- Step Indicator -->
                <div class="step-indicator">
                  <div class="step" :class="{ active: currentStep >= 1, completed: currentStep > 1 }">
                    <div class="step-circle">1</div>
                    <span class="step-label">Pet & Service</span>
                  </div>
                  <div class="step-divider"></div>
                  <div class="step" :class="{ active: currentStep >= 2, completed: currentStep > 2 }">
                    <div class="step-circle">2</div>
                    <span class="step-label">Date & Time</span>
                  </div>
                  <div class="step-divider"></div>
                  <div class="step" :class="{ active: currentStep >= 3, completed: currentStep > 3 }">
                    <div class="step-circle">3</div>
                    <span class="step-label">Review</span>
                  </div>
                  <div class="step-divider"></div>
                  <div class="step" :class="{ active: currentStep >= 4 }">
                    <div class="step-circle">4</div>
                    <span class="step-label">Payment</span>
                  </div>
                </div>

                <!-- Step 1: Pet Selection and Service -->
                <div v-if="currentStep === 1" class="form-step">
                  <h3 class="step-title">Select Pet and Services</h3>

                  <!-- Pet Selection -->
                  <div class="form-group">
                    <label class="form-label">
                      <i class="fas fa-paw"></i>
                      Select Pet *
                    </label>
                    <div class="pet-selection">
                      <div v-for="pet in pets" :key="pet.id" class="pet-card" :class="{
                        selected: formData.pet_id === pet.id,
                        disabled: petHasActiveAppointment(pet.id)
                      }" @click="selectPet(pet)">
                        <div v-if="petHasActiveAppointment(pet.id)" class="existing-appointment-badge">
                          <i class="fas fa-calendar-check"></i>
                          <span>Has Active Booking</span>
                        </div>

                        <div class="pet-avatar">
                          <img v-if="pet.photo_url || pet.photo" :src="getPhotoUrl(pet.photo_url || pet.photo)"
                            :alt="pet.name" class="pet-photo" @error="handleImageError" />
                          <div v-else class="pet-placeholder">
                            <i class="fas fa-paw"></i>
                          </div>
                        </div>
                        <div class="pet-info">
                          <h4 class="pet-name">{{ pet.name }}</h4>
                          <!-- <p class="pet-details">{{ formatPetType(pet.type) }} • {{ pet.breed }}</p>-->
                        </div>
                        
                        <div class="selection-indicator">
                          <i class="fas fa-check-circle"></i>
                        </div>
                        <span class="pet-size-badge">{{ formatPetSize(pet.size) }}</span> 

                      </div>

                      <!-- No pets message -->
                      <div v-if="pets.length === 0" class="no-pets-message">
                        <i class="fas fa-info-circle"></i>
                        <p>You need to add a pet first before booking an appointment.</p>
                        <button type="button" @click="redirectToAddPet" class="add-pet-btn">
                          Add Pet
                        </button>
                      </div>
                    </div>
                  </div>

                  <!-- PRIMARY Service Selection -->
                  <div class="form-group" v-if="pets.length > 0">
                    <label class="form-label">
                      <i class="fas fa-cut"></i>
                      Select Primary Service *
                    </label>
                    <div class="service-selection">
                      <div v-for="service in services" :key="service.id" class="service-card"
                        :class="{ selected: formData.service_id === service.id }" @click="selectPrimaryService(service)">
                        <div class="service-header">
                          <h4 class="service-name">{{ service.name }}</h4>
                          <div class="service-category">{{ service.category }}</div>

                        </div>
                        <p class="service-description">{{ service.description }}</p>
                        <div class="service-pricing" v-if="selectedPet">
                          <div class="price-info">
                            <span class="price-label">Price for {{ formatPetSize(selectedPet.size) }}:</span>
                            <span class="price-amount">₱{{ getPriceForPetSize(service, selectedPet.size) }}</span>
                          </div>
                        </div>

                        <div class="service-duration" v-if="service.time_description">
                          <i class="fas fa-clock"></i>
                          <span>{{ service.time_description }}</span>
                        </div>
                        <div class="selection-indicator">
                          <i class="fas fa-check-circle"></i>
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- ADDITIONAL Services Selection -->
                  <div class="form-group" v-if="formData.service_id && availableAdditionalServices.length > 0">
                    <label class="form-label">
                      <i class="fas fa-plus-circle"></i>
                      Add Additional Services (Optional)
                    </label>

                 
                    <!-- Additional Services Grid -->
                    <div class="additional-services-grid">
                      <div v-for="service in availableAdditionalServices" :key="`additional-${service.id}`"
                        class="additional-service-card" :class="{
                          selected: isAdditionalServiceSelected(service.id),
                          disabled: service.status !== 'available' || !selectedPet
                        }" @click="selectedPet ? toggleAdditionalService(service) : null">
                        <div class="service-checkbox">
                          <input type="checkbox" :checked="isAdditionalServiceSelected(service.id)"
                            :disabled="service.status !== 'available'" @change="toggleAdditionalService(service)" />
                          <div class="checkbox-indicator">
                            <i class="fas fa-check"></i>
                          </div>
                        </div>

                        <div class="additional-service-info">
                          <h5 class="additional-service-name">{{ service.name }}</h5>
                          <p class="additional-service-desc">{{ service.description }}</p>

                          <div class="additional-service-meta">
                            <div class="service-category-small">{{ service.category }}</div>
                            <div class="service-price-small" v-if="selectedPet">
                              ₱{{ getPriceForPetSize(service, selectedPet.size) }}
                            </div>
                          </div>

                          <div v-if="service.time_description" class="service-duration-small">
                            <i class="fas fa-clock"></i>
                            {{ service.time_description }}
                          </div>
                        </div>
                      </div>
                    </div>
   <!-- Service Selection Summary -->
   <div class="service-summary-header">
                      <div class="primary-service-info">
                        <span class="primary-label">Primary Service:</span>
                        <span class="primary-name">{{ selectedService?.name }}</span>
                        <span class="primary-price">₱{{ basePrice.toFixed(2) }}</span>
                      </div>
                      <div v-if="selectedAdditionalServices.length > 0" class="additional-count">
                        + {{ selectedAdditionalServices.length }} additional service{{ selectedAdditionalServices.length >
                          1 ? 's' : '' }}
                      </div>
                    </div>

                    <!-- Selected Additional Services Summary -->
                    <div v-if="selectedAdditionalServices.length > 0" class="selected-additional-summary">
                      <h6 class="summary-title">
                        <i class="fas fa-list"></i>
                        Selected Additional Services ({{ selectedAdditionalServices.length }})
                      </h6>

                      <div class="selected-services-list">
                        <div v-for="serviceData in selectedAdditionalServices" :key="`selected-${serviceData.service_id}`"
                          class="selected-service-item">
                          <div class="selected-service-info">
                            <span class="service-name">{{ serviceData.service_name }}</span>
                            <span class="service-price">₱{{ serviceData.price.toFixed(2) }}</span>
                          </div>
                          <button type="button" @click="removeAdditionalService(serviceData.service_id)"
                            class="remove-service-btn" title="Remove service">
                            <i class="fas fa-times"></i>
                          </button>
                        </div>
                      </div>

                      <!-- Total Additional Services Price -->
                      <div class="additional-services-total">
                        <span class="total-label">Additional Services Total:</span>
                        <span class="total-amount">₱{{ totalAdditionalServicesPrice.toFixed(2) }}</span>
                      </div>
                    </div>
                    <br>
                       <!-- Additional Options -->
                  <div class="form-group">
                    <label class="form-label">
                      <i class="fas fa-sticky-note"></i>
                     Grooming Notes (Optional)
                    </label>
                    <textarea v-model="formData.special_notes" class="form-textarea"
                      placeholder="Any special requests or notes about your pet..." rows="3"></textarea>
                  </div>

                  <!-- Matted Coat Fee -->
                  <div class="form-group">
                    <div class="checkbox-wrapper">
                      <input type="checkbox" id="has_matted_coat" v-model="hasMattedCoat" class="form-checkbox" />
                      <label for="has_matted_coat" class="checkbox-label">
                        My pet has matted coat (additional ₱{{ mattedCoatFee }} fee may apply) - this is only for Package
                      </label>
                    </div>
                  </div>
                  </div>
                  

                  <!-- No Additional Services Message -->
                  <div v-else-if="formData.service_id && availableAdditionalServices.length === 0"
                    class="no-additional-services">
                    <i class="fas fa-info-circle"></i>
                    <span>No additional services available for this primary service.</span>
                  </div>
                </div>

                <!-- Step 2: Date and Time Selection -->
                <div v-if="currentStep === 2" class="form-step">
                    <!-- Groomer Selection -->
                    <div class="form-group" v-if="pets.length > 0">
                      <label class="form-label">
    <i class="fas fa-user-tie"></i>
    Select Groomer (Optional)
    <!-- ⚠️ ADD FILTER INDICATOR -->
    <span v-if="formData.groomer_id" class="filter-badge">
      <i class="fas fa-filter"></i>
      Time slots filtered
    </span>
  </label>
                    <div class="groomer-selection">
                      <div 
                        v-for="groomer in availableGroomers" 
                        :key="groomer.id" 
                        class="groomer-card"
                        :class="{ 
                          selected: formData.groomer_id === groomer.id,
                          unavailable: groomer.is_busy 
                        }"
                        @click="selectGroomer(groomer)">
                        
                        <div class="groomer-avatar">
                          <img 
                            v-if="groomer.profile_photo_url" 
                            :src="getPhotoUrl(groomer.profile_photo_url)"
                            :alt="groomer.name" 
                            class="groomer-photo"
                            @error="handleImageError" />
                          <div v-else class="groomer-placeholder">
                            <i class="fas fa-user"></i>
                          </div>
                        </div>
                        
                        <div class="groomer-info">
                          <h4 class="groomer-name">{{ groomer.name }}</h4>
                          <p class="groomer-role">{{ groomer.job_title || 'No job title set' }}</p>
                          <span 
                            v-if="groomer.is_busy" 
                            class="availability-badge busy">
                            <i class="fas fa-calendar-times"></i>
                            Busy on selected date/time
                          </span>
                          <span 
                            v-else 
                            class="availability-badge available">
                            <i class="fas fa-calendar-check"></i>
                            Available
                          </span>
                        </div>
                        
                        <div class="selection-indicator">
                          <i class="fas fa-check-circle"></i>
                        </div>
                      </div>
                      
                    <!-- No Preference Option -->
<div 
  class="groomer-card no-preference"
  :class="{ selected: formData.groomer_id === null }"
  @click="selectNoPreference()">
  <div class="groomer-avatar">
    <div class="groomer-placeholder">
      <i class="fas fa-users"></i>
    </div>
  </div>
  <div class="groomer-info">
    <h4 class="groomer-name">No Preference</h4>
    <p class="groomer-role">Let us assign the best available groomer</p>
  </div>
  <div class="selection-indicator">
    <i class="fas fa-check-circle"></i>
  </div>
</div>
                    </div>
                  </div>
                  <h3 class="step-title">Choose Date and Time</h3>

                  <!-- Date and Time Selection Container -->
                  <div class="date-time-container">

                    <!-- Left Side: Calendar -->
                    <div class="calendar-section">
                      <div class="form-group">
                        <label for="preferred_date" class="form-label">
                          <i class="fas fa-calendar-alt"></i>
                          Preferred Date *
                        </label>



                        <!-- Replace VDatePicker with CustomCalendar -->
                        <CustomCalendar v-model="formData.preferred_date" :min-date="minDate" :max-date="maxDate"
                          @update:modelValue="loadAvailableTimeSlots" />
                      </div>
                      <!-- Display selected date -->
                      <div v-if="formData.preferred_date" class="selected-date-display">
                        <i class="fas fa-calendar-check"></i>
                        <span>{{ formatDateLong(formData.preferred_date) }}</span>
                      </div>
                    </div>
                    <!-- Right Side: Time Slots -->
                    <div class="timeslots-section">
                      <div class="form-group" v-if="formData.preferred_date">
                        <label class="form-label">
                          <i class="fas fa-clock"></i>
                          Available Time Slots *
                        </label>

                        <!-- Loading State -->
                        <div v-if="loadingTimeSlots" class="loading-slots">
                          <i class="fas fa-spinner fa-spin"></i>
                          <span>Loading available times...</span>
                        </div>

                        <!-- Time Slots Display -->
                        <div v-else-if="timeSlotStatuses.length > 0" class="time-slots">
                          <button v-for="slot in timeSlotStatuses" :key="slot.time" type="button" class="time-slot"
                            :class="{
                              'selected': slot.isSelected,
                              'available': slot.isSelectable,
                              'booked': slot.isBooked,
                              'disabled': !slot.isSelectable
                            }" :disabled="!slot.isSelectable" @click="handleTimeSlotClick(slot)" :title="getTimeSlotTooltip(slot)">
                            <span class="time-text">{{ formatTime(slot.time) }}</span>
                            <span v-if="slot.isBooked" class="booked-indicator">
                              <i class="fas fa-lock"></i>
                            </span>
                            <span v-else-if="slot.isSelected" class="selected-indicator">
                              <i class="fas fa-check"></i>
                            </span>
                          </button>
                        </div>

                        <!-- Legend -->
                        <div class="time-slot-legend">
                          <div class="legend-item">
                            <span class="legend-indicator available"></span>
                            <span class="legend-text">Available</span>
                          </div>
                          <div class="legend-item">
                            <span class="legend-indicator booked"></span>
                            <span class="legend-text">Booked/Unavailable</span>
                          </div>
                          <div class="legend-item">
                            <span class="legend-indicator selected"></span>
                            <span class="legend-text">Selected</span>
                          </div>
                        </div>
                      </div>

                      <!-- Show message when no date selected -->
                      <div v-else class="no-date-selected">
                        <p>Please select a date to view available time slots</p>
                      </div>
                    </div>

                  </div>
               
                </div>

                <!-- Step 3: Review & Confirm -->
                <div v-if="currentStep === 3" class="form-step">
                  <h3 class="step-title">
                    {{ isRescheduling ? 'Review Reschedule Details' : 'Review Your Appointment' }}
                  </h3>

                  <div class="appointment-summary">
                    <!-- Pet Summary -->
                    <div class="summary-section">
                      <h4 class="summary-title">
                        <i class="fas fa-paw"></i>
                        Pet Information
                      </h4>
                      <div class="summary-content">
                        <div class="pet-summary">
                          <div class="pet-avatar-small">
                            <img v-if="selectedPet?.photo_url || selectedPet?.photo"
                              :src="getPhotoUrl(selectedPet.photo_url || selectedPet.photo)" :alt="selectedPet?.name"
                              class="pet-photo-small" />
                            <div v-else class="pet-placeholder-small">
                              <i class="fas fa-paw"></i>
                            </div>
                          </div>
                          <div class="pet-summary-info">
                            <h5>{{ selectedPet?.name }}</h5>
                            <p>{{ formatPetType(selectedPet?.type) }} • {{ selectedPet?.breed }}</p>
                            <span class="size-badge">{{ formatPetSize(selectedPet?.size) }}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <!-- Price Summary with Multiple Services Breakdown -->
                    <div class="summary-section">
                      <h4 class="summary-title">
                        <i class="fas fa-receipt"></i>
                        Pricing Breakdown
                      </h4>
                      <div class="summary-content">
                        <div class="pricing-summary">
                          <!-- Primary Service Price -->
                          <div class="price-row primary-service-row">
                            <span class="price-label">
                              <span class="service-type-indicator primary">Primary</span>
                              {{ selectedService?.name }}
                            </span>
                            <span class="price-value">₱{{ basePrice.toFixed(2) }}</span>
                          </div>

                          <!-- Additional Services Prices -->
                          <div v-if="selectedAdditionalServices.length > 0" class="additional-services-pricing">
                            <div v-for="additionalService in selectedAdditionalServices"
                              :key="`price-${additionalService.service_id}`" class="price-row additional-service-row">
                              <span class="price-label">
                                <span class="service-type-indicator additional">Add-on</span>
                                {{ additionalService.service_name }}
                              </span>
                              <span class="price-value">₱{{ additionalService.price.toFixed(2) }}</span>
                            </div>
                          </div>

                          <!-- Matted Coat Fee -->
                          <div v-if="hasMattedCoat" class="price-row">
                            <span class="price-label">Matted Coat Fee (estimated):</span>
                            <span class="price-value">₱{{ mattedCoatFee.toFixed(2) }}</span>
                          </div>

                          <!-- Subtotals -->
                          <div class="pricing-subtotals">
                            <div class="price-row subtotal-row">
                              <span class="price-label">Services Subtotal:</span>
                              <span class="price-value">₱{{ (basePrice + totalAdditionalServicesPrice).toFixed(2)
                              }}</span>
                            </div>

                            <div v-if="hasMattedCoat" class="price-row subtotal-row">
                              <span class="price-label">Fees Subtotal:</span>
                              <span class="price-value">₱{{ mattedCoatFee.toFixed(2) }}</span>
                            </div>
                          </div>

                          <!-- Grand Total -->
                          <div class="price-row total">
                            <span class="price-label">Total Amount:</span>
                            <span class="price-value">₱{{ totalAmount.toFixed(2) }}</span>
                          </div>

                          <p class="price-note">
                            <i class="fas fa-info-circle"></i>
                            Final price may vary based on pet condition and actual service requirements.
                            {{ selectedAdditionalServices.length > 0 ? ` You have selected
                            ${selectedAdditionalServices.length + 1} service${selectedAdditionalServices.length > 0 ? 's'
                                : ''} in total.` : '' }}
                          </p>
                        </div>
                      </div>
                    </div>

                    <!-- Payment Method Selection -->
                    <div class="summary-section">
                      <h4 class="summary-title">
                        <i class="fas fa-credit-card"></i>
                        Payment Method
                      </h4>
                      <div class="summary-content">
                        <div class="payment-method-selection">
                          <div class="payment-option selected">
                            <div class="payment-option-content">
                              <div class="payment-icon gcash">
                                <img src="/gcash.png" alt="GCash" class="payment-icon-img">
                              </div>
                              <div class="payment-details">
                                <h6>GCash</h6>
                                <p>Secure and convenient mobile payment</p>
                              </div>
                              <div class="payment-badge">
                                <i class="fas fa-shield-alt"></i>
                                Secure
                              </div>
                            </div>
                          </div>
                        </div>
                        <div class="payment-info">
                          <i class="fas fa-info-circle"></i>
                          <span>You will be redirected to GCash to complete the payment for all selected services after {{
                            isRescheduling ? 'rescheduling' : 'booking' }}.</span>
                        </div>
                      </div>
                    </div>

                    <!-- Special Notes -->
                    <div v-if="formData.special_notes" class="summary-section">
                      <h4 class="summary-title">
                        <i class="fas fa-sticky-note"></i>
                        Special Notes
                      </h4>
                      <div class="summary-content">
                        <p class="notes-text">{{ formData.special_notes }}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Step 4: Appointment Created Success -->
                <div v-if="currentStep === 4" class="form-step">
                  <div class="payment-processing">
                    <div class="processing-content">
                      <div class="success-animation">
                        <div class="success-circle">
                          <i class="fas fa-check"></i>
                        </div>
                      </div>
                      <h3>{{ isRescheduling ? 'Appointment Rescheduled Successfully!' : 'Appointment Booked Successfully!'
                      }}</h3>
                      <p class="success-message">
                        Your appointment has been {{ isRescheduling ? 'rescheduled' : 'created' }}. Complete the payment
                        to confirm your booking.
                      </p>

                      <div class="appointment-details">
                        <div class="detail-row">
                          <span class="label">Appointment ID:</span>
                          <span class="value">#{{ createdAppointment?.id }}</span>
                        </div>
                        <div class="detail-row">
                          <span class="label">Total Amount:</span>
                          <span class="value amount">₱{{ totalAmount.toFixed(2) }}</span>
                        </div>
                      </div>

                      <div class="payment-actions">
                        <button @click="proceedToPayment" class="btn btn-primary payment-btn"
                          :disabled="isProcessingPayment">
                          <i v-if="isProcessingPayment" class="fas fa-spinner fa-spin"></i>
                          {{ isProcessingPayment ? 'Processing...' : 'Pay with GCash' }}
                        </button>

                        <p class="payment-note">
                          <i class="fas fa-lock"></i>
                          Your payment is secured with 256-bit SSL encryption
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Form Actions -->
                <div class="form-actions" v-if="currentStep < 4">
                  <button v-if="currentStep > 1" type="button" @click="previousStep" class="btn btn-secondary">
                    <i class="fas fa-arrow-left"></i>
                    Previous
                  </button>

                  <button v-if="currentStep < 3" type="button" @click="nextStep" class="btn btn-primary"
                    :disabled="!canProceedToNextStep">
                    Next
                    <i class="fas fa-arrow-right"></i>
                  </button>

                  <button v-if="currentStep === 3" type="button" @click="submitAppointment" class="btn btn-success"
                    :disabled="isSubmitting">
                    <i v-if="isSubmitting" class="fas fa-spinner fa-spin"></i>
                    <i v-else class="fas fa-check-circle"></i>
                    {{ isSubmitting ? (isRescheduling ? 'Rescheduling...' : 'Booking...') : (isRescheduling ? 'Confirm Reschedule' : 'Book Appointment') }}
                  </button>

                  <button type="button" @click="goBack" class="btn btn-ghost">
                    Cancel
                  </button>
                </div>

              </form>
            </div>
          </div>

          <!-- GCash Payment Section -->
          <div v-if="showPaymentStep" class="payment-container">
            <!-- Payment Header -->
            <div class="payment-header">
              <h2 class="payment-title">
                GCash Payment
              </h2>
            </div>

            <!-- Payment Content -->
            <div class="payment-content">

              <!-- Step 1: Payment Details -->
              <div v-if="paymentStep === 'details'" class="payment-step">
                <div class="appointment-summary">
                  <h3 class="section-title">
                    <i class="fas fa-receipt"></i>
                    Payment Details
                  </h3>

                  <div class="summary-card">
                    <!-- Pet & Service Info -->
                    <div class="summary-row">
                      <div class="summary-item">
                        <div class="item-header">
                          <i class="fas fa-paw"></i>
                          <span>Pet & Service</span>
                        </div>
                        <div class="item-content">
                          <div class="pet-service-info">
                            <div class="pet-info">
                              <div class="pet-avatar">
                                <img v-if="appointmentForPayment.pet?.photo || appointmentForPayment.pet?.photo_url"
                                  :src="getPhotoUrl(appointmentForPayment.pet.photo || appointmentForPayment.pet.photo_url)"
                                  :alt="appointmentForPayment.pet?.name" class="pet-photo" @error="handleImageError" />
                                <div v-else class="pet-placeholder">
                                  <i class="fas fa-paw"></i>
                                </div>
                              </div>
                              <div class="pet-details">
                                <h4>{{ appointmentForPayment.pet?.name }}</h4>
                                <p>{{ formatPetType(appointmentForPayment.pet?.type || appointmentForPayment.pet?.species)
                                }} • {{
  appointmentForPayment.pet?.breed }}</p>
                              </div>
                            </div>
                            <div class="service-info">
                              <h4>{{ appointmentForPayment.service_name }}</h4>
                              <!-- <p class="service-category">{{ appointmentForPayment.service_category }}</p> -->

                              <!-- Additional Services in Payment Breakdown -->
                              <div
                                v-if="appointmentForPayment.additional_services && appointmentForPayment.additional_services.length > 0"
                                class="addon-services-wrapper">

                                <!-- Header -->
                                <div class="addon-header">
                                  <h5 class="addon-title">Additional Services</h5>
                                  <span class="addon-count">{{ appointmentForPayment.additional_services.length }}
                                    service{{
                                      appointmentForPayment.additional_services.length > 1 ? 's' : '' }}</span>
                                </div>

                                <!-- Services List -->
                                <div class="addon-list">
                                  <div v-for="(additionalService, index) in appointmentForPayment.additional_services"
                                    :key="`payment-service-${additionalService.service_id || index}`" class="addon-item">

                                    <div class="addon-left">
                                      <div class="addon-icon">
                                        <i class="fas fa-star"></i>
                                      </div>

                                      <div class="addon-info">
                                        <div class="addon-name">{{ additionalService.service_name }}</div>
                                      </div>
                                    </div>

                                    <div class="addon-right">
                                      <div class="addon-price">
                                        ₱{{ formatMoney(additionalService.price) }}
                                      </div>
                                    </div>
                                  </div>
                                </div>

                                <!-- Total -->
                                <div class="addon-total">
                                  <div class="addon-total-label">Additional Services Total:</div>
                                  <div class="addon-total-amount">₱{{ formatMoney(getTotalAdditionalServicesPrice()) }}
                                  </div>
                                </div>
                              </div>

                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <!-- Schedule Info -->
                    <div class="summary-row">
                      <div class="summary-item">
                        <div class="item-header">
                          <i class="fas fa-calendar-check"></i>
                          <span>Schedule</span>
                        </div>
                        <div class="item-content">
                          <div class="schedule-info">
                            <div class="schedule-item">
                              <i class="fas fa-calendar-day"></i>
                              <span>{{ formatDateLong(appointmentForPayment.preferred_date) }}</span>
                            </div>
                            <div class="schedule-item">
                              <i class="fas fa-clock"></i>
                              <span>{{ formatTime(appointmentForPayment.preferred_time) }}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <!-- Payment Breakdown -->
                    <div class="summary-row">
                      <div class="summary-item">
                        <div class="item-header">
                          <i class="fas fa-calculator"></i>
                          <span>Payment Breakdown</span>
                        </div>
                        <div class="item-content">
                          <div class="payment-breakdown">
                            <div class="breakdown-row">
                              <span class="breakdown-label">Primary Service Price:</span>
                              <span class="breakdown-value">₱{{ formatMoney(appointmentForPayment.base_price) }}</span>
                            </div>
                            <div class="breakdown-row">
                              <span class="breakdown-label">Additional Services Total:</span>
                              <span class="breakdown-value">₱{{ formatMoney(getTotalAdditionalServicesPrice()) }}</span>
                            </div>
                            <div v-if="appointmentForPayment.matted_coat_fee > 0" class="breakdown-row">
                              <span class="breakdown-label">Matted Coat Fee:</span>
                              <span class="breakdown-value">₱{{ formatMoney(appointmentForPayment.matted_coat_fee)
                              }}</span>
                            </div>
                            <div class="breakdown-row total">
                              <span class="breakdown-label">Total Amount:</span>
                              <span class="breakdown-value">₱{{ formatMoney(appointmentForPayment.total_amount) }}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <!-- Payment Method -->
                    <div class="summary-row">
                      <div class="summary-item">
                        <div class="item-header">
                          <i class="fas fa-credit-card"></i>
                          <span>Payment Method</span>
                        </div>
                        <div class="item-content">
                          <div class="payment-method-selected">
                            <div class="gcash-info">
                              <div class="gcash-icon">
                                <img src="/gcash.png" alt="GCash" class="gcash-icon-img" />
                              </div>
                              <div class="method-details">
                                <h4>GCash</h4>
                                <p>Secure and convenient mobile payment</p>
                              </div>
                              <div class="method-badge">
                                <i class="fas fa-shield-alt"></i>
                                Secure
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- Payment Notice -->
                  <div class="payment-notice">
                    <i class="fas fa-info-circle"></i>
                    <div class="notice-content">
                      <h4>Important Payment Information</h4>
                      <ul>
                        <li>You will be redirected to GCash to complete the payment</li>
                        <li>Please ensure you have sufficient GCash balance.</li>
                        <li>Payment confirmation may take a few minutes to process</li>
                        <li>Do not close this window until payment is confirmed</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Step 2: Processing Payment -->
              <div v-if="paymentStep === 'processing'" class="payment-step">
                <div class="processing-container">
                  <div class="processing-animation">
                    <div class="spinner-ring"></div>
                    <img src="/gcash.png" alt="GCash" class="processing-icon" />
                  </div>
                  <h3>Processing Payment</h3>
                  <p class="processing-message">{{ processingMessage }}</p>
                  <div class="processing-details">
                    <div class="detail-item">
                      <span class="detail-label">Amount:</span>
                      <span class="detail-value">₱{{ formatMoney(appointmentForPayment.total_amount) }}</span>
                    </div>
                    <div class="detail-item" v-if="paymentData.gcash_reference">
                      <span class="detail-label">Reference:</span>
                      <span class="detail-value">{{ paymentData.gcash_reference }}</span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Step 3: Payment Success -->
              <div v-if="paymentStep === 'success'" class="payment-step">
                <div class="success-container">
                  <div class="success-icon">
                    <i class="fas fa-check-circle"></i>
                  </div>
                  <h3>Payment Successful!</h3>
                  <p class="success-message">Your appointment has been confirmed and payment has been processed.</p>

                  <div class="payment-summary">
                    <div class="summary-item">
                      <span class="label">Payment Reference:</span>
                      <span class="value">{{ paymentData.gcash_reference }}</span>
                    </div>
                    <div class="summary-item">
                      <span class="label">Amount Paid:</span>
                      <span class="value">₱{{ formatMoney(appointmentForPayment.total_amount) }}</span>
                    </div>
                    <div class="summary-item">
                      <span class="label">Payment Date:</span>
                      <span class="value">{{ formatDateTime(new Date()) }}</span>
                    </div>
                  </div>

                  <div class="next-steps">
                    <h4>What's Next?</h4>
                    <ul>
                      <li>You will receive a confirmation email shortly</li>
                      <li>Our team will prepare for your appointment</li>
                      <li>Please arrive 10 minutes before your scheduled time</li>
                      <li>Bring your pet and any special instructions</li>
                    </ul>
                  </div>
                </div>
              </div>

              <!-- Step 4: Payment Failed -->
              <div v-if="paymentStep === 'failed'" class="payment-step">
                <div class="error-container">
                  <div class="error-icon">
                    <i class="fas fa-times-circle"></i>
                  </div>
                  <h3>Payment Failed</h3>
                  <p class="error-message">{{ errorMessage || 'There was an issue processing your payment. Please try again.' }}</p>

                  <div class="error-details" v-if="paymentData.gcash_reference">
                    <div class="detail-item">
                      <span class="detail-label">Reference:</span>
                      <span class="detail-value">{{ paymentData.gcash_reference }}</span>
                    </div>
                  </div>

                  <div class="error-actions">
                    <h4>What you can do:</h4>
                    <ul>
                      <li>Check your GCash balance and try again</li>
                      <li>Ensure you have a stable internet connection</li>
                      <li>Contact our support team if the issue persists</li>
                      <li>Try using a different payment method</li>
                    </ul>
                  </div>
                </div>
              </div>

              <!-- Payment Actions -->
              <div class="payment-actions">
                <button v-if="paymentStep === 'details'" @click="processPayment" class="btn btn-primary"
                  :disabled="isProcessing">
                  <i v-if="isProcessing" class="fas fa-spinner fa-spin"></i>
                  {{ isProcessing ? 'Processing...' : `Pay ₱${formatMoney(appointmentForPayment.total_amount)}` }}
                </button>

                <button v-if="paymentStep === 'success'" @click="handlePaymentSuccess" class="btn btn-success">
                  <i class="fas fa-check"></i>
                  Done
                </button>

                <div v-if="paymentStep === 'failed'" class="error-actions-buttons">
                  <button @click="retryPayment" class="btn btn-primary">
                    <i class="fas fa-redo"></i>
                    Try Again
                  </button>
                  <button @click="goBack" class="btn btn-secondary">
                    <i class="fas fa-times"></i>
                    Cancel
                  </button>
                </div>

                <button v-if="['details'].includes(paymentStep)" @click="goBack" class="btn btn-ghost">
                  Cancel
                </button>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import PetOwnerNavbar from '@/components/pet_owner/PetOwnerNavbar.vue';
import PetOwnerSidebar from '@/components/pet_owner/PetOwnerSidebar.vue';
import CustomCalendar from '@/components/CustomCalendar.vue';
import axios from 'axios';
import Swal from 'sweetalert2';

export default {
  name: 'BookAppointment',
  components: {
    PetOwnerNavbar,
    PetOwnerSidebar, CustomCalendar
  },
  data() {
    return {
      // User data
      user: null,

      // Form state
      currentStep: 1,
      isSubmitting: false,
      isProcessingPayment: false,
      loadingTimeSlots: false,
      isRescheduling: false,
      appointmentCreated: false,
      appointmentSubmitted: false,

      // Form data
      formData: {
        pet_id: null,
        service_id: null,
        groomer_id: null,
        preferred_date: '',
        preferred_time: '',
        special_notes: '',
        matted_coat_fee: 0
      },

      // Data from API
      pets: [],
      services: [],
      availableGroomers: [],
      availableTimeSlots: [],
      petActiveAppointments: [],

      // Additional form state
      hasMattedCoat: false,
      mattedCoatFee: 80,
      selectedAdditionalServices: [],

      allTimeSlots: [
        '9:00 AM', '10:00 AM', '11:00 AM',
        '1:00 PM', '2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM'
      ],
      bookedTimeSlots: [],

      // Computed values
      selectedPet: null,
      selectedService: null,
      createdAppointment: null,

      // Payment state
      showPaymentStep: false,
      paymentStep: 'details', // details, processing, success, failed
      isProcessing: false,
      processingMessage: 'Initializing payment...',
      errorMessage: '',
      paymentData: {
        payment_id: null,
        gcash_payment_url: '',
        gcash_reference: '',
        amount: 0,
        expires_at: null
      },
      appointmentForPayment: null,
      statusCheckInterval: null,
      calendarDate: null,
      statusCheckCount: 0,
      maxStatusChecks: 30,
      paymentEmitted: false,
      paymentSuccessHandled: false,
    };
  },
  computed: {
    minDate() {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      return tomorrow.toISOString().split('T')[0];
    },

    maxDate() {
      const maxDate = new Date();
      maxDate.setMonth(maxDate.getMonth() + 3);
      return maxDate.toISOString().split('T')[0];
    },

    basePrice() {
      if (!this.selectedService || !this.selectedPet) return 0;
      return parseFloat(this.getPriceForPetSize(this.selectedService, this.selectedPet.size));
    },

    canProceedToNextStep() {
      switch (this.currentStep) {
        case 1:
          return this.formData.pet_id && this.formData.service_id;
        case 2:
          const hasDateTime = this.formData.preferred_date && this.formData.preferred_time;
          if (!hasDateTime) return false;

          const isTimeValid = this.availableTimeSlots.includes(this.formData.preferred_time) &&
            !this.bookedTimeSlots.includes(this.formData.preferred_time);
          return hasDateTime && isTimeValid;
        case 3:
          return this.formData.pet_id &&
            this.formData.service_id &&
            this.formData.preferred_date &&
            this.formData.preferred_time;
        default:
          return false;
      }
    },

    totalAmount() {
      let total = this.basePrice;
      if (this.hasMattedCoat) {
        total += this.mattedCoatFee;
      }
      total += this.totalAdditionalServicesPrice;
      return total;
    },

    totalAdditionalServicesPrice() {
      return this.selectedAdditionalServices.reduce((sum, service) => sum + service.price, 0);
    },

    availableAdditionalServices() {
      if (!this.formData.service_id || !this.services) return [];

      return this.services.filter(service =>
        service.id !== this.formData.service_id &&
        service.status === 'available'
      );
    },

    timeSlotStatuses() {
      if (!this.formData.preferred_date) return [];

      return this.allTimeSlots.map(timeSlot => {
        const isAvailable = this.availableTimeSlots.includes(timeSlot);
        const isBooked = this.bookedTimeSlots.includes(timeSlot);
        const isSelected = this.formData.preferred_time === timeSlot;
        const isSelectable = isAvailable && !isBooked;

        return {
          time: timeSlot,
          isAvailable: isAvailable,
          isBooked: isBooked,
          isSelected: isSelected && isSelectable,
          isSelectable: isSelectable
        };
      });
    }
  },

  watch: {
    hasMattedCoat(newVal) {
      this.formData.matted_coat_fee = newVal ? this.mattedCoatFee : 0;
    }
  },

  async created() {
    this.checkAuthAndLoadUser();
    this.initForm();
    await this.fetchPets();
    await this.fetchServices();
    await this.fetchGroomers();
    await this.fetchPetActiveAppointments();
  },

  beforeUnmount() {
    this.clearStatusCheck();
  },

  methods: {
    checkAuthAndLoadUser() {
      const userJson = localStorage.getItem('user');
      if (!userJson) {
        this.$router.push('/login');
        return;
      }

      try {
        this.user = JSON.parse(userJson);
      } catch (error) {
        console.error('Error loading user:', error);
        this.$router.push('/login');
      }
    },
    handleDateChange(date) {
      if (date) {
        // Fix: Use local date string to avoid timezone offset
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        this.formData.preferred_date = `${year}-${month}-${day}`;
        this.calendarDate = date;
        this.loadAvailableTimeSlots();
      }
    },
    goBack() {
      // Reset payment state if showing payment step
      if (this.showPaymentStep) {
        this.showPaymentStep = false;
        this.paymentStep = 'details';
        this.clearStatusCheck();
        return;
      }

      // Reset form and go back to previous page
      Swal.fire({
        title: 'Cancel Booking?',
        text: 'Are you sure you want to cancel? All entered information will be lost.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, Cancel',
        confirmButtonColor: '#dc3545',
        cancelButtonText: 'Keep Booking',
        cancelButtonColor: 'var(--primary)'
      }).then((result) => {
        if (result.isConfirmed) {
          this.initForm();

          // Check which page user came from
          const referrer = document.referrer;

          if (referrer.includes('/myappointments')) {
            this.$router.push('/myappointments');
          } else if (referrer.includes('/groomingservices')) {
            this.$router.push('/groomingservices');
          } else {
            // Default fallback
            this.$router.back();
          }
        }
      });
    },
    async refreshUser() {
      try {
        if (!this.user?.id) return;

        const token = localStorage.getItem('authToken');
        const response = await axios.get(`http://localhost:3000/api/users/${this.user.id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        this.user = response.data;
        localStorage.setItem('user', JSON.stringify(this.user));
      } catch (error) {
        console.error('Error refreshing user:', error);
      }
    },

    handleUserUpdated(updatedUser) {
      this.user = updatedUser;
    },

    initForm() {
      this.currentStep = 1;
      this.isSubmitting = false;
      this.isProcessingPayment = false;
      this.loadingTimeSlots = false;
      this.isRescheduling = false;
      this.paymentEmitted = false;
      this.selectedAdditionalServices = [];

      this.formData = {
        pet_id: null,
        service_id: null,
        preferred_date: '',
        preferred_time: '',
        special_notes: '',
        matted_coat_fee: 0
      };

      this.hasMattedCoat = false;
      this.selectedPet = null;
      this.selectedService = null;
      this.createdAppointment = null;
      this.appointmentForPayment = null;
      this.availableTimeSlots = [];
      this.petActiveAppointments = [];
    },

    async fetchPets() {
      try {
        const token = localStorage.getItem('authToken');

        if (!token) {
          this.showErrorMessage('Authentication required. Please login again.');
          return;
        }

        const response = await axios.get('http://localhost:3000/api/pets', {
          headers: { Authorization: `Bearer ${token}` }
        });

        this.pets = response.data || [];

      } catch (error) {
        console.error('Error fetching pets:', error);

        if (error.response) {
          if (error.response.status === 401) {
            this.showErrorMessage('Session expired. Please login again.');
          } else {
            const errorMessage = error.response.data?.message || 'Failed to load pets';
            this.showErrorMessage(errorMessage);
          }
        } else {
          this.showErrorMessage('Network error. Please check your connection.');
        }

        this.pets = [];
      }
    },

    async fetchServices() {
      try {
        const token = localStorage.getItem('authToken');

        const response = await axios.get('http://localhost:3000/api/appointments/services/available', {
          headers: { Authorization: `Bearer ${token}` }
        });

        this.services = response.data.data || response.data || [];

      } catch (error) {
        console.error('Error fetching services:', error);
        this.showErrorMessage('Failed to load services');
        this.services = [];
      }
    },
    async fetchGroomers() {
  try {
    const token = localStorage.getItem('authToken');

    const response = await axios.get('http://localhost:3000/api/appointments/groomers/available', {
      headers: { Authorization: `Bearer ${token}` }
    });

    this.availableGroomers = response.data.data || [];
    console.log('Loaded groomers:', this.availableGroomers.length);

  } catch (error) {
    console.error('Error fetching groomers:', error);
    this.availableGroomers = [];
  }
},
async selectNoPreference() {
  this.formData.groomer_id = null;
  
  // ⚠️ RELOAD TIME SLOTS TO SHOW ALL AVAILABLE TIMES
  if (this.formData.preferred_date) {
    await this.loadAvailableTimeSlots();
  }
  
  this.$forceUpdate();
},
async checkGroomerAvailability() {
  if (!this.formData.preferred_date || !this.formData.preferred_time) {
    // Reset all groomers to available if no date/time selected
    this.availableGroomers.forEach(groomer => {
      groomer.is_busy = false;
    });
    return;
  }

  try {
    const token = localStorage.getItem('authToken');
    
    const response = await axios.get('http://localhost:3000/api/appointments/groomers/availability', {
      headers: { Authorization: `Bearer ${token}` },
      params: {
        date: this.formData.preferred_date,
        time: this.formData.preferred_time
      }
    });

    const busyGroomerIds = response.data.busy_groomers || [];
    
    // Update groomer availability status
    this.availableGroomers.forEach(groomer => {
      groomer.is_busy = busyGroomerIds.includes(groomer.id);
    });

    console.log('Groomer availability checked:', {
      date: this.formData.preferred_date,
      time: this.formData.preferred_time,
      busy_count: busyGroomerIds.length
    });

  } catch (error) {
    console.error('Error checking groomer availability:', error);
  }
},

async selectGroomer(groomer) {
  if (groomer.is_busy) {
    Swal.fire({
      icon: 'warning',
      title: 'Groomer Not Available',
      text: `${groomer.name} is already booked for the selected date and time. Please choose another groomer or change your appointment time.`,
      confirmButtonColor: 'var(--primary)'
    });
    return;
  }

  this.formData.groomer_id = groomer.id;
  
  // ⚠️ RELOAD TIME SLOTS WHEN GROOMER IS SELECTED
  if (this.formData.preferred_date) {
    await this.loadAvailableTimeSlots();
  }
  
  this.$forceUpdate();
},
    async fetchPetActiveAppointments() {
      try {
        const token = localStorage.getItem('authToken');

        const response = await axios.get('http://localhost:3000/api/appointments/upcoming', {
          headers: { Authorization: `Bearer ${token}` }
        });

        this.petActiveAppointments = response.data.data || [];

      } catch (error) {
        console.error('Error fetching active appointments:', error);
        this.petActiveAppointments = [];
      }
    },

    async loadAvailableTimeSlots() {
  if (!this.formData.preferred_date || !this.formData.service_id) return;

  this.loadingTimeSlots = true;

  try {
    const token = localStorage.getItem('authToken');
    const timestamp = new Date().getTime();
    
    // Build params object
    const params = {
      date: this.formData.preferred_date,
      service_id: this.formData.service_id,
      _t: timestamp
    };

    // ⚠️ ADD GROOMER_ID IF SELECTED
    if (this.formData.groomer_id) {
      params.groomer_id = this.formData.groomer_id;
    }

    const response = await axios.get('http://localhost:3000/api/appointments/time-slots', {
      headers: { Authorization: `Bearer ${token}` },
      params: params
    });

    const responseData = response.data;

    const availableSlots = (responseData.availableTimeSlots || [])
      .map(time => this.normalizeTo12Hour(time));
    const bookedSlots = (responseData.bookedTimeSlots || [])
      .map(time => this.normalizeTo12Hour(time));

    this.availableTimeSlots = availableSlots;
    this.bookedTimeSlots = bookedSlots;

    if (this.formData.preferred_time) {
      this.formData.preferred_time = this.normalizeTo12Hour(this.formData.preferred_time);
    }

    this.validateCurrentTimeSelection();
    this.$forceUpdate();

  } catch (error) {
    console.error('Error loading time slots:', error);
    this.showErrorMessage('Failed to load time slot availability');
    this.availableTimeSlots = [];
    this.bookedTimeSlots = [];
  } finally {
    this.loadingTimeSlots = false;
  }
},

    convertTo12Hour(time24h) {
      if (!time24h) return '';

      if (time24h.includes('AM') || time24h.includes('PM')) {
        return time24h;
      }

      const [hours, minutes] = time24h.split(':');
      const hour = parseInt(hours, 10);
      const ampm = hour >= 12 ? 'PM' : 'AM';
      const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;

      return `${displayHour}:${minutes} ${ampm}`;
    },

    convertTo24Hour(time12h) {
      if (!time12h) return '';

      if (!time12h.includes('AM') && !time12h.includes('PM')) {
        return time12h;
      }

      const [time, modifier] = time12h.split(' ');
      let [hours, minutes] = time.split(':');

      hours = parseInt(hours, 10);

      if (modifier === 'AM' && hours === 12) {
        hours = 0;
      } else if (modifier === 'PM' && hours !== 12) {
        hours += 12;
      }

      return `${hours.toString().padStart(2, '0')}:${minutes}`;
    },

    normalizeTo12Hour(timeString) {
      if (!timeString) return '';

      if (timeString.includes('AM') || timeString.includes('PM')) {
        return timeString;
      }

      return this.convertTo12Hour(timeString);
    },

    getTimeSlotTooltip(slot) {
      if (slot.isBooked) {
        return 'This time slot is already booked - unavailable';
      } else if (!slot.isAvailable) {
        return 'This time slot is not available';
      } else if (slot.isSelected) {
        return 'Currently selected time slot';
      } else {
        return 'Click to select this time slot';
      }
    },

    validateCurrentTimeSelection() {
      if (!this.formData.preferred_time) return true;

      const isNowBooked = this.bookedTimeSlots.includes(this.formData.preferred_time);
      const isStillAvailable = this.availableTimeSlots.includes(this.formData.preferred_time);

      if (isNowBooked || !isStillAvailable) {
        this.formData.preferred_time = '';

        this.$nextTick(() => {
          Swal.fire({
            icon: 'warning',
            title: 'Time Slot No Longer Available',
            text: 'Your selected time slot is no longer available. Please choose a new time.',
            confirmButtonColor: 'var(--primary)'
          });
        });

        return false;
      }

      return true;
    },

    selectPet(pet) {
      if (this.petHasActiveAppointment(pet.id)) {
        const activeAppointment = this.getActiveAppointmentForPet(pet.id);

        Swal.fire({
          title: 'Pet Has Active Appointment',
          html: `
            <p>Your pet <strong>${pet.name}</strong> already has a 
            <span class="status-badge ${activeAppointment.status}">${this.formatStatus(activeAppointment.status)}</span>
            appointment on <strong>${this.formatDateLong(activeAppointment.preferred_date)}</strong> 
            at <strong>${this.formatTime(activeAppointment.preferred_time)}</strong>.</p>
            <p>Only one active appointment is allowed per pet.</p>
          `,
          icon: 'warning',
          confirmButtonText: 'OK',
          confirmButtonColor: 'var(--primary)'
        });
        return;
      }

      this.formData.pet_id = pet.id;
      this.selectedPet = pet;

      if (this.formData.service_id) {
        this.formData.service_id = null;
        this.selectedService = null;
      }

      this.$forceUpdate();
    },

    selectPrimaryService(service) {
      if (this.formData.service_id !== service.id) {
        this.selectedAdditionalServices = [];
      }

      this.formData.service_id = service.id;
      this.selectedService = service;

      this.formData.preferred_time = '';
      if (this.formData.preferred_date) {
        this.loadAvailableTimeSlots();
      }

      this.$forceUpdate();
    },

    toggleAdditionalService(service) {
      if (!this.selectedPet) {
        this.showErrorMessage('Please select a pet first');
        return;
      }

      if (service.status !== 'available') {
        this.showErrorMessage('This service is currently unavailable');
        return;
      }

      const serviceId = service.id;
      const existingIndex = this.selectedAdditionalServices.findIndex(s => s.service_id === serviceId);

      if (existingIndex > -1) {
        this.selectedAdditionalServices.splice(existingIndex, 1);
      } else {
        const servicePrice = parseFloat(this.getPriceForPetSize(service, this.selectedPet.size));

        const additionalServiceData = {
          service_id: serviceId,
          service_name: service.name,
          price: servicePrice,
          payment_method: 'gcash'
        };

        this.selectedAdditionalServices.push(additionalServiceData);
      }

      this.$forceUpdate();
    },

    isAdditionalServiceSelected(serviceId) {
      return this.selectedAdditionalServices.some(s => s.service_id === serviceId);
    },

    removeAdditionalService(serviceId) {
      const index = this.selectedAdditionalServices.findIndex(s => s.service_id === serviceId);
      if (index > -1) {
        this.selectedAdditionalServices.splice(index, 1);
        this.$forceUpdate();
      }
    },

    handleTimeSlotClick(slot) {
      if (!slot.isSelectable) {
        let title, text;

        if (slot.isBooked) {
          title = 'Time Slot Already Booked';
          text = 'This time slot has been booked by another customer. Please select a different time.';
        } else {
          title = 'Time Slot Not Available';
          text = 'This time slot is not available for booking. Please choose another time.';
        }

        Swal.fire({
          icon: 'error',
          title: title,
          text: text,
          confirmButtonColor: 'var(--primary)'
        });
        return;
      }

      this.formData.preferred_time = slot.time;
      this.checkGroomerAvailability();

      this.$forceUpdate();
    },

    nextStep() {
      if (this.canProceedToNextStep && this.currentStep < 4) {
        this.currentStep++;

        if (this.currentStep === 2 && this.formData.preferred_date) {
          this.loadAvailableTimeSlots();
        }
      }
    },

    previousStep() {
      if (this.currentStep > 1) {
        this.currentStep--;
      }
    },

    async submitAppointment() {
  if (this.createdAppointment && this.currentStep === 4) {
    return;
  }

  if (this.isSubmitting || this.appointmentSubmitted) {
    return;
  }

  if (!this.formData.pet_id || !this.formData.service_id ||
    !this.formData.preferred_date || !this.formData.preferred_time) {
    this.showErrorMessage('Please fill in all required fields');
    return;
  }

  this.isSubmitting = true;

  try {
    await this.fetchPetActiveAppointments();

    if (this.petHasActiveAppointment(this.formData.pet_id)) {
      const activeAppointment = this.getActiveAppointmentForPet(this.formData.pet_id);

      await Swal.fire({
        icon: 'warning',
        title: 'Pet Has Active Appointment',
        html: `
          <div style="text-align: left; max-width: 450px;">
            <p>Your pet <strong>${this.selectedPet?.name}</strong> has an active 
            <span class="status-badge ${activeAppointment.status}">${this.formatStatus(activeAppointment.status)}</span>
            appointment on <strong>${this.formatDateLong(activeAppointment.preferred_date)}</strong> 
            at <strong>${this.formatTime(activeAppointment.preferred_time)}</strong>.</p>
            
            <p><em>This may have been recently created. Please refresh and try again with a different pet.</em></p>
          </div>
        `,
        confirmButtonText: 'Choose Different Pet',
        confirmButtonColor: 'var(--primary)',
        allowOutsideClick: false
      });

      this.currentStep = 1;
      return;
    }

    const token = localStorage.getItem('authToken');

    const appointmentData = {
      ...this.formData,
      preferred_time: this.formData.preferred_time,
      pet_size: this.selectedPet.size,
      matted_coat_fee: this.hasMattedCoat ? this.mattedCoatFee : 0,
      additional_services: this.selectedAdditionalServices,
      is_paid: false // Mark as unpaid initially
    };

    let response;
    if (this.isRescheduling && this.duplicateAppointment) {
      response = await axios.put(
        `http://localhost:3000/api/appointments/${this.duplicateAppointment.id}/reschedule`,
        appointmentData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
    } else {
      response = await axios.post('http://localhost:3000/api/appointments', appointmentData, {
        headers: { Authorization: `Bearer ${token}` }
      });
    }

    this.createdAppointment = {
      id: response.data.appointmentId,
      ...response.data.data,
      pet: this.selectedPet,
      service_name: this.selectedService.name,
      service_category: this.selectedService.category,
      owner_name: 'Current User',
      base_price: this.basePrice,
      total_amount: this.totalAmount,
      preferred_date: this.formData.preferred_date,
      preferred_time: this.formData.preferred_time,
      special_notes: this.formData.special_notes,
      matted_coat_fee: this.hasMattedCoat ? this.mattedCoatFee : 0,
      additional_services: this.selectedAdditionalServices,
      payment_status: 'pending' // Set payment status as pending
    };

    this.appointmentSubmitted = true;
    this.currentStep = 4;

  } catch (error) {
    console.error('Error processing appointment:', error);
    this.appointmentSubmitted = false;

    if (error.response?.status === 409 && error.response.data?.message === 'ACTIVE_APPOINTMENT_EXISTS') {
      const existingAppt = error.response.data.data.existing_appointment;
      await Swal.fire({
        icon: 'warning',
        title: 'Pet Has Active Appointment',
        html: `
          <div style="text-align: left; max-width: 450px;">
            <p><strong>Unable to create appointment</strong></p>
            <p>Your pet <strong>${existingAppt.pet_name || 'Unknown'}</strong> already has an active appointment:</p>
            
            <div style="background: #f8f9fa; padding: 12px; border-radius: 8px; margin: 12px 0; border-left: 4px solid #dc3545;">
              <p><strong>Date:</strong> ${this.formatDateLong(existingAppt.preferred_date)}</p>
              <p><strong>Time:</strong> ${this.formatTime(existingAppt.preferred_time)}</p>
              <p><strong>Service:</strong> ${existingAppt.service_name}</p>
              <p><strong>Status:</strong> <span class="status-badge ${existingAppt.status}">${this.formatStatus(existingAppt.status)}</span></p>
            </div>
            
            <p><em>Please choose a different pet or cancel the existing appointment first.</em></p>
          </div>
        `,
        confirmButtonText: 'Choose Different Pet',
        confirmButtonColor: 'var(--primary)',
        allowOutsideClick: false
      });
      this.currentStep = 1;
      return;
    }

    if (error.response?.status === 400) {
      const errorMessage = error.response.data?.error || error.response.data?.message || 'Invalid appointment data';
      this.showErrorMessage(errorMessage);
      return;
    }

    if (error.response?.status === 401) {
      this.showErrorMessage('Session expired. Please login again.');
      return;
    }

    const fallbackMessage = error.response?.data?.message || 'Failed to process appointment. Please try again.';
    this.showErrorMessage(fallbackMessage);

  } finally {
    this.isSubmitting = false;
  }
},

    petHasActiveAppointment(petId) {
      return this.petActiveAppointments.some(appointment =>
        appointment.pet_id === petId &&
        ['pending', 'confirmed', 'in_progress'].includes(appointment.status) &&
        appointment.id !== this.createdAppointment?.id
      );
    },

    getActiveAppointmentForPet(petId) {
      return this.petActiveAppointments.find(appointment =>
        appointment.pet_id === petId &&
        ['pending', 'confirmed', 'in_progress'].includes(appointment.status)
      );
    },

    formatStatus(status) {
      const statusMap = {
        'pending': 'Pending',
        'confirmed': 'Confirmed',
        'in_progress': 'In Progress',
        'completed': 'Completed',
        'cancelled': 'Cancelled'
      };
      return statusMap[status] || status;
    },

    proceedToPayment() {
      if (!this.createdAppointment) {
        this.showErrorMessage('No appointment data found. Please try booking again.');
        return;
      }

      if (!this.createdAppointment.id) {
        this.showErrorMessage('Appointment ID missing. Please refresh and try again.');
        return;
      }

      this.appointmentForPayment = {
        id: this.createdAppointment.id,

        pet: {
          id: this.selectedPet.id,
          name: this.selectedPet.name,
          type: this.selectedPet.type,
          species: this.selectedPet.species || this.selectedPet.type,
          breed: this.selectedPet.breed,
          size: this.selectedPet.size,
          photo: this.selectedPet.photo,
          photo_url: this.selectedPet.photo_url
        },

        service_name: this.selectedService.name,
        service_category: this.selectedService.category,
        service_description: this.selectedService.description,

        preferred_date: this.formData.preferred_date,
        preferred_time: this.formData.preferred_time,

        base_price: this.basePrice,
        matted_coat_fee: this.hasMattedCoat ? this.mattedCoatFee : 0,
        total_amount: this.totalAmount,

        special_notes: this.formData.special_notes,

        additional_services: this.selectedAdditionalServices.map(service => ({
          service_id: service.service_id,
          service_name: service.service_name,
          price: parseFloat(service.price),
          payment_method: service.payment_method || 'cash'
        })),

        service_summary: {
          primary_service: {
            id: this.selectedService.id,
            name: this.selectedService.name,
            price: this.basePrice
          },
          additional_services_count: this.selectedAdditionalServices.length,
          total_services_count: this.selectedAdditionalServices.length + 1,
          total_additional_price: this.totalAdditionalServicesPrice
        }
      };

      this.showPaymentStep = true;
      this.paymentStep = 'details';
    },

    // Payment methods
    async processPayment() {
      if (this.isProcessing) return;

      this.isProcessing = true;
      this.processingMessage = 'Initializing GCash payment...';

      try {
        const token = localStorage.getItem('authToken');
        const response = await axios.post('http://localhost:3000/api/payments/create', {
          appointment_id: this.appointmentForPayment.id,
          payment_method: 'gcash'
        }, {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (response.data.success) {
          this.paymentData = {
            payment_id: response.data.data.payment_id,
            gcash_payment_url: response.data.data.gcash_payment_url,
            gcash_reference: response.data.data.gcash_reference,
            amount: response.data.data.amount,
            expires_at: response.data.data.expires_at
          };

          this.paymentStep = 'processing';
          this.processingMessage = 'Redirecting to GCash...';

          await this.simulateGCashPaymentWithStatusCheck();
        } else {
          throw new Error(response.data.message || 'Failed to initialize payment');
        }

      } catch (error) {
        console.error('Error processing payment:', error);
        this.handlePaymentError(error);
      } finally {
        this.isProcessing = false;
      }
    },

    async simulateGCashPaymentWithStatusCheck() {
      const steps = [
        { message: 'Opening GCash payment portal...', delay: 2000 },
        { message: 'Authenticating with GCash...', delay: 2000 },
        { message: 'Processing payment...', delay: 2000 },
        { message: 'Confirming transaction...', delay: 2000 }
      ];

      for (const step of steps) {
        this.processingMessage = step.message;
        await new Promise(resolve => setTimeout(resolve, step.delay));
      }

      this.processingMessage = 'Verifying payment status...';
      this.startAutomaticStatusCheck();
    },

    startAutomaticStatusCheck() {
      this.statusCheckCount = 0;
      this.maxStatusChecks = 20;

      setTimeout(() => {
        this.checkPaymentStatusAutomatically();
      }, 1000);

      this.statusCheckInterval = setInterval(() => {
        this.checkPaymentStatusAutomatically();
      }, 3000);
    },

    async checkPaymentStatusAutomatically() {
      if (!this.paymentData.payment_id || this.paymentStep !== 'processing') {
        this.clearStatusCheck();
        return;
      }

      this.statusCheckCount++;

      try {
        const token = localStorage.getItem('authToken');
        const response = await axios.get(
          `http://localhost:3000/api/payments/${this.paymentData.payment_id}/status`,
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );

        if (response.data.success) {
          const paymentStatus = response.data.data.status;
          const timeElapsed = Math.round(this.statusCheckCount * 3);

          switch (paymentStatus) {
            case 'completed':
              this.clearStatusCheck();
              this.paymentStep = 'success';
              return;

            case 'failed':
            case 'cancelled':
              this.clearStatusCheck();
              this.paymentStep = 'failed';
              this.errorMessage = `Payment ${paymentStatus}. Please try again.`;
              return;

            case 'pending':
            case 'processing':
              this.processingMessage = `Payment is ${paymentStatus}... (${timeElapsed}s)`;

              if (this.statusCheckCount >= this.maxStatusChecks) {
                this.clearStatusCheck();
                this.paymentStep = 'failed';
                this.errorMessage = 'Payment verification timed out. Please check your GCash app or contact support.';
                return;
              }
              break;

            default:
              this.processingMessage = `Checking payment status... (${timeElapsed}s)`;
          }
        }
      } catch (error) {
        console.error('Error in auto status check:', error);

        if (this.statusCheckCount < 5) {
          this.processingMessage = 'Retrying payment verification...';
        } else {
          this.clearStatusCheck();
          this.paymentStep = 'failed';
          this.errorMessage = 'Unable to verify payment status. Please try again or contact support.';
        }
      }
    },

    clearStatusCheck() {
      if (this.statusCheckInterval) {
        clearInterval(this.statusCheckInterval);
        this.statusCheckInterval = null;
      }
      this.statusCheckCount = 0;
    },

    retryPayment() {
      this.paymentStep = 'details';
      this.errorMessage = '';
      this.paymentData = {
        payment_id: null,
        gcash_payment_url: '',
        gcash_reference: '',
        amount: 0,
        expires_at: null
      };
    },

    handlePaymentError(error) {
      this.paymentStep = 'failed';

      if (error.response) {
        this.errorMessage = error.response.data?.message || 'Payment processing failed';
      } else if (error.message) {
        this.errorMessage = error.message;
      } else {
        this.errorMessage = 'An unexpected error occurred. Please try again.';
      }
    },
    handlePaymentSuccess() {
  if (this.paymentEmitted || this.paymentSuccessHandled) {
    return;
  }

  this.paymentEmitted = true;
  this.paymentSuccessHandled = true;
  this.clearStatusCheck();

  // Show ONE success message BEFORE navigation
  Swal.fire({
    icon: 'success',
    title: 'Payment Successful!',
    text: 'Your payment has been processed and appointment pending.',
    timer: 2000,
    showConfirmButton: false,
    allowOutsideClick: false,
    didClose: () => {
      // Navigate to myappointments FIRST
      this.$router.push('/myappointments').then(() => {
        // Dispatch event AFTER navigation completes
        setTimeout(() => {
          window.dispatchEvent(new CustomEvent('paymentCompleted', {
            detail: { 
              appointmentId: this.appointmentForPayment.id,
              timestamp: Date.now()
            }
          }));
        }, 300); // Small delay to ensure component is mounted
      });
    }
  });
},
    // Utility methods
    getPhotoUrl(photoPath) {
      if (!photoPath) return '';

      if (photoPath.startsWith('/uploads/')) {
        return `http://localhost:3000${photoPath}`;
      }

      if (!photoPath.startsWith('http')) {
        return `http://localhost:3000/uploads/${photoPath}`;
      }

      return photoPath;
    },

    handleImageError(event) {
      event.target.style.display = 'none';
      const placeholder = event.target.nextElementSibling;
      if (placeholder && placeholder.classList.contains('pet-placeholder')) {
        placeholder.style.display = 'flex';
      }
    },

    formatPetType(type) {
      if (!type) return '';
      const typeMap = {
        'dog': 'Dog',
        'cat': 'Cat',
        'bird': 'Bird',
        'rabbit': 'Rabbit',
        'hamster': 'Hamster',
        'guinea_pig': 'Guinea Pig',
        'ferret': 'Ferret'
      };
      return typeMap[type.toLowerCase()] || type.charAt(0).toUpperCase() + type.slice(1);
    },

    formatPetSize(size) {
      if (!size) return '';
      const sizeMap = {
        'xs': 'Extra Small',
        'small': 'Small',
        'medium': 'Medium',
        'large': 'Large',
        'xl': 'XL',
        'xxl': 'XXL'
      };
      return sizeMap[size.toLowerCase()] || size.toUpperCase();
    },

    getPriceForPetSize(service, size) {
      if (!service || !size) {
        return '0.00';
      }

      const sizeKey = `price_${size.toLowerCase()}`;
      let price = service[sizeKey];

      if (price === undefined || price === null) {
        price = service.price_medium;
      }

      if (price === undefined || price === null) {
        price = 0;
      }

      return parseFloat(price).toFixed(2);
    },

    formatTime(timeString) {
      if (!timeString) return '';
      return this.normalizeTo12Hour(timeString);
    },

    formatDateLong(dateString) {
      if (!dateString) return '';

      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    },

    formatMoney(amount) {
      return parseFloat(amount).toFixed(2);
    },

    formatDateTime(date) {
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    },

    getTotalAdditionalServicesPrice() {
      if (!this.appointmentForPayment.additional_services || !Array.isArray(this.appointmentForPayment.additional_services)) {
        return 0;
      }

      return this.appointmentForPayment.additional_services.reduce((total, service) => {
        return total + parseFloat(service.price || 0);
      }, 0);
    },

    redirectToAddPet() {
      this.$router.push('/mypets');
    },


    showErrorMessage(message) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: message,
        confirmButtonColor: 'var(--primary)'
      });
    }
  }
};
</script>

<style scoped>
@import "@/assets/css/pet_owner/views/book-appointment.css";
</style>