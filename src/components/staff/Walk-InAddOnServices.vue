<!-- src/components/staff/Walk-InAddOnServices.vue -->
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
              <div 
                v-for="service in availableAddOnServices" 
                :key="service.id"
                class="service-card"
                :class="{ selected: selectedServices.includes(service.id) }"
                @click="toggleService(service)"
              >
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
                    <input 
                      type="checkbox" 
                      :id="`service-${service.id}`"
                      :checked="selectedServices.includes(service.id)"
                      @click.stop="toggleService(service)"
                    />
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
              <div 
                class="service-card matted-coat-card"
                :class="{ 
                  selected: mattedCoatSelected, 
                  disabled: booking?.matted_coat_fee > 0 
                }"
                @click="toggleMattedCoatFee"
              >
                <div class="service-header">
                  <div class="service-info">
                    <h5>Matted Coat Fee</h5>
                    <p class="service-description">Additional charge for heavily matted coats requiring extra grooming time</p>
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
                    <input 
                      type="checkbox" 
                      id="matted-coat-fee"
                      :checked="mattedCoatSelected"
                      :disabled="booking?.matted_coat_fee > 0"
                      @click.stop="toggleMattedCoatFee"
                    />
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
                  <input 
                    type="radio" 
                    value="Cash" 
                    v-model="paymentMethod"
                    class="payment-radio"
                  />
                  <div class="payment-content">
                    <i class="fas fa-money-bill-wave payment-icon"></i>
                    <span class="payment-label">Cash</span>
                  </div>
                </label>
                
                <label class="payment-option" :class="{ selected: paymentMethod === 'Gcash' }">
                  <input 
                    type="radio" 
                    value="Gcash" 
                    v-model="paymentMethod"
                    class="payment-radio"
                  />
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
          <button 
            @click="addSelectedServices" 
            :disabled="(selectedServices.length === 0 && !mattedCoatSelected) || loading || !paymentMethod"
            class="confirm-btn"
          >
            <i v-if="loading" class="fas fa-spinner fa-spin"></i>
            <i v-else class="fas fa-plus"></i>
            {{ loading ? 'Adding...' : getConfirmButtonText() }}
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
        console.log('STAFF ADD-ON MODAL SHOW CHANGED:', newVal);
        if (newVal) {
          console.log('CALLING fetchAvailableServices...');
          this.fetchAvailableServices();
          this.selectedServices = [];
          this.paymentMethod = this.booking?.payment_method || '';
          this.mattedCoatSelected = false;
        }
      }
    },
    methods: {
      async fetchAvailableServices() {
        try {
          console.log('🔍 Fetching available services (STAFF API)...');
          const token = localStorage.getItem('authToken');
          const response = await axios.get('http://localhost:3000/api/staff/walk-in/services', {
            headers: { Authorization: `Bearer ${token}` }
          });
          
          this.availableServices = response.data.data || [];
          
          console.log('🔍 First Service Object:', JSON.stringify(this.availableServices[0], null, 2));
          console.log('🔍 Service Keys:', Object.keys(this.availableServices[0]));
          
        } catch (error) {
          console.error('❌ Error fetching services:', error);
          this.availableServices = [];
        }
      },
      
      toggleMattedCoatFee() {
        // Don't allow toggle if already applied to booking
        if (this.booking?.matted_coat_fee > 0) {
          return;
        }
        
        this.mattedCoatSelected = !this.mattedCoatSelected;
        
        console.log('🔍 Matted coat fee toggled:', this.mattedCoatSelected);
        
        this.$nextTick(() => {
          console.log('🔍 Addon Total with matted coat:', this.addOnTotal);
          console.log('🔍 New Total with matted coat:', this.newTotal);
        });
      },
      
      removeMattedCoatFee() {
        this.mattedCoatSelected = false;
        console.log('🔍 Matted coat fee removed');
      },
      
      toggleService(service) {
        console.log('🔍 Toggling service:', service.name, 'ID:', service.id);
        
        const index = this.selectedServices.indexOf(service.id);
        if (index > -1) {
          this.selectedServices.splice(index, 1);
          console.log('🔍 Removed service. Selected services:', this.selectedServices);
        } else {
          this.selectedServices.push(service.id);
          console.log('🔍 Added service. Selected services:', this.selectedServices);
        }
        
        this.$nextTick(() => {
          console.log('🔍 Addon Total:', this.addOnTotal);
          console.log('🔍 New Total:', this.newTotal);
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
          
          console.log('🔍 Sending request data to STAFF API:', requestData);
          
          const response = await axios.patch(
            `http://localhost:3000/api/staff/walk-in/bookings/${this.booking.id}/add-services`,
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
  
  .modal-content {
    background: white;
    border-radius: 16px;
    width: 100%;
    max-width: 800px;
    max-height: 90vh;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  }
  
  .modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1.5rem 2rem;
    border-bottom: 1px solid #e5e7eb;
    background: #f8f9fa;
  }
  
  .modal-header h3 {
    margin: 0;
    color: var(--primary);
    font-size: 1.4rem;
    font-weight: 600;
  }
  
  .close-btn {
    background: none;
    border: none;
    font-size: 1.2rem;
    color: #6b7280;
    cursor: pointer;
    padding: 0.5rem;
    border-radius: 8px;
    transition: all 0.2s ease;
  }
  
  .close-btn:hover {
    background: #f3f4f6;
    color: #374151;
  }
  
  .modal-body {
    padding: 2rem;
    overflow-y: auto;
    flex: 1;
  }
  
  .booking-info-section {
    margin-bottom: 2rem;
  }
  
  .booking-info-section h4 {
    margin: 0 0 1rem 0;
    color: #374151;
    font-size: 1.1rem;
    font-weight: 600;
  }
  
  .current-booking-card {
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    padding: 1.5rem;
  }
  
  .booking-header {
    display: flex;
    align-items: center;
    gap: 1rem;
    margin-bottom: 1rem;
  }
  
  .queue-number {
    background: var(--primary);
    color: white;
    padding: 0.5rem 1rem;
    border-radius: 8px;
    font-weight: 700;
    font-size: 0.9rem;
  }
  
  .pet-info {
    color: #374151;
    font-weight: 500;
  }
  
  .current-services h5 {
    margin: 0 0 0.75rem 0;
    color: #4b5563;
    font-size: 0.95rem;
  }
  
  .services-list {
    background: white;
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    padding: 1rem;
  }
  
  .service-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.5rem 0;
  }
  
  .service-item:not(:last-child) {
    border-bottom: 1px solid #f3f4f6;
    margin-bottom: 0.5rem;
    padding-bottom: 0.75rem;
  }
  
  .service-item.current .service-name {
    color: #374151;
    font-weight: 500;
  }
  
  .service-item.current .service-price {
    color: var(--primary);
    font-weight: 600;
  }
  
  .current-total {
    margin-top: 1rem;
    padding-top: 1rem;
    border-top: 2px solid var(--primary);
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-weight: 700;
    color: var(--primary);
    font-size: 1.1rem;
  }
  
  .addon-services-section h4 {
    margin: 0 0 1.5rem 0;
    color: #374151;
    font-size: 1.1rem;
    font-weight: 600;
  }
  
  .services-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 1rem;
    margin-bottom: 1.5rem;
  }
  
  .service-card {
    background: white;
    border: 2px solid #e5e7eb;
    border-radius: 12px;
    padding: 1.25rem;
    cursor: pointer;
    transition: all 0.3s ease;
    position: relative;
  }
  
  .service-card:hover {
    border-color: var(--primary);
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(107, 70, 193, 0.15);
  }
  
  .service-card.selected {
    border-color: var(--primary);
    background: #f8f6ff;
    box-shadow: 0 4px 15px rgba(107, 70, 193, 0.2);
  }
  
  .service-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 1rem;
  }
  
  .service-info h5 {
    margin: 0 0 0.5rem 0;
    color: #374151;
    font-size: 1rem;
    font-weight: 600;
  }
  
  .service-description {
    margin: 0;
    color: #6b7280;
    font-size: 0.85rem;
    line-height: 1.4;
  }
  
  .service-price-badge {
    background: var(--primary);
    color: white;
    padding: 0.5rem 1rem;
    border-radius: 20px;
    font-weight: 700;
    font-size: 0.9rem;
    white-space: nowrap;
  }
  
  .service-card.selected .service-price-badge {
    background: #10b981;
  }
  
  .service-actions {
    display: flex;
    justify-content: center;
  }
  
  .checkbox-container {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
  
  .checkbox-container input[type="checkbox"] {
    width: 1.2rem;
    height: 1.2rem;
    accent-color: var(--primary);
  }
  
  .checkbox-label {
    color: #4b5563;
    font-weight: 500;
    font-size: 0.9rem;
    cursor: pointer;
  }
  
  .service-card.selected .checkbox-label {
    color: var(--primary);
    font-weight: 600;
  }
  
  .summary-section {
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    padding: 1.5rem;
    margin-top: 2rem;
  }
  
  .summary-section h4 {
    margin: 0 0 1rem 0;
    color: #374151;
    font-size: 1.1rem;
    font-weight: 600;
  }
  
  .selected-services-list {
    background: white;
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    padding: 1rem;
    margin-bottom: 1rem;
  }
  
  .selected-service-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.75rem 0;
    position: relative;
  }
  
  .selected-service-item:not(:last-child) {
    border-bottom: 1px solid #f3f4f6;
    margin-bottom: 0.5rem;
    padding-bottom: 1rem;
  }
  
  .selected-service-item .service-name {
    color: #374151;
    font-weight: 500;
    flex: 1;
  }
  
  .selected-service-item .service-price {
    color: #10b981;
    font-weight: 600;
    margin-right: 1rem;
  }
  
  .remove-btn {
    background: #fee2e2;
    color: #dc2626;
    border: none;
    padding: 0.25rem 0.5rem;
    border-radius: 6px;
    cursor: pointer;
    font-size: 0.8rem;
    transition: all 0.2s ease;
  }
  
  .remove-btn:hover {
    background: #fecaca;
  }
  
  .pricing-breakdown {
    background: white;
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    padding: 1rem;
  }
  
  .breakdown-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.5rem 0;
    color: #6b7280;
    font-size: 0.95rem;
  }
  
  .breakdown-total {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.75rem 0;
    margin-top: 0.5rem;
    border-top: 2px solid var(--primary);
    font-weight: 700;
    color: var(--primary);
    font-size: 1.1rem;
  }
  
  .modal-footer {
    display: flex;
    justify-content: flex-end;
    gap: 1rem;
    padding: 1.5rem 2rem;
    border-top: 1px solid #e5e7eb;
    background: #f8f9fa;
  }
  
  .cancel-btn {
    padding: 0.75rem 1.5rem;
    border: 1px solid #d1d5db;
    background: white;
    color: #374151;
    border-radius: 8px;
    cursor: pointer;
    font-weight: 500;
    transition: all 0.2s ease;
  }
  
  .cancel-btn:hover {
    background: #f9fafb;
    border-color: #9ca3af;
  }
  
  .confirm-btn {
    padding: 0.75rem 1.5rem;
    background: var(--primary);
    color: white;
    border: none;
    border-radius: 8px;
    cursor: pointer;
    font-weight: 600;
    transition: all 0.2s ease;
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
  
  .confirm-btn:hover:not(:disabled) {
    background: var(--primary-hover);
    transform: translateY(-1px);
  }
  
  .confirm-btn:disabled {
    background: #9ca3af;
    cursor: not-allowed;
    transform: none;
  }
  
  /* Payment Method Styles */
  .payment-method-section {
    margin-top: 1.5rem;
    padding-top: 1.5rem;
    border-top: 1px solid #e5e7eb;
  }
  
  .payment-method-section h5 {
    margin: 0 0 1rem 0;
    color: #374151;
    font-size: 1rem;
    font-weight: 600;
  }
  
  .payment-options {
    display: flex;
    gap: 1rem;
    margin-bottom: 1rem;
  }
  
  .payment-option {
    flex: 1;
    border: 2px solid #e5e7eb;
    border-radius: 12px;
    padding: 1rem;
    cursor: pointer;
    transition: all 0.3s ease;
    background: white;
  }
  
  .payment-option:hover {
    border-color: var(--primary);
    transform: translateY(-2px);
  }
  
  .payment-option.selected {
    border-color: var(--primary);
    background: #f8f6ff;
    box-shadow: 0 4px 15px rgba(107, 70, 193, 0.2);
  }
  
  .payment-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.5rem;
  }
  
  .payment-icon {
    font-size: 1.5rem;
    color: #6b7280;
  }
  
  .payment-option.selected .payment-icon {
    color: var(--primary);
  }
  
  .payment-label {
    font-weight: 500;
    color: #374151;
  }
  
  .payment-option.selected .payment-label {
    color: var(--primary);
    font-weight: 600;
  }
  
  .payment-radio {
    position: absolute;
    opacity: 0;
  }
  
  .matted-coat-section {
    margin-bottom: 2rem;
  }
  
  .matted-coat-section h4 {
    margin: 0 0 1.5rem 0;
    color: #374151;
    font-size: 1.1rem;
    font-weight: 600;
  }
  
  .matted-coat-card {
    display: grid;
    grid-template-columns: 1fr;
    gap: 1rem;
  }
  
  .service-card.disabled {
    background: #f3f4f6;
    border-color: #d1d5db;
    opacity: 0.6;
    cursor: not-allowed;
  }
  
  .service-card.disabled:hover {
    border-color: #d1d5db;
    transform: none;
    box-shadow: none;
  }
  
  .service-card.disabled .service-price-badge {
    background: #9ca3af;
  }
  
  .service-card.disabled .checkbox-label {
    color: #9ca3af;
    cursor: not-allowed;
  }
  
  .service-card.disabled input[type="checkbox"] {
    cursor: not-allowed;
    opacity: 0.5;
  }
  
  .already-applied-notice {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-top: 0.5rem;
    color: #059669;
    font-size: 0.85rem;
    font-weight: 500;
  }
  
  .already-applied-notice i {
    color: #059669;
  }
  
  .selected-service-item.matted-coat-item {
    background: #fef3c7;
    border: 1px solid #fbbf24;
    border-radius: 8px;
    padding: 0.75rem;
    margin: 0.5rem 0;
  }
  
  .selected-service-item.matted-coat-item .service-name {
    color: #92400e;
    font-weight: 600;
  }
  
  .selected-service-item.matted-coat-item .service-name i {
    margin-right: 0.5rem;
    color: #d97706;
  }
  
  .selected-service-item.matted-coat-item .service-price {
    color: #92400e;
    font-weight: 700;
  }
  
  .selected-service-item.matted-coat-item .remove-btn {
    background: #fed7aa;
    color: #ea580c;
    border: 1px solid #fb923c;
  }
  
  .selected-service-item.matted-coat-item .remove-btn:hover {
    background: #fdba74;
    color: #c2410c;
  }
  
  /* Mobile Responsive */
  @media (max-width: 768px) {
    .modal-content {
      margin: 1rem;
      max-width: calc(100vw - 2rem);
    }
    
    .modal-header, .modal-footer {
      padding: 1rem 1.5rem;
    }
    
    .modal-body {
      padding: 1.5rem;
    }
    
    .services-grid {
      grid-template-columns: 1fr;
    }
    
    .service-header {
      flex-direction: column;
      align-items: flex-start;
      gap: 0.75rem;
    }
    
    .service-price-badge {
      align-self: flex-end;
    }
  }
  
  @media (max-width: 480px) {
    .modal-header h3 {
      font-size: 1.2rem;
    }
    
    .booking-header {
      flex-direction: column;
      align-items: flex-start;
      gap: 0.5rem;
    }
    
    .modal-footer {
      flex-direction: column;
      gap: 0.75rem;
    }
    
    .cancel-btn, .confirm-btn {
      width: 100%;
      justify-content: center;
    }
  }
  </style>