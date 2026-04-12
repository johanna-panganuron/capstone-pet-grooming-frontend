<template>
  <div v-if="show" class="modal-overlay" @click.self="closeModal">
    <div class="modal-content">
      <div class="modal-header">
        <h3>Add-On Services</h3>
        <button @click="closeModal" class="close-btn">
          <i class="fas fa-times"></i>
        </button>
      </div>

      <div class="modal-body">
        <!-- Current Booking Info -->
        <div class="booking-info-section">
          <h4>Current Booking Details</h4>
          <div class="current-booking-card">
            <div class="booking-header">
              <span class="queue-number">Q{{ booking?.queue_number }}</span>
              <span class="pet-info">{{ booking?.pet_name }} ({{ booking?.owner_name }})</span>
            </div>

            <!-- Current Services -->
            <div class="current-services">
              <h5>Current Services:</h5>
              <div v-if="booking?.services && booking.services.length > 0" class="services-list">
                <div v-for="service in booking.services" :key="service.id" class="service-item current">
                  <span class="service-name">{{ service.name }}</span>
                  <span class="service-price">₱{{ parseFloat(service.price).toFixed(2) }}</span>
                </div>
              </div>
              <div v-else class="service-item current">
                <span class="service-name">{{ booking?.service_name }}</span>
                <span class="service-price">₱{{ parseFloat(booking?.base_price || 0).toFixed(2) }}</span>
              </div>

              <!-- Current Total -->
              <div class="current-total">
                <span>Current Total:</span>
                <span>₱{{ parseFloat(booking?.total_amount || 0).toFixed(2) }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Available Add-On Services -->
        <div class="addon-services-section">
          <h4>Available Add-On Services</h4>
          <div class="services-grid">
            <div v-for="service in availableAddOnServices" :key="service.id" class="service-card"
              :class="{ selected: selectedServices.includes(service.id) }" @click="toggleService(service)">
              <div class="service-header">
                <div class="service-info">
                  <h5>{{ service.name }}</h5>
                  <p class="service-description">{{ service.description }}</p>
                </div>
                <div class="service-price-badge">
                  ₱{{ getServicePrice(service).toFixed(2) }}
                </div>
              </div>

              <div class="service-actions">
                <div class="checkbox-container">
                  <input type="checkbox" :id="`service-${service.id}`" :checked="selectedServices.includes(service.id)"
                    @click.stop="toggleService(service)" />
                  <label :for="`service-${service.id}`" class="checkbox-label">
                    {{ selectedServices.includes(service.id) ? 'Selected' : 'Add Service' }}
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Matted Coat Fee Section -->
        <div class="matted-coat-section">
          <h4>Additional Fees</h4>
          <div class="matted-coat-card">
            <div class="service-card matted-coat-card" :class="{
              selected: mattedCoatSelected,
              disabled: booking?.matted_coat_fee > 0
            }" @click="toggleMattedCoatFee">
              <div class="service-header">
                <div class="service-info">
                  <h5>Matted Coat Fee</h5>
                  <p class="service-description">Additional charge for heavily matted coats requiring extra grooming time
                  </p>
                  <div v-if="booking?.matted_coat_fee > 0" class="already-applied-notice">
                    <i class="fas fa-check-circle"></i>
                    Already applied to this booking
                  </div>
                </div>
                <div class="service-price-badge">
                  ₱80.00
                </div>
              </div>

              <div class="service-actions">
                <div class="checkbox-container">
                  <input type="checkbox" id="matted-coat-fee" :checked="mattedCoatSelected"
                    :disabled="booking?.matted_coat_fee > 0" @click.stop="toggleMattedCoatFee" />
                  <label for="matted-coat-fee" class="checkbox-label">
                    {{ booking?.matted_coat_fee > 0 ? 'Already Added' : (mattedCoatSelected ? 'Selected' : 'Add Fee') }}
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Selected Services Summary -->
        <div v-if="selectedServices.length > 0 || mattedCoatSelected" class="summary-section">
          <h4>Selected Add-On Items</h4>
          <div class="selected-services-list">
            <!-- Regular Services -->
            <div v-for="serviceId in selectedServices" :key="`service-${serviceId}`" class="selected-service-item">
              <span class="service-name">{{ getServiceName(serviceId) }}</span>
              <span class="service-price">₱{{ getServicePrice(getServiceById(serviceId)).toFixed(2) }}</span>
              <button @click="removeService(serviceId)" class="remove-btn">
                <i class="fas fa-times"></i>
              </button>
            </div>

            <!-- Matted Coat Fee -->
            <div v-if="mattedCoatSelected" key="matted-coat" class="selected-service-item matted-coat-item">
              <span class="service-name">
                <i class="fas fa-cut"></i>
                Matted Coat Fee
              </span>
              <span class="service-price">₱{{ mattedCoatFee.toFixed(2) }}</span>
              <button @click="removeMattedCoatFee" class="remove-btn">
                <i class="fas fa-times"></i>
              </button>
            </div>
          </div>

          <div class="pricing-breakdown">
            <div class="breakdown-item">
              <span>Current Total:</span>
              <span>₱{{ parseFloat(booking?.total_amount || 0).toFixed(2) }}</span>
            </div>

            <!-- Show breakdown of services -->
            <div v-if="selectedServices.length > 0" class="breakdown-item">
              <span>Add-On Services:</span>
              <span>₱{{ selectedServicesTotal.toFixed(2) }}</span>
            </div>

            <!-- Show breakdown of matted coat fee -->
            <div v-if="mattedCoatSelected" class="breakdown-item">
              <span>Matted Coat Fee:</span>
              <span>₱{{ mattedCoatFee.toFixed(2) }}</span>
            </div>

            <div class="breakdown-total">
              <span>New Total:</span>
              <span>₱{{ newTotal.toFixed(2) }}</span>
            </div>
          </div>

          <!-- Payment Method Selection -->
          <div class="payment-method-section">
            <h5>Payment Method</h5>
            <div class="payment-options">
              <label class="payment-option" :class="{ selected: paymentMethod === 'Cash' }">
                <input type="radio" value="Cash" v-model="paymentMethod" class="payment-radio" />
                <div class="payment-content">
                  <i class="fas fa-money-bill-wave payment-icon"></i>
                  <span class="payment-label">Cash</span>
                </div>
              </label>

              <label class="payment-option" :class="{ selected: paymentMethod === 'Gcash' }">
                <input type="radio" value="Gcash" v-model="paymentMethod" class="payment-radio" />
                <div class="payment-content">
                  <i class="fas fa-mobile-alt payment-icon"></i>
                  <span class="payment-label">Gcash</span>
                </div>
              </label>
            </div>
          </div>
        </div>


      </div>

      <div class="modal-footer">
        <button @click="closeModal" class="cancel-btn">Cancel</button>
        <button @click="addSelectedServices"
          :disabled="(selectedServices.length === 0 && !mattedCoatSelected) || loading || !paymentMethod"
          class="confirm-btn">
          <i v-if="loading" class="fas fa-spinner fa-spin"></i>
          <i v-else class="fas fa-plus"></i>
          {{ loading ? 'Adding...' : `Add ${selectedServices.length} Service${selectedServices.length > 1 ? 's' : ''}` }}
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios';
import Swal from 'sweetalert2';

export default {
  props: {
    show: {
      type: Boolean,
      default: false
    },
    booking: {
      type: Object,
      default: null
    }
  },
  data() {
    return {
      availableServices: [],
      selectedServices: [],
      loading: false,
      paymentMethod: '', 
      mattedCoatSelected: false, 
      mattedCoatFee: 80 
    };
  },
  computed: {
    availableAddOnServices() {
      if (!this.booking || !this.availableServices.length) return [];

      const currentServiceIds = this.booking.services
        ? this.booking.services.map(s => s.id)
        : [this.booking.service_id];

      return this.availableServices.filter(service =>
        !currentServiceIds.includes(service.id)
      );
    },

    selectedServicesTotal() {
      if (!this.selectedServices.length || !this.booking) {
        return 0;
      }

      return this.selectedServices.reduce((total, serviceId) => {
        const service = this.getServiceById(serviceId);
        if (!service) return total;

        const price = this.getServicePrice(service);
        const validPrice = isNaN(price) || price < 0 ? 0 : price;

        return total + validPrice;
      }, 0);
    },

    addOnTotal() {
      let total = this.selectedServicesTotal;

      // Add matted coat fee if selected
      if (this.mattedCoatSelected) {
        total += this.mattedCoatFee;
      }

      return total;
    },

    newTotal() {
      const currentTotal = parseFloat(this.booking?.total_amount || 0);
      const addOnTotal = this.addOnTotal;
      const total = currentTotal + addOnTotal;
      return isNaN(total) ? 0 : total;
    }
  },
  watch: {
    show(newVal) {
      console.log('ADD-ON MODAL SHOW CHANGED:', newVal);
      if (newVal) {
        console.log('CALLING fetchAvailableServices...');
        this.fetchAvailableServices();
        this.selectedServices = [];
        this.paymentMethod = this.booking?.payment_method || ''; // Set default payment method
      }
    }
  },
  methods: {
    async fetchAvailableServices() {
      try {
        console.log('Fetching available services...');
        const token = localStorage.getItem('authToken');
        const response = await axios.get('http://localhost:3000/api/owner/walk-in/services', {
          headers: { Authorization: `Bearer ${token}` }
        });

        this.availableServices = response.data.data || [];

        console.log('First Service Object:', JSON.stringify(this.availableServices[0], null, 2));
        console.log('Service Keys:', Object.keys(this.availableServices[0]));

      } catch (error) {
        console.error('Error fetching services:', error);
        this.availableServices = [];
      }
    },
    toggleMattedCoatFee() {
      // Don't allow toggle if already applied to booking
      if (this.booking?.matted_coat_fee > 0) {
        return;
      }

      this.mattedCoatSelected = !this.mattedCoatSelected;

      console.log('Matted coat fee toggled:', this.mattedCoatSelected);

      this.$nextTick(() => {
        console.log('Addon Total with matted coat:', this.addOnTotal);
        console.log('New Total with matted coat:', this.newTotal);
      });
    },
    removeMattedCoatFee() {
      this.mattedCoatSelected = false;
      console.log('Matted coat fee removed');
    },
    toggleService(service) {
      console.log('Toggling service:', service.name, 'ID:', service.id);

      const index = this.selectedServices.indexOf(service.id);
      if (index > -1) {
        this.selectedServices.splice(index, 1);
        console.log('Removed service. Selected services:', this.selectedServices);
      } else {
        this.selectedServices.push(service.id);
        console.log('Added service. Selected services:', this.selectedServices);
      }

      this.$nextTick(() => {
        console.log('Addon Total:', this.addOnTotal);
        console.log('New Total:', this.newTotal);
      });
    },

    getConfirmButtonText() {
      const serviceCount = this.selectedServices.length;
      const hasMattedCoat = this.mattedCoatSelected;

      if (serviceCount > 0 && hasMattedCoat) {
        return `Add ${serviceCount} Service${serviceCount > 1 ? 's' : ''} + Matted Coat Fee`;
      } else if (serviceCount > 0) {
        return `Add ${serviceCount} Service${serviceCount > 1 ? 's' : ''}`;
      } else if (hasMattedCoat) {
        return 'Add Matted Coat Fee';
      } else {
        return 'Add Items';
      }
    },

    removeService(serviceId) {
      const index = this.selectedServices.indexOf(serviceId);
      if (index > -1) {
        this.selectedServices.splice(index, 1);
      }
    },

    getServiceById(serviceId) {
      return this.availableServices.find(s => s.id === serviceId);
    },

    getServiceName(serviceId) {
      const service = this.getServiceById(serviceId);
      return service ? service.name : '';
    },

    getServicePrice(service) {
      if (!service || !this.booking) {
        return 0;
      }

      const petSize = this.booking.size || 'MEDIUM';
      const sizeMap = {
        'XS': 'price_xs',
        'SMALL': 'price_small',
        'MEDIUM': 'price_medium',
        'LARGE': 'price_large',
        'XL': 'price_xl',
        'XXL': 'price_xxl'
      };

      const priceColumn = sizeMap[petSize] || 'price_medium';
      const rawPrice = service[priceColumn];
      const parsedPrice = parseFloat(rawPrice);

      return isNaN(parsedPrice) ? 0 : parsedPrice;
    },

    async addSelectedServices() {
      if ((this.selectedServices.length === 0 && !this.mattedCoatSelected) || !this.paymentMethod) return;

      try {
        this.loading = true;

        const token = localStorage.getItem('authToken');

        const requestData = {
          payment_method: this.paymentMethod
        };

        // Add services if any selected
        if (this.selectedServices.length > 0) {
          requestData.service_ids = this.selectedServices;
        }

        // Add matted coat fee if selected
        if (this.mattedCoatSelected) {
          requestData.add_matted_coat_fee = true;
          requestData.matted_coat_fee_amount = this.mattedCoatFee;
        }

        console.log('Sending request data:', requestData);

        const response = await axios.patch(
          `http://localhost:3000/api/owner/walk-in/bookings/${this.booking.id}/add-services`,
          requestData,
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );

        if (response.data.success) {
          const addedCount = this.selectedServices.length + (this.mattedCoatSelected ? 1 : 0);

          this.$emit('services-added', {
            booking_id: this.booking.id,
            added_services: this.selectedServices,
            matted_coat_added: this.mattedCoatSelected,
            matted_coat_amount: this.mattedCoatSelected ? this.mattedCoatFee : 0,
            new_total: this.newTotal,
            payment_method: this.paymentMethod
          });

          // Swal.fire({
          //   icon: 'success',
          //   title: 'Success!',
          //   text: `${addedCount} item${addedCount > 1 ? 's' : ''} added successfully`,
          //   timer: 2000,
          //   showConfirmButton: false
          // });

          this.closeModal();
        }
      } catch (error) {
        console.error('Error adding services:', error);

        let errorMessage = 'Failed to add services';
        if (error.response?.data?.message) {
          errorMessage = error.response.data.message;
        }

        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: errorMessage
        });
      } finally {
        this.loading = false;
      }
    },

    closeModal() {
      this.selectedServices = [];
      this.mattedCoatSelected = false;
      this.paymentMethod = '';
      this.$emit('close');
    }

  }
};
</script>
  
  
<style scoped>
@import "@/assets/css/owner/components/walk-in-add-on-services.css";
</style>