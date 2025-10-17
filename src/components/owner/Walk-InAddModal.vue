<!-- src/components/owner/WalkInAddModal.vue -->
<template>
    <!-- Modal Overlay -->
    <div v-if="showModal" class="modal-overlay" @click="closeModal">
      <div class="modal-container" @click.stop>
        <div class="modal-header">
          <h2><i class="fas fa-plus-circle"></i> Add Walk-In Customer</h2>
          <button @click="closeModal" class="close-btn">
            <i class="fas fa-times"></i>
          </button>
        </div>
  
        <div class="modal-body">
          <form @submit.prevent="createWalkInBooking" class="walk-in-form">
            <!-- Pet Owner Search Section -->
            <div class="form-section">
              <h3>Pet Owner Information</h3>
              <div class="search-group">
                <label>Search Pet Owner</label>
                <div class="search-container">
                  <i class="fas fa-search search-icon"></i>
                  <input 
                    type="text" 
                    v-model="ownerSearchTerm"
                    @input="searchPetOwners"
                    placeholder="Search by name, email, or contact..."
                    class="search-input"
                  >
                </div>
                
                <!-- Owner Search Results -->
                <div v-if="ownerSearchResults.length > 0 && ownerSearchTerm" class="search-results">
                  <div 
                    v-for="owner in ownerSearchResults" 
                    :key="owner.id"
                    @click="selectOwner(owner)"
                    class="search-result-item"
                  >
                    <div class="owner-info">
                      <strong>{{ owner.name }}</strong>
                      <span>{{ owner.email }}</span>
                      <span>{{ owner.contact_number }}</span>
                    </div>
                  </div>
                </div>
  
                <!-- Selected Owner Display -->
                <div v-if="selectedOwner" class="selected-owner">
                  <div class="owner-card">
                    <div class="owner-details">
                      <h4>{{ selectedOwner.name }}</h4>
                      <p>{{ selectedOwner.email }}</p>
                      <p>{{ selectedOwner.contact_number }}</p>
                    </div>
                    <button type="button" @click="clearOwner" class="clear-btn">
                      <i class="fas fa-times"></i>
                    </button>
                  </div>
                </div>
              </div>
            </div>
  
            <!-- Pet Selection Section -->
            <div class="form-section" :class="{ disabled: !selectedOwner }">
              <h3>Pet Selection</h3>
              <div class="search-group">
                <label>Search Pet Name</label>
                <div class="search-container">
                  <i class="fas fa-paw search-icon"></i>
                  <input 
                    type="text" 
                    v-model="petSearchTerm"
                    @input="searchPets"
                    placeholder="Search pet by name..."
                    class="search-input"
                  >
                </div>
                
                <!-- Pet Search Results -->
                <div v-if="petSearchResults.length > 0 && petSearchTerm" class="search-results">
                  <div 
                    v-for="pet in petSearchResults" 
                    :key="pet.id"
                    @click="selectPet(pet)"
                    class="search-result-item pet-result"
                  >
                    <div class="pet-info">
                      <img :src="getPetImage(pet.photo_url)" :alt="pet.name" class="pet-avatar">
                      <div class="pet-details">
                        <strong>{{ pet.name }}</strong>
                        <span>{{ pet.breed }} • {{ pet.type }} • {{ formatSize(pet.size) }}</span>
                      </div>
                    </div>
                  </div>
                </div>
  
              <!-- Owner's Pets List -->
<div v-if="selectedOwner && ownerPets.length > 0 && !petSearchTerm" class="pets-grid">
  <div 
    v-for="pet in ownerPets" 
    :key="pet.id"
    @click="selectPet(pet)"
    class="pet-card"
    :class="{ 
      active: selectedPet?.id === pet.id,
      disabled: petHasActiveAppointment(pet.id)
    }"
  >
    <!-- Active Appointment Badge -->
    <div v-if="petHasActiveAppointment(pet.id)" class="existing-appointment-badge">
      <i class="fas fa-calendar-check"></i>
      <span>Has Active Appointment</span>
    </div>
    
    <img :src="getPetImage(pet.photo_url)" :alt="pet.name" class="pet-image">
    <div class="pet-info">
      <h4>{{ pet.name }}</h4>
      <p>{{ pet.breed }}</p>
      <span class="pet-size">{{ formatSize(pet.size) }}</span>
    </div>
  </div>  </div>
  
                <!-- Selected Pet Display -->
<div v-if="selectedPet" class="selected-pet">
  <div class="pet-card selected">
    <img :src="getPetImage(selectedPet.photo_url)" :alt="selectedPet.name" class="pet-image">
    <div class="pet-info">
      <h4>{{ selectedPet.name }}</h4>
      <p>{{ selectedPet.breed }} • {{ selectedPet.type }}</p>
      <span class="pet-size">Size: {{ formatSize(selectedPet.size) }}</span>
    </div>
    <button type="button" @click.stop="clearPet" class="clear-btn" style="pointer-events: auto;">
      <i class="fas fa-times"></i>
    </button>
  </div>
</div>
              </div>
            </div>

            <!-- Service Selection Section -->
            <div class="form-section" :class="{ disabled: !selectedPet }">
              <h3>Service Selection</h3>
              <div v-if="!selectedPet" class="services-placeholder">
                <div class="placeholder-card">
                  <i class="fas fa-cut"></i>
                  <p>Please select a pet first to view available services</p>
                </div>
              </div>
              <div v-else class="services-grid">
  <div 
    v-for="service in availableServices" 
    :key="service.id"
    @click="selectService(service)"
    class="service-card"
    :class="{ active: isServiceSelected(service) }"
  >
    <div class="service-info">
      <div class="service-header">
        <h4>{{ service.name }}</h4>
        <div class="service-checkbox">
          <i v-if="isServiceSelected(service)" class="fas fa-check-circle selected-icon"></i>
          <i v-else class="far fa-circle unselected-icon"></i>
        </div>
      </div>
      <p>{{ service.description }}</p>
      <div class="service-price">
        ₱{{ getServicePrice(service) }}
      </div>
    </div>
  </div>
</div>
            </div>
    
            <!-- Additional Options Section -->
            <div class="form-section" :class="{ disabled: selectedServices.length === 0 }">
  <h3>Additional Options</h3>
  
  <div v-if="selectedServices.length === 0" class="placeholder-content">
    <div class="placeholder-card">
      <i class="fas fa-plus"></i>
      <p>Please select at least one service first</p>
    </div>
  </div>
  <div v-else>
    <!-- Matted Coat Fee -->
    <div class="checkbox-group">
      <label class="checkbox-label">
        <input 
          type="checkbox" 
          v-model="hasMattedCoat"
          @change="updateTotalAmount"
        >
        <span class="checkmark"></span>
        Heavily Matted Coat (+ ₱80)
      </label>
    </div>

    <!-- Special Notes -->
    <div class="input-group">
      <label>Special Notes</label>
      <textarea 
        v-model="specialNotes"
        placeholder="Any special instructions or notes..."
        class="textarea-input"
        rows="3"
      ></textarea>
    </div>
  </div>
</div>
    
            <!-- Groomer Selection Section - Fixed: Should be enabled when service is selected -->
            <div class="form-section" :class="{ disabled: selectedServices.length === 0 }">
  <h3>Groomer Assignment</h3>
  <div v-if="selectedServices.length === 0" class="placeholder-content">
    <div class="placeholder-card">
      <i class="fas fa-user"></i>
      <p>Please select at least one service first</p>
    </div>
  </div>
  <div v-else class="groomers-grid">
    <div 
      v-for="groomer in availableGroomers" 
      :key="groomer.id"
      @click="selectGroomer(groomer)"
      class="groomer-card"
      :class="{ active: selectedGroomer?.id === groomer.id }"
    >
      <div class="groomer-info">
        <h4>{{ groomer.name }}</h4>
        <p>{{ groomer.email }}</p>
      </div>
    </div>
  </div>
</div>

            <!-- Time Slot Section -->
            <div class="form-section" :class="{ disabled: !selectedGroomer }">
              <h3>Time Slot</h3>
              <div v-if="!selectedGroomer" class="placeholder-content">
                <div class="placeholder-card">
                  <i class="fas fa-clock"></i>
                  <p>Please select a groomer first</p>
                </div>
              </div>
              <div v-else class="time-slots-grid">
  <button 
    v-for="timeSlot in filteredTimeSlots" 
    :key="timeSlot.time"
    type="button"
    @click="selectTimeSlot(timeSlot.time)"
    class="time-slot-btn"
    :class="{ 
      active: selectedTimeSlot === timeSlot.time,
      booked: timeSlot.isBooked,
      disabled: timeSlot.isDisabled
    }"
    :disabled="timeSlot.isDisabled"
  >
    {{ timeSlot.time }}
    <span v-if="timeSlot.isBooked" class="booked-indicator">
      <i class="fas fa-lock"></i>
    </span>
  </button>
</div>
            </div>

            <!-- Payment Method Section -->
            <div class="form-section" :class="{ disabled: !selectedTimeSlot }">
              <h3>Payment Method</h3>
              <div v-if="!selectedTimeSlot" class="placeholder-content">
                <div class="placeholder-card">
                  <i class="fas fa-credit-card"></i>
                  <p>Please select a time slot first</p>
                </div>
              </div>
              <div v-else class="payment-methods">
                <button 
                  type="button"
                  @click="selectPaymentMethod('Cash')"
                  class="payment-btn"
                  :class="{ active: paymentMethod === 'Cash' }"
                >
                  <i class="fas fa-money-bill-wave"></i>
                  Cash
                </button>
                <button 
                  type="button"
                  @click="selectPaymentMethod('Gcash')"
                  class="payment-btn"
                  :class="{ active: paymentMethod === 'Gcash' }"
                >
                  <i class="fas fa-mobile-alt"></i>
                  GCash
                </button>
              </div>
            </div>

            <!-- Summary & Submit Section -->
            <div class="form-section" :class="{ disabled: !paymentMethod }">
              <h3>Booking Summary</h3>
              <div v-if="!paymentMethod" class="placeholder-content">
                <div class="placeholder-card">
                  <i class="fas fa-receipt"></i>
                  <p>Please complete all previous steps to view summary</p>
                </div>
              </div>
              <div v-else class="booking-summary">
                <div class="summary-card">
                  <div class="summary-row">
                    <span>Owner:</span>
                    <strong>{{ selectedOwner?.name }}</strong>
                  </div>
                  <div class="summary-row">
                    <span>Pet:</span>
                    <strong>{{ selectedPet?.name }} ({{ formatSize(selectedPet?.size) }})</strong>
                  </div>
                  <div class="summary-row">
  <span>Services:</span>
  <div class="selected-services-list">
    <div v-for="service in selectedServices" :key="service.id" class="service-summary-item">
      <strong>{{ service.name }}</strong>
      <span class="service-price-summary">₱{{ getServicePrice(service) }}</span>
    </div>
  </div>
</div>
                  <div class="summary-row">
                    <span>Groomer:</span>
                    <strong>{{ selectedGroomer?.name }}</strong>
                  </div>
                  <div class="summary-row">
                    <span>Time Slot:</span>
                    <strong>{{ selectedTimeSlot }}</strong>
                  </div>
                  <div class="summary-row">
                    <span>Payment:</span>
                    <strong>{{ paymentMethod }}</strong>
                  </div>
                  
                  <div class="price-breakdown">
  <div v-for="service in selectedServices" :key="service.id" class="price-row">
    <span>{{ service.name }}:</span>
    <span>₱{{ getServicePrice(service) }}</span>
  </div>
  <div class="price-row" v-if="hasMattedCoat">
    <span>Matted Coat Fee:</span>
    <span>₱80</span>
  </div>
  <div class="price-row total">
  <strong>Total Amount:</strong>
  <strong>₱{{ formatCurrency(totalAmount) }}</strong>
</div>
</div>

                  <div class="form-actions">
                    <button type="button" @click="resetForm" class="cancel-btn">
                      <i class="fa-solid fa-arrows-rotate"></i>
                      Reset Form
                    </button>
                    <button type="submit" class="submit-btn" :disabled="!isFormValid || isSubmitting">
                      <i class="fas fa-plus-circle"></i>
                      <span v-if="isSubmitting">Creating...</span>
                      <span v-else>Create Walk-In Booking</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  
    <!-- Success Modal -->
    <!-- <div v-if="showSuccessModal" class="modal-overlay" @click="closeSuccessModal">
      <div class="modal-card success-modal" @click.stop>
        <div class="modal-header success">
          <i class="fas fa-check-circle"></i>
          <h3>Walk-In Booking Created!</h3>
        </div>
        <div class="modal-body">
          <p>Queue Number: <strong>{{ newBooking?.queue_number }}</strong></p>
          <p>Estimated Time: <strong>{{ newBooking?.booking_details?.time_slot }}</strong></p>
          <div class="modal-actions">
            <button @click="generateReceipt(newBooking?.booking_id)" class="primary-btn">
              <i class="fas fa-receipt"></i> Print Receipt
            </button>
            <button @click="closeSuccessModal" class="secondary-btn">
              Close
            </button>
          </div>
        </div>
      </div>
    </div> -->
</template>

<script>
import axios from 'axios';
import Swal from 'sweetalert2';

export default {
  name: 'AddWalkInModal',
  props: {
    show: {
      type: Boolean,
      default: false
    }
  },
  emits: ['close', 'booking-created'],
  data() {
    return {
      showModal: false,
      // Search states
      ownerSearchTerm: '',
      petSearchTerm: '',
      ownerSearchResults: [],
      petSearchResults: [],
      
      // Selected data
      selectedOwner: null,
      selectedPet: null,
      selectedServices: [], // Array for multiple services
      selectedGroomer: null,
      selectedTimeSlot: '',
      paymentMethod: '',
      
      // Form data
      ownerPets: [],
      availableServices: [],
      availableGroomers: [],
      specialNotes: '',
      hasMattedCoat: false,
      totalAmount: 0, // Remove basePrice from data since it's computed
      
      // Success modal
      newBooking: null,
      showSuccessModal: false,
      
      // Loading states
      isSubmitting: false,
      isLoadingOwners: false,
      isLoadingPets: false,
      
      petActiveAppointments: [],
      bookedTimeSlots: [],

      // Time slots
      availableTimeSlots: [
        '8:00 AM', '9:00 AM', '10:00 AM', '11:00 AM',
        '1:00 PM', '2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM'
      ]
    };
  },
  computed: {
  isFormValid() {
    return this.selectedOwner && 
           this.selectedPet && 
           this.selectedServices.length > 0 && 
           this.selectedGroomer && 
           this.selectedTimeSlot && 
           this.paymentMethod;
  },
  
  filteredTimeSlots() {
    return this.availableTimeSlots.map(slot => ({
      time: slot,
      isBooked: this.bookedTimeSlots.includes(slot),
      isDisabled: this.bookedTimeSlots.includes(slot)
    }));
  }
},
  watch: {
    show(newVal) {
      this.showModal = newVal;
      if (newVal) {
        this.fetchInitialData();
      } else {
        this.resetForm();
      }
    }
  },
  methods: {
    async fetchInitialData() {
      try {
        await Promise.all([
          this.fetchGroomingServices(),
          this.fetchAvailableGroomers(),
          this.fetchPetActiveAppointments(),
          this.fetchBookedTimeSlots()
        ]);
      } catch (error) {
        console.error('Error fetching initial data:', error);
      }
    },

    // Service selection methods
    isServiceSelected(service) {
      return this.selectedServices.some(s => s.id === service.id);
    },
    
    selectService(service) {
  const serviceIndex = this.selectedServices.findIndex(s => s.id === service.id);
  
  if (serviceIndex > -1) {
    this.selectedServices.splice(serviceIndex, 1);
  } else {
    this.selectedServices.push(service);
  }
  
  this.updateTotalAmount(); // Make sure this is called
},
    // Search Methods
    async searchPetOwners() {
      if (this.ownerSearchTerm.length < 2) {
        this.ownerSearchResults = [];
        return;
      }
      
      try {
        this.isLoadingOwners = true;
        const token = localStorage.getItem('authToken');
        const response = await axios.get(`http://localhost:3000/api/owner/walk-in/search/owners?search=${this.ownerSearchTerm}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        this.ownerSearchResults = response.data.data || [];
      } catch (error) {
        console.error('Error searching pet owners:', error);
        this.ownerSearchResults = [];
      } finally {
        this.isLoadingOwners = false;
      }
    },
    
    async searchPets() {
      if (!this.selectedOwner || this.petSearchTerm.length < 2) {
        this.petSearchResults = [];
        return;
      }
      
      try {
        this.isLoadingPets = true;
        const token = localStorage.getItem('authToken');
        const response = await axios.get(`http://localhost:3000/api/owner/walk-in/search/pets?search=${this.petSearchTerm}&ownerId=${this.selectedOwner.id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        this.petSearchResults = response.data.data || [];
      } catch (error) {
        console.error('Error searching pets:', error);
        this.petSearchResults = [];
      } finally {
        this.isLoadingPets = false;
      }
    },
    
    // Selection Methods
    async selectOwner(owner) {
      this.selectedOwner = owner;
      this.ownerSearchTerm = owner.name;
      this.ownerSearchResults = [];
      
      // Fetch owner's pets
      await this.fetchOwnerPets(owner.id);
    },
    
    selectPet(pet) {
      // Check if pet has active appointment
      if (this.petHasActiveAppointment(pet.id)) {
        const activeAppointment = this.getActiveAppointmentForPet(pet.id);
        
        Swal.fire({
          icon: 'warning',
          title: 'Cannot Create Walk-In',
          html: `
            <p><strong>${pet.name}</strong> cannot walk in today because this pet already has an appointment today with a 
            <span class="status-badge ${activeAppointment.status}">${this.formatStatus(activeAppointment.status)}</span>
            status at <strong>${this.formatTime(activeAppointment.preferred_time)}</strong>.</p>
          `,
          confirmButtonText: 'OK',
          confirmButtonColor: 'var(--primary)'
        });
        return;
      }

      this.selectedPet = pet;
      this.petSearchTerm = '';
      this.petSearchResults = [];
      
      // Update service prices based on pet size
      this.updateServicePrices();
    },
    
    selectGroomer(groomer) {
      this.selectedGroomer = groomer;
      this.selectedTimeSlot = '';
    },
    
    selectTimeSlot(slot) {
      // Check if slot is booked
      if (this.bookedTimeSlots.includes(slot)) {
        Swal.fire({
          icon: 'warning',
          title: 'Time Slot Unavailable',
          text: `${slot} is already booked by another customer today. Please select another time slot.`,
          confirmButtonText: 'OK',
          confirmButtonColor: 'var(--primary)'
        });
        return;
      }
      
      this.selectedTimeSlot = slot;
    },
    
    selectPaymentMethod(method) {
      this.paymentMethod = method;
    },
    
    // Clear Methods
    clearOwner() {
      this.selectedOwner = null;
      this.selectedPet = null;
      this.ownerSearchTerm = '';
      this.ownerPets = [];
      this.resetServiceSelection();
    },
    
    clearPet() {
      this.selectedPet = null;
      this.petSearchTerm = '';
      this.petSearchResults = [];
      this.selectedServices = [];
      this.selectedGroomer = null;
      this.selectedTimeSlot = '';
      this.paymentMethod = '';
      this.totalAmount = 0;
      this.hasMattedCoat = false;
      this.specialNotes = '';
    },
    
    resetServiceSelection() {
      this.selectedServices = [];
      this.selectedGroomer = null;
      this.selectedTimeSlot = '';
      this.paymentMethod = '';
      this.totalAmount = 0;
      this.hasMattedCoat = false;
      this.specialNotes = '';
    },
    
    // Fetch Methods
    async fetchOwnerPets(ownerId) {
      try {
        const token = localStorage.getItem('authToken');
        const response = await axios.get(`http://localhost:3000/api/owner/walk-in/owners/${ownerId}/pets`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        this.ownerPets = response.data.data || [];
      } catch (error) {
        console.error('Error fetching owner pets:', error);
        this.ownerPets = [];
      }
    },
    
    async fetchGroomingServices() {
      try {
        const token = localStorage.getItem('authToken');
        const response = await axios.get('http://localhost:3000/api/owner/walk-in/services', {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        this.availableServices = response.data.data || [];
      } catch (error) {
        console.error('Error fetching services:', error);
        this.availableServices = [];
      }
    },
    
    async fetchAvailableGroomers() {
      try {
        const token = localStorage.getItem('authToken');
        const response = await axios.get('http://localhost:3000/api/owner/walk-in/groomers', {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        this.availableGroomers = response.data.data || [];
      } catch (error) {
        console.error('Error fetching groomers:', error);
        this.availableGroomers = [];
      }
    },

    async fetchBookedTimeSlots() {
      try {
        const token = localStorage.getItem('authToken');
        const today = new Date().toISOString().split('T')[0];
        
        const response = await axios.get(`http://localhost:3000/api/owner/walk-in/booked-slots?date=${today}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        this.bookedTimeSlots = response.data.data || [];
        console.log('All booked time slots for today:', this.bookedTimeSlots);
        
      } catch (error) {
        console.error('Error fetching booked time slots:', error);
        this.bookedTimeSlots = [];
      }
    },

    async fetchPetActiveAppointments() {
      try {
        const token = localStorage.getItem('authToken');
        console.log('🔍 Fetching active appointments...');
        
        const response = await axios.get('http://localhost:3000/api/owner/walk-in/active-appointments', {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        this.petActiveAppointments = response.data.data || [];
        console.log('✅ Active appointments loaded:', this.petActiveAppointments.length);
        
      } catch (error) {
        console.error('❌ Error fetching active appointments:', error);
        this.petActiveAppointments = [];
      }
    },
    
    // Utility Methods
    updateServicePrices() {
      if (!this.selectedPet) return;
      
      // Services already have prices, just need to select the right price for pet size
      this.availableServices = this.availableServices.map(service => ({
        ...service,
        currentPrice: this.getServicePrice(service)
      }));
    },
    
    getServicePrice(service) {
  if (!this.selectedPet || !service) {
    console.log('Missing pet or service:', { pet: this.selectedPet, service });
    return 0;
  }
  
  const sizeKey = `price_${this.selectedPet.size.toLowerCase()}`;
  const price = service[sizeKey];
  
  console.log('Service price calculation:', {
    serviceName: service.name,
    petSize: this.selectedPet.size,
    sizeKey: sizeKey,
    price: price,
    serviceObject: service
  });
  
  return parseFloat(price) || 0;
},
updateTotalAmount() {
  console.log('Selected services:', this.selectedServices);
  
  const servicesTotal = this.selectedServices.reduce((total, service) => {
    const servicePrice = this.getServicePrice(service);
    console.log(`Service: ${service.name}, Price: ${servicePrice}, Running total: ${total + servicePrice}`);
    return total + servicePrice;
  }, 0);
  
  const mattedCoatFee = this.hasMattedCoat ? 80 : 0;
  
  console.log('Final calculation:', {
    servicesTotal,
    mattedCoatFee,
    finalTotal: servicesTotal + mattedCoatFee
  });
  
  // Fix floating-point precision issues
  this.totalAmount = Math.round((servicesTotal + mattedCoatFee) * 100) / 100;
},
    formatSize(size) {
      const sizeMap = {
        'XS': 'X-Small',
        'SMALL': 'Small',
        'MEDIUM': 'Medium', 
        'LARGE': 'Large',
        'XL': 'X-Large',
        'XXL': 'XX-Large'
      };
      return sizeMap[size] || size;
    },
    
    getPetImage(imagePath) {
      if (!imagePath) return '/default-pet.png';
      return imagePath.startsWith('http') ? imagePath : `http://localhost:3000${imagePath}`;
    },

    petHasActiveAppointment(petId) {
      return this.petActiveAppointments.some(appointment => 
        appointment.pet_id === petId && 
        ['pending', 'confirmed', 'in_progress'].includes(appointment.status)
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

    formatTime(timeString) {
      if (!timeString) return '';
      
      // If already in 12-hour format, return as is
      if (timeString.includes('AM') || timeString.includes('PM')) {
        return timeString;
      }
      
      // Convert 24-hour to 12-hour format
      const [hours, minutes] = timeString.split(':');
      const hour = parseInt(hours, 10);
      const ampm = hour >= 12 ? 'PM' : 'AM';
      const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
      
      return `${displayHour}:${minutes} ${ampm}`;
    },
    
    // Form Actions
    async createWalkInBooking() {
      if (!this.isFormValid) return;
      
      try {
        this.isSubmitting = true;
        const token = localStorage.getItem('authToken');
        
        const servicesTotal = this.selectedServices.reduce((total, service) => {
  const servicePrice = this.getServicePrice(service);
  return total + servicePrice;
}, 0);

const bookingData = {
  pet_id: this.selectedPet.id,
  owner_id: this.selectedOwner.id,
  service_ids: this.selectedServices.map(s => s.id),
  groomer_id: this.selectedGroomer.id,
  base_price: servicesTotal, // ✅ Use calculated total
  matted_coat_fee: this.hasMattedCoat ? 80 : 0,
  special_notes: this.specialNotes,
  time_slot: this.selectedTimeSlot,
  payment_method: this.paymentMethod
};
        
        const response = await axios.post('http://localhost:3000/api/owner/walk-in/bookings', bookingData, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        this.newBooking = response.data.data;
        this.showSuccessModal = true;
        
        this.$emit('booking-created', this.newBooking);
        
      } catch (error) {
        console.error('Error creating walk-in booking:', error);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error.response?.data?.message || 'Failed to create walk-in booking'
        });
      } finally {
        this.isSubmitting = false;
      }
    },
    formatCurrency(amount) {
  if (amount === 0 || amount === null || amount === undefined) return '0.00';
  
  // Round to nearest peso to eliminate cents
  const roundedAmount = Math.round(parseFloat(amount));
  return roundedAmount.toFixed(2);
}
,
    resetForm() {
      this.selectedOwner = null;
      this.selectedPet = null;
      this.selectedServices = [];
      this.selectedGroomer = null;
      this.selectedTimeSlot = '';
      this.paymentMethod = '';
      this.ownerSearchTerm = '';
      this.petSearchTerm = '';
      this.ownerSearchResults = [];
      this.petSearchResults = [];
      this.ownerPets = [];
      this.specialNotes = '';
      this.hasMattedCoat = false;
      this.totalAmount = 0;
    },
    
    async generateReceipt(bookingId) {
      try {
        const token = localStorage.getItem('authToken');
        const response = await axios.get(`http://localhost:3000/api/owner/walk-in/bookings/${bookingId}/receipt/pdf`, {
          headers: { Authorization: `Bearer ${token}` },
          responseType: 'blob'
        });
        
        // Create download link
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `receipt-${bookingId}.pdf`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
        
      } catch (error) {
        console.error('Error generating receipt:', error);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Failed to generate receipt'
        });
      }
    },
    
    closeModal() {
      this.showModal = false;
      this.$emit('close');
    },
    
    closeSuccessModal() {
      this.showSuccessModal = false;
      this.newBooking = null;
      this.resetForm();
      this.closeModal();
    }
  }
};
</script>

<style scoped>

/* Modal Overlay */.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7); 
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1200;
  /* Removed: backdrop-filter: blur(4px); */
}

.modal-container {
  background: white;
  border-radius: 16px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  width: 95%;
  max-width: 900px;
  max-height: 95vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.modal-header {
  background: var(--primary);
  color: white;
  padding: 1.25rem 1.75rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-header h2 {
  margin: 0;
  font-size: 1.1rem;
  display: flex;
  align-items: center;
  gap: 0.6rem;
}

.close-btn {
  background: rgba(255, 255, 255, 0.2);
  border: none;
  color: white;
  border-radius: 50%;
  width: 36px;
  height: 36px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.close-btn:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: scale(1.1);
}

.modal-body {
  flex: 1;
  overflow-y: auto;
  padding: 0;
}

.walk-in-form {
  padding: 1.5rem;
}

/* Form Sections */
.form-section {
  margin-bottom: 2rem;
  padding-bottom: 1.5rem;
  border-bottom: 1px solid #e9ecef;
  transition: all 0.3s ease;
}

.form-section.disabled {
  opacity: 0.6;
  pointer-events: none;
  position: relative;
}

.form-section.disabled::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.7);
  border-radius: 8px;
  z-index: 1;
}

.form-section:last-child {
  border-bottom: none;
  margin-bottom: 0;
  padding-bottom: 0;
}

.form-section h3 {
  color: var(--primary);
  font-size: 1rem;
  margin-bottom: 1.25rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 600;
}

/* Search Groups */
.search-group {
  position: relative;
}

.search-group label {
  display: block;
  font-weight: 600;
  color: #374151;
  margin-bottom: 0.6rem;
  font-size: 0.8rem;
}

.search-container {
  position: relative;
  margin-bottom: 0.8rem;
}

.search-input {
  width: 100%;
  padding: 0.75rem 0.9rem 0.75rem 2.5rem;
  border: 2px solid #e5e7eb;
  border-radius: 10px;
  font-size: 0.85rem;
  transition: all 0.3s ease;
  background: #f9fafb;
}

.search-input:focus {
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(107, 70, 193, 0.1);
  outline: none;
  background: white;
}

.search-icon {
  position: absolute;
  left: 0.9rem;
  top: 50%;
  transform: translateY(-50%);
  color: #9ca3af;
  font-size: 1rem;
}

/* Search Results */
.search-results {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: white;
  border: 2px solid #e5e7eb;
  border-top: none;
  border-radius: 0 0 10px 10px;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.12);
  max-height: 180px;
  overflow-y: auto;
  z-index: 200;
}

.search-result-item {
  padding: 0.8rem 1rem;
  cursor: pointer;
  transition: all 0.2s ease;
  border-bottom: 1px solid #f3f4f6;
}

.search-result-item:hover {
  background: #f3f4f6;
}

.search-result-item:last-child {
  border-bottom: none;
}

.owner-info, .pet-details {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}

.owner-info strong, .pet-details strong {
  color: var(--primary);
  font-weight: 600;
  font-size: 0.9rem;
}

.owner-info span, .pet-details span {
  color: #6b7280;
  font-size: 0.75rem;
}

.pet-result {
  display: flex;
  align-items: center;
  gap: 0.8rem;
}

.pet-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid #e5e7eb;
}

/* Selected Items */
.selected-owner, .selected-pet {
  margin-top: 0.8rem;
}

.owner-card, .pet-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem;
  border: 2px solid var(--primary);
  border-radius: 10px;
  background: linear-gradient(135deg, rgba(107, 70, 193, 0.08), rgba(107, 70, 193, 0.04));
}

.owner-details h4, .pet-info h4 {
  margin: 0 0 0.2rem 0;
  color: var(--primary);
  font-weight: 600;
  font-size: 0.9rem;
}

.owner-details p, .pet-info p {
  margin: 0.1rem 0;
  color: #6b7280;
  font-size: 0.8rem;
}

.clear-btn {
  background: #ef4444;
  color: white;
  border: none;
  border-radius: 50%;
  width: 28px;
  height: 28px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  font-size: 0.8rem;
}

.clear-btn:hover {
  background: #dc2626;
  transform: scale(1.1);
}

/* Pets Grid */
.pets-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 0.8rem;
  margin-top: 0.8rem;
}

.pet-card {
  border: 2px solid #e5e7eb;
  border-radius: 10px;
  padding: 1rem;
  cursor: pointer;
  transition: all 0.3s ease;
  text-align: center;
  background: white;
  position: relative;
  overflow: hidden;
}

.pet-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, rgba(107, 70, 193, 0.1), rgba(107, 70, 193, 0.05));
  opacity: 0;
  transition: opacity 0.3s ease;
}

.pet-card:hover::before, .pet-card.active::before {
  opacity: 1;
}

.pet-card:hover, .pet-card.active {
  border-color: var(--primary);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(107, 70, 193, 0.15);
}

.pet-image {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  object-fit: cover;
  margin-bottom: 0.8rem;
  border: 3px solid #f3f4f6;
  transition: border-color 0.3s ease;
  position: relative;
  z-index: 1;
}

.pet-card:hover .pet-image, .pet-card.active .pet-image {
  border-color: var(--primary);
}

.pet-info {
  position: relative;
  z-index: 1;
}

.pet-info h4 {
  margin: 0 0 0.4rem 0;
  font-size: 0.9rem;
  color: #1f2937;
}

.pet-info p {
  margin: 0 0 0.6rem 0;
  color: #6b7280;
  font-size: 0.75rem;
}

.pet-size {
  display: inline-block;
  background: var(--primary);
  color: white;
  padding: 0.3rem 0.6rem;
  border-radius: 16px;
  font-size: 0.65rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

/* Services Grid */
.services-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 1rem;
}

.service-card {
  border: 2px solid #e5e7eb;
  border-radius: 12px;
  padding: 1.25rem;
  cursor: pointer;
  transition: all 0.3s ease;
  background: white;
  position: relative;
  overflow: hidden;
}

.service-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, rgba(107, 70, 193, 0.08), rgba(107, 70, 193, 0.04));
  opacity: 0;
  transition: opacity 0.3s ease;
}

.service-card:hover::before, .service-card.active::before {
  opacity: 1;
}

.service-card:hover, .service-card.active {
  border-color: var(--primary);
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(107, 70, 193, 0.2);
}

.service-info {
  position: relative;
  z-index: 1;
}

.service-info h4 {
  margin: 0 0 0.6rem 0;
  color: var(--primary);
  font-size: 1rem;
  font-weight: 700;
}

.service-info p {
  margin: 0 0 1rem 0;
  color: #6b7280;
  font-size: 0.8rem;
  line-height: 1.4;
}

.service-price {
  font-size: 1.3rem;
  font-weight: 800;
  color: var(--primary);
  text-align: right;
}

/* Placeholder Cards */
.placeholder-content, .services-placeholder {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 2rem;
}

.placeholder-card {
  text-align: center;
  padding: 1.5rem;
  background: #f8fafc;
  border-radius: 12px;
  border: 2px dashed #cbd5e1;
  color: #64748b;
}

.placeholder-card i {
  font-size: 2rem;
  margin-bottom: 0.8rem;
  display: block;
}

.placeholder-card p {
  margin: 0;
  font-size: 0.85rem;
  font-weight: 500;
}

/* Checkbox Group */
.checkbox-group {
  margin-bottom: 1.25rem;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  cursor: pointer;
  font-weight: 500;
  color: #374151;
  padding: 0.6rem;
  border-radius: 6px;
  transition: background-color 0.3s ease;
  font-size: 0.85rem;
}

.checkbox-label:hover {
  background: #f9fafb;
}

.checkbox-label input[type="checkbox"] {
  display: none;
}

.checkmark {
  width: 20px;
  height: 20px;
  border: 2px solid #d1d5db;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  background: white;
}

.checkbox-label input[type="checkbox"]:checked + .checkmark {
  background: var(--primary);
  border-color: var(--primary);
  transform: scale(1.1);
}

.checkbox-label input[type="checkbox"]:checked + .checkmark::after {
  content: '✓';
  color: white;
  font-weight: bold;
  font-size: 12px;
}

/* Input Group */
.input-group {
  margin-bottom: 1.25rem;
}

.input-group label {
  display: block;
  font-weight: 600;
  color: #374151;
  margin-bottom: 0.6rem;
  font-size: 0.8rem;
}

.textarea-input {
  width: 100%;
  padding: 0.8rem;
  border: 2px solid #e5e7eb;
  border-radius: 10px;
  font-size: 0.85rem;
  resize: vertical;
  min-height: 80px;
  transition: all 0.3s ease;
  background: #f9fafb;
  font-family: inherit;
}

.textarea-input:focus {
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(107, 70, 193, 0.1);
  outline: none;
  background: white;
}

/* Groomers Grid */
.groomers-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 0.8rem;
}

.groomer-card {
  border: 2px solid #e5e7eb;
  border-radius: 10px;
  padding: 1.25rem;
  cursor: pointer;
  transition: all 0.3s ease;
  background: white;
  text-align: center;
  position: relative;
  overflow: hidden;
}

.groomer-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, rgba(107, 70, 193, 0.08), rgba(107, 70, 193, 0.04));
  opacity: 0;
  transition: opacity 0.3s ease;
}

.groomer-card:hover::before, .groomer-card.active::before {
  opacity: 1;
}

.groomer-card:hover, .groomer-card.active {
  border-color: var(--primary);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(107, 70, 193, 0.15);
}

.groomer-info {
  position: relative;
  z-index: 1;
}

.groomer-info h4 {
  margin: 0 0 0.4rem 0;
  color: var(--primary);
  font-weight: 600;
  font-size: 0.95rem;
}

.groomer-info p {
  margin: 0;
  color: #6b7280;
  font-size: 0.8rem;
}

/* Time Slots Grid */
.time-slots-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 0.8rem;
}

.time-slot-btn {
  padding: 0.8rem 1rem;
  border: 2px solid #e5e7eb;
  border-radius: 10px;
  background: white;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 0.8rem;
  font-weight: 600;
  color: #374151;
}

.time-slot-btn:hover {
  border-color: var(--primary);
  background: rgba(107, 70, 193, 0.05);
  transform: translateY(-1px);
}

.time-slot-btn.active {
  border-color: var(--primary);
  background: var(--primary);
  color: white;
  box-shadow: 0 3px 12px rgba(107, 70, 193, 0.3);
}

/* Payment Methods */
.payment-methods {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 1rem;
}

.payment-btn {
  padding: 1.25rem;
  border: 2px solid #e5e7eb;
  border-radius: 12px;
  background: white;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.6rem;
  font-weight: 600;
  color: #374151;
  position: relative;
  overflow: hidden;
  font-size: 0.85rem;
}

.payment-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, rgba(107, 70, 193, 0.08), rgba(107, 70, 193, 0.04));
  opacity: 0;
  transition: opacity 0.3s ease;
}

.payment-btn i {
  font-size: 1.8rem;
  position: relative;
  z-index: 1;
}

.payment-btn span {
  position: relative;
  z-index: 1;
}

.payment-btn:hover::before, .payment-btn.active::before {
  opacity: 1;
}

.payment-btn:hover, .payment-btn.active {
  border-color: var(--primary);
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(107, 70, 193, 0.2);
}

.payment-btn.active {
  border-color: var(--primary);
  color: var(--primary);
}

/* Booking Summary */
.booking-summary {
  background: linear-gradient(135deg, #f8fafc, #f1f5f9);
  border-radius: 12px;
  padding: 0;
  border: 1px solid #e2e8f0;
}

.summary-card {
  padding: 1.5rem;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.6rem 0;
  border-bottom: 1px solid #e2e8f0;
  font-size: 0.85rem;
}

.summary-row:last-child {
  border-bottom: none;
}

.summary-row span:first-child {
  color: #64748b;
  font-weight: 500;
}

.summary-row strong {
  color: #1e293b;
  font-weight: 600;
}

.price-breakdown {
  margin-top: 1.5rem;
  padding-top: 1.5rem;
  border-top: 2px solid #e2e8f0;
  background: white;
  border-radius: 10px;
  padding: 1.25rem;
  margin: 1.5rem -1.5rem -1.5rem -1.5rem;
}

.price-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.6rem 0;
  font-size: 0.9rem;
}

.price-row.total {
  font-size: 1.1rem;
  padding-top: 1rem;
  border-top: 2px solid #e2e8f0;
  margin-top: 0.8rem;
  background: linear-gradient(135deg, rgba(107, 70, 193, 0.1), rgba(107, 70, 193, 0.05));
  margin-left: -1.25rem;
  margin-right: -1.25rem;
  padding-left: 1.25rem;
  padding-right: 1.25rem;
  border-radius: 6px;
}

.price-row.total strong {
  color: var(--primary);
}

/* Form Actions */
.form-actions {
  display: flex;
  gap: 1rem;
  margin-top: 2rem;
  padding-top: 1.5rem;
  border-top: 2px solid #e2e8f0;
}

.cancel-btn, .submit-btn {
  flex: 1;
  padding: 0.9rem 1.5rem;
  border: none;
  border-radius: 10px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.6rem;
  font-size: 0.85rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.cancel-btn {
  background: #64748b;
  color: white;
}

.cancel-btn:hover {
  background: #475569;
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(100, 116, 139, 0.3);
}

.submit-btn {
  background: var(--primary);
  color: white;
  position: relative;
  overflow: hidden;
}

.submit-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  /* background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent); */
  transition: left 0.6s ease;
}

.submit-btn:hover::before {
  left: 100%;
}

.submit-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  /* box-shadow: 0 10px 30px rgba(107, 70, 193, 0.4); */
}

.submit-btn:disabled {
  background: #9ca3af;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.submit-btn:disabled::before {
  display: none;
}

.pet-card.disabled {
  opacity: 0.5;
  cursor: not-allowed;
  background: #f8f9fa;
  border-color: #dee2e6;
}

.pet-card.disabled:hover {
  transform: none;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.existing-appointment-badge {
  position: absolute;
  top: 8px;
  right: 8px;
  background: linear-gradient(135deg, #ff6b6b, #ee5a24);
  color: white;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 10px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 4px;
  z-index: 2;
  box-shadow: 0 2px 8px rgba(238, 90, 36, 0.3);
}

.existing-appointment-badge i {
  font-size: 10px;
}

.pet-card {
  position: relative; /* Ensure badge positioning works */
}

.status-badge {
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
}

.status-badge.pending {
  background: #fff3cd;
  color: #856404;
}

.status-badge.confirmed {
  background: #d1ecf1;
  color: #0c5460;
}

.status-badge.in_progress {
  background: #d4edda;
  color: #155724;
}

/* Success Modal */
.success-modal {
  max-width: 400px;
}

.modal-header.success {
  background: linear-gradient(135deg, #10b981, #059669);
}

.modal-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 15px 50px rgba(0, 0, 0, 0.3);
  width: 95%;
  max-width: 450px;
  max-height: 90vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.modal-card .modal-header {
  padding: 1.25rem 1.75rem;
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.modal-card .modal-header h3 {
  margin: 0;
  font-size: 1.1rem;
  font-weight: 600;
}

.modal-card .modal-body {
  padding: 1.75rem;
}

.modal-card .modal-body p {
  margin: 0 0 0.8rem 0;
  font-size: 0.95rem;
  color: #374151;
}

.modal-actions {
  display: flex;
  gap: 0.8rem;
  margin-top: 1.5rem;
}

.primary-btn, .secondary-btn {
  flex: 1;
  padding: 0.75rem 1.25rem;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  font-size: 0.85rem;
}

.primary-btn {
  background: linear-gradient(135deg, #10b981, #059669);
  color: white;
}

.primary-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(16, 185, 129, 0.3);
}

.secondary-btn {
  background: #6b7280;
  color: white;
}

.secondary-btn:hover {
  background: #4b5563;
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(107, 114, 128, 0.3);
}

/* Time Slot Disabled/Booked Styles */
.time-slot-btn.booked,
.time-slot-btn.disabled {
  background: #f3f4f6;
  color: #9ca3af;
  border-color: #e5e7eb;
  cursor: not-allowed;
  position: relative;
}

.time-slot-btn.booked:hover,
.time-slot-btn.disabled:hover {
  transform: none;
  background: #f3f4f6;
  border-color: #e5e7eb;
  box-shadow: none;
}

.booked-indicator {
  position: absolute;
  top: 4px;
  right: 6px;
  font-size: 0.7rem;
  color: #ef4444;
}

.time-slot-btn:disabled {
  opacity: 0.6;
}

/* Alternative styling - strikethrough effect for booked slots */
.time-slot-btn.booked::after {
  content: '';
  position: absolute;
  top: 50%;
  left: 10%;
  right: 10%;
  height: 2px;
  background: #ef4444;
  transform: translateY(-50%);
}

.selected-pet .clear-btn {
  pointer-events: auto !important;
  position: relative;
  z-index: 999;
}

.form-section.disabled .selected-pet .clear-btn {
  pointer-events: auto !important;
}

.service-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 0.6rem;
}

.service-checkbox {
  flex-shrink: 0;
  margin-left: 0.5rem;
}

.selected-icon {
  color: var(--primary);
  font-size: 1.2rem;
}

.unselected-icon {
  color: #d1d5db;
  font-size: 1.2rem;
}

.service-card.active .selected-icon {
  animation: checkBounce 0.3s ease;
}

@keyframes checkBounce {
  0% { transform: scale(0.8); }
  50% { transform: scale(1.2); }
  100% { transform: scale(1); }
}

/* Selected Services List in Summary */
.selected-services-list {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  flex: 1;
  text-align: right;
}

.service-summary-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
  padding: 0.3rem 0.6rem;
  background: rgba(107, 70, 193, 0.08);
  border-radius: 6px;
  font-size: 0.8rem;
}

.service-summary-item strong {
  color: var(--primary);
  font-weight: 600;
}

.service-price-summary {
  color: #1e293b;
  font-weight: 600;
  font-size: 0.75rem;
}
/* Enhanced Mobile Responsive Styles */
@media (max-width: 900px) {
  .modal-container {
    width: 98%;
    max-width: none;
    margin: 1rem;
    max-height: calc(100vh - 2rem);
  }
}
/* Mobile Responsive */
@media (max-width: 768px) {
  .modal-overlay {
    padding: 0.5rem;
  }
  
  .modal-container {
    width: 100%;
    height: calc(100vh - 1rem);
    max-height: calc(100vh - 1rem);
    border-radius: 12px;
    margin: 0.5rem 0;
  }
  
  .modal-header {
    padding: 1rem 1.25rem;
    flex-shrink: 0;
  }
  
  .modal-header h2 {
    font-size: 1rem;
  }
  
  .close-btn {
    width: 32px;
    height: 32px;
  }
  
  .walk-in-form {
    padding: 1rem;
  }
  
  .form-section {
    margin-bottom: 1.5rem;
    padding-bottom: 1rem;
  }
  
  .form-section h3 {
    font-size: 0.95rem;
    margin-bottom: 1rem;
  }
  
  /* Grid adjustments for mobile */
  .services-grid {
    grid-template-columns: 1fr;
    gap: 0.8rem;
  }
  
  .service-card {
    padding: 1rem;
  }
  
  .service-info h4 {
    font-size: 0.95rem;
  }
  
  .service-info p {
    font-size: 0.8rem;
    margin-bottom: 0.8rem;
  }
  
  .service-price {
    font-size: 1.2rem;
  }
  .selected-services-list {
    text-align: left;
  }
  
  .service-summary-item {
    font-size: 0.75rem;
    padding: 0.25rem 0.5rem;
  }
  
  .service-checkbox {
    margin-left: 0.3rem;
  }
  
  .selected-icon, .unselected-icon {
    font-size: 1rem;
  }
  .groomers-grid {
    grid-template-columns: 1fr;
    gap: 0.8rem;
  }
  
  .groomer-card {
    padding: 1rem;
    text-align: left;
  }
  
  .groomer-info h4 {
    font-size: 0.9rem;
  }
  
  .groomer-info p {
    font-size: 0.8rem;
  }
  
  .pets-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 0.8rem;
  }
  
  .pet-card {
    padding: 0.8rem;
  }
  
  .pet-image {
    width: 50px;
    height: 50px;
    margin-bottom: 0.6rem;
  }
  
  .pet-info h4 {
    font-size: 0.85rem;
    margin-bottom: 0.3rem;
  }
  
  .pet-info p {
    font-size: 0.7rem;
    margin-bottom: 0.4rem;
  }
  
  .pet-size {
    font-size: 0.6rem;
    padding: 0.2rem 0.4rem;
  }
  
  .time-slots-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 0.6rem;
  }
  
  .time-slot-btn {
    padding: 0.7rem 0.5rem;
    font-size: 0.75rem;
  }
  
  .payment-methods {
    grid-template-columns: 1fr;
    gap: 0.8rem;
  }
  
  .payment-btn {
    padding: 1rem;
    flex-direction: row;
    text-align: left;
    justify-content: flex-start;
  }
  
  .payment-btn i {
    font-size: 1.5rem;
  }
  
  /* Search and input adjustments */
  .search-input, .textarea-input {
    padding: 0.7rem 0.8rem 0.7rem 2.3rem;
    font-size: 0.85rem;
  }
  
  .search-icon {
    left: 0.8rem;
    font-size: 0.9rem;
  }
  
  .textarea-input {
    padding: 0.7rem 0.8rem;
    min-height: 70px;
  }
  
  /* Owner and pet cards mobile adjustments */
  .owner-card, .pet-card.selected {
    padding: 0.8rem;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.8rem;
  }
  
  .clear-btn {
    align-self: flex-end;
    width: 26px;
    height: 26px;
  }
  
  /* Form actions mobile */
  .form-actions {
    flex-direction: column;
    gap: 0.8rem;
    margin-top: 1.5rem;
    padding-top: 1rem;
  }
  
  .cancel-btn, .submit-btn {
    padding: 0.8rem 1.2rem;
    font-size: 0.8rem;
  }
  
  /* Search results mobile */
  .search-results {
    max-height: 150px;
  }
  
  .search-result-item {
    padding: 0.7rem 0.8rem;
  }
  
  .pet-result {
    gap: 0.6rem;
  }
  
  .pet-avatar {
    width: 35px;
    height: 35px;
  }
  
  /* Placeholder cards mobile */
  .placeholder-card {
    padding: 1.2rem;
  }
  
  .placeholder-card i {
    font-size: 1.5rem;
    margin-bottom: 0.6rem;
  }
  
  .placeholder-card p {
    font-size: 0.8rem;
  }
  
  /* Summary section mobile */
  .summary-card {
    padding: 1.2rem;
  }
  
  .summary-row {
    padding: 0.5rem 0;
    font-size: 0.8rem;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.3rem;
  }
  
  .price-row {
    font-size: 0.85rem;
    padding: 0.5rem 0;
  }
  
  .price-row.total {
    font-size: 1rem;
    padding: 0.8rem 1rem;
    margin: 0.6rem -1.2rem -1.2rem -1.2rem;
    padding-left: 1.2rem;
    padding-right: 1.2rem;
  }
  
  .price-breakdown {
    margin: 1.2rem -1.2rem -1.2rem -1.2rem;
    padding: 1rem;
  }
}

@media (max-width: 480px) {
  .modal-overlay {
    padding: 0.25rem;
  }
  
  .modal-container {
    height: calc(100vh - 0.5rem);
    max-height: calc(100vh - 0.5rem);
    border-radius: 10px;
    margin: 0.25rem 0;
  }
  
  .modal-header {
    padding: 0.8rem 1rem;
  }
  
  .modal-header h2 {
    font-size: 0.9rem;
    gap: 0.4rem;
  }
  
  .close-btn {
    width: 28px;
    height: 28px;
  }
  
  .walk-in-form {
    padding: 0.8rem;
  }
  .service-header {
    gap: 0.3rem;
  }
  
  .service-summary-item {
    font-size: 0.7rem;
    padding: 0.2rem 0.4rem;
    gap: 0.3rem;
  }
  
  .service-price-summary {
    font-size: 0.7rem;
  }
  .form-section {
    margin-bottom: 1.2rem;
    padding-bottom: 0.8rem;
  }
  
  .form-section h3 {
    font-size: 0.9rem;
    margin-bottom: 0.8rem;
    gap: 0.4rem;
  }
  
  /* Smaller grids for very small screens */
  .pets-grid {
    grid-template-columns: 1fr;
    gap: 0.6rem;
  }
  
  .pet-card {
    padding: 0.7rem;
    display: flex;
    align-items: center;
    gap: 0.8rem;
    text-align: left;
  }
  
  .pet-image {
    width: 45px;
    height: 45px;
    margin-bottom: 0;
    flex-shrink: 0;
  }
  
  .pet-info {
    flex: 1;
  }
  
  .pet-info h4 {
    font-size: 0.8rem;
    margin-bottom: 0.2rem;
  }
  
  .pet-info p {
    font-size: 0.65rem;
    margin-bottom: 0.3rem;
  }
  
  .pet-size {
    font-size: 0.55rem;
    padding: 0.15rem 0.3rem;
  }
  
  .service-card {
    padding: 0.8rem;
  }
  
  .service-info h4 {
    font-size: 0.9rem;
    margin-bottom: 0.5rem;
  }
  
  .service-info p {
    font-size: 0.75rem;
    margin-bottom: 0.6rem;
    line-height: 1.3;
  }
  
  .service-price {
    font-size: 1.1rem;
  }
  
  .groomer-card {
    padding: 0.8rem;
  }
  
  .time-slot-btn {
    padding: 0.6rem 0.4rem;
    font-size: 0.7rem;
  }
  
  .payment-btn {
    padding: 0.8rem;
    gap: 0.5rem;
  }
  
  .payment-btn i {
    font-size: 1.3rem;
  }
  
  .search-input {
    padding: 0.6rem 0.7rem 0.6rem 2.1rem;
    font-size: 0.8rem;
  }
  
  .search-icon {
    left: 0.7rem;
    font-size: 0.85rem;
  }
  
  .textarea-input {
    padding: 0.6rem 0.7rem;
    min-height: 60px;
    font-size: 0.8rem;
  }
  
  .checkbox-label {
    padding: 0.5rem;
    font-size: 0.8rem;
    gap: 0.6rem;
  }
  
  .checkmark {
    width: 18px;
    height: 18px;
  }
  
  .owner-card, .pet-card.selected {
    padding: 0.7rem;
    gap: 0.6rem;
  }
  
  .clear-btn {
    width: 24px;
    height: 24px;
    font-size: 0.7rem;
  }
  
  .summary-card {
    padding: 1rem;
  }
  
  .summary-row, .price-row {
    font-size: 0.75rem;
  }
  
  .price-row.total {
    font-size: 0.9rem;
    padding: 0.7rem 0.8rem;
    margin: 0.5rem -1rem -1rem -1rem;
    padding-left: 1rem;
    padding-right: 1rem;
  }
  
  .price-breakdown {
    margin: 1rem -1rem -1rem -1rem;
    padding: 0.8rem;
  }
  
  .cancel-btn, .submit-btn {
    padding: 0.7rem 1rem;
    font-size: 0.75rem;
    gap: 0.4rem;
  }
  
  .placeholder-card {
    padding: 1rem;
  }
  
  .placeholder-card i {
    font-size: 1.3rem;
    margin-bottom: 0.5rem;
  }
  
  .placeholder-card p {
    font-size: 0.75rem;
  }
}

@media (max-width: 375px) {
  .modal-container {
    height: calc(100vh - 0.25rem);
    max-height: calc(100vh - 0.25rem);
    margin: 0.125rem 0;
    border-radius: 8px;
  }
  
  .modal-header {
    padding: 0.7rem 0.8rem;
  }
  
  .modal-header h2 {
    font-size: 0.85rem;
  }
  
  .close-btn {
    width: 26px;
    height: 26px;
  }
  
  .walk-in-form {
    padding: 0.7rem;
  }
  
  .form-section {
    margin-bottom: 1rem;
    padding-bottom: 0.7rem;
  }
  
  .form-section h3 {
    font-size: 0.85rem;
    margin-bottom: 0.7rem;
  }
  
  .time-slots-grid {
    grid-template-columns: 1fr;
    gap: 0.5rem;
  }
  
  .time-slot-btn {
    padding: 0.6rem;
    font-size: 0.7rem;
    text-align: center;
  }
  
  .search-input {
    padding: 0.55rem 0.6rem 0.55rem 1.9rem;
    font-size: 0.75rem;
  }
  
  .search-icon {
    left: 0.6rem;
    font-size: 0.8rem;
  }
  
  .textarea-input {
    padding: 0.55rem 0.6rem;
    min-height: 55px;
    font-size: 0.75rem;
  }
  
  .pet-card {
    padding: 0.6rem;
    gap: 0.6rem;
  }
  
  .pet-image {
    width: 40px;
    height: 40px;
  }
  
  .pet-info h4 {
    font-size: 0.75rem;
  }
  
  .pet-info p {
    font-size: 0.6rem;
  }
  
  .pet-size {
    font-size: 0.5rem;
    padding: 0.1rem 0.25rem;
  }
  
  .service-card, .groomer-card {
    padding: 0.7rem;
  }
  
  .service-info h4 {
    font-size: 0.85rem;
  }
  
  .service-info p {
    font-size: 0.7rem;
  }
  
  .service-price {
    font-size: 1rem;
  }
  
  .groomer-info h4 {
    font-size: 0.8rem;
  }
  
  .groomer-info p {
    font-size: 0.7rem;
  }
  
  .payment-btn {
    padding: 0.7rem;
    font-size: 0.8rem;
  }
  
  .payment-btn i {
    font-size: 1.2rem;
  }
  
  .checkbox-label {
    font-size: 0.75rem;
    gap: 0.5rem;
  }
  
  .checkmark {
    width: 16px;
    height: 16px;
  }
  
  .summary-card {
    padding: 0.8rem;
  }
  
  .summary-row, .price-row {
    font-size: 0.7rem;
    padding: 0.4rem 0;
  }
  
  .price-row.total {
    font-size: 0.85rem;
    padding: 0.6rem;
    margin: 0.4rem -0.8rem -0.8rem -0.8rem;
    padding-left: 0.8rem;
    padding-right: 0.8rem;
  }
  
  .price-breakdown {
    margin: 0.8rem -0.8rem -0.8rem -0.8rem;
    padding: 0.6rem;
  }
  
  .cancel-btn, .submit-btn {
    padding: 0.6rem 0.8rem;
    font-size: 0.7rem;
  }
  
  .form-actions {
    margin-top: 1rem;
    padding-top: 0.8rem;
  }
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(50px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}
</style>