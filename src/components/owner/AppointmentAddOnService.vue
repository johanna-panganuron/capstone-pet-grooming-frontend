// src\components\owner\AddServiceModalAppointment.vue
<template>
  <div v-if="showModal" class="modal-overlay" @click="closeModal">
    <div class="modal-content" @click.stop>
      <div class="modal-header">
        <h3>Add Additional Services</h3>
        <button @click="closeModal" class="close-btn">&times;</button>
      </div>

      <div class="modal-body">
        <!-- Current Appointment Info -->
        <div class="appointment-info">
          <p><strong>Customer:</strong> {{ appointment?.owner?.name || appointment?.owner_name }}</p>
          <p><strong>Pet:</strong> {{ appointment?.pet?.name }} ({{ appointment?.pet?.size || 'Medium' }})</p>

          <!-- Display current services (can be multiple) -->
          <div class="current-services">
            <strong>Current Services:</strong>
            <div v-if="getCurrentServices().length > 1" class="services-list">
              <div v-for="(service, index) in getCurrentServices()" :key="index" class="service-item">
                <span class="service-name">{{ service.name }}</span>
                <span class="service-price">₱{{ service.price }}</span>
              </div>
            </div>
            <div v-else class="single-service">
              {{ appointment?.service_name }}
            </div>
          </div>

          <p><strong>Current Total:</strong> ₱{{ appointment?.total_amount }}</p>
          <p><strong>Payment Status: </strong>
            <span :class="getPaymentStatusClass(appointment?.payment_status)">
              {{ formatPaymentStatus(appointment?.payment_status) }}
            </span>
          </p>
        </div>
<!-- Matted Coat Fee Section -->
<div class="matted-coat-section">
  <div class="matted-coat-checkbox">
    <input 
      type="checkbox" 
      id="matted-coat-fee" 
      v-model="hasMattedCoatFee"
      @change="updateMattedCoatFee"
      :disabled="isMattedCoatAlreadyAdded"
      class="checkbox-input"
      :class="{ 'disabled-checkbox': isMattedCoatAlreadyAdded }"
    >
    <label for="matted-coat-fee" class="checkbox-label" :class="{ 'disabled-label': isMattedCoatAlreadyAdded }">
      Add Matted Coat Fee (₱80) - for Grooming Package
      <span v-if="isMattedCoatAlreadyAdded" class="already-added-text">(Already Added)</span>
    </label>
  </div>
  <p v-if="mattedCoatFee > 0" class="matted-fee-display">
    <strong>Matted Coat Fee:</strong> ₱{{ mattedCoatFee.toFixed(2) }}
  </p>
</div>
        <div class="divider"></div>

        <!-- Service Selection -->
        <div class="service-selection">
          <h4>Select Additional Services:</h4>

          <!-- Selected Services Summary -->
          <div v-if="selectedServices.length > 0" class="selected-summary">
            <div class="selected-header">
              <span>Selected Services ({{ selectedServices.length }})</span>
              <button @click="clearAllSelections" class="clear-all-btn">Clear All</button>
            </div>
            <div class="selected-services-list">
              <div v-for="service in selectedServices" :key="service.id" class="selected-service-item">
                <span class="service-name">{{ service.name }}</span>
                <span class="service-price">₱{{ getServicePrice(service) }}</span>
                <button @click="removeServiceFromSelection(service.id)" class="remove-btn">&times;</button>
              </div>
            </div>
          </div>

          <div v-if="loadingServices" class="loading-services">
            <p>Loading services...</p>
          </div>
          <div v-else-if="availableServices.length === 0" class="no-services">
            <p>No additional services available</p>
          </div>
          <div v-else class="services-grid">
            <div v-for="service in availableServices" :key="service.id" @click="toggleService(service)"
  :class="[
    'service-card', 
    { 
      'selected': isServiceSelected(service.id),
      'disabled': isServiceAlreadyAdded(service.id)
    }
  ]">
              
              <!-- Modified layout: Image and basic info side by side -->
              <div class="service-header">
                <div class="service-image">
                  <img :src="getImageUrl(service)" :alt="service.name" @error="handleImageError($event, service)"
                    @load="handleImageLoad(service)">
                </div>
                <div class="service-basic-info">
                  <h5>{{ service.name }}</h5>
                  <p class="service-category">{{ service.category }}</p>
                </div>
              </div>
              
              <!-- Price and description below -->
              <div class="service-footer">
                <div class="service-price">
                  <span class="price">₱{{ getServicePrice(service) }}</span>
                </div>
                <p class="service-description">{{ service.description }}</p>
              </div>
              
              <div class="selection-indicator" v-if="isServiceSelected(service.id)">
                <i class="fas fa-check-circle"></i>
              </div>
            </div>
          </div>
        </div>

        <!-- Payment Method Selection -->
        <div v-if="canProceed" class="payment-selection">
  <h4>Payment Method:</h4>
  <div class="payment-methods">
    <div @click="selectPaymentMethod('cash')"
      :class="['payment-card', { 'selected': selectedPaymentMethod === 'cash' }]">
      <div class="payment-icon">
        <i class="fas fa-money-bill-wave"></i>
      </div>
      <div class="payment-details">
        <h5>Cash Payment</h5>
        <p>Pay in person before service</p>
      </div>
      <div class="selection-indicator" v-if="selectedPaymentMethod === 'cash'">
        <i class="fas fa-check-circle"></i>
      </div>
    </div>

    <div @click="selectPaymentMethod('gcash')"
      :class="['payment-card', { 'selected': selectedPaymentMethod === 'gcash' }]">
      <div class="payment-icon gcash">
        <img src="/gcash.png" alt="GCash" class="payment-icon-img">
      </div>
      <div class="payment-details">
        <h5>GCash Payment</h5>
        <p>Pay online via GCash</p>
      </div>
      <div class="selection-indicator" v-if="selectedPaymentMethod === 'gcash'">
        <i class="fas fa-check-circle"></i>
      </div>
    </div>
  </div> </div>

        <!-- Price Summary -->
        <div v-if="canProceed" class="price-summary">
  <div class="summary-row">
    <span>Current Total:</span>
    <span>₱{{ appointment?.total_amount }}</span>
  </div>
  
  <!-- Additional Services Section (only show if services selected) -->
  <div v-if="selectedServices.length > 0" class="additional-services-section">
    <div class="additional-services-header">
      <span>Additional Services ({{ selectedServices.length }}):</span>
    </div>
    <div v-for="service in selectedServices" :key="service.id" class="summary-row service-row">
      <span>{{ service.name }}</span>
      <span>₱{{ getServicePrice(service) }}</span>
    </div>
    <div class="summary-row subtotal-row">
      <span>Additional Services Subtotal:</span>
      <span>₱{{ calculateAdditionalTotal() }}</span>
    </div>
  </div>
  
  <!-- Matted Coat Fee Section (show if selected) -->
  <div v-if="mattedCoatFee > 0" class="summary-row">
    <span>Matted Coat Fee:</span>
    <span>₱{{ mattedCoatFee.toFixed(2) }}</span>
  </div>
  
  <div class="summary-row total-row">
    <span><strong>New Total:</strong></span>
    <span><strong>₱{{ calculateNewTotal() }}</strong></span>
  </div> </div> </div>

  <div class="modal-actions">
  <button @click="closeModal" class="btn-secondary">Cancel</button>
  <button @click="confirmAddServices" class="btn-primary"
    :disabled="!canProceed || !selectedPaymentMethod || loading">
    {{ loading ? 'Processing...' : `Add ${paymentDescription} (₱${calculateTotalAddition()})` }}
  </button>
</div>
    </div>
  </div>
</template>

<script>
import axios from 'axios';
import Swal from 'sweetalert2';

export default {
  name: 'AddServiceModal',
  props: {
    showModal: {
      type: Boolean,
      default: false
    },
    appointment: {
      type: Object,
      default: null
    },
    availableServices: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      selectedServices: [],
      selectedPaymentMethod: 'cash',
      loading: false,
      loadingServices: false,
      imageErrors: new Set(),
      showDebugInfo: false,
      hasMattedCoatFee: false,
      mattedCoatFee: 0
    };
  },
 // 1. UPDATE COMPUTED PROPERTY
computed: {
  debugData() {
    return {
      appointmentId: this.appointment?.id,
      petId: this.appointment?.pet?.id || this.appointment?.pet_id,
      petSize: this.appointment?.pet?.size,
      selectedServiceIds: this.selectedServices.map(s => s.id),
      selectedPaymentMethod: this.selectedPaymentMethod,
      currentPaymentStatus: this.appointment?.payment_status,
      availableServicesCount: this.availableServices?.length || 0
    };
  },
  // ADD THIS: Check if user can proceed (either has services OR matted fee)
  canProceed() {
    return this.selectedServices.length > 0 || this.mattedCoatFee > 0;
  },
  // ADD THIS: Calculate what user is paying for
  paymentDescription() {
    const items = [];
    
    if (this.selectedServices.length > 0) {
      items.push(`${this.selectedServices.length} Service${this.selectedServices.length > 1 ? 's' : ''}`);
    }
    
    if (this.mattedCoatFee > 0) {
      items.push('Matted Coat Fee');
    }
    
    return items.join(' + ');
  },
  isMattedCoatAlreadyAdded() {
    // Check if appointment already has matted coat fee
    return this.appointment?.matted_coat_fee > 0 || 
           this.appointment?.has_matted_coat_fee === true ||
           // Check in additional services if stored there
           (this.appointment?.additional_services && 
            this.appointment.additional_services.some(service => 
              service.name?.toLowerCase().includes('matted coat') ||
              service.service_name?.toLowerCase().includes('matted coat')
            ));
  }
},

  watch: {
    showModal(newVal) {
      if (!newVal) {
        this.resetModal();
      } else {
        this.ensureServicesLoaded();
      }
    },
    appointment: {
      handler(newAppointment) {
        if (newAppointment) {
          console.log('Appointment data updated:', newAppointment);
        }
      },
      deep: true
    }
  },
  methods: {
    getCurrentServices() {
      if (!this.appointment) return [];

      const services = [];

      if (this.appointment.service_name) {
        services.push({
          name: this.appointment.service_name,
          price: this.appointment.base_price || 0,
          type: 'primary',
          category: this.appointment.service_category || 'Primary'
        });
      }

      if (this.appointment.additional_services && Array.isArray(this.appointment.additional_services)) {
        this.appointment.additional_services.forEach(service => {
          services.push({
            name: service.name || service.service_name,
            price: service.price || 0,
            type: 'additional',
            category: service.category || 'Additional',
            added_at: service.added_at || service.created_at
          });
        });
      }

      return services;
    },
    updateMattedCoatFee() {
  this.mattedCoatFee = this.hasMattedCoatFee ? 80 : 0;
},
   // Add this method to check if service is already added
isServiceAlreadyAdded(serviceId) {
  // Check if it's the main/primary service
  if (this.appointment?.service_id === serviceId) return true;
  
  // Check additional services
  if (!this.appointment?.additional_services) return false;
  
  return this.appointment.additional_services.some(service => 
    service.service_id === serviceId || service.id === serviceId
  );
},

    async ensureServicesLoaded() {
      if (this.availableServices.length === 0) {
        console.log('No services provided, attempting to fetch...');
        await this.fetchAvailableServices();
      }
    },

    async fetchAvailableServices() {
      this.loadingServices = true;
      try {
        const token = localStorage.getItem('authToken');
        const response = await axios.get(
          'http://localhost:3000/api/owner/appointments/services',
          {
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          }
        );

        if (response.data.success) {
          this.$emit('services-loaded', response.data.data);
          console.log('Services fetched:', response.data.data);
        }
      } catch (error) {
        console.error('Error fetching services:', error);
        Swal.fire({
          icon: 'error',
          title: 'Error Loading Services',
          text: 'Failed to load available services. Please try again.'
        });
      } finally {
        this.loadingServices = false;
      }
    },

    toggleService(service) {
  // Don't allow selection if service is already added
  if (this.isServiceAlreadyAdded(service.id)) {
    return;
  }

  if (this.isServiceSelected(service.id)) {
    this.removeServiceFromSelection(service.id);
  } else {
    this.addService(service);
  }
},
addService(service) {
  // Don't allow adding if service is already added to appointment
  if (this.isServiceAlreadyAdded(service.id)) {
    return;
  }

  if (!this.isServiceSelected(service.id)) {
    this.selectedServices.push(service);
    console.log('Added service:', service.name);
    console.log('Total selected services:', this.selectedServices.length);
  }
},

    removeServiceFromSelection(serviceId) {
      this.selectedServices = this.selectedServices.filter(s => s.id !== serviceId);
      console.log('Removed service from selection, remaining:', this.selectedServices.length);
    },

    async removeServiceFromAppointment(serviceId, appointmentId) {
      if (!appointmentId) {
        console.error('Missing appointment ID for service removal');
        Swal.fire({
          icon: 'error',
          title: 'Invalid Request',
          text: 'Appointment ID is required to remove service.'
        });
        return;
      }

      if (!serviceId) {
        console.error('Missing service ID for service removal');
        Swal.fire({
          icon: 'error',
          title: 'Invalid Request',
          text: 'Service ID is required to remove service.'
        });
        return;
      }

      try {
        const token = localStorage.getItem('authToken');

        if (!token) {
          throw new Error('Authentication token not found');
        }

        console.log('Removing service from appointment:', {
          serviceId,
          appointmentId,
          url: `http://localhost:3000/api/owner/appointments/${appointmentId}/services/${serviceId}`
        });

        const response = await axios.delete(
          `http://localhost:3000/api/owner/appointments/${appointmentId}/services/${serviceId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          }
        );

        if (response.data.success) {
          console.log('Service removed successfully:', response.data);
          this.$emit('service-removed', {
            success: true,
            removedService: response.data.removedService,
            appointment: response.data.data,
            summary: response.data.summary
          });

          Swal.fire({
            icon: 'success',
            title: 'Service Removed',
            text: 'Service has been successfully removed from the appointment.',
            timer: 3000
          });
        }
      } catch (error) {
        console.error('Error removing service from appointment:', error);
        
        let errorMessage = 'An error occurred while removing the service.';
        
        if (error.response) {
          errorMessage = error.response.data?.message || `Server error: ${error.response.status}`;
          console.error('Server error response:', error.response.data);
        } else if (error.request) {
          errorMessage = 'No response from server. Please check your connection.';
        } else {
          errorMessage = error.message;
        }

        Swal.fire({
          icon: 'error',
          title: 'Failed to Remove Service',
          text: errorMessage
        });
      }
    },

    isServiceSelected(serviceId) {
      return this.selectedServices.some(s => s.id === serviceId);
    },

    clearAllSelections() {
      this.selectedServices = [];
      console.log('Cleared all service selections');
    },

    selectPaymentMethod(method) {
      this.selectedPaymentMethod = method;
      console.log('Selected payment method:', method);
    },

    getPaymentMethodDisplay() {
      const methods = {
        'cash': 'Cash Payment',
        'gcash': 'GCash Payment'
      };
      return methods[this.selectedPaymentMethod] || this.selectedPaymentMethod;
    },

    calculateCurrentServicesTotal() {
      const currentServices = this.getCurrentServices();
      const total = currentServices.reduce((sum, service) => {
        return sum + parseFloat(service.price || 0);
      }, 0);

      const mattedCoatFee = parseFloat(this.appointment?.matted_coat_fee || 0);
      return (total + mattedCoatFee).toFixed(2);
    },

    formatPaymentStatus(status) {
      const statusMap = {
        'pending': 'Pending Payment',
        'paid': 'Paid',
        'failed': 'Failed',
        'refunded': 'Refunded'
      };
      return statusMap[status] || status;
    },

    getPaymentStatusClass(status) {
      return {
        'status-pending': status === 'pending',
        'status-paid': status === 'paid',
        'status-failed': status === 'failed',
        'status-refunded': status === 'refunded'
      };
    },

    getServicePrice(service) {
      if (!service) {
        console.warn('No service provided to getServicePrice');
        return '0.00';
      }

      const petSize = this.appointment?.pet?.size ||
        this.appointment?.pet_size ||
        'medium';

      const normalizedSize = petSize.toLowerCase();
      const priceField = `price_${normalizedSize}`;

      let price = parseFloat(service[priceField] || 0);

      if (price === 0) {
        price = parseFloat(service.price_medium || service.price || 0);
      }

      return price.toFixed(2);
    },

    calculateAdditionalTotal() {
      const total = this.selectedServices.reduce((sum, service) => {
        return sum + parseFloat(this.getServicePrice(service));
      }, 0);

      return total.toFixed(2);
    },

    calculateNewTotal() {
  const currentTotal = parseFloat(this.appointment?.total_amount || 0);
  const additionalTotal = parseFloat(this.calculateAdditionalTotal());
  const newTotal = currentTotal + additionalTotal + this.mattedCoatFee;
  return newTotal.toFixed(2);
},

    getImageUrl(service) {
      if (!service.image_url || this.imageErrors.has(service.id)) {
        return 'https://placehold.co/80x80/f3f4f6/9B9BA0?text=No+Image';
      }

      const baseUrl = 'http://localhost:3000';
      const imageUrl = service.image_url.startsWith('/')
        ? `${baseUrl}${service.image_url}`
        : service.image_url;

      return imageUrl;
    },

    handleImageError(event, service) {
      console.warn(`Image failed to load for service ${service.name} from URL:`, event.target.src);
      this.imageErrors.add(service.id);
      event.target.src = 'https://placehold.co/80x80/f3f4f6/9B9BA0?text=No+Image';
    },

    handleImageLoad(service) {
      console.log(`Image loaded successfully for service ${service.name}`);
    },

    async confirmAddServices() {
    console.log('Confirming add services/fees...');

    if (!this.canProceed || !this.selectedPaymentMethod) {
      Swal.fire({
        icon: 'warning',
        title: 'Missing Information',
        text: 'Please select at least one service or matted coat fee, and choose a payment method.'
      });
      return;
    }

    if (!this.appointment?.id) {
      console.error('Missing appointment ID');
      Swal.fire({
        icon: 'error',
        title: 'Invalid Appointment',
        text: 'Appointment data is missing. Please refresh and try again.'
      });
      return;
    }

    this.loading = true;

    try {
      const token = localStorage.getItem('authToken');

      if (!token) {
        throw new Error('Authentication token not found');
      }

      const preservePaymentStatus = this.appointment.payment_status === 'paid';

      const requestData = {
        services: this.selectedServices.map(service => ({
          service_id: service.id,
          service_name: service.name
        })),
        payment_method: this.selectedPaymentMethod,
        preserve_payment_status: preservePaymentStatus,
        matted_coat_fee: this.mattedCoatFee
      };

      console.log('Sending request:', {
        url: `http://localhost:3000/api/owner/appointments/${this.appointment.id}/add-services`,
        data: requestData,
        servicesCount: this.selectedServices.length,
        mattedFee: this.mattedCoatFee
      });

      const response = await axios.post(
        `http://localhost:3000/api/owner/appointments/${this.appointment.id}/add-services`,
        requestData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          timeout: 15000
        }
      );

      if (response.data.success) {
        let successMessage = '';
        const totalAddition = this.calculateTotalAddition();

        if (this.selectedServices.length > 0 && this.mattedCoatFee > 0) {
          successMessage = `Services and matted coat fee added successfully! Additional cost: ₱${totalAddition}`;
        } else if (this.selectedServices.length > 0) {
          successMessage = `${this.selectedServices.length} service(s) added successfully! Additional cost: ₱${totalAddition}`;
        } else if (this.mattedCoatFee > 0) {
          successMessage = `Matted coat fee added successfully! Additional cost: ₱${totalAddition}`;
        }

        await Swal.fire({
          icon: 'success',
          title: 'Success!',
          text: successMessage,
          timer: 4000,
          showConfirmButton: true
        });

        // Emit the success event
        this.$emit('services-added', {
          success: true,
          updatedAppointment: response.data.data,
          addedServices: response.data.addedServices || [],
          paymentMethod: this.selectedPaymentMethod,
          summary: response.data.summary || {
            new_total: this.calculateNewTotal(),
            additional_cost: totalAddition
          },
          message: response.data.message,
          appointmentId: this.appointment.id
        });

        this.closeModal();
      } else {
        throw new Error(response.data.message || 'Failed to add services/fees');
      }
    } catch (error) {
      console.error('Error adding services/fees:', error);

      let errorMessage = 'An error occurred while processing your request.';
      
      if (error.response) {
        errorMessage = error.response.data?.message || `Server error: ${error.response.status}`;
      } else if (error.request) {
        errorMessage = 'No response from server. Please check your connection.';
      } else {
        errorMessage = error.message;
      }

      await Swal.fire({
        icon: 'error',
        title: 'Failed to Process',
        text: errorMessage,
        footer: 'Please try again or contact support if the problem persists.'
      });
    } finally {
      this.loading = false;
    }
  }
,

    calculateTotalAddition() {
    const additionalTotal = parseFloat(this.calculateAdditionalTotal());
    return (additionalTotal + this.mattedCoatFee).toFixed(2);
  },
    resetModal() {
      this.selectedServices = [];
      this.selectedPaymentMethod = 'cash';
      this.loading = false;
      this.loadingServices = false;
      this.hasMattedCoatFee = false;
  this.mattedCoatFee = 0;
      this.imageErrors.clear();
    },

    closeModal() {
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
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  border-radius: 16px;
  max-width: 800px;
  width: 95%;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.5rem;
  border-bottom: 1px solid #e5e7eb;
  background: var(--primary);
  color: white;
  border-radius: 16px 16px 0 0;
  position: sticky;
  top: 0;
  z-index: 10;
}

.modal-header h3 {
  margin: 0;
  font-size: 1.3rem;
  font-weight: 600;
}

.close-btn {
  background: none;
  border: none;
  font-size: 1.8rem;
  cursor: pointer;
  color: white;
  padding: 0;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: background-color 0.3s;
}

.close-btn:hover {
  background: rgba(255, 255, 255, 0.2);
}

.modal-body {
  padding: 2rem;
}

.appointment-info {
  background: #f8fafc;
  padding: 1.5rem;
  border-radius: 12px;
  border-left: 4px solid var(--primary);
}

.appointment-info p {
  margin: 0.5rem 0;
  color: #374151;
}

.current-services {
  margin: 0.5rem 0;
  color: #374151;
}

.services-list {
  margin-top: 0.5rem;
}

.service-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.5rem;
  background: rgba(255, 255, 255, 0.7);
  border-radius: 6px;
  margin-bottom: 0.25rem;
}

.service-name {
  font-weight: 500;
}

.service-price {
  color: var(--primary);
  font-weight: 600;
}

.single-service {
  display: inline;
  margin-left: 0.5rem;
}

.divider {
  height: 1px;
  background: #e5e7eb;
  margin: 2rem 0;
}

.service-selection h4,
.payment-selection h4 {
  color: var(--primary);
  margin-bottom: 1rem;
  font-size: 1.2rem;
}

.selected-summary {
  background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%);
  border: 2px solid #0ea5e9;
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 2rem;
}

.selected-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
  font-weight: 600;
  color: #0369a1;
}

.clear-all-btn {
  background: #ef4444;
  color: white;
  border: none;
  border-radius: 6px;
  padding: 0.5rem 1rem;
  font-size: 0.875rem;
  cursor: pointer;
  transition: background-color 0.3s;
}

.clear-all-btn:hover {
  background: #dc2626;
}

.selected-services-list {
  display: grid;
  gap: 0.5rem;
}

.selected-service-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: rgba(255, 255, 255, 0.8);
  border-radius: 8px;
  padding: 0.75rem;
  border: 1px solid #bae6fd;
}

.remove-btn {
  background: #ef4444;
  color: white;
  border: none;
  border-radius: 50%;
  width: 24px;
  height: 24px;
  font-size: 1rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.3s;
}

.remove-btn:hover {
  background: #dc2626;
}

.no-services {
  text-align: center;
  padding: 2rem;
  color: #6b7280;
}

.services-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1rem;
  margin-bottom: 2rem;
}

.service-card {
  border: 2px solid #e5e7eb;
  border-radius: 12px;
  padding: 1.5rem;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  background: white;
}

.service-card:hover {
  border-color: var(--primary);
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(102, 126, 234, 0.15);
}

.service-card.selected {
  border-color: var(--primary);
  background: linear-gradient(135deg, #f8faff 0%, #f1f5ff 100%);
  box-shadow: 0 8px 20px rgba(102, 126, 234, 0.2);
}

/* New layout styles for service header */
.service-header {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  margin-bottom: 1rem;
}

.service-image {
  width: 80px;
  height: 80px;
  border-radius: 10px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.service-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.service-basic-info {
  flex: 1;
  min-width: 0; /* Allows text to wrap properly */
}

.service-basic-info h5 {
  margin: 0 0 0.5rem 0;
  color: var(--primary);
  font-size: 1.1rem;
  font-weight: 600;
  line-height: 1.3;
}

.service-category {
  color: #6b7280;
  font-size: 0.875rem;
  margin: 0;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

/* Service footer styles */
.service-footer {
  margin-top: 1rem;
}

.service-price {
  display: flex;
  justify-content: flex-start;
  align-items: center;
  margin-bottom: 0.75rem;
}

.price {
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--primary);
}

.service-description {
  color: #6b7280;
  font-size: 0.875rem;
  line-height: 1.4;
  margin: 0;
}

.selection-indicator {
  position: absolute;
  top: 1rem;
  right: 1rem;
  color: var(--primary);
  font-size: 1.5rem;
}

.payment-selection {
  margin-top: 2rem;
}

.payment-methods {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1rem;
  margin-bottom: 2rem;
}

.payment-card {
  border: 2px solid #e5e7eb;
  border-radius: 12px;
  padding: 1.5rem;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  background: white;
  display: flex;
  align-items: center;
  gap: 1rem;
}

.payment-card:hover {
  border-color: #10b981;
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(16, 185, 129, 0.15);
}

.payment-card.selected {
  border-color: #10b981;
  background: linear-gradient(135deg, #f0fdf9 0%, #ecfdf5 100%);
  box-shadow: 0 8px 20px rgba(16, 185, 129, 0.2);
}

.payment-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: #f3f4f6;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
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

.payment-details h5 {
  margin: 0 0 0.25rem 0;
  color: #111827;
  font-weight: 600;
}

.payment-details p {
  margin: 0;
  color: #6b7280;
  font-size: 0.875rem;
}

.price-summary {
  background: #f8fafc;
  border-radius: 12px;
  padding: 1.5rem;
  margin-top: 2rem;
  border: 2px solid #e5e7eb;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.75rem;
  color: #374151;
}

.summary-row:last-child {
  margin-bottom: 0;
}

.additional-services-section {
  margin: 1rem 0;
  padding: 1rem 0;
  border-top: 1px solid #e5e7eb;
  border-bottom: 1px solid #e5e7eb;
}

.additional-services-header {
  font-weight: 600;
  color: #374151;
  margin-bottom: 0.75rem;
}

.service-row {
  margin-left: 1rem;
  color: #6b7280;
  font-size: 0.9rem;
}

.subtotal-row {
  font-weight: 600;
  color: #374151;
  margin-top: 0.5rem;
}

.total-row {
  padding-top: 0.75rem;
  border-top: 2px solid #e5e7eb;
  color: var(--primary);
  font-size: 1.1rem;
}

.modal-actions {
  display: flex;
  gap: 1rem;
  padding: 2rem;
  border-top: 1px solid #e5e7eb;
  background: #f9fafb;
  border-radius: 0 0 16px 16px;
  justify-content: flex-end;
}

.btn-secondary {
  padding: 0.875rem 1.5rem;
  border: 1px solid #e5e7eb;
  background: white;
  color: #374151;
  border-radius: 10px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.3s;
  font-size: 0.9rem;
}

.btn-secondary:hover {
  background: #f3f4f6;
  border-color: #d1d5db;
}

.btn-primary {
  padding: 0.875rem 1.5rem;
  border: none;
  background: var(--primary);
  color: white;
  border-radius: 10px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.3s;
  font-size: 0.9rem;
}

.btn-primary:hover:not(:disabled) {
  transform: translateY(-1px);
}

.btn-primary:disabled {
  background: #d1d5db;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.success-details {
  text-align: left;
  margin: 1rem 0;
}

.success-details p {
  margin: 0.5rem 0;
  color: #374151;
}

.status-pending {
  color: #f59e0b;
  font-weight: 600;
}

.status-paid {
  color: #10b981;
  font-weight: 600;
}

.status-failed {
  color: #ef4444;
  font-weight: 600;
}

.status-refunded {
  color: #6b7280;
  font-weight: 600;
}

.loading-services {
  text-align: center;
  padding: 2rem;
  color: #6b7280;
}

/* // Add CSS styles for disabled services */
.service-card.disabled {
  opacity: 0.6;
  cursor: not-allowed;
  background: #f9fafb;
  border-color: #e5e7eb;
}

.service-card.disabled:hover {
  transform: none;
  box-shadow: none;
  border-color: #e5e7eb;
}

.service-card.disabled .service-basic-info h5 {
  color: #9ca3af;
}

.service-card.disabled .price {
  color: #9ca3af;
}

.service-card.disabled::after {
  content: 'Already Added';
  position: absolute;
  top: 1rem;
  right: 1rem;
  background: #6b7280;
  color: white;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 500;
}
.matted-coat-section {
  margin: 1rem 0;
  padding: 1rem;
  background: rgba(249, 250, 251, 0.5);
  border-radius: 8px;
  border-left: 3px solid #f59e0b;
}

.matted-coat-checkbox {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 0.5rem;
}

.checkbox-input {
  width: 18px;
  height: 18px;
  accent-color: var(--primary);
  cursor: pointer;
}

.checkbox-label {
  color: #374151;
  font-weight: 500;
  cursor: pointer;
  user-select: none;
}
.disabled-checkbox {
  opacity: 0.5;
  cursor: not-allowed;
}

.disabled-label {
  opacity: 0.6;
  cursor: not-allowed;
  color: #9ca3af;
}

.already-added-text {
  color: #6b7280;
  font-size: 0.8rem;
  font-style: italic;
  margin-left: 0.5rem;
}
.matted-fee-display {
  margin: 0.5rem 0 0 0;
  color: #f59e0b;
  font-weight: 500;
}
@media (max-width: 768px) {
  .modal-content {
    width: 98%;
    margin: 1rem;
    max-height: 95vh;
  }

  .modal-header,
  .modal-body,
  .modal-actions {
    padding: 1.5rem;
  }

  .services-grid,
  .payment-methods {
    grid-template-columns: 1fr;
  }

  .service-card,
  .payment-card {
    padding: 1rem;
  }

  .selected-summary {
    padding: 1rem;
  }

  .selected-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }

  .clear-all-btn {
    align-self: stretch;
  }

  .modal-actions {
    flex-direction: column;
  }

  .btn-secondary,
  .btn-primary {
    width: 100%;
    justify-content: center;
  }

  .service-item,
  .selected-service-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }

  .remove-btn {
    align-self: flex-end;
  }

  /* Mobile adjustments for new layout */
  .service-header {
    gap: 0.75rem;
  }

  .service-image {
    width: 60px;
    height: 60px;
  }

  .service-basic-info h5 {
    font-size: 1rem;
  }
}

@media (max-width: 480px) {
  .services-grid {
    grid-template-columns: 1fr;
  }

  .service-card {
    padding: 1rem;
  }

  .service-header {
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: 0.75rem;
  }

  .service-image {
    width: 60px;
    height: 60px;
  }

  .service-basic-info {
    width: 100%;
  }

  .price {
    font-size: 1.1rem;
  }
}
</style>