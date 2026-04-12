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
                <input type="text" v-model="ownerSearchTerm" @input="searchPetOwners"
                  placeholder="Search by name, email, or contact..." class="search-input">
              </div>

              <!-- Owner Search Results -->
              <div v-if="ownerSearchResults.length > 0 && ownerSearchTerm" class="search-results">
                <div v-for="owner in ownerSearchResults" :key="owner.id" @click="selectOwner(owner)"
                  class="search-result-item">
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
                <input type="text" v-model="petSearchTerm" @input="searchPets" placeholder="Search pet by name..."
                  class="search-input">
              </div>

              <!-- Pet Search Results -->
              <div v-if="petSearchResults.length > 0 && petSearchTerm" class="search-results">
                <div v-for="pet in petSearchResults" :key="pet.id" @click="selectPet(pet)"
                  class="search-result-item pet-result">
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
                <div v-for="pet in ownerPets" :key="pet.id" @click="selectPet(pet)" class="pet-card" :class="{
                  active: selectedPet?.id === pet.id,
                  disabled: petHasActiveAppointment(pet.id)
                }">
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
                </div>
              </div>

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
              <div v-for="service in availableServices" :key="service.id" @click="selectService(service)"
                class="service-card" :class="{ active: isServiceSelected(service) }">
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
                  <input type="checkbox" v-model="hasMattedCoat" @change="updateTotalAmount">
                  <span class="checkmark"></span>
                  Heavily Matted Coat (+ ₱80)
                </label>
              </div>

              <!-- Special Notes -->
              <div class="input-group">
                <label>Special Notes</label>
                <textarea v-model="specialNotes" placeholder="Any special instructions or notes..." class="textarea-input"
                  rows="3"></textarea>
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
              <div v-for="groomer in availableGroomers" :key="groomer.id" @click="selectGroomer(groomer)"
                class="groomer-card" :class="{ active: selectedGroomer?.id === groomer.id }">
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
              <button v-for="timeSlot in filteredTimeSlots" :key="timeSlot.time" type="button"
                @click="selectTimeSlot(timeSlot.time)" class="time-slot-btn" :class="{
                  active: selectedTimeSlot === timeSlot.time,
                  booked: timeSlot.isBooked,
                  disabled: timeSlot.isDisabled
                }" :disabled="timeSlot.isDisabled">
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
              <button type="button" @click="selectPaymentMethod('Cash')" class="payment-btn"
                :class="{ active: paymentMethod === 'Cash' }">
                <i class="fas fa-money-bill-wave"></i>
                Cash
              </button>
              <button type="button" @click="selectPaymentMethod('Gcash')" class="payment-btn"
                :class="{ active: paymentMethod === 'Gcash' }">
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
        console.log('Fetching active appointments...');

        const response = await axios.get('http://localhost:3000/api/owner/walk-in/active-appointments', {
          headers: { Authorization: `Bearer ${token}` }
        });

        this.petActiveAppointments = response.data.data || [];
        console.log('Active appointments loaded:', this.petActiveAppointments.length);

      } catch (error) {
        console.error('Error fetching active appointments:', error);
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
          base_price: servicesTotal, // Use calculated total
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
@import "@/assets/css/owner/components/walk-in-add.css";
</style>