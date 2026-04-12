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
            <input type="checkbox" id="matted-coat-fee" v-model="hasMattedCoatFee" @change="updateMattedCoatFee"
              :disabled="isMattedCoatAlreadyAdded" class="checkbox-input"
              :class="{ 'disabled-checkbox': isMattedCoatAlreadyAdded }">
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
            <div v-for="service in availableServices" :key="service.id" @click="toggleService(service)" :class="[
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
          </div>
        </div>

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
          </div>
        </div>
      </div>

      <div class="modal-actions">
        <button @click="closeModal" class="btn-secondary"><i class="fas fa-times"></i> Cancel</button>
          <button @click="confirmAddServices" class="btn-primary"
            :disabled="!canProceed || !selectedPaymentMethod || loading"> <i class="fas fa-plus"></i>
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
@import "@/assets/css/owner/components/appointment-service-add-on.css";
</style>