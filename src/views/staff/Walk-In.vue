<template>
  <div class="walk-in-layout">
    <StaffSidebar />

    <div class="content-wrapper">
      <StaffNavbar />

      <div class="main-content">
        <div class="walk-in-header">
          <h1>Walk-In Service</h1>
          <div class="header-controls">
            <div class="queue-info">
              <span class="queue-label">Current Queues:</span>
              <span class="queue-number1">{{ currentQueueNumbers.join(', ') || '0' }}</span>
            </div>
            <div class="search-container">
              <i class="fas fa-search search-icon"></i>
              <input type="text" v-model="searchTerm" @input="filterBookings" placeholder="Search walk-in bookings..."
                class="search-input" />
            </div>
            <div class="filter-add-row">
              <!-- Service Filter -->
              <div class="filter-container">
                <select v-model="selectedServiceFilter" @change="filterBookings" class="filter-select">
                  <option value="">All Services</option>
                  <option v-for="service in availableServices" :key="service.id" :value="service.id">
                    {{ service.name }}
                  </option>
                </select>
              </div>

              <!-- Status Filter -->
              <div class="filter-container">
                <select v-model="selectedStatusFilter" @change="filterBookings" class="filter-select">
                  <option value="">All Status</option>
                  <option value="pending">Waiting</option>
                  <option value="in_progress">In Session</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              <button @click="showAddModal = true" class="add-walkin-btn">
                <i class="fas fa-plus-circle"></i>
                <span class="btn-text">Add Walk-In Customer</span>
              </button>
            </div>
          </div>
        </div>

        <!-- Dashboard Stats - Show on all tabs -->
        <div class="dashboard-stats-container">
          <div class="stats-grid">
            <!-- In Session Card -->
            <div class="stat-card in-session">
              <div class="stat-header">
                <div class="stat-icon">
                  <i class="fas fa-clock"></i>
                </div>
              </div>
              <div class="stat-content">
                <h3 class="stat-number">{{ getInSessionCount() }}</h3>
                <p class="stat-label">In Session</p>
                <p class="stat-subtitle">{{ getPendingCount() }} waiting in queue</p>
              </div>
            </div>

            <!-- Cancelled Walk-Ins Card -->
            <div class="stat-card cancel-walkins">
              <div class="stat-header">
                <div class="stat-icon">
                  <i class="fa-solid fa-circle-xmark"></i>
                </div>
              </div>
              <div class="stat-content">
                <h3 class="stat-number">{{ getCancelledCount() }}</h3>
                <p class="stat-label">Today's Cancellations</p>
                <p class="stat-subtitle">Number of cancellations today</p>
              </div>
            </div>

            <!-- Completed Today Card -->
            <div class="stat-card completed">
              <div class="stat-header">
                <div class="stat-icon">
                  <i class="fas fa-check-circle"></i>
                </div>
              </div>
              <div class="stat-content">
                <h3 class="stat-number">{{ getCompletedCount() }}</h3>
                <p class="stat-label">Completed Today</p>
                <p class="stat-subtitle">Services finished</p>
              </div>
            </div>

            <!-- Today's Revenue Card -->
            <div class="stat-card revenue">
              <div class="stat-header">
                <div class="stat-icon">
                  <i class="fas fa-money-bill-wave"></i>
                </div>
              </div>
              <div class="stat-content">
                <h3 class="stat-number">₱{{ getTodayRevenue().toFixed(2) }}</h3>
                <p class="stat-label">Today's Revenue</p>
                <p class="stat-subtitle">Walk-in earnings</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Tabs Section -->
        <div class="tabs-container">
          <div class="tabs-header">
            <button @click="activeTab = 'today'" :class="['tab-btn', { active: activeTab === 'today' }]">
              <i class="fas fa-clock"></i>
              Today ({{ todaysBookings.length }})
            </button>
            <button @click="activeTab = 'yesterday'" :class="['tab-btn', { active: activeTab === 'yesterday' }]">
              <i class="fas fa-calendar-day"></i>
              Yesterday ({{ yesterdayBookings.length }})
            </button>
            <button @click="activeTab = 'history'" :class="['tab-btn', { active: activeTab === 'history' }]">
              <i class="fas fa-list"></i>
              All Walk-Ins ({{ historyBookings.length }})
            </button>
          </div>

          <!-- Tab Content -->
          <div class="tab-content">
            <!-- Today's Queue Tab -->
            <div v-if="activeTab === 'today'" class="tab-panel">
              <div v-if="filteredBookings.length > 0" class="queue-section">

                <div class="queue-grid">
                  <div v-for="booking in paginatedBookings" :key="booking.id" class="queue-card" :class="booking.status">
                    <div class="card-header">
                      <div class="booking-header-left">
                        <div class="walk-in-booking-id">#{{ booking.id }}</div>
                        <!-- Only show queue number if booking is not completed -->
                        <div v-if="booking.status !== 'completed'" class="queue-number">Queue: {{ booking.queue_number }}
                        </div>
                      </div>
                      <span class="status-badge" :class="booking.status">
                        {{ formatStatus(booking.status) }}
                      </span>
                    </div>

                    <div class="card-content">
                      <div class="booking-info">
                        <h4>{{ booking.owner_name }}</h4>
                        <p class="pet-service">
                          <i class="fas fa-paw"></i> {{ booking.pet_name }} ({{ booking.breed }}, {{ booking.size }})
                        </p>

                        <!-- Multiple services -->
                        <div class="services-list">
                          <div v-if="booking.services && booking.services.length > 0">
                            <div v-for="(service, index) in booking.services" :key="service.id" class="service-item">
                              <span class="service-name">
                                <i v-if="service.is_addon" class="fas fa-plus addon-indicator" title="Add-on service"></i>
                                {{ service.name }}
                              </span>
                              <span class="service-price">₱{{ parseFloat(service.price).toFixed(2) }}</span>
                            </div>

                            <!-- Matted Coat Fee if applicable -->
                            <div v-if="booking.matted_coat_fee > 0" class="service-item matted-fee">
                              <span class="service-name">Matted Coat Fee</span>
                              <span class="service-price">₱{{ parseFloat(booking.matted_coat_fee).toFixed(2) }}</span>
                            </div>

                            <!-- Total Amount -->
                            <div class="services-total">
                              <span>Total Amount:</span>
                              <span>₱{{ parseFloat(booking.total_amount).toFixed(2) }}</span>
                            </div>
                          </div>
                          <div v-else class="service-item">
                            <span class="service-name">{{ booking.service_name }}</span>
                            <span class="service-price">₱{{ parseFloat(booking.base_price).toFixed(2) }}</span>

                            <!-- Matted Coat Fee if applicable -->
                            <div v-if="booking.matted_coat_fee > 0" class="service-item matted-fee">
                              <span class="service-name">Matted Coat Fee</span>
                              <span class="service-price">₱{{ parseFloat(booking.matted_coat_fee).toFixed(2) }}</span>
                            </div>

                            <!-- Total Amount -->
                            <div class="services-total">
                              <span>Total Amount:</span>
                              <span>₱{{ parseFloat(booking.total_amount).toFixed(2) }}</span>
                            </div>
                          </div>
                        </div>

                        <div v-if="booking.special_notes" class="special-notes">
                          <i class="fas fa-sticky-note"></i>
                          <span>{{ booking.special_notes }}</span>
                        </div>
                        <span class="groomer">
                          <i class="fas fa-user"></i> Groomer: {{ booking.groomer_name }}
                        </span>
                        <span class="time-slot">— {{ booking.time_slot }} —</span>
                      </div>
                    </div>

                    <div class="card-actions">
                      <!-- WAITING Status Buttons (6 buttons) -->
                      <template v-if="booking.status === 'pending'">
                        <button @click="startSession(booking)" class="action-btn start-btn">
                          <i class="fas fa-play"></i>
                          <span class="btn-text">Start</span>
                        </button>
                        <button @click="addOnService(booking.id)" class="action-btn addon-btn">
                          <i class="fas fa-plus"></i>
                          <span class="btn-text">Service</span>
                        </button>
                        <button @click="changeGroomer(booking)" class="action-btn change-groomer-btn">
                          <i class="fas fa-user-edit"></i>
                          <span class="btn-text">Change</span>
                        </button>
                        <button @click="rescheduleBooking(booking.id)" class="action-btn reschedule-btn">
                          <i class="fas fa-calendar-alt"></i>
                          <span class="btn-text">Reschedule</span>
                        </button>
                        <button @click="cancelBooking(booking.id)" class="action-btn cancel-btn">
                          <i class="fas fa-times"></i>
                          <span class="btn-text">Cancel</span>
                        </button>
                        <button @click="viewDetails(booking)" class="action-btn details-btn">
                          <i class="fas fa-eye"></i>
                          <span class="btn-text">Details</span>
                        </button>
                      </template>

                      <!-- CANCELLED Status Buttons (1 button) -->
                      <template v-if="booking.status === 'cancelled'">
                        <button @click="viewDetails(booking)" class="action-btn details-btn">
                          <i class="fas fa-eye"></i>
                          <span class="btn-text">View Details</span>
                        </button>
                      </template>

                      <!-- IN PROGRESS Status Buttons (2 buttons) -->
                      <template v-if="booking.status === 'in_progress'">
                        <button @click="endSession(booking.id)" class="action-btn complete-btn">
                          <i class="fa-solid fa-check-double"></i>
                          <span class="btn-text">End</span>
                        </button>
                        <div class="session-timer" v-if="booking.active_session">
                          <i class="fas fa-clock"></i>
                          {{ sessionDurations[booking.id] || getSessionDuration(booking.active_session.start_time) }}
                        </div>
                        <button @click="viewDetails(booking)" class="action-btn details-btn">
                          <i class="fas fa-eye"></i>
                          <span class="btn-text">Details</span>
                        </button>
                      </template>

                      <!-- COMPLETED Status Buttons (upload photos and details) -->
                      <template v-if="booking.status === 'completed' && !booking.has_photos">
                        <button @click="uploadPhotos(booking)" class="action-btn upload-btn">
                          <i class="fas fa-camera"></i>
                          <span class="btn-text">Upload</span>
                        </button>
                        <button @click="viewDetails(booking)" class="action-btn details-btn">
                          <i class="fas fa-eye"></i>
                          <span class="btn-text">Details</span>
                        </button>
                      </template>

                      <!-- COMPLETED Status with Photos (receipt and details) -->
                      <template v-if="booking.status === 'completed' && booking.has_photos">
                        <!-- <button @click="generateReceipt(booking.id)" class="action-btn receipt-btn">
                        <i class="fas fa-receipt"></i>
                        <span class="btn-text">Receipt</span>
                      </button> -->
                        <button @click="viewDetails(booking)" class="action-btn details-btn">
                          <i class="fas fa-eye"></i>
                          <span class="btn-text">Details</span>
                        </button>
                      </template>
                    </div>
                  </div>
                </div>
                <Pagination :total-items="filteredBookings.length" :items-per-page="itemsPerPage"
                  :current-page="currentPage" @page-changed="handlePageChange" item-label="Walk-In Bookings" />
              </div>

              <!-- Today's Empty State -->
              <div v-else class="empty-state">
                <div class="empty-state-content">
                  <img src="/empty-calendar-paw.png" alt="No Walk-In Bookings" class="empty-icon" />
                  <h2 class="title">No Walk-In Bookings Found</h2>
                  <p class="subtitle">
                    {{ searchTerm || selectedServiceFilter || selectedStatusFilter ? 'Try adjusting your search or filter.': 'Ready for walk -in customers! Start your day by adding the first walk -in customer to the queue.' }}
                  </p>
                  <!-- Only show the button when there are no filters/search applied -->
                  <button v-if="!searchTerm && !selectedServiceFilter && !selectedStatusFilter"
                    @click="showAddModal = true" class="primary-btn">
                    <i class="fas fa-plus"></i> Add First Walk-In Today
                  </button>
                </div>
              </div>
            </div>

            <!-- Yesterday Tab -->
            <div v-if="activeTab === 'yesterday'" class="tab-panel">
              <div v-if="filteredYesterdayBookings.length > 0" class="queue-section">

                <div class="queue-grid">
                  <div v-for="booking in paginatedYesterdayBookings" :key="booking.id" class="queue-card"
                    :class="booking.status">
                    <div class="card-header">
                      <div class="booking-header-left">
                        <div class="walk-in-booking-id">#{{ booking.id }}</div>
                      </div>
                      <span class="status-badge" :class="booking.status">
                        {{ formatStatus(booking.status) }}
                      </span>
                    </div>

                    <div class="card-content">
                      <div class="booking-info">
                        <h4>{{ booking.owner_name }}</h4>
                        <p class="pet-service">
                          <i class="fas fa-paw"></i> {{ booking.pet_name }} ({{ booking.breed }}, {{ booking.size }})
                        </p>

                        <!-- Services list (same as today) -->
                        <div class="services-list">
                          <div v-if="booking.services && booking.services.length > 0">
                            <div v-for="(service, index) in booking.services" :key="service.id" class="service-item">
                              <span class="service-name">
                                <i v-if="service.is_addon" class="fas fa-plus addon-indicator" title="Add-on service"></i>
                                {{ service.name }}
                              </span>
                              <span class="service-price">₱{{ parseFloat(service.price).toFixed(2) }}</span>
                            </div>

                            <div v-if="booking.matted_coat_fee > 0" class="service-item matted-fee">
                              <span class="service-name">Matted Coat Fee</span>
                              <span class="service-price">₱{{ parseFloat(booking.matted_coat_fee).toFixed(2) }}</span>
                            </div>

                            <div class="services-total">
                              <span>Total Amount:</span>
                              <span>₱{{ parseFloat(booking.total_amount).toFixed(2) }}</span>
                            </div>
                          </div>
                          <div v-else class="service-item">
                            <span class="service-name">{{ booking.service_name }}</span>
                            <span class="service-price">₱{{ parseFloat(booking.base_price).toFixed(2) }}</span>

                            <div v-if="booking.matted_coat_fee > 0" class="service-item matted-fee">
                              <span class="service-name">Matted Coat Fee</span>
                              <span class="service-price">₱{{ parseFloat(booking.matted_coat_fee).toFixed(2) }}</span>
                            </div>

                            <div class="services-total">
                              <span>Total Amount:</span>
                              <span>₱{{ parseFloat(booking.total_amount).toFixed(2) }}</span>
                            </div>
                          </div>
                        </div>

                        <div v-if="booking.special_notes" class="special-notes">
                          <i class="fas fa-sticky-note"></i>
                          <span>{{ booking.special_notes }}</span>
                        </div>
                        <span class="groomer">
                          <i class="fas fa-user"></i> Groomer: {{ booking.groomer_name }}
                        </span>
                        <span class="time-slot">— {{ booking.time_slot }} —</span>
                      </div>
                    </div>

                    <div class="card-actions">
                      <button v-if="booking.status === 'completed' && !booking.has_photos" @click="uploadPhotos(booking)"
                        class="action-btn upload-btn">
                        <i class="fas fa-camera"></i>
                        <span class="btn-text">Upload</span>
                      </button>
                      <button @click="viewDetails(booking)" class="action-btn details-btn">
                        <i class="fas fa-eye"></i>
                        <span class="btn-text">View Details</span>
                      </button>
                      <!-- <button v-if="booking.status === 'completed' && booking.has_photos" 
                            @click="generateReceipt(booking.id)" class="action-btn receipt-btn">
                      <i class="fas fa-receipt"></i>
                      <span class="btn-text">Receipt</span>
                    </button> -->
                    </div>
                  </div>
                </div>
                <Pagination :total-items="filteredYesterdayBookings.length" :items-per-page="itemsPerPage"
                  :current-page="currentPageYesterday" @page-changed="handleYesterdayPageChange"
                  item-label="Yesterday Bookings" />
              </div>

              <!-- Yesterday Empty State -->
              <div v-else class="empty-state">
                <div class="empty-state-content">
                  <img src="/empty-calendar-paw.png" alt="No Yesterday Bookings" class="empty-icon" />
                  <h2 class="title">No Yesterday Bookings Found</h2>
                  <p class="subtitle">
                    {{ searchTerm || selectedServiceFilter || selectedStatusFilter ?
                      'Try adjusting your search or filter.' :
                      'No walk-in bookings were recorded yesterday.' }}
                  </p>
                </div>
              </div>
            </div>

            <!-- History Tab -->
            <div v-if="activeTab === 'history'" class="tab-panel">
              <div v-if="filteredHistoryBookings.length > 0" class="queue-section">

                <div class="queue-grid">
                  <div v-for="booking in paginatedHistoryBookings" :key="booking.id" class="queue-card"
                    :class="booking.status">
                    <div class="card-header">
                      <div class="booking-header-left">
                        <div class="walk-in-booking-id">#{{ booking.id }}</div>
                      </div>
                      <span class="status-badge" :class="booking.status">
                        {{ formatStatus(booking.status) }}
                      </span>
                    </div>

                    <div class="card-content">
                      <div class="booking-info">
                        <h4>{{ booking.owner_name }}</h4>
                        <p class="pet-service">
                          <i class="fas fa-paw"></i> {{ booking.pet_name }} ({{ booking.breed }}, {{ booking.size }})
                        </p>

                        <!-- Services list (same as today) -->
                        <div class="services-list">
                          <div v-if="booking.services && booking.services.length > 0">
                            <div v-for="(service, index) in booking.services" :key="service.id" class="service-item">
                              <span class="service-name">
                                <i v-if="service.is_addon" class="fas fa-plus addon-indicator" title="Add-on service"></i>
                                {{ service.name }}
                              </span>
                              <span class="service-price">₱{{ parseFloat(service.price).toFixed(2) }}</span>
                            </div>

                            <div v-if="booking.matted_coat_fee > 0" class="service-item matted-fee">
                              <span class="service-name">Matted Coat Fee</span>
                              <span class="service-price">₱{{ parseFloat(booking.matted_coat_fee).toFixed(2) }}</span>
                            </div>

                            <div class="services-total">
                              <span>Total Amount:</span>
                              <span>₱{{ parseFloat(booking.total_amount).toFixed(2) }}</span>
                            </div>
                          </div>
                          <div v-else class="service-item">
                            <span class="service-name">{{ booking.service_name }}</span>
                            <span class="service-price">₱{{ parseFloat(booking.base_price).toFixed(2) }}</span>

                            <div v-if="booking.matted_coat_fee > 0" class="service-item matted-fee">
                              <span class="service-name">Matted Coat Fee</span>
                              <span class="service-price">₱{{ parseFloat(booking.matted_coat_fee).toFixed(2) }}</span>
                            </div>

                            <div class="services-total">
                              <span>Total Amount:</span>
                              <span>₱{{ parseFloat(booking.total_amount).toFixed(2) }}</span>
                            </div>
                          </div>
                        </div>

                        <div v-if="booking.special_notes" class="special-notes">
                          <i class="fas fa-sticky-note"></i>
                          <span>{{ booking.special_notes }}</span>
                        </div>
                        <span class="groomer">
                          <i class="fas fa-user"></i> Groomer: {{ booking.groomer_name }}
                        </span>
                        <span class="time-slot">— {{ booking.time_slot }} —</span>
                        <div class="booking-date">
                          <i class="fas fa-calendar"></i> {{ formatDate(booking.created_at) }}
                        </div>
                      </div>
                    </div>

                    <div class="card-actions">
                      <button v-if="booking.status === 'completed' && !booking.has_photos" @click="uploadPhotos(booking)"
                        class="action-btn upload-btn">
                        <i class="fas fa-camera"></i>
                        <span class="btn-text">Upload</span>
                      </button>
                      <button @click="viewDetails(booking)" class="action-btn details-btn">
                        <i class="fas fa-eye"></i>
                        <span class="btn-text">View Details</span>
                      </button>
                      <!-- <button v-if="booking.status === 'completed' && booking.has_photos" 
                            @click="generateReceipt(booking.id)" class="action-btn receipt-btn">
                      <i class="fas fa-receipt"></i>
                      <span class="btn-text">Receipt</span>
                    </button> -->
                    </div>
                  </div>
                </div>
                <Pagination :total-items="filteredHistoryBookings.length" :items-per-page="itemsPerPage"
                  :current-page="currentPageHistory" @page-changed="handleHistoryPageChange"
                  item-label="Historical Bookings" />
              </div>

              <!-- History Empty State -->
              <div v-else class="empty-state">
                <div class="empty-state-content">
                  <img src="/empty-calendar-paw.png" alt="No Historical Bookings" class="empty-icon" />
                  <h2 class="title">No Historical Bookings Found</h2>
                  <p class="subtitle">
                    {{ searchTerm || selectedServiceFilter || selectedStatusFilter ?
                      'Try adjusting your search or filter.' :
                      'No walk-in bookings in the historical records.' }}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Modals -->
      <StaffWalkInAddModal :show="showAddModal" @close="closeAddModal" @booking-created="handleBookingCreated" />

      <!-- Staff-specific Add-On Services Modal -->
      <StaffWalkInAddOnServices :show="showAddOnModal" :booking="selectedBookingForAddOn" @close="closeAddOnModal"
        @services-added="handleServicesAdded" />

      <!-- Staff-specific Reschedule Modal -->
      <StaffWalkInReschedule :show="showRescheduleModal" :booking="selectedBookingForReschedule"
        @close="closeRescheduleModal" @booking-rescheduled="handleBookingRescheduled" />

      <!-- Staff-specific Change Groomer Modal -->
      <StaffWalkInChangeGroomer :show="showChangeGroomerModal" :booking="selectedBookingForGroomerChange"
        @close="closeChangeGroomerModal" @groomer-changed="handleGroomerChanged" @error="handleModalError" />

      <StaffWalkInCancellation :show="showCancellationModal" :booking="selectedBookingForCancellation"
        @close="closeCancellationModal" @booking-cancelled="handleBookingCancelled" @error="handleModalError" />

      <StaffWalkInUploadPhoto :show="showUploadModal" :booking="selectedBookingForUpload" @close="closeUploadModal"
        @photos-uploaded="handlePhotosUploaded" />

      <WalkInDetails :show="showDetailsModal" :booking="selectedBookingForDetails" @close="closeDetailsModal"
        @error="handleDetailsError" api-base-url="http://localhost:3000/api/staff/walk-in" />
    </div>
  </div>
</template>
  
<script>
import StaffSidebar from '@/components/staff/StaffSidebar.vue';
import StaffNavbar from '@/components/staff/StaffNavbar.vue';

import StaffWalkInAddModal from '@/components/staff/Walk-InAddModal.vue';
import StaffWalkInAddOnServices from '@/components/staff/Walk-InAddOnServices.vue';
import StaffWalkInReschedule from '@/components/staff/Walk-InReschedule.vue';
import StaffWalkInChangeGroomer from '@/components/staff/Walk-InChangeGroomer.vue';
import StaffWalkInCancellation from '@/components/staff/Walk-InCancellation.vue';
import StaffWalkInUploadPhoto from '@/components/staff/Walk-InUploadPhoto.vue';
import WalkInDetails from '@/components/owner/Walk-InDetails.vue';
import Pagination from '@/components/Pagination.vue';
import axios from 'axios';
import Swal from 'sweetalert2';

export default {
  components: {
    StaffSidebar, StaffNavbar,
    StaffWalkInAddModal,
    StaffWalkInAddOnServices,
    StaffWalkInReschedule,
    StaffWalkInChangeGroomer,
    StaffWalkInCancellation,
    StaffWalkInUploadPhoto,
    WalkInDetails,
    Pagination
  },
  data() {
    return {
      todaysBookings: [],
      filteredBookings: [],
      availableServices: [],
      availableGroomers: [],
      searchTerm: '',
      selectedServiceFilter: '',
      selectedStatusFilter: '',
      currentQueueNumbers: [],

      sessionTimers: {},
      activeSessions: [],
      sessionDurations: {},
      globalTimer: null,

      activeTab: 'today',
      yesterdayBookings: [],
      historyBookings: [],
      filteredYesterdayBookings: [],
      filteredHistoryBookings: [],
      currentPageYesterday: 1,
      currentPageHistory: 1,

      // Pagination properties
      currentPage: 1,
      itemsPerPage: 8,

      // Modal states
      showAddModal: false,
      showRescheduleModal: false,
      selectedBookingForReschedule: null,
      showChangeGroomerModal: false,
      selectedBookingForGroomerChange: null,
      showUploadModal: false,
      selectedBookingForUpload: null,
      showAddOnModal: false,
      selectedBookingForAddOn: null,
      showCancellationModal: false,
      selectedBookingForCancellation: null,
      showDetailsModal: false,
      selectedBookingForDetails: null
    };
  },

  async created() {
    await this.fetchInitialData();
    this.setupMidnightReset();
  },

  computed: {
    paginatedYesterdayBookings() {
      const startIndex = (this.currentPageYesterday - 1) * this.itemsPerPage;
      const endIndex = startIndex + this.itemsPerPage;
      return this.filteredYesterdayBookings.slice(startIndex, endIndex);
    },
    paginatedHistoryBookings() {
      const startIndex = (this.currentPageHistory - 1) * this.itemsPerPage;
      const endIndex = startIndex + this.itemsPerPage;
      return this.filteredHistoryBookings.slice(startIndex, endIndex);
    },
    paginatedBookings() {
      const startIndex = (this.currentPage - 1) * this.itemsPerPage;
      const endIndex = startIndex + this.itemsPerPage;
      return this.filteredBookings.slice(startIndex, endIndex);
    }
  },

  watch: {
    searchTerm() {
      this.currentPage = 1;
      this.currentPageYesterday = 1;
      this.currentPageHistory = 1;
    },
    selectedServiceFilter() {
      this.currentPage = 1;
      this.currentPageYesterday = 1;
      this.currentPageHistory = 1;
    },
    selectedStatusFilter() {
      this.currentPage = 1;
      this.currentPageYesterday = 1;
      this.currentPageHistory = 1;
    }
  },

  methods: {
    // Stats methods
    getInSessionCount() {
      return this.todaysBookings.filter(booking => booking.status === 'in_progress').length;
    },

    getPendingCount() {
      return this.todaysBookings.filter(booking => booking.status === 'pending').length;
    },

    getCompletedCount() {
      return this.todaysBookings.filter(booking => booking.status === 'completed').length;
    },

    getCancelledCount() {
      return this.todaysBookings.filter(booking => booking.status === 'cancelled').length;
    },

    getTodayRevenue() {
      return this.todaysBookings
        .filter(booking => booking.status === 'completed')
        .reduce((total, booking) => total + parseFloat(booking.total_amount || 0), 0);
    },

    // Data fetching methods
    async fetchInitialData() {
      try {
        await this.fetchTodaysBookings();
        await this.fetchYesterdayBookings();
        await this.fetchHistoryBookings();
        await this.fetchDashboardStats();
        await this.fetchAvailableServices();
        await this.fetchAvailableGroomers();
      } catch (error) {
        console.error('Error fetching initial data:', error);
      }
    },

    setupMidnightReset() {
      const now = new Date();
      const phTime = new Date(now.getTime() + (8 * 60 * 60 * 1000)); // Convert to PH Time (UTC+8)

      const midnightPH = new Date(phTime);
      midnightPH.setHours(24, 0, 0, 0); // Next midnight in PH Time

      const midnightLocal = new Date(midnightPH.getTime() - (8 * 60 * 60 * 1000));
      const msUntilMidnightPH = midnightLocal.getTime() - now.getTime();

      console.log('PH Time midnight reset scheduled:', midnightPH);
      console.log('Milliseconds until PH midnight:', msUntilMidnightPH);

      setTimeout(() => {
        this.todaysBookings = [];
        this.filteredBookings = [];
        this.currentQueueNumber = 0;
        console.log('Queue reset for new day (PH Time)');

        setInterval(() => {
          this.todaysBookings = [];
          this.filteredBookings = [];
          this.currentQueueNumber = 0;
          console.log('Daily queue reset (PH Time)');
        }, 24 * 60 * 60 * 1000); // 24 hours

      }, msUntilMidnightPH);
    },
    async fetchYesterdayBookings() {
      try {
        const token = localStorage.getItem('authToken');
        const response = await axios.get('http://localhost:3000/api/staff/walk-in/bookings/yesterday', {
          headers: { Authorization: `Bearer ${token}` }
        });
        this.yesterdayBookings = response.data.data || [];
        this.filteredYesterdayBookings = [...this.yesterdayBookings];
      } catch (error) {
        console.error('Error fetching yesterday bookings:', error);
        this.yesterdayBookings = [];
        this.filteredYesterdayBookings = [];
      }
    },

    async fetchHistoryBookings() {
      try {
        const token = localStorage.getItem('authToken');
        const response = await axios.get('http://localhost:3000/api/staff/walk-in/bookings/history', {
          headers: { Authorization: `Bearer ${token}` }
        });
        this.historyBookings = response.data.data || [];
        this.filteredHistoryBookings = [...this.historyBookings];
      } catch (error) {
        console.error('Error fetching history bookings:', error);
        this.historyBookings = [];
        this.filteredHistoryBookings = [];
      }
    },

    formatDate(dateString) {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    },

    handleYesterdayPageChange(page) {
      this.currentPageYesterday = page;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },

    handleHistoryPageChange(page) {
      this.currentPageHistory = page;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },

    filterYesterdayBookings() {
      let filtered = [...this.yesterdayBookings];

      if (this.searchTerm.trim()) {
        const searchLower = this.searchTerm.toLowerCase();
        filtered = filtered.filter(booking => {
          const basicMatch =
            booking.owner_name.toLowerCase().includes(searchLower) ||
            booking.pet_name.toLowerCase().includes(searchLower) ||
            booking.groomer_name.toLowerCase().includes(searchLower) ||
            (booking.special_notes && booking.special_notes.toLowerCase().includes(searchLower));

          const serviceMatch = booking.services && booking.services.some(service =>
            service.name.toLowerCase().includes(searchLower)
          );

          const singleServiceMatch = booking.service_name &&
            booking.service_name.toLowerCase().includes(searchLower);

          return basicMatch || serviceMatch || singleServiceMatch;
        });
      }

      if (this.selectedServiceFilter) {
        filtered = filtered.filter(booking => {
          if (booking.services && booking.services.length > 0) {
            return booking.services.some(service => service.id == this.selectedServiceFilter);
          }
          return booking.service_id == this.selectedServiceFilter;
        });
      }

      if (this.selectedStatusFilter) {
        filtered = filtered.filter(booking => booking.status === this.selectedStatusFilter);
      }

      this.filteredYesterdayBookings = filtered;
    },

    filterHistoryBookings() {
      let filtered = [...this.historyBookings];

      if (this.searchTerm.trim()) {
        const searchLower = this.searchTerm.toLowerCase();
        filtered = filtered.filter(booking => {
          const basicMatch =
            booking.owner_name.toLowerCase().includes(searchLower) ||
            booking.pet_name.toLowerCase().includes(searchLower) ||
            booking.groomer_name.toLowerCase().includes(searchLower) ||
            (booking.special_notes && booking.special_notes.toLowerCase().includes(searchLower));

          const serviceMatch = booking.services && booking.services.some(service =>
            service.name.toLowerCase().includes(searchLower)
          );

          const singleServiceMatch = booking.service_name &&
            booking.service_name.toLowerCase().includes(searchLower);

          return basicMatch || serviceMatch || singleServiceMatch;
        });
      }

      if (this.selectedServiceFilter) {
        filtered = filtered.filter(booking => {
          if (booking.services && booking.services.length > 0) {
            return booking.services.some(service => service.id == this.selectedServiceFilter);
          }
          return booking.service_id == this.selectedServiceFilter;
        });
      }

      if (this.selectedStatusFilter) {
        filtered = filtered.filter(booking => booking.status === this.selectedStatusFilter);
      }

      this.filteredHistoryBookings = filtered;
    },
    async fetchTodaysBookings() {
      try {
        const token = localStorage.getItem('authToken');
        const response = await axios.get('http://localhost:3000/api/staff/walk-in/bookings/today/all', {
          headers: { Authorization: `Bearer ${token}` }
        });

        this.todaysBookings = response.data.data || [];
        this.filteredBookings = [...this.todaysBookings];

        // Stop all existing timers
        Object.keys(this.sessionTimers).forEach(bookingId => {
          this.stopSessionTimer(bookingId);
        });

        // Start timers for in_progress bookings
        for (let booking of this.todaysBookings.filter(b => b.status === 'in_progress')) {
          try {
            const bookingDetailResponse = await axios.get(
              `http://localhost:3000/api/staff/walk-in/bookings/${booking.id}`,
              { headers: { Authorization: `Bearer ${token}` } }
            );

            if (bookingDetailResponse.data.success && bookingDetailResponse.data.data.active_session) {
              booking.active_session = bookingDetailResponse.data.data.active_session;
              this.$nextTick(() => {
                this.startSessionTimer(booking.id);
              });
            }
          } catch (error) {
            console.error(`Error fetching session for booking ${booking.id}:`, error);
            booking.active_session = null;
          }
        }
      } catch (error) {
        console.error('Error fetching today\'s bookings:', error);
        this.todaysBookings = [];
        this.filteredBookings = [];
      }
    },

    async fetchAvailableServices() {
      try {
        const token = localStorage.getItem('authToken');
        const response = await axios.get('http://localhost:3000/api/staff/walk-in/services', {
          headers: { Authorization: `Bearer ${token}` }
        });

        this.availableServices = response.data.data || [];
      } catch (error) {
        console.error('Error fetching services:', error);
        this.availableServices = [];
      }
    },

    async fetchDashboardStats() {
  try {
    const token = localStorage.getItem('authToken');
    const response = await axios.get('http://localhost:3000/api/staff/walk-in/dashboard/stats', {
      headers: { Authorization: `Bearer ${token}` }
    });

    const stats = response.data.data || {};

    // FIXED: Get queue numbers ONLY from in_progress bookings
    const inProgressBookings = this.todaysBookings.filter(booking =>
      booking.status === 'in_progress'  // Only in-progress, not pending
    );

    // Extract queue numbers and sort them
    this.currentQueueNumbers = inProgressBookings
      .map(booking => booking.queue_number)
      .sort((a, b) => a - b);

  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    this.currentQueueNumbers = [];
  }
},

    async fetchAvailableGroomers() {
      try {
        const token = localStorage.getItem('authToken');
        const response = await axios.get('http://localhost:3000/api/staff/walk-in/groomers', {
          headers: { Authorization: `Bearer ${token}` }
        });

        this.availableGroomers = response.data.data || [];
      } catch (error) {
        console.error('Error fetching groomers:', error);
        this.availableGroomers = [];
      }
    },

    // Session management
    async startSession(booking) {
      try {
        const result = await Swal.fire({
          title: 'Start Grooming Session?',
          text: `Start session for ${booking.pet_name} with ${booking.groomer_name}?`,
          icon: 'question',
          showCancelButton: true,
          confirmButtonColor: '#16a34a',
          cancelButtonColor: '#6b7280',
          confirmButtonText: 'Yes, Start Session',
          cancelButtonText: 'Cancel'
        });

        if (result.isConfirmed) {
          const token = localStorage.getItem('authToken');
          await axios.post(
            `http://localhost:3000/api/staff/walk-in/bookings/${booking.id}/start-session`,
            { groomer_id: booking.groomer_id },
            { headers: { Authorization: `Bearer ${token}` } }
          );

          await this.fetchTodaysBookings();
          await this.fetchDashboardStats();

          this.startSessionTimer(booking.id);

          Swal.fire({
            icon: 'success',
            title: 'Session Started!',
            text: `Grooming session for ${booking.pet_name} has started.`,
            timer: 2000,
            showConfirmButton: false
          });
        }
      } catch (error) {
        console.error('Error starting session:', error);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error.response?.data?.message || 'Failed to start session'
        });
      }
    },

    startSessionTimer(bookingId) {
      this.stopSessionTimer(bookingId);

      if (!this.activeSessions.includes(bookingId)) {
        this.activeSessions.push(bookingId);
      }

      const booking = this.getBookingById(bookingId);
      this.sessionDurations[bookingId] = this.getSessionDuration(booking?.active_session?.start_time);

      this.sessionTimers[bookingId] = setInterval(() => {
        const currentBooking = this.getBookingById(bookingId);
        if (currentBooking?.active_session?.start_time) {
          this.sessionDurations[bookingId] = this.getSessionDuration(currentBooking.active_session.start_time);
        }
      }, 1000);
    },

    stopSessionTimer(bookingId) {
      if (this.sessionTimers[bookingId]) {
        clearInterval(this.sessionTimers[bookingId]);
        delete this.sessionTimers[bookingId];
      }

      this.activeSessions = this.activeSessions.filter(id => id !== bookingId);

      if (this.sessionDurations[bookingId]) {
        delete this.sessionDurations[bookingId];
      }
    },

    async endSession(bookingId) {
      try {
        const result = await Swal.fire({
          title: 'End Grooming Session?',
          text: 'and mark this walk-in as completed?',
          icon: 'success',
          showCancelButton: true,
          confirmButtonColor: '#16a34a',
          confirmButtonText: 'Yes!',
          cancelButtonText: 'Cancel'
        });

        if (result.isConfirmed) {
          this.stopSessionTimer(bookingId);

          const token = localStorage.getItem('authToken');
          const response = await axios.post(
            `http://localhost:3000/api/staff/walk-in/bookings/${bookingId}/end-session`,
            {},
            { headers: { Authorization: `Bearer ${token}` } }
          );

          await this.fetchTodaysBookings();
          await this.fetchDashboardStats();

          const duration = response.data.data.durationMinutes;
          const formattedDuration = this.formatDurationFromMinutes(duration);

          Swal.fire({
            icon: 'success',
            title: 'Session Completed!',
            html: `Grooming session completed successfully.<br>Duration: ${formattedDuration}`,
            timer: 3000,
            showConfirmButton: false
          });
        }
      } catch (error) {
        console.error('Error ending session:', error);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error.response?.data?.message || 'Failed to end session'
        });
      }
    },

    formatDurationFromMinutes(totalMinutes) {
      if (!totalMinutes || totalMinutes < 60) {
        return `${totalMinutes || 0} minutes`;
      }

      const hours = Math.floor(totalMinutes / 60);
      const minutes = totalMinutes % 60;

      if (minutes === 0) {
        return `${hours} hour${hours > 1 ? 's' : ''}`;
      } else {
        return `${hours} hour${hours > 1 ? 's' : ''} ${minutes} minute${minutes > 1 ? 's' : ''}`;
      }
    },

    getBookingById(bookingId) {
      return this.todaysBookings.find(b => b.id === bookingId);
    },

    getSessionDuration(startTime) {
      if (!startTime) return '00:00:00';

      const start = new Date(startTime);
      const now = new Date();
      const diffMs = now - start;

      const diffSecs = Math.floor(diffMs / 1000);
      const hours = Math.floor(diffSecs / 3600);
      const minutes = Math.floor((diffSecs % 3600) / 60);
      const seconds = diffSecs % 60;

      return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    },

    updateAllTimers() {
      this.todaysBookings.forEach(booking => {
        if (booking.status === 'in_progress' && booking.active_session) {
          this.sessionDurations[booking.id] = this.getSessionDuration(booking.active_session.start_time);
        }
      });
    },

    // Filter and pagination methods
    filterBookings() {
      this.filterTodayBookings();
      this.filterYesterdayBookings();
      this.filterHistoryBookings();
    },

    filterTodayBookings() {
      let filtered = [...this.todaysBookings];

      // Filter by search term
      if (this.searchTerm.trim()) {
        const searchLower = this.searchTerm.toLowerCase();
        filtered = filtered.filter(booking => {
          const basicMatch =
            booking.owner_name.toLowerCase().includes(searchLower) ||
            booking.pet_name.toLowerCase().includes(searchLower) ||
            booking.groomer_name.toLowerCase().includes(searchLower) ||
            (booking.special_notes && booking.special_notes.toLowerCase().includes(searchLower));

          const serviceMatch = booking.services && booking.services.some(service =>
            service.name.toLowerCase().includes(searchLower)
          );

          const singleServiceMatch = booking.service_name &&
            booking.service_name.toLowerCase().includes(searchLower);

          return basicMatch || serviceMatch || singleServiceMatch;
        });
      }

      // Filter by service
      if (this.selectedServiceFilter) {
        filtered = filtered.filter(booking => {
          if (booking.services && booking.services.length > 0) {
            return booking.services.some(service => service.id == this.selectedServiceFilter);
          }
          return booking.service_id == this.selectedServiceFilter;
        });
      }

      // Filter by status
      if (this.selectedStatusFilter) {
        filtered = filtered.filter(booking => booking.status === this.selectedStatusFilter);
      }

      this.filteredBookings = filtered;
    },

    handlePageChange(page) {
      this.currentPage = page;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },

    // Action methods
    async addOnService(bookingId) {
      const booking = this.todaysBookings.find(b => b.id === bookingId);
      if (booking) {
        this.selectedBookingForAddOn = booking;
        this.showAddOnModal = true;
      }
    },

    closeAddOnModal() {
      this.showAddOnModal = false;
      this.selectedBookingForAddOn = null;
    },

    async handleServicesAdded(data) {
      await this.fetchTodaysBookings();

      Swal.fire({
        icon: 'success',
        title: 'Services Added!',
        text: `${data.added_services.length} service(s) added successfully`,
        timer: 2000,
        showConfirmButton: false
      });
    },

    async rescheduleBooking(bookingId) {
      const booking = this.todaysBookings.find(b => b.id === bookingId);
      if (booking) {
        this.selectedBookingForReschedule = booking;
        this.showRescheduleModal = true;
      }
    },

    closeRescheduleModal() {
      this.showRescheduleModal = false;
      this.selectedBookingForReschedule = null;
    },

    async handleBookingRescheduled() {
      await this.fetchTodaysBookings();
      await this.fetchDashboardStats();
      this.showRescheduleModal = false;
      this.selectedBookingForReschedule = null;
    },

    async cancelBooking(bookingId) {
      const booking = this.todaysBookings.find(b => b.id === bookingId);
      if (booking) {
        this.selectedBookingForCancellation = booking;
        this.showCancellationModal = true;
      }
    },

    closeCancellationModal() {
      this.showCancellationModal = false;
      this.selectedBookingForCancellation = null;
    },

    async handleBookingCancelled(data) {
      await this.fetchTodaysBookings();

      const cancelledByMap = {
        'owner': 'Owner',
        'staff': 'Staff',
        'customer': 'Customer'
      };

      Swal.fire({
        icon: 'success',
        title: 'Booking Cancelled',
        html: `
            <div style="text-align: left;">
              <p>The booking has been cancelled successfully.</p>
              <p><strong>Cancelled by:</strong> ${cancelledByMap[data.cancelled_by] || data.cancelled_by}</p>
              <p><strong>Refund Status:</strong> <span style="color: ${data.refund_eligible ? '#059669' : '#dc2626'};">${data.refund_message}</span></p>
            </div>
          `,
        timer: 4000,
        showConfirmButton: true
      });
    },

    async changeGroomer(booking) {
      this.selectedBookingForGroomerChange = booking;
      this.showChangeGroomerModal = true;
    },

    closeChangeGroomerModal() {
      this.showChangeGroomerModal = false;
      this.selectedBookingForGroomerChange = null;
    },

    async handleGroomerChanged(data) {
      await this.fetchTodaysBookings();
      await this.fetchDashboardStats();

      Swal.fire({
        icon: 'success',
        title: 'Groomer Changed',
        text: `Groomer changed to ${data.newGroomer.name}`,
        timer: 2000,
        showConfirmButton: false
      });
    },

    handleModalError(message) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: message
      });
    },

    async viewDetails(booking) {
      this.selectedBookingForDetails = booking;
      this.showDetailsModal = true;
    },

    closeDetailsModal() {
      this.showDetailsModal = false;
      this.selectedBookingForDetails = null;
    },

    handleDetailsError(message) {
      this.$toast.error(message || 'An error occurred');
    },

    // Upload Photos Methods
    uploadPhotos(booking) {
      this.selectedBookingForUpload = booking;
      this.showUploadModal = true;
    },

    closeUploadModal() {
      this.showUploadModal = false;
      this.selectedBookingForUpload = null;
    },

    async handlePhotosUploaded(data) {
      try {
        await this.fetchTodaysBookings();
      } catch (error) {
        console.error('Error refreshing bookings after photo upload:', error);
      }
    },

    // Utility methods
    formatStatus(status) {
      const statusMap = {
        'pending': 'Waiting',
        'in_progress': 'In Session',
        'completed': 'Completed',
        'cancelled': 'Cancelled'
      };
      return statusMap[status] || status;
    },

    async generateReceipt(bookingId) {
      try {
        const token = localStorage.getItem('authToken');
        const response = await axios.get(`http://localhost:3000/api/staff/walk-in/bookings/${bookingId}/receipt/pdf`, {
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

    // Modal Actions
    closeAddModal() {
      this.showAddModal = false;
    },

    async handleBookingCreated(newBooking) {
      // Refresh bookings and stats
      await this.fetchTodaysBookings();
      await this.fetchDashboardStats();

      // Close modal
      this.showAddModal = false;

      // Show success message
      Swal.fire({
        icon: 'success',
        title: 'Walk-In Booking Created!',
        text: `Queue Number: ${newBooking?.queue_number}`,
        timer: 3000,
        showConfirmButton: false
      });
    }
  },

  mounted() {
    // Start timers for any active sessions when component mounts
    this.$nextTick(() => {
      this.todaysBookings.forEach(booking => {
        if (booking.status === 'in_progress' && booking.active_session) {
          this.startSessionTimer(booking.id);
        }
      });

      // Start global timer to update all durations every second
      this.globalTimer = setInterval(() => {
        this.updateAllTimers();
      }, 1000);
    });
  },

  beforeUnmount() {
    // Clear all timers when component is destroyed
    Object.keys(this.sessionTimers).forEach(bookingId => {
      this.stopSessionTimer(bookingId);
    });

    // Clear the global timer
    if (this.globalTimer) {
      clearInterval(this.globalTimer);
    }
  }
};
</script>
  
<style scoped>
@import "@/assets/css/staff/views/walk-in.css";
</style>