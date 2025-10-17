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
                      <div 
                        v-for="pet in pets" 
                        :key="pet.id" 
                        class="pet-card"
                        :class="{ 
                          selected: formData.pet_id === pet.id,
                          disabled: petHasActiveAppointment(pet.id)
                        }"
                        @click="selectPet(pet)"
                      >
                        <div v-if="petHasActiveAppointment(pet.id)" class="existing-appointment-badge">
                          <i class="fas fa-calendar-check"></i>
                          <span>Has Active Appointment</span>
                        </div>
                        
                        <div class="pet-avatar">
                          <img 
                            v-if="pet.photo_url || pet.photo" 
                            :src="getPhotoUrl(pet.photo_url || pet.photo)" 
                            :alt="pet.name"
                            class="pet-photo"
                            @error="handleImageError"
                          />
                          <div 
                            v-else
                            class="pet-placeholder"
                          >
                            <i class="fas fa-paw"></i>
                          </div>
                        </div>
                        <div class="pet-info">
                          <h4 class="pet-name">{{ pet.name }}</h4>
                          <p class="pet-details">{{ formatPetType(pet.type) }} • {{ pet.breed }}</p>
                          <span class="pet-size-badge">{{ formatPetSize(pet.size) }}</span>
                        </div>
                        <div class="selection-indicator">
                          <i class="fas fa-check-circle"></i>
                        </div>
                      </div>
                      
                      <!-- No pets message -->
                      <div v-if="pets.length === 0" class="no-pets-message">
                        <i class="fas fa-info-circle"></i>
                        <p>You need to add a pet first before booking an appointment.</p>
                        <button 
                          type="button" 
                          @click="redirectToAddPet" 
                          class="add-pet-btn"
                        >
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
                      <div 
                        v-for="service in services" 
                        :key="service.id"
                        class="service-card"
                        :class="{ selected: formData.service_id === service.id }"
                        @click="selectPrimaryService(service)"
                      >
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
                        <div class="service-duration" v-if="service.estimated_duration">
                          <i class="fas fa-clock"></i>
                          <span>{{ service.estimated_duration }} minutes</span>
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
                    
                    <!-- Service Selection Summary -->
                    <div class="service-summary-header">
                      <div class="primary-service-info">
                        <span class="primary-label">Primary Service:</span>
                        <span class="primary-name">{{ selectedService?.name }}</span>
                        <span class="primary-price">₱{{ basePrice.toFixed(2) }}</span>
                      </div>
                      <div v-if="selectedAdditionalServices.length > 0" class="additional-count">
                        + {{ selectedAdditionalServices.length }} additional service{{ selectedAdditionalServices.length > 1 ? 's' : '' }}
                      </div>
                    </div>

                    <!-- Additional Services Grid -->
                    <div class="additional-services-grid">
                      <div 
                        v-for="service in availableAdditionalServices" 
                        :key="`additional-${service.id}`"
                        class="additional-service-card"
                        :class="{ 
                          selected: isAdditionalServiceSelected(service.id),
                          disabled: service.status !== 'available' || !selectedPet 
                        }"
                        @click="selectedPet ? toggleAdditionalService(service) : null"
                      >
                        <div class="service-checkbox">
                          <input 
                            type="checkbox" 
                            :checked="isAdditionalServiceSelected(service.id)"
                            :disabled="service.status !== 'available'"
                            @change="toggleAdditionalService(service)"
                          />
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
                          
                          <div v-if="service.estimated_duration" class="service-duration-small">
                            <i class="fas fa-clock"></i>
                            {{ service.estimated_duration }}min
                          </div>
                        </div>
                      </div>
                    </div>

                    <!-- Selected Additional Services Summary -->
                    <div v-if="selectedAdditionalServices.length > 0" class="selected-additional-summary">
                      <h6 class="summary-title">
                        <i class="fas fa-list"></i>
                        Selected Additional Services ({{ selectedAdditionalServices.length }})
                      </h6>
                      
                      <div class="selected-services-list">
                        <div 
                          v-for="serviceData in selectedAdditionalServices" 
                          :key="`selected-${serviceData.service_id}`"
                          class="selected-service-item"
                        >
                          <div class="selected-service-info">
                            <span class="service-name">{{ serviceData.service_name }}</span>
                            <span class="service-price">₱{{ serviceData.price.toFixed(2) }}</span>
                          </div>
                          <button 
                            type="button"
                            @click="removeAdditionalService(serviceData.service_id)"
                            class="remove-service-btn"
                            title="Remove service"
                          >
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
                  </div>

                  <!-- No Additional Services Message -->
                  <div v-else-if="formData.service_id && availableAdditionalServices.length === 0" class="no-additional-services">
                    <i class="fas fa-info-circle"></i>
                    <span>No additional services available for this primary service.</span>
                  </div>
                </div>

                <!-- Step 2: Date and Time Selection -->
                <div v-if="currentStep === 2" class="form-step">
                  <h3 class="step-title">Choose Date and Time</h3>
                  
                  <!-- Date Selection -->
                  <div class="form-group">
                    <label for="preferred_date" class="form-label">
                      <i class="fas fa-calendar-alt"></i>
                      Preferred Date *
                    </label>
                    <input 
                      type="date" 
                      id="preferred_date"
                      v-model="formData.preferred_date"
                      :min="minDate"
                      :max="maxDate"
                      @change="loadAvailableTimeSlots"
                      class="form-input"
                      required
                    />
                  </div>

                  <!-- Time Selection -->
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
                        <button 
                            v-for="slot in timeSlotStatuses" 
                            :key="slot.time"
                            type="button"
                            class="time-slot"
                            :class="{
                                'selected': slot.isSelected,
                                'available': slot.isSelectable,
                                'booked': slot.isBooked,
                                'disabled': !slot.isSelectable
                            }"
                            :disabled="!slot.isSelectable"
                            @click="handleTimeSlotClick(slot)"
                            :title="getTimeSlotTooltip(slot)"
                        >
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

                  <!-- Additional Options -->
                  <div class="form-group">
                    <label class="form-label">
                      <i class="fas fa-sticky-note"></i>
                      Special Notes
                    </label>
                    <textarea 
                      v-model="formData.special_notes"
                      class="form-textarea"
                      placeholder="Any special requests or notes about your pet..."
                      rows="3"
                    ></textarea>
                  </div>

                  <!-- Matted Coat Fee -->
                  <div class="form-group">
                    <div class="checkbox-wrapper">
                      <input 
                        type="checkbox" 
                        id="has_matted_coat"
                        v-model="hasMattedCoat"
                        class="form-checkbox"
                      />
                      <label for="has_matted_coat" class="checkbox-label">
                        My pet has matted coat (additional ₱{{ mattedCoatFee }} fee may apply) - this is only for Package
                      </label>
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
                            <img 
                              v-if="selectedPet?.photo_url || selectedPet?.photo" 
                              :src="getPhotoUrl(selectedPet.photo_url || selectedPet.photo)" 
                              :alt="selectedPet?.name"
                              class="pet-photo-small"
                            />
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
                            <div 
                              v-for="additionalService in selectedAdditionalServices" 
                              :key="`price-${additionalService.service_id}`"
                              class="price-row additional-service-row"
                            >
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
                              <span class="price-value">₱{{ (basePrice + totalAdditionalServicesPrice).toFixed(2) }}</span>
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
                            {{ selectedAdditionalServices.length > 0 ? ` You have selected ${selectedAdditionalServices.length + 1} service${selectedAdditionalServices.length > 0 ? 's' : ''} in total.` : '' }}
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
                          <span>You will be redirected to GCash to complete the payment for all selected services after {{ isRescheduling ? 'rescheduling' : 'booking' }}.</span>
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
                      <h3>{{ isRescheduling ? 'Appointment Rescheduled Successfully!' : 'Appointment Booked Successfully!' }}</h3>
                      <p class="success-message">
                        Your appointment has been {{ isRescheduling ? 'rescheduled' : 'created' }}. Complete the payment to confirm your booking.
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
                        <button 
                          @click="proceedToPayment" 
                          class="btn btn-primary payment-btn"
                          :disabled="isProcessingPayment"
                        >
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
                  <button 
                    v-if="currentStep > 1" 
                    type="button" 
                    @click="previousStep" 
                    class="btn btn-secondary"
                  >
                    <i class="fas fa-arrow-left"></i>
                    Previous
                  </button>
                  
                  <button 
                    v-if="currentStep < 3" 
                    type="button" 
                    @click="nextStep" 
                    class="btn btn-primary"
                    :disabled="!canProceedToNextStep"
                  >
                    Next
                    <i class="fas fa-arrow-right"></i>
                  </button>
                  
                  <button 
                    v-if="currentStep === 3" 
                    type="button" 
                    @click="submitAppointment" 
                    class="btn btn-success"
                    :disabled="isSubmitting"
                  >
                    <i v-if="isSubmitting" class="fas fa-spinner fa-spin"></i>
                    <i v-else class="fas fa-check-circle"></i>
                    {{ isSubmitting ? (isRescheduling ? 'Rescheduling...' : 'Booking...') : (isRescheduling ? 'Confirm Reschedule' : 'Book Appointment') }}
                  </button>
                  
                  <button 
                    type="button" 
                    @click="goBack" 
                    class="btn btn-ghost"
                  >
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
                                <p>{{ formatPetType(appointmentForPayment.pet?.type || appointmentForPayment.pet?.species) }} • {{
                                  appointmentForPayment.pet?.breed }}</p>
                              </div>
                            </div>
                            <div class="service-info">
                              <h4>{{ appointmentForPayment.service_name }}</h4>
                              <p class="service-category">{{ appointmentForPayment.service_category }}</p>

                              <!-- Additional Services in Payment Breakdown -->
                              <div v-if="appointmentForPayment.additional_services && appointmentForPayment.additional_services.length > 0"
                                class="addon-services-wrapper">

                                <!-- Header -->
                                <div class="addon-header">
                                  <h5 class="addon-title">Additional Services</h5>
                                  <span class="addon-count">{{ appointmentForPayment.additional_services.length }} service{{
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
                                  <div class="addon-total-amount">₱{{ formatMoney(getTotalAdditionalServicesPrice()) }}</div>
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
                              <span class="breakdown-value">₱{{ formatMoney(appointmentForPayment.matted_coat_fee) }}</span>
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
import axios from 'axios';
import Swal from 'sweetalert2';

export default {
  name: 'BookAppointment',
  components: {
    PetOwnerNavbar,
    PetOwnerSidebar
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
        preferred_date: '',
        preferred_time: '',
        special_notes: '',
        matted_coat_fee: 0
      },
      
      // Data from API
      pets: [],
      services: [],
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
      statusCheckCount: 0,
      maxStatusChecks: 30,
      paymentEmitted: false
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
        const response = await axios.get(`http://localhost:3000/api/appointments/time-slots?_t=${timestamp}`, {
          headers: { Authorization: `Bearer ${token}` },
          params: {
            date: this.formData.preferred_date,
            service_id: this.formData.service_id
          }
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
          additional_services: this.selectedAdditionalServices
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
          additional_services: this.selectedAdditionalServices
        };

        this.appointmentSubmitted = true;

        this.petActiveAppointments.push({
          id: this.createdAppointment.id,
          pet_id: this.formData.pet_id,
          status: 'pending',
          preferred_date: this.formData.preferred_date,
          preferred_time: this.formData.preferred_time,
          service_name: this.selectedService.name,
          pet_name: this.selectedPet.name
        });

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
      if (this.paymentEmitted) {
        return;
      }

      this.paymentEmitted = true;

      Swal.fire({
        icon: 'success',
        title: 'Payment Successful!',
        text: 'Your appointment has been confirmed and payment processed.',
        timer: 3000,
        showConfirmButton: false
      }).then(() => {
        this.$router.push('/pet-owner/myappointments');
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
      this.$router.push('/pet-owner/mypets');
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
/* Layout */
.book-appointment-layout {
  display: grid;
  grid-template-columns: 250px 1fr;
  height: 100vh;
  background-color: #f9f7f4;
}

.main-area {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background: #fff;
}

.main-content {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
  box-sizing: border-box;
}

/* Back Navigation */
.back-navigation {
  margin-bottom: 20px;
}

.back-btn {
  background: #f8f9fa;
  border: 1px solid #dee2e6;
  color: #495057;
  padding: 8px 16px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.2s ease;
}

.back-btn:hover {
  background: #e9ecef;
  border-color: #adb5bd;
}

/* Container */
.appointment-container {
  max-width: 1200px;
  margin: 0 auto;
}

/* Booking Form Container */
.booking-form-container {
  background: white;
  /* border-radius: 20px; */
  /* box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1); */
  overflow: hidden;
}

.form-header {
  background: var(--primary);
  color: white;
  padding: 24px 32px;
  text-align: center;
}

.form-title {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
}

.form-content {
  padding: 0;
}

/* Step Indicator */
.step-indicator {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 32px;
  background: #f8fafc;
  border-bottom: 1px solid #e5e7eb;
}

.step {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  opacity: 0.4;
  transition: all 0.3s ease;
}

.step.active {
  opacity: 1;
  color: var(--primary);
}

.step.completed {
  opacity: 1;
  color: #10b981;
}

.step-circle {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #e5e7eb;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  color: #6b7280;
  transition: all 0.3s ease;
}

.step.active .step-circle {
  background: var(--primary);
  color: white;
}

.step.completed .step-circle {
  background: #10b981;
  color: white;
}

.step-label {
  font-size: 14px;
  font-weight: 500;
  text-align: center;
}

.step-divider {
  width: 80px;
  height: 2px;
  background: #e5e7eb;
  margin: 0 16px;
}

/* Form Steps */
.form-step {
  padding: 32px;
  min-height: 500px;
}

.step-title {
  font-size: 20px;
  color: var(--primary);
  margin-bottom: 24px;
  text-align: center;
}

.form-group {
  margin-bottom: 24px;
}

.form-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  color: #374151;
  margin-bottom: 12px;
  font-size: 15px;
}

.form-label i {
  color: var(--primary);
}

.form-input,
.form-textarea {
  width: 100%;
  padding: 12px 16px;
  border: 2px solid #e5e7eb;
  border-radius: 10px;
  font-size: 14px;
  transition: all 0.3s ease;
  background: white;
  box-sizing: border-box;
}

.form-input:focus,
.form-textarea:focus {
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(107, 70, 193, 0.1);
  outline: none;
}

.form-textarea {
  resize: vertical;
  font-family: inherit;
}

/* Pet Selection */
.pet-selection {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 16px;
}

.pet-card {
  border: 2px solid #e5e7eb;
  border-radius: 12px;
  padding: 16px;
  cursor: pointer;
  transition: all 0.3s ease;
  background: white;
  position: relative;
  display: flex;
  align-items: center;
  gap: 16px;
}

.pet-card:hover {
  border-color: var(--primary);
  box-shadow: 0 4px 12px rgba(107, 70, 193, 0.15);
  transform: translateY(-2px);
}

.pet-card.selected {
  border-color: var(--primary);
  background: linear-gradient(135deg, rgba(107, 70, 193, 0.05), rgba(139, 92, 246, 0.05));
  box-shadow: 0 4px 12px rgba(107, 70, 193, 0.2);
}

.pet-card.disabled {
  opacity: 0.6;
  cursor: not-allowed;
  background: #f9fafb;
  border-color: #d1d5db;
}

.pet-card.disabled:hover {
  transform: none;
  border-color: #d1d5db;
  box-shadow: none;
}

.existing-appointment-badge {
  position: absolute;
  top: -8px;
  right: -8px;
  background: linear-gradient(135deg, #f59e0b, #d97706);
  color: white;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 4px;
  box-shadow: 0 2px 8px rgba(245, 158, 11, 0.3);
  z-index: 10;
}

.pet-avatar {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  overflow: hidden;
  border: 2px solid #e5e7eb;
  position: relative;
  flex-shrink: 0;
}

.pet-card.selected .pet-avatar {
  border-color: var(--primary);
}

.pet-photo {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.pet-placeholder {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #f3f4f6, #e5e7eb);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #9ca3af;
  font-size: 20px;
}

.pet-info {
  flex: 1;
}

.pet-name {
  font-size: 18px;
  font-weight: 600;
  color: var(--primary);
  margin-bottom: 4px;
}

.pet-details {
  color: #6b7280;
  font-size: 14px;
  margin-bottom: 8px;
}

.pet-size-badge {
  background: #EADDF0;
  color: #623669; 
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
}

.selection-indicator {
  position: absolute;
  top: 16px;
  right: 16px;
  color: var(--primary);
  font-size: 20px;
  opacity: 0;
  transition: all 0.3s ease;
}

.pet-card.selected .selection-indicator,
.service-card.selected .selection-indicator {
  opacity: 1;
  transform: scale(1.1);
}

.no-pets-message {
  grid-column: 1 / -1;
  text-align: center;
  padding: 48px;
  border: 2px dashed #d1d5db;
  border-radius: 12px;
  background: #f9fafb;
}

.no-pets-message i {
  font-size: 48px;
  color: #9ca3af;
  margin-bottom: 16px;
}

.no-pets-message p {
  color: #6b7280;
  margin-bottom: 24px;
}

.add-pet-btn {
  background: var(--primary);
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  transition: all 0.3s ease;
}

.add-pet-btn:hover {
  background: var(--primary-hover);
  transform: translateY(-2px);
}

/* Service Selection */
.service-selection {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 16px;
}

.service-card {
  border: 2px solid #e5e7eb;
  border-radius: 12px;
  padding: 24px;
  cursor: pointer;
  transition: all 0.3s ease;
  background: white;
  position: relative;
}

.service-card:hover {
  border-color: var(--primary);
  box-shadow: 0 4px 12px rgba(107, 70, 193, 0.15);
  transform: translateY(-2px);
}

.service-card.selected {
  border-color: var(--primary);
  background: linear-gradient(135deg, rgba(107, 70, 193, 0.05), rgba(139, 92, 246, 0.05));
  box-shadow: 0 4px 12px rgba(107, 70, 193, 0.2);
}

.service-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
}

.service-name {
  font-size: 18px;
  font-weight: 600;
  color: var(--primary);
  margin: 0;
}

.service-category {
  background: #f3f4f6;
  color: #6b7280;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
}

.service-description {
  color: #6b7280;
  font-size: 14px;
  line-height: 1.4;
  margin-bottom: 16px;
}

.service-pricing {
  margin-bottom: 12px;
}

.price-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #f8fafc;
  padding: 12px;
  border-radius: 8px;
  border-left: 4px solid var(--primary);
}

.price-label {
  font-size: 14px;
  color: #6b7280;
  font-weight: 500;
}

.price-amount {
  font-size: 18px;
  font-weight: 700;
  color: var(--primary);
}

.service-duration {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #6b7280;
  font-size: 14px;
}

.service-duration i {
  color: #9ca3af;
}

/* Service Summary Header */
.service-summary-header {
  background: #f8f9fa;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 20px;
  border-left: 4px solid var(--primary);
}

.primary-service-info {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
}

.primary-label {
  font-weight: 600;
  color: #666;
}

.primary-name {
  font-weight: 700;
  color: var(--primary);
  flex: 1;
}

.primary-price {
  font-weight: 600;
  color: #28a745;
  font-size: 18px;
}

.additional-count {
  font-size: 14px;
  color: #666;
  font-style: italic;
}

/* Additional Services Grid */
.additional-services-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 16px;
  margin-bottom: 20px;
}

.additional-service-card {
  border: 2px solid #e9ecef;
  border-radius: 12px;
  padding: 16px;
  cursor: pointer;
  transition: all 0.3s ease;
  background: white;
  position: relative;
  display: flex;
  gap: 12px;
  align-items: flex-start;
}

.additional-service-card:hover:not(.disabled) {
  border-color: var(--primary);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
}

.additional-service-card.selected {
  border-color: var(--primary);
  background: linear-gradient(135deg, rgba(107, 70, 193, 0.05), rgba(107, 70, 193, 0.1));
}

.additional-service-card.disabled {
  opacity: 0.6;
  cursor: not-allowed;
  background: #f8f9fa;
}

.service-checkbox {
  position: relative;
  margin-top: 2px;
}

.service-checkbox input[type="checkbox"] {
  opacity: 0;
  position: absolute;
  width: 20px;
  height: 20px;
}

.checkbox-indicator {
  width: 20px;
  height: 20px;
  border: 2px solid #ddd;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  background: white;
}

.additional-service-card.selected .checkbox-indicator {
  background: var(--primary);
  border-color: var(--primary);
  color: white;
}

.checkbox-indicator i {
  font-size: 12px;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.additional-service-card.selected .checkbox-indicator i {
  opacity: 1;
}

.additional-service-info {
  flex: 1;
}

.additional-service-name {
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
  font-size: 16px;
}

.additional-service-desc {
  color: #666;
  font-size: 14px;
  line-height: 1.4;
  margin-bottom: 12px;
}

.additional-service-meta {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
}

.service-category-small {
  background: #e9ecef;
  color: #495057;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.service-price-small {
  font-weight: 600;
  color: var(--primary);
  font-size: 16px;
}

.service-duration-small {
  font-size: 12px;
  color: #666;
  display: flex;
  align-items: center;
  gap: 4px;
}

/* Selected Additional Services Summary */
.selected-additional-summary {
  background: linear-gradient(135deg, #f8f9fa, #e9ecef);
  border-radius: 12px;
  padding: 20px;
  border: 1px solid #dee2e6;
  margin-top: 20px;
}

.summary-title {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
  font-weight: 600;
  color: #333;
}

.selected-services-list {
  margin-bottom: 16px;
}

.selected-service-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px;
  background: white;
  border-radius: 8px;
  margin-bottom: 8px;
  border-left: 3px solid var(--primary);
}

.selected-service-info {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
}

.selected-service-info .service-name {
  font-weight: 600;
  color: #333;
}

.selected-service-info .service-price {
  color: var(--primary);
  font-weight: 600;
}

.remove-service-btn {
  background: none;
  border: none;
  color: #dc3545;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 4px;
  transition: all 0.3s ease;
}

.remove-service-btn:hover {
  background: rgba(220, 53, 69, 0.1);
  transform: scale(1.1);
}

.additional-services-total {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 16px;
  border-top: 2px solid #dee2e6;
  font-weight: 600;
}

.total-label {
  color: #333;
}

.total-amount {
  color: var(--primary);
  font-size: 18px;
}

/* No Additional Services Message */
.no-additional-services {
  text-align: center;
  padding: 24px;
  color: #666;
  background: #f8f9fa;
  border-radius: 8px;
  border: 1px dashed #dee2e6;
}

.no-additional-services i {
  margin-right: 8px;
  color: var(--primary);
}

/* Time Slots */
.loading-slots {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 40px;
  color: #64748b;
}

.time-slots {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 12px;
  margin-top: 15px;
}

.time-slot {
  position: relative;
  padding: 12px 16px;
  border: 2px solid #e2e8f0;
  border-radius: 8px;
  background: white;
  color: #64748b;
  font-weight: 500;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 48px;
}

.time-slot.available {
  color: var(--primary);
  border: 1px solid #d9c3dd;
}

.time-slot.available:hover {
  color: var(--primary);
  border-color: #c19bc7;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(193, 155, 199, 0.4);
}

.time-slot.selected {
  background: #e8d4eb;
  color: var(--primary);
  font-weight: 600;
}

.time-slot.selected:hover {
  color: var(--primary);
  background: #f5f0f7;
}

.time-slot.booked,
.time-slot.disabled {
  border-color: #f87171 !important;
  background: #fef2f2 !important;
  color: #dc2626 !important;
  cursor: not-allowed !important;
  opacity: 0.7;
}

.time-slot.booked::before,
.time-slot.disabled::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%) rotate(45deg);
  width: 100%;
  height: 2px;
  background: #dc2626;
  z-index: 1;
}

.time-slot.booked:hover,
.time-slot.disabled:hover {
  transform: none !important;
  box-shadow: none !important;
  border-color: #f87171 !important;
  background: #fef2f2 !important;
}

.booked-indicator,
.selected-indicator {
  position: absolute;
  top: -6px;
  right: -6px;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  font-weight: bold;
}

.booked-indicator {
  background: #dc2626;
  color: white;
}

.selected-indicator {
  background: var(--primary);
  color: white;
}

/* Time slot legend */
.time-slot-legend {
  display: flex;
  gap: 20px;
  margin-top: 15px;
  padding: 12px;
  background: #f8fafc;
  border-radius: 6px;
  font-size: 14px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 6px;
}

.legend-indicator {
  width: 12px;
  height: 12px;
  border-radius: 3px;
  border: 1px solid;
}

.legend-indicator.available {
  background: #f5f0f7;
  color: var(--primary);
  border: 1px solid #d9c3dd;
}

.legend-indicator.booked {
  background: #fef2f2;
  border-color: #f87171;
}

.legend-indicator.selected {
  background: #cba3d4;
  border-color: var(--primary);  
}

.legend-text {
  color: #64748b;
  font-weight: 500;
}

/* Checkbox */
.checkbox-wrapper {
  display: flex;
  align-items: center;
  gap: 12px;
}

.form-checkbox {
  width: 20px;
  height: 20px;
  accent-color: var(--primary);
}

.checkbox-label {
  color: #374151;
  font-size: 14px;
  cursor: pointer;
}

/* Appointment Summary */
.appointment-summary {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.summary-section {
  background: #f8fafc;
  border-radius: 12px;
  padding: 24px;
  border-left: 4px solid var(--primary);
}

.summary-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 600;
  color: var(--primary);
  margin-bottom: 16px;
}

.summary-content {
  color: #374151;
}

/* Pet Summary */
.pet-summary {
  display: flex;
  align-items: center;
  gap: 16px;
}

.pet-avatar-small {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  overflow: hidden;
  border: 3px solid var(--primary);
  position: relative;
  flex-shrink: 0;
}

.pet-photo-small {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.pet-placeholder-small {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, var(--primary), #8b5cf6);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 24px;
}

.pet-summary-info h5 {
  margin: 0 0 4px 0;
  font-size: 18px;
  color: var(--primary);
}

.pet-summary-info p {
  margin: 0 0 8px 0;
  color: #6b7280;
  font-size: 14px;
}

.size-badge {
  background: #EADDF0;
  color: var(--primary); 
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
}

/* Pricing Summary */
.pricing-summary {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.price-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
}

.primary-service-row {
  padding: 16px;
  border-radius: 8px;
  margin-bottom: 8px;
  border-left: 4px solid var(--primary);
}

.additional-service-row {
  padding: 12px 16px;
  border-radius: 6px;
  margin-bottom: 6px;
  border-left: 3px solid #6c757d;
}

.service-type-indicator {
  padding: 3px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-right: 8px;
}

.service-type-indicator.primary {
  background: var(--primary);
  color: white;
}

.service-type-indicator.additional {
  background: #6c757d;
  color: white;
}

.additional-services-pricing {
  margin: 8px 0;
}

.pricing-subtotals {
  margin: 16px 0;
  padding-top: 16px;
  border-top: 1px solid #dee2e6;
}

.subtotal-row {
  font-weight: 600;
  color: #495057;
  border-bottom: 1px dashed #dee2e6;
}

.price-row.total {
  font-weight: 700;
  font-size: 18px;
  padding: 16px;
  border-radius: 8px;
  margin-top: 20px;
}

.price-label {
  color: #6b7280;
}

.price-value {
  font-weight: 600;
  color: var(--primary);
}

.price-note {
  margin-top: 16px;
  padding: 12px;
  background: #e3f2fd;
  border-radius: 6px;
  font-size: 13px;
  color: #1976d2;
  border-left: 3px solid #2196f3;
}

/* Payment Method Selection */
.payment-method-selection {
  margin-bottom: 16px;
}

.payment-option {
  border: 2px solid #e5e7eb;
  border-radius: 12px;
  padding: 16px;
  cursor: pointer;
  transition: all 0.3s ease;
  background: white;
}

.payment-option.selected {
  border-color: #007dff;
  background: linear-gradient(135deg, rgba(0, 119, 182, 0.05), rgba(0, 180, 216, 0.05));
}

.payment-option-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.payment-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: #f3f4f6;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  color: #6b7280;
  flex-shrink: 0;
}

.payment-icon.gcash {
  background: #007dff;
  padding: 10px;
}

.payment-icon-img {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: contain;
}

.payment-details {
  flex: 1;
}

.payment-details h6 {
  margin: 0 0 4px 0;
  color: #007dff;
  font-size: 18px;
  font-weight: 600;
}

.payment-details p {
  margin: 0;
  color: #6b7280;
  font-size: 14px;
}

.payment-badge {
  background: #dcfce7;
  color: #166534;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 4px;
}

.payment-info {
  background: #fff7ed;
  border: 1px solid #fed7aa;
  border-radius: 8px;
  padding: 12px;
  display: flex;
  align-items: center;
  gap: 8px;
  color: #9a3412;
  font-size: 14px;
}

.payment-info i {
  color: #ea580c;
}

/* Notes */
.notes-text {
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 16px;
  font-style: italic;
  color: #374151;
  line-height: 1.4;
  font-size: 14px;
}

/* Step 4 - Payment Processing Styles */
.payment-processing {
  text-align: center;
  padding: 32px 0;
}

.processing-content {
  max-width: 500px;
  margin: 0 auto;
}

.success-animation {
  margin-bottom: 32px;
}

.success-circle {
  width: 100px;
  height: 100px;
  background: linear-gradient(135deg, #10b981, #22c55e);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto;
  animation: successPulse 0.6s ease-out;
}

@keyframes successPulse {
  0% { transform: scale(0); }
  50% { transform: scale(1.1); }
  100% { transform: scale(1); }
}

.success-circle i {
  font-size: 48px;
  color: white;
}

.payment-processing h3 {
  font-size: 28px;
  color: #10b981;
  margin-bottom: 16px;
}

.success-message {
  color: #6b7280;
  font-size: 18px;
  margin-bottom: 32px;
  line-height: 1.5;
}

.appointment-details {
  background: #f0fdf4;
  border: 1px solid #bbf7d0;
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 32px;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #bbf7d0;
}

.detail-row:last-child {
  border-bottom: none;
}

.detail-row .label {
  color: #166534;
  font-weight: 500;
}

.detail-row .value {
  color: #15803d;
  font-weight: 600;
}

.detail-row .value.amount {
  font-size: 20px;
  font-weight: 700;
}

.payment-actions {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.payment-btn {
  font-size: 16px;
  padding: 16px 40px;
  background: #007dff;
  border: none;
  color: white;
  border-radius: 12px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 12px;
  transition: all 0.3s ease;
}

.payment-btn:hover:not(:disabled) {
  background: #005bb5;
  transform: translateY(-2px);
}

.payment-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
  transform: none !important;
}

.payment-note {
  color: #6b7280;
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 8px;
  text-align: center;
}

.payment-note i {
  color: #10b981;
}

/* Form Actions */
.form-actions {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 16px;
  padding: 24px 32px;
  background: #f8fafc;
  border-top: 1px solid #e5e7eb;
}

.btn {
  padding: 12px 24px;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  transition: all 0.3s ease;
  font-size: 14px;
  border: none;
  text-decoration: none;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-primary {
  background: var(--primary);
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: var(--primary-hover);
  transform: translateY(-2px);
}

.btn-secondary {
  background: #6b7280;
  color: white;
}

.btn-secondary:hover {
  background: #4b5563;
  transform: translateY(-2px);
}

.btn-success {
  background: #10b981;
  color: white;
}

.btn-success:hover:not(:disabled) {
  background: #059669;
  transform: translateY(-2px);
}

.btn-ghost {
  background: transparent;
  color: #6b7280;
  border: 1px solid #d1d5db;
}

.btn-ghost:hover {
  background: #f9fafb;
  border-color: #9ca3af;
}

/* Payment Container */
.payment-container {
  background: white;
  border-radius: 20px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.payment-header {
  background: #007dff;
  color: white;
  padding: 24px 32px;
  text-align: center;
}

.payment-title {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
}

.payment-content {
  padding: 0;
}

.payment-step {
  padding: 32px;
}

/* Section Title */
.section-title {
  font-size: 20px;
  color: #007dff;
  margin-bottom: 24px;
  display: flex;
  align-items: center;
  gap: 8px;
}

/* Summary Card */
.summary-card {
  background: #f8fafc;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid #e2e8f0;
  margin-bottom: 24px;
}

.summary-row {
  border-bottom: 1px solid #e2e8f0;
}

.summary-row:last-child {
  border-bottom: none;
}

.summary-item {
  padding: 24px;
}

.item-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  color: #374151;
  margin-bottom: 16px;
}

.item-header i {
  color: #007dff;
  width: 20px;
}

/* Pet & Service Info */
.pet-service-info {
  display: flex;
  flex-direction: column;
  gap: 32px;
  width: 100%;
}

.pet-info {
  display: flex;
  align-items: center;
  gap: 16px;
  width: 100%;
}

.pet-details h4 {
  margin: 0 0 4px 0;
  color: #007dff;
  font-size: 18px;
}

.pet-details p {
  margin: 0;
  color: #6b7280;
  font-size: 14px;
}

.service-info {
  width: 100%;
  text-align: left;
}

.service-info h4 {
  margin: 0 0 4px 0;
  color: #007dff;
  font-size: 18px;
}

.service-category {
  background: #e0f2fe;
  color: #007dff;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
  display: inline-block;
  margin-bottom: 16px;
}

/* Additional Services in Payment */
.addon-services-wrapper {
  margin-top: 16px;
  width: 100%;
  background: #fafbfc;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 16px;
}

.addon-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.addon-title {
  font-size: 15px;
  font-weight: 600;
  margin: 0;
  color: #374151;
}

.addon-count {
  color: #6b7280;
  font-size: 12px;
}

.addon-list {
  margin: 0;
  padding: 0;
  width: 100%;
}

.addon-item {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 8px 0;
  border-bottom: 1px solid #f3f4f6;
  width: 100%;
  gap: 12px;
}

.addon-item:last-child {
  border-bottom: none;
}

.addon-left {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  flex: 1;
  min-width: 0;
}

.addon-icon {
  color: #3b82f6;
  font-size: 14px;
  flex-shrink: 0;
}

.addon-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
  flex: 1;
}

.addon-name {
  font-size: 15px;
  color: #374151;
  margin: 0;
  line-height: 1.3;
}

.addon-right {
  text-align: right;
  flex-shrink: 0;
  margin-left: 8px;
}

.addon-price {
  font-size: 15px;
  font-weight: 600;
  color: #059669;
  white-space: nowrap;
}

.addon-total {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid #e5e7eb;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.addon-total-label {
  font-size: 15px;
  font-weight: 600;
  color: #374151;
}

.addon-total-amount {
  font-size: 17px;
  font-weight: 700;
  color: #059669;
}

/* Schedule Info */
.schedule-info {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.schedule-item {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 15px;
}

.schedule-item i {
  color: #007dff;
  width: 20px;
}

/* Payment Breakdown */
.payment-breakdown {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.breakdown-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
}

.breakdown-row.total {
  border-top: 2px solid #e2e8f0;
  padding-top: 12px;
  margin-top: 8px;
  font-weight: 700;
  font-size: 18px;
}

.breakdown-label {
  color: #6b7280;
}

.breakdown-value {
  font-weight: 600;
  color: #007dff;
}

/* Payment Method Selected */
.payment-method-selected {
  background: white;
  border: 2px solid #007dff;
  border-radius: 10px;
  padding: 16px;
}

.gcash-info {
  display: flex;
  align-items: center;
  gap: 16px;
}

.gcash-icon {
  width: 50px;
  height: 50px;
  background: #007dff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8px;
}

.gcash-icon .gcash-icon-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.method-details {
  flex: 1;
}

.method-details h4 {
  margin: 0 0 4px 0;
  color: #007dff;
  font-size: 18px;
}

.method-details p {
  margin: 0;
  color: #6b7280;
  font-size: 14px;
}

.method-badge {
  background: #dcfce7;
  color: #166534;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 4px;
}

/* Payment Notice */
.payment-notice {
  background: #fff7ed;
  border: 1px solid #fed7aa;
  border-radius: 10px;
  padding: 24px;
  display: flex;
  gap: 16px;
  align-items: flex-start;
}

.payment-notice i {
  color: #ea580c;
  font-size: 24px;
  margin-top: 4px;
  flex-shrink: 0;
}

.notice-content h4 {
  margin: 0 0 12px 0;
  color: #9a3412;
  font-size: 16px;
}

.notice-content ul {
  margin: 0;
  padding-left: 20px;
  color: #9a3412;
}

.notice-content li {
  margin-bottom: 8px;
  line-height: 1.4;
  font-size: 14px;
}

/* Processing Styles */
.processing-container {
  text-align: center;
  padding: 32px 0;
}

.processing-animation {
  position: relative;
  width: 100px;
  height: 100px;
  margin: 0 auto 32px auto;
}

.spinner-ring {
  position: absolute;
  top: 0;
  left: 0;
  width: 100px;
  height: 100px;
  border: 4px solid #e2e8f0;
  border-top: 4px solid #007dff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.processing-icon {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 50px;
  height: 50px;
  animation: pulse 2s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.processing-container h3 {
  font-size: 24px;
  color: #007dff;
  margin-bottom: 16px;
}

.processing-message {
  color: #6b7280;
  font-size: 18px;
  margin-bottom: 32px;
}

.processing-details {
  background: #f8fafc;
  border-radius: 10px;
  padding: 24px;
  max-width: 300px;
  margin: 0 auto;
}

.detail-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #e2e8f0;
}

.detail-item:last-child {
  border-bottom: none;
}

.detail-label {
  color: #6b7280;
  font-size: 14px;
}

.detail-value {
  font-weight: 600;
  color: #007dff;
}

/* Success Styles */
.success-container {
  text-align: center;
  padding: 32px 0;
}

.success-icon {
  width: 100px;
  height: 100px;
  background: #dcfce7;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 32px auto;
  animation: successBounce 0.6s ease-out;
}

@keyframes successBounce {
  0% { transform: scale(0); }
  50% { transform: scale(1.1); }
  100% { transform: scale(1); }
}

.success-icon i {
  font-size: 48px;
  color: #16a34a;
}

.success-container h3 {
  font-size: 28px;
  color: #16a34a;
  margin-bottom: 16px;
}

.success-message {
  color: #6b7280;
  font-size: 18px;
  margin-bottom: 32px;
  line-height: 1.5;
}

.payment-summary {
  background: #f0fdf4;
  border: 1px solid #bbf7d0;
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 32px;
  max-width: 400px;
  margin-left: auto;
  margin-right: auto;
}

.payment-summary .summary-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #bbf7d0;
}

.payment-summary .summary-item:last-child {
  border-bottom: none;
}

.payment-summary .label {
  color: #166534;
  font-weight: 500;
}

.payment-summary .value {
  color: #15803d;
  font-weight: 600;
}

.next-steps {
  background: #f8fafc;
  border-radius: 12px;
  padding: 24px;
  text-align: left;
  max-width: 500px;
  margin: 0 auto;
}

.next-steps h4 {
  color: #0077b6;
  margin-bottom: 16px;
  text-align: center;
}

.next-steps ul {
  margin: 0;
  padding-left: 20px;
  color: #374151;
}

.next-steps li {
  margin-bottom: 12px;
  line-height: 1.4;
}

/* Error Styles */
.error-container {
  text-align: center;
  padding: 32px 0;
}

.error-icon {
  width: 100px;
  height: 100px;
  background: #fef2f2;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 32px auto;
  animation: errorShake 0.6s ease-out;
}

@keyframes errorShake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-10px); }
  75% { transform: translateX(10px); }
}

.error-icon i {
  font-size: 48px;
  color: #dc2626;
}

.error-container h3 {
  font-size: 28px;
  color: #dc2626;
  margin-bottom: 16px;
}

.error-message {
  color: #6b7280;
  font-size: 18px;
  margin-bottom: 32px;
  line-height: 1.5;
}

.error-details {
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 10px;
  padding: 16px;
  max-width: 300px;
  margin: 0 auto 32px auto;
}

.error-actions {
  background: #f8fafc;
  border-radius: 12px;
  padding: 24px;
  text-align: left;
  max-width: 500px;
  margin: 0 auto;
}

.error-actions h4 {
  color: #dc2626;
  margin-bottom: 16px;
  text-align: center;
}

.error-actions ul {
  margin: 0;
  padding-left: 20px;
  color: #374151;
}

.error-actions li {
  margin-bottom: 12px;
  line-height: 1.4;
}

.error-actions-buttons {
  display: flex;
  gap: 16px;
  justify-content: center;
  margin-top: 16px;
}

/* Payment Actions */
.payment-actions {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 16px;
  padding: 24px 32px;
  background: #f8fafc;
  border-top: 1px solid #e2e8f0;
}

/* Responsive Design */
@media (max-width: 1024px) {
  .book-appointment-layout {
    grid-template-columns: 1fr;
  }
  
  .appointment-container {
    max-width: 100%;
  }
}

@media (max-width: 768px) {
  .main-content {
    padding: 16px;
  }

  .form-header {
    padding: 20px 24px;
  }
  
  .form-title {
    font-size: 20px;
  }

  .step-indicator {
    padding: 24px 16px;
  }

  .step-circle {
    width: 35px;
    height: 35px;
    font-size: 14px;
  }

  .step-label {
    font-size: 12px;
    display: none;
  }

  .step-divider {
    width: 40px;
    margin: 0 8px;
  }

  .form-step {
    padding: 24px;
    min-height: 400px;
  }

  .pet-selection,
  .service-selection {
    grid-template-columns: 1fr;
  }

  .time-slots {
    grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
  }

  .form-actions {
    padding: 20px 24px;
    flex-wrap: wrap;
    justify-content: center;
  }

  .btn {
    flex: 1;
    min-width: 120px;
    justify-content: center;
  }

  .payment-processing {
    padding: 24px 0;
  }

  .processing-content {
    max-width: 100%;
  }

  .success-circle {
    width: 80px;
    height: 80px;
  }

  .success-circle i {
    font-size: 40px;
  }

  .payment-processing h3 {
    font-size: 24px;
  }

  .appointment-details {
    padding: 16px;
  }

  .payment-btn {
    font-size: 18px;
    padding: 14px 32px;
    min-width: 100%;
  }

  .payment-option-content {
    gap: 12px;
  }

  .payment-icon {
    width: 40px;
    height: 40px;
    font-size: 20px;
  }

  .additional-services-grid {
    grid-template-columns: 1fr;
  }

  .pet-service-info {
    flex-direction: column;
    gap: 24px;
  }

  .service-info {
    text-align: left;
  }

  .processing-animation {
    width: 80px;
    height: 80px;
  }

  .spinner-ring {
    width: 80px;
    height: 80px;
  }

  .processing-icon {
    width: 40px;
    height: 40px;
  }

  .success-icon,
  .error-icon {
    width: 80px;
    height: 80px;
  }

  .success-icon i,
  .error-icon i {
    font-size: 40px;
  }

  .payment-actions {
    padding: 16px 24px;
    flex-wrap: wrap;
  }

  .error-actions-buttons {
    flex-direction: column;
    gap: 12px;
  }

  .error-actions-buttons .btn {
    width: 100%;
  }
}

@media (max-width: 480px) {
  .main-content {
    padding: 12px;
  }

  .form-header {
    padding: 16px 20px;
  }
  
  .form-title {
    font-size: 18px;
  }

  .step-indicator {
    padding: 16px;
    overflow-x: auto;
  }

  .step {
    flex-shrink: 0;
  }

  .step-circle {
    width: 30px;
    height: 30px;
    font-size: 12px;
  }

  .step-divider {
    width: 30px;
    margin: 0 4px;
  }

  .form-step {
    padding: 16px;
    min-height: 300px;
  }

  .step-title {
    font-size: 18px;
    margin-bottom: 16px;
  }

  .pet-card,
  .service-card {
    padding: 12px;
  }

  .time-slots {
    grid-template-columns: repeat(3, 1fr);
  }

  .time-slot {
    padding: 8px;
    font-size: 14px;
  }

  .summary-section {
    padding: 16px;
  }

  .form-actions {
    padding: 16px;
  }

  .btn {
    padding: 10px 16px;
    font-size: 14px;
  }

  .success-circle {
    width: 70px;
    height: 70px;
  }

  .success-circle i {
    font-size: 32px;
  }

  .payment-processing h3 {
    font-size: 20px;
  }

  .success-message {
    font-size: 16px;
  }

  .appointment-details {
    padding: 12px;
  }

  .detail-row {
    padding: 8px 0;
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }

  .detail-row .value.amount {
    font-size: 18px;
  }

  .payment-btn {
    font-size: 16px;
    padding: 12px 24px;
  }

  .payment-note {
    font-size: 12px;
    text-align: left;
  }

  .pet-service-info {
    gap: 16px;
  }

  .pet-info {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .pet-avatar {
    width: 40px;
    height: 40px;
  }

  .addon-services-wrapper {
    padding: 12px;
  }

  .addon-item {
    padding: 6px 0;
    gap: 8px;
  }

  .addon-name {
    font-size: 14px;
  }

  .addon-price {
    font-size: 14px;
  }

  .payment-header {
    padding: 16px 20px;
  }
  
  .payment-title {
    font-size: 18px;
  }

  .payment-step {
    padding: 16px;
  }

  .section-title {
    font-size: 16px;
  }

  .summary-item {
    padding: 16px;
  }

  .processing-container h3,
  .success-container h3,
  .error-container h3 {
    font-size: 22px;
  }

  .processing-animation {
    width: 60px;
    height: 60px;
  }

  .spinner-ring {
    width: 60px;
    height: 60px;
  }

  .processing-icon {
    width: 30px;
    height: 30px;
  }

  .success-icon,
  .error-icon {
    width: 60px;
    height: 60px;
  }

  .success-icon i,
  .error-icon i {
    font-size: 28px;
  }
}

/* Print Styles */
@media print {
  .back-navigation,
  .form-actions,
  .payment-actions {
    display: none;
  }

  .book-appointment-layout {
    grid-template-columns: 1fr;
  }

  .appointment-container {
    box-shadow: none;
    max-width: 100%;
  }

  .booking-form-container,
  .payment-container {
    border-radius: 0;
    box-shadow: none;
  }
}
</style>