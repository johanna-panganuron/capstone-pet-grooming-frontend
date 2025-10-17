<!-- src/views/staff/Appointments.vue -->
<template>
    <div class="appointments-layout">
        <StaffSidebar />
        
        <div class="content-wrapper">
            <StaffNavbar />

        <div class="main-content">

            <div class="appointments-header">
                <h1>Appointment Management</h1>

                <div class="header-controls-single-row">

                    <div class="queue-info">
                        <span class="queue-label">Current Queues:</span>
                        <div class="queue-badges-container">
                            <span class="queue-number">
                                {{ getCurrentQueueNumbers().length > 0 ? getCurrentQueueNumbers().join(', ') : '0' }}
                            </span>
                        </div>
                    </div>

                    <div class="search-container">
                        <i class="fas fa-search search-icon"></i>
                        <input type="text" v-model="searchTerm" @input="filterAppointments"
                            placeholder="Search appointments..." class="search-input" />
                    </div>

                    <select v-model="selectedStatusFilter" @change="filterAppointments" class="filter-select">
                        <option value="">All Status</option>
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="waiting">Waiting</option>
                        <option value="in_progress">In Session</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                        <option value="no_show">No Show</option>
                    </select>

                    <select v-model="selectedDateFilter" @change="filterAppointments" class="filter-select">
                        <option value="">All Dates</option>
                        <option value="today">Today</option>
                        <option value="tomorrow">Tomorrow</option>
                        <option value="this_week">This Week</option>
                        <option value="this_month">This Month</option>
                    </select>

                    <select v-model="selectedServiceFilter" @change="filterAppointments" class="filter-select">
                        <option value="">All Services</option>
                        <option v-for="service in availableServices" :key="service.id" :value="service.id">
                            {{ service.name }}
                        </option>
                    </select>
                </div>
            </div>

            <!-- DASHBOARD STATS SECTION - ADDED -->
            <div class="dashboard-stats">
                <div class="stat-card">
                    <div class="stat-icon in-progress">
                        <i class="fas fa-clock"></i>
                    </div>
                    <div class="stat-content">
                        <h3 class="stat-number">{{ todayStats.in_progress || 0 }}</h3>
                        <p class="stat-label">In Session</p>
                        <p class="stat-subtitle">{{ getWaitingCount() }} waiting in queue</p>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon cancel">
                        <i class="fa-solid fa-circle-xmark"></i>
                    </div>
                    <div class="stat-content">
                        <h3 class="stat-number">{{ todayStats.cancelled || 0 }}</h3>
                        <p class="stat-label">Today's Cancellations</p>
                        <p class="stat-subtitle">{{ todayStats.no_show || 0 }} no show for today</p>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon completed">
                        <i class="fas fa-check-circle"></i>
                    </div>
                    <div class="stat-content">
                        <h3 class="stat-number">{{ todayStats.completed || 0 }}</h3>
                        <p class="stat-label">Completed Today</p>
                        <p class="stat-subtitle">Services finished </p>
                    </div>
                </div>

                <div class="stat-card">
                    <div class="stat-icon revenue">
                        <i class="fas fa-money-bill-wave"></i>
                    </div>
                    <div class="stat-content">
                        <h3 class="stat-number">₱{{ calculateTodayRevenue().toLocaleString() }}</h3>
                        <p class="stat-label">Today's Revenue</p>
                        <p class="stat-subtitle">Appointment earnings</p>
                    </div>
                </div>
            </div>

            <div class="tabs-nav">
                <button @click="activeTab = 'today'; fetchAppointments()"
                    :class="['tab-btn', { active: activeTab === 'today' }]">
                    <i class="fas fa-clock"></i>
                    <span>Today ({{ todayAppointmentsCount }})</span>
                </button>

                <button @click="activeTab = 'upcoming'; fetchAppointments()"
                    :class="['tab-btn', { active: activeTab === 'upcoming' }]">
                    <i class="fas fa-calendar-plus"></i>
                    <span>Upcoming ({{ upcomingAppointmentsCount }})</span>
                </button>
                <button @click="activeTab = 'all'; fetchAppointments()"
                    :class="['tab-btn', { active: activeTab === 'all' }]">
                    <i class="fas fa-list"></i>
                    <span>All Appointments ({{ allAppointmentsCount }})</span>
                </button>
            </div>

            <div class="appointments-section" v-if="currentTabAppointments.length > 0">
                <div class="appointments-grid">
                    <div v-for="appointment in paginatedAppointments" :key="appointment.id" class="appointment-card"
                        :class="appointment.status">
                        <div class="card-header">
                            <div class="header-left">
                                <div class="appointment-id">#{{ appointment.id }}</div>
                                <div v-if="['waiting', 'in_progress'].includes(appointment.status)" class="queue-badge">
                                    Queue: {{ computeQueueNumber(appointment) }}
                                </div>
                            </div>
                            <span class="status-badge" :class="appointment.status">
                                {{ formatStatus(appointment.status) }}
                            </span>
                        </div>

                        <div class="card-content">
                            <div class="appointment-info">
                                <div class="customer-info">
                                    <h4>{{ appointment.owner?.name || appointment.owner_name }}</h4>
                                    <p class="contact-info">
                                        <i class="fas fa-phone"></i>
                                        {{ appointment.owner?.phone || appointment.phone_number || 'No phone' }}
                                    </p>
                                </div>

                                <div class="pet-service-info">
                                    <div class="pet-info">
                                        <i class="fas fa-paw"></i>
                                        <span>{{ appointment.pet?.name || 'Unknown Pet' }}</span>
                                        <span class="pet-details">({{ appointment.pet?.breed || 'Mixed' }}, {{
                                            appointment.pet?.size || 'Medium' }})</span>
                                    </div>

                                    <!-- Consolidated Services & Pricing Container -->
                                    <div class="services-list">
                                        <!-- Check if this is a grouped service appointment -->
                                        <div v-if="appointment.services && appointment.services.length > 1"
                                            class="service-group">
                                            <div class="service-header">
                                                <i class="fas fa-layer-group"></i>
                                                <span class="service-name">{{ appointment.package_name || 'Service Package'
                                                }}</span>
                                            </div>
                                        </div>

                                        <!-- Single main service display -->
                                        <div v-else class="service-item">
                                            <span class="service-name">
                                                <!-- <i class="fas fa-cut"></i> -->
                                                {{ appointment.service_name }}
                                            </span>
                                            <span class="service-price">₱{{ parseFloat(appointment.base_price).toFixed(2)
                                            }}</span>
                                        </div>

                                        <!-- Additional/Add-on services -->
                                        <div
                                            v-if="appointment.additional_services && appointment.additional_services.length > 0">
                                            <div v-for="service in appointment.additional_services" :key="service.id"
                                                class="service-item addon">
                                                <span class="service-name">
                                                    <i class="fas fa-plus addon-indicator" title="Add-on service"></i>
                                                    {{ service.name }}
                                                </span>
                                                <span class="service-price">₱{{ parseFloat(service.price).toFixed(2)
                                                }}</span>
                                            </div>
                                        </div>

                                        <!-- Matted Coat Fee -->
                                        <div v-if="appointment.matted_coat_fee && parseFloat(appointment.matted_coat_fee) > 0"
                                            class="service-item matted-fee">
                                            <span class="service-name">Matted Coat Fee</span>
                                            <span class="service-price">₱{{
                                                parseFloat(appointment.matted_coat_fee).toFixed(2) }}</span>
                                        </div>

                                        <!-- Total -->
                                        <div class="services-total">
                                            <span>Total Amount:</span>
                                            <span>₱{{ parseFloat(appointment.total_amount).toFixed(2) }}</span>
                                        </div>
                                    </div>

                                </div>
                                <div class="schedule-info">
                                    <div class="preferred-schedule">
                                        <i class="fas fa-calendar"></i>
                                        <span>{{ formatDate(appointment.preferred_date) }}</span>
                                        <span class="time">{{ formatTime(appointment.preferred_time) }}</span>
                                    </div>

                                    <!-- Show actual date for waiting and in_progress appointments -->
                                    <div v-if="(appointment.status === 'waiting' || appointment.status === 'in_progress') && appointment.actual_date"
                                        class="actual-schedule">
                                        <i class="fas fa-clock"></i>
                                        <span>Marked as {{ formatStatus(appointment.status) }}: {{
                                            formatDate(appointment.actual_date) }} {{
        formatTime(appointment.actual_time) }}</span>
                                    </div>

                                    <div v-else-if="appointment.actual_date" class="actual-schedule">
                                        <i class="fas fa-calendar-check"></i>
                                        <span>Actual: {{ formatDate(appointment.actual_date) }} {{
                                            formatTime(appointment.actual_time) }}</span>
                                    </div>
                                </div>

                                <!-- Special Notes -->
                                <div v-if="appointment.special_notes" class="special-notes">
                                    <i class="fas fa-sticky-note"></i>
                                    <span>{{ appointment.special_notes }}</span>
                                </div>

                                <div v-if="appointment.groomer_name || appointment.groomer_id" class="groomer-info">
                                    <i class="fas fa-user"></i>
                                    <span>Groomer: {{ appointment.groomer_name || 'Assigned' }}</span>
                                </div>

                                <div v-if="appointment.status === 'waiting' && !appointment.groomer_id"
                                    class="groomer-warning">
                                    <i class="fas fa-exclamation-triangle"></i>
                                    <span>No groomer assigned yet. Please assign one.</span>
                                </div>

                            </div>
                        </div>

                        <div class="card-actions">
                            <template v-if="appointment.status === 'pending'">
                                <button @click="confirmAppointment(appointment.id)" class="action-btn confirm-btn">
                                    <i class="fa-solid fa-check"></i>
                                    <span class="btn-text">Confirm</span>
                                </button>
                                <button @click="showRescheduleModal(appointment)" class="action-btn reschedule-btn">
                                    <i class="fas fa-calendar-alt"></i>
                                    <span class="btn-text">Reschedule</span>
                                </button>
                                <button @click="cancelAppointmentWithConfirm(appointment.id)" class="action-btn cancel-btn">
                                    <i class="fa-solid fa-xmark"></i>
                                    <span class="btn-text">Cancel</span>
                                </button>
                                <button @click="viewDetails(appointment)" class="action-btn view-btn">
                                    <i class="fas fa-eye"></i>
                                    <span class="btn-text">Details</span>
                                </button>
                            </template>

                            <template v-else-if="appointment.status === 'confirmed'">
                                <button @click="markAsWaiting(appointment.id)" class="action-btn wait-btn">
                                    <i class="fas fa-clock"></i>
                                    <span class="btn-text">Wait</span>
                                </button>
                                <button @click="showRescheduleModal(appointment)" class="action-btn reschedule-btn">
                                    <i class="fas fa-calendar-alt"></i>
                                    <span class="btn-text">Reschedule</span>
                                </button>
                                <button @click="showAddOnServiceModal(appointment)" class="action-btn addon-btn">
                                    <i class="fas fa-plus"></i>
                                    <span class="btn-text">Service</span>
                                </button>
                                <button @click="showAssignGroomerModal(appointment)" class="action-btn assign-btn">
                                    <i :class="appointment.groomer_id ? 'fas fa-user-edit' : 'fa-solid fa-user-plus'"></i>
                                    <span class="btn-text">{{ appointment.groomer_id ? 'Change' : 'Assign' }}</span>
                                </button>
                                <button @click="confirmMarkAsNoShow(appointment.id)" class="action-btn no-show-btn">
                                    <i class="fas fa-user-times"></i>
                                    <span class="btn-text">No Show</span>
                                </button>
                                <button @click="viewDetails(appointment)" class="action-btn view-btn">
                                    <i class="fas fa-eye"></i>
                                    <span class="btn-text">Details</span>
                                </button>
                            </template>

                            <template v-else-if="appointment.status === 'waiting'">
                                <button @click="startAppointment(appointment.id)" class="action-btn start-btn"
                                    :class="{ 'disabled-btn': !appointment.groomer_id }"
                                    :title="!appointment.groomer_id ? 'Please assign a groomer first' : 'Start grooming session'">
                                    <i class="fas fa-play"></i>
                                    <span class="btn-text">Start</span>
                                </button>
                                <button @click="showAddOnServiceModal(appointment)" class="action-btn addon-btn">
                                    <i class="fas fa-plus"></i>
                                    <span class="btn-text">Service</span>
                                </button>
                                <button @click="showAssignGroomerModal(appointment)" class="action-btn assign-btn">
                                    <i :class="appointment.groomer_id ? 'fas fa-user-edit' : 'fa-solid fa-user-plus'"></i>
                                    <span class="btn-text">{{ appointment.groomer_id ? 'Change' : 'Assign' }}</span>
                                </button>

                                <button @click="viewDetails(appointment)" class="action-btn view-btn">
                                    <i class="fas fa-eye"></i>
                                    <span class="btn-text">Details</span>
                                </button>
                            </template>

                            <template v-else-if="appointment.status === 'in_progress'">
                                <button @click="completeAppointment(appointment.id)" class="action-btn complete-btn">
                                    <i class="fa-solid fa-check-double"></i>
                                    <span class="btn-text">End</span>
                                </button>
                                <div class="session-timer">
                                    <i class="fas fa-clock"></i>
                                    {{ sessionDurations[appointment.id] || getDisplayDuration(appointment) }}
                                </div>
                                <button @click="viewDetails(appointment)" class="action-btn view-btn">
                                    <i class="fas fa-eye"></i>
                                    <span class="btn-text">Details</span>
                                </button>
                            </template>

                            <template v-else-if="appointment.status === 'completed'">
                                <!-- Only show Upload button if images haven't been uploaded yet -->
                                <button v-if="!appointment.has_images" @click="showUploadModal(appointment)"
                                    class="action-btn upload-btn">
                                    <i class="fas fa-camera"></i>
                                    <span class="btn-text">Upload</span>
                                </button>

                                <button @click="viewDetails(appointment)" class="action-btn view-btn">
                                    <i class="fas fa-eye"></i>
                                    <span class="btn-text">Details</span>
                                </button>
                            </template>

                            <template v-else>
                                <button @click="viewDetails(appointment)" class="action-btn view-btn">
                                    <i class="fas fa-eye"></i>
                                    <span class="btn-text">Details</span>
                                </button>
                            </template>
                        </div>
                    </div>
                </div>
                <Pagination :total-items="currentTabAppointments.length" :items-per-page="itemsPerPage"
                    :current-page="currentPage" @page-changed="handlePageChange" item-label="Appointments" />
            </div>


            <div v-else class="empty-state">
                <div class="empty-state-content">
                    <img src="/empty-calendar-paw.png" alt="No Appointments" class="empty-icon" />
                    <h2 class="title">No Appointments Found</h2>
                    <p class="subtitle">{{ getEmptyStateMessage() }}</p>
                </div>
            </div>

<!-- // src\views\staff\Appointments.vue -->
            <!-- ADD ON SERVICES MODAL -->
            <AddServiceModal :showModal="showAddOnModal" :appointment="selectedAppointment"
                :availableServices="availableServices" @close="closeAddOnModal" @services-added="onServicesAdded"
                @services-loaded="handleServicesLoaded" />

            <!-- GROOMER ASSIGNED MODAL -->
            <GroomerAssignmentModal :show="showAssignModal" :appointment="selectedAppointment"
                @close="handleGroomerModalClose" @groomer-assigned="handleGroomerAssigned" />
            <!-- APPOINTMENT DETAILS MODAL -->
            <AppointmentDetailsModal :show="showDetailsModal" :appointment="selectedDetailAppointment"
                @close="closeDetailsModal" @appointment-updated="handleAppointmentUpdated" @edit="handleEditAppointment"
                @assign-groomer="handleAssignGroomerFromDetails" @add-service="handleAddServiceFromDetails" />

            <!-- RESCHEDULE MODAL -->
            <RescheduleModal :show="showRescheduleModalFlag" :appointment="selectedAppointment"
                @close="closeRescheduleModal" @appointment-rescheduled="handleAppointmentRescheduled" />

            <!-- CANCELLATION MODAL -->
            <AppointmentCancellation :isVisible="showCancellationModal"
                :appointment="selectedAppointmentForCancellation || {}" @close="showCancellationModal = false"
                @appointment-cancelled="handleAppointmentCancelled" />
            <!-- UPLOAD MODAL -->
            <UploadModal :show="showUploadModalFlag" :appointment="selectedUploadAppointment" @close="closeUploadModal"
                @images-uploaded="handleImagesUploaded" />
        </div>

    </div>  </div>
</template>
  
<script>
import StaffSidebar from '@/components/staff/StaffSidebar.vue';
import StaffNavbar from '@/components/staff/StaffNavbar.vue';
import AddServiceModal from '@/components/staff/AppointmentAddOnService.vue';
import GroomerAssignmentModal from '@/components/staff/AppointmentGroomerAssign.vue';
import AppointmentDetailsModal from '@/components/owner/AppointmentDetails.vue';
import RescheduleModal from '@/components/staff/AppointmentReschedule.vue';
import UploadModal from '@/components/staff/AppointmentUploadPhoto.vue';
import AppointmentCancellation from '@/components/staff/AppointmentCancellation.vue';
import Pagination from '@/components/Pagination.vue';
import socketService from '@/services/socketService';
import axios from 'axios';
import Swal from 'sweetalert2';

export default {
    components: {
        StaffSidebar, StaffNavbar,
        AddServiceModal, 
        GroomerAssignmentModal, 
        AppointmentDetailsModal, 
        Pagination, 
        RescheduleModal, 
        UploadModal, 
        AppointmentCancellation,
    },

    computed: {
        currentQueueDisplay() {
            // Get all in-progress appointments for today
            const today = new Date().toISOString().split('T')[0];
            const inProgress = this.appointments.filter(a => {
                const date = a.preferred_date ? String(a.preferred_date).split('T')[0] : null;
                return a.status === 'in_progress' && date === today;
            });

            if (inProgress.length === 0) return '0';

            // Get queue numbers and sort them
            const queueNumbers = inProgress
                .map(a => this.computeQueueNumber(a))
                .filter(n => n !== null && n !== undefined)
                .sort((a, b) => a - b);

            return queueNumbers.length > 0 ? queueNumbers.join(', ') : '0';
        },
        // Calculate counts that persist regardless of active tab
        allAppointmentsCount() {
            return this.appointments.length;
        },
        paginatedAppointments() {
            const appointments = this.currentTabAppointments;
            const start = (this.currentPage - 1) * this.itemsPerPage;
            const end = start + this.itemsPerPage;
            return appointments.slice(start, end);
        },
        todayAppointmentsCount() {
    const today = new Date();
    const todayString = today.toLocaleDateString('en-CA');

    return this.appointments.filter(a => {
        // For no_show appointments, only include if they were SCHEDULED for today
        if (a.status === 'no_show') {
            let appointmentDate = null;
            if (a.preferred_date) {
                const preferredDate = new Date(a.preferred_date);
                appointmentDate = preferredDate.toLocaleDateString('en-CA');
            }
            return appointmentDate === todayString;
        }

        // For waiting appointments, check if they were marked as waiting today
        if (a.status === 'waiting') {
            const updatedDate = a.updated_at ? new Date(a.updated_at).toLocaleDateString('en-CA') : null;
            if (updatedDate === todayString) {
                return true;
            }
        }

        // For other appointments, check scheduled date
        let appointmentDate = null;

        if (a.actual_date) {
            const actualDate = new Date(a.actual_date);
            appointmentDate = actualDate.toLocaleDateString('en-CA');
        } else if (a.preferred_date) {
            const preferredDate = new Date(a.preferred_date);
            appointmentDate = preferredDate.toLocaleDateString('en-CA');
        }

        if (!appointmentDate) return false;

        return appointmentDate === todayString;
    }).length;
},
        upcomingAppointmentsCount() {
            const today = new Date().toISOString().split('T')[0];
            return this.appointments.filter(a => {
                const appointmentDate = a.preferred_date ? a.preferred_date.split('T')[0] : null;
                if (!appointmentDate) return false;

                // EXCLUDE waiting and in_progress appointments from upcoming count
                if (['waiting', 'in_progress'].includes(a.status)) {
                    return false;
                }

                const isUpcomingDate = appointmentDate >= today;
                const isActiveStatus = ['pending', 'confirmed'].includes(a.status);
                return isUpcomingDate && isActiveStatus;
            }).length;
        },

        // Get the actual appointments for the active tab
        currentTabAppointments() {
            console.log('🔍 Computing currentTabAppointments for tab:', this.activeTab);
            console.log('🔍 Total appointments available:', this.appointments.length);

            let tabAppointments = [];

            switch (this.activeTab) {
                case 'today':
                    tabAppointments = this.getTodayAppointments();
                    console.log('🔍 Today appointments:', tabAppointments.length);
                    break;
                case 'upcoming':
                    tabAppointments = this.getUpcomingAppointments();
                    console.log('🔍 Upcoming appointments:', tabAppointments.length);
                    break;
                default:
                    tabAppointments = this.applyAdditionalFilters(this.appointments);
                    console.log('🔍 All appointments (filtered):', tabAppointments.length);
                    break;
            }

            return tabAppointments;
        }
    },
    data() {
        return {
            // Main data
            appointments: [],
            filteredAppointments: [],
            availableServices: [],


            // Tab management
            activeTab: 'today',
            tabs: [
                { key: 'all', label: 'All Appointments', icon: 'fas fa-list', count: 0 },
                { key: 'today', label: 'Today', icon: 'fas fa-calendar-day', count: 0 },
                { key: 'upcoming', label: 'Upcoming', icon: 'fas fa-calendar-plus', count: 0 }
            ],

            // Filter states
            searchTerm: '',
            selectedStatusFilter: '',
            selectedDateFilter: '',
            selectedServiceFilter: '',

            // Stats
            todayStats: {},

            // Modal states
            showAssignModal: false,
            showAddOnModal: false,
            showRescheduleModalFlag: false,
            showDetailsModal: false,

            selectedDetailAppointment: null,
            selectedAppointment: null,

            showUploadModalFlag: false,
            selectedUploadAppointment: null,

            showCancellationModal: false,
            selectedAppointmentForCancellation: null,

            isUpdatingAppointments: false,
            isFetchingAppointments: false,

            // Pagination
            currentPage: 1,
            itemsPerPage: 8,
            // Form data

            selectedAddOnService: '',
            rescheduleForm: {
                date: '',
                time: '',
                notes: ''
            },
            // Session timers like Walk-In
            sessionTimers: {},
            sessionDurations: {},
            globalTimer: null,

            // NEW: Socket.io status
            isSocketConnected: false,
            socketReconnectAttempts: 0,
            dashboardStats: {
                totalAppointments: 0,
                todayRevenue: 0,
                inProgress: 0,
                completedToday: 0
            }
        };
    },
    async created() {
        await this.fetchInitialData();
        this.initializeSocket();
    },
    mounted() {
        // Start timers for appointments that are already in progress
        this.$nextTick(() => {
            this.appointments.forEach(appointment => {
                if (appointment.status === 'in_progress') {
                    this.startSessionTimer(appointment.id);
                }
            });
        });

        // Start global timer to refresh durations every second
        this.globalTimer = setInterval(() => {
            // The individual timers handle the updates, this is just a fallback
            this.$forceUpdate();
        }, 1000);
    },
    beforeUnmount() {
        // Clean up Socket.io
        socketService.disconnect();

        // Clean up timers
        Object.keys(this.sessionTimers).forEach(id => this.stopSessionTimer(Number(id)));
        if (this.globalTimer) clearInterval(this.globalTimer);
    },
    methods: {
        debugNoShowCount() {
    const today = new Date();
    const todayString = today.toLocaleDateString('en-CA');
    
    console.log('=== DEBUG NO SHOW COUNT ===');
    console.log('Today string:', todayString);
    console.log('Total appointments:', this.appointments.length);
    
    const noShowAppointments = this.appointments.filter(a => a.status === 'no_show');
    console.log('All no-show appointments:', noShowAppointments);
    
    const todayNoShow = this.appointments.filter(a => {
        if (a.status !== 'no_show') return false;
        
        console.log(`Checking appointment ${a.id}:`, {
            status: a.status,
            preferred_date: a.preferred_date,
            actual_date: a.actual_date,
            updated_at: a.updated_at
        });
        
        // Check actual_date first
        if (a.actual_date) {
            const actualDate = new Date(a.actual_date).toLocaleDateString('en-CA');
            console.log(`  actual_date check: ${actualDate} === ${todayString} = ${actualDate === todayString}`);
            if (actualDate === todayString) return true;
        }
        
        // Check preferred_date
        if (a.preferred_date) {
            const preferredDate = new Date(a.preferred_date).toLocaleDateString('en-CA');
            console.log(`  preferred_date check: ${preferredDate} === ${todayString} = ${preferredDate === todayString}`);
            if (preferredDate === todayString) return true;
        }
        
        // Check updated_at (when marked as no-show)
        if (a.updated_at) {
            const updatedDate = new Date(a.updated_at).toLocaleDateString('en-CA');
            console.log(`  updated_at check: ${updatedDate} === ${todayString} = ${updatedDate === todayString}`);
            if (updatedDate === todayString) return true;
        }
        
        return false;
    });
    
    console.log('Today no-show count:', todayNoShow.length);
    console.log('Today no-show appointments:', todayNoShow);
    console.log('=== END DEBUG ===');
    
    return todayNoShow.length;
},
        getWaitingCount() {
  const today = new Date().toLocaleDateString('en-CA');
  
  return this.appointments.filter(a => {
    // Check if appointment is waiting and for today
    if (a.status !== 'waiting') return false;
    
    // Check if it was marked as waiting today
    const updatedDate = a.updated_at ? new Date(a.updated_at).toLocaleDateString('en-CA') : null;
    if (updatedDate === today) return true;
    
    // Check if scheduled for today
    let appointmentDate = null;
    if (a.actual_date) {
      const actualDate = new Date(a.actual_date);
      appointmentDate = actualDate.toLocaleDateString('en-CA');
    } else if (a.preferred_date) {
      const preferredDate = new Date(a.preferred_date);
      appointmentDate = preferredDate.toLocaleDateString('en-CA');
    }
    
    return appointmentDate === today;
  }).length;
},
        // NEW: Calculate today's revenue
        calculateTodayRevenue() {
        const today = new Date().toLocaleDateString('en-CA');
        let revenue = 0;

        this.appointments.forEach(appointment => {
            let appointmentDate = null;

            // Check if appointment is for today
            if (appointment.actual_date) {
                const actualDate = new Date(appointment.actual_date);
                appointmentDate = actualDate.toLocaleDateString('en-CA');
            } else if (appointment.preferred_date) {
                const preferredDate = new Date(appointment.preferred_date);
                appointmentDate = preferredDate.toLocaleDateString('en-CA');
            }

            // Only include revenue from COMPLETED appointments for today
            if (appointmentDate === today && appointment.status === 'completed') {
                // if (appointmentDate === today && ['completed', 'in_progress'].includes(appointment.status)) {
                revenue += parseFloat(appointment.total_amount || 0);
            }
        });

        return revenue;
    },

        // NEW: Initialize Socket.io connection
        initializeSocket() {
            try {
                // Connect to Socket.io
                const connected = socketService.connect();

                if (!connected) {
                    console.warn('Socket.io connection failed initially');
                    return;
                }

                // Listen for connection status changes
                window.addEventListener('socket-connected', () => {
                    this.isSocketConnected = true;
                    this.socketReconnectAttempts = 0;
                    console.log('✅ Socket.io connected successfully');
                });

                window.addEventListener('socket-disconnected', (event) => {
                    this.isSocketConnected = false;
                    console.warn('⚠️ Socket.io disconnected:', event.detail);
                });

                window.addEventListener('socket-error', (event) => {
                    this.isSocketConnected = false;
                    console.error('❌ Socket.io error:', event.detail);
                });

                // Listen for real-time notifications
                socketService.on('new-notification', this.handleRealTimeNotification);

            } catch (error) {
                console.error('Error initializing socket:', error);
            }
        },

        // NEW: Handle real-time notifications
        handleRealTimeNotification(data) {
            console.log('📨 Real-time notification received:', data);

            const notification = data.notification;

            // Update unread count (if you have this state)
            if (this.unreadCount !== undefined) {
                this.unreadCount++;
            }

            // Show desktop notification
            this.showDesktopNotification(notification);

            // If this notification is about an appointment we're viewing, refresh data
            if (notification.appointment_id) {
                this.refreshAppointmentData(notification.appointment_id);
            }

            // Show success message for certain notification types
            if (notification.type === 'appointment') {
                this.showNotificationToast(notification);
            }
        },

        // NEW: Show desktop notification
        showDesktopNotification(notification) {
            if (!('Notification' in window)) return;

            if (Notification.permission === 'default') {
                Notification.requestPermission().then(permission => {
                    if (permission === 'granted') {
                        this.createNotification(notification);
                    }
                });
            } else if (Notification.permission === 'granted') {
                this.createNotification(notification);
            }
        },

        // NEW: Create browser notification
        createNotification(notification) {
            const notificationOptions = {
                body: notification.message,
                icon: '/favicon.ico',
                tag: 'pet-grooming-notification'
            };

            const desktopNotification = new Notification(notification.title, notificationOptions);

            // Handle click on notification
            desktopNotification.onclick = () => {
                window.focus();

                // If this is an appointment notification, open the appointment
                if (notification.appointment_id) {
                    this.viewAppointmentDetails(notification.appointment_id);
                }

                desktopNotification.close();
            };

            // Auto-close after 5 seconds
            setTimeout(() => {
                desktopNotification.close();
            }, 5000);
        },

        // NEW: Show notification toast
        showNotificationToast(notification) {
            Swal.fire({
                title: notification.title,
                text: notification.message,
                icon: 'info',
                timer: 4000,
                showConfirmButton: false,
                position: 'top-end',
                toast: true,
                timerProgressBar: true
            });
        },

        computeQueueNumber(appointment) {
            if (!appointment) return null;

            const today = new Date().toLocaleDateString('en-CA');

            // If appointment has queue_date, check if it's for today
            if (appointment.queue_date) {
                const queueDate = new Date(appointment.queue_date).toLocaleDateString('en-CA');
                if (queueDate !== today) {
                    return null; // Queue number is for a different day
                }
            }

            // Return the queue number if it exists and is for today
            return appointment.daily_queue_number || null;
        },

        // NEW: Refresh appointment data when we receive updates
        async refreshAppointmentData(appointmentId) {
            try {
                console.log('🔄 Refreshing appointment data due to real-time update:', appointmentId);

                // Refresh the specific appointment using staff API
                const token = localStorage.getItem('authToken');
                const response = await axios.get(`http://localhost:3000/api/staff/appointments/${appointmentId}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });

                if (response.data.success) {
                    const updatedAppointment = response.data.data;

                    // Update the appointment in our local array
                    const index = this.appointments.findIndex(a => a.id === appointmentId);
                    if (index !== -1) {
                        this.appointments[index] = updatedAppointment;

                        // If this appointment is currently being viewed in a modal, update that too
                        if (this.selectedDetailAppointment && this.selectedDetailAppointment.id === appointmentId) {
                            this.selectedDetailAppointment = { ...updatedAppointment };
                        }

                        console.log('✅ Appointment updated from real-time notification');
                    }
                }
            } catch (error) {
                console.error('Error refreshing appointment data:', error);
            }
        },

        // NEW: View appointment details by ID
        async viewAppointmentDetails(appointmentId) {
            try {
                const appointment = this.appointments.find(a => a.id === appointmentId);
                if (appointment) {
                    this.viewDetails(appointment);
                } else {
                    // Fetch the appointment if not in current list using staff API
                    const token = localStorage.getItem('authToken');
                    const response = await axios.get(`http://localhost:3000/api/staff/appointments/${appointmentId}`, {
                        headers: { Authorization: `Bearer ${token}` }
                    });

                    if (response.data.success) {
                        this.viewDetails(response.data.data);
                    }
                }
            } catch (error) {
                console.error('Error viewing appointment details:', error);
            }
        },

        // Add this helper method to compare times properly
        compareTimes(timeA, timeB) {
            if (!timeA || !timeB) return 0;

            // Convert both times to minutes since midnight for proper comparison
            const getMinutes = (timeStr) => {
                if (!timeStr) return 0;

                // Handle both 12-hour and 24-hour formats
                let hours, minutes;

                if (timeStr.includes('AM') || timeStr.includes('PM')) {
                    // 12-hour format
                    const [timePart, period] = timeStr.split(' ');
                    [hours, minutes] = timePart.split(':').map(Number);

                    if (period === 'PM' && hours !== 12) hours += 12;
                    if (period === 'AM' && hours === 12) hours = 0;
                } else {
                    // 24-hour format
                    [hours, minutes] = timeStr.split(':').map(Number);
                }

                return hours * 60 + (minutes || 0);
            };

            return getMinutes(timeA) - getMinutes(timeB);
        },
        startSessionTimer(appointmentId) {
            this.stopSessionTimer(appointmentId);

            // Store the exact start time when timer begins
            const startTime = Date.now(); // Use timestamp instead of Date object

            // Start with 1 second
            this.sessionDurations[appointmentId] = '00:00:01';

            this.sessionTimers[appointmentId] = setInterval(() => {
                const now = Date.now();
                const diffMs = now - startTime;
                const diffSecs = Math.max(Math.floor(diffMs / 1000), 1);

                const hours = Math.floor(diffSecs / 3600);
                const minutes = Math.floor((diffSecs % 3600) / 60);
                const seconds = diffSecs % 60;

                this.sessionDurations[appointmentId] =
                    `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
            }, 1000);
        },
        stopSessionTimer(appointmentId) {
            if (this.sessionTimers[appointmentId]) {
                clearInterval(this.sessionTimers[appointmentId]);
                delete this.sessionTimers[appointmentId];
            }
            if (this.sessionDurations[appointmentId]) {
                delete this.sessionDurations[appointmentId];
            }
        },
        getSessionDurationFromDate(startDateObj) {
            if (!startDateObj || isNaN(startDateObj.getTime())) {
                return '00:00:01';
            }

            const now = new Date();
            const diffMs = now - startDateObj;
            const diffSecs = Math.max(Math.floor(diffMs / 1000), 1);

            // Calculate hours, minutes, seconds
            const hours = Math.floor(diffSecs / 3600);
            const minutes = Math.floor((diffSecs % 3600) / 60);
            const seconds = diffSecs % 60;

            // Always return HH:MM:SS format
            return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }
        ,
        // Build a Date from appointment's (actual_date/time) else preferred
        getAppointmentStartDate(appointment) {
            if (!appointment) return null;
            const dateStr = (appointment.actual_date || appointment.preferred_date || '').toString().split('T')[0];
            const timeStr = (appointment.actual_time || appointment.preferred_time || '').toString();
            if (!dateStr || !timeStr) return null;
            const normTime = this.normalizeTimeTo24(timeStr);
            const isoLike = `${dateStr}T${normTime}`;
            const d = new Date(isoLike);
            if (!isNaN(d.getTime())) return d;
            // Fallback: try space separator
            const d2 = new Date(`${dateStr} ${normTime}`);
            return isNaN(d2.getTime()) ? null : d2;
        },
        // Normalize common 12h/24h to HH:MM:SS
        normalizeTimeTo24(timeStr) {
            if (!timeStr) return '';
            const s = String(timeStr).trim();
            // Already like HH:MM:SS
            if (/^\d{2}:\d{2}:\d{2}$/.test(s)) return s;
            // HH:MM
            if (/^\d{2}:\d{2}$/.test(s)) return `${s}:00`;
            // 12-hour like 1:23 PM or 01:23 PM
            const m = s.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
            if (m) {
                let hours = parseInt(m[1], 10);
                const minutes = m[2];
                const ampm = m[3].toUpperCase();
                if (ampm === 'AM' && hours === 12) hours = 0;
                if (ampm === 'PM' && hours !== 12) hours += 12;
                return `${hours.toString().padStart(2, '0')}:${minutes}:00`;
            }
            // If only HH (rare), pad
            if (/^\d{1,2}$/.test(s)) return `${s.padStart(2, '0')}:00:00`;
            return s; // last resort
        },
        getDisplayDuration(appointment) {
            if (this.sessionDurations[appointment.id]) {
                return this.sessionDurations[appointment.id];
            }

            if (appointment.status !== 'in_progress') {
                return '00:00:00';
            }

            // Use session_start_time instead of actual_time for duration calculation
            let startTime = null;

            if (appointment.session_start_time) {
                startTime = new Date(appointment.session_start_time);
            } else if (appointment.actual_time && appointment.status === 'in_progress') {
                // Fallback to actual_time only if no session_start_time
                const today = new Date();
                const [hours, minutes, seconds = '00'] = appointment.actual_time.split(':');
                startTime = new Date(today.getFullYear(), today.getMonth(), today.getDate(),
                    parseInt(hours), parseInt(minutes), parseInt(seconds));
            }

            if (!startTime || isNaN(startTime.getTime())) {
                return '00:00:01';
            }

            const now = new Date();
            const diffMs = Math.abs(now - startTime);
            const diffSecs = Math.floor(diffMs / 1000);

            const hours = Math.floor(diffSecs / 3600);
            const minutes = Math.floor((diffSecs % 3600) / 60);
            const seconds = diffSecs % 60;

            return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        },
        // Robust parser for MySQL timestamps (as string) without timezone
        parseSqlDateTime(ts) {
            if (!ts || typeof ts !== 'string') return new Date(ts);
            const s = ts.replace('T', ' ').trim();
            const parts = s.split(' ');
            if (parts.length < 2) return new Date(ts);
            const [datePart, timePart] = parts;
            const [y, m, d] = datePart.split('-').map(n => parseInt(n, 10));
            const [hh, mm, ssRaw] = timePart.split(':');
            const h = parseInt(hh, 10) || 0;
            const mi = parseInt(mm, 10) || 0;
            const se = parseInt(ssRaw, 10) || 0;
            // Construct as LOCAL time to avoid unintended UTC shifts
            return new Date(y, (m || 1) - 1, d || 1, h, mi, se);
        },
        // In your Vue component, add this method
        async fetchCurrentQueue() {
            try {
                const token = localStorage.getItem('authToken');
                const response = await axios.get(
                    'http://localhost:3000/api/staff/appointments/queue/current',
                    { headers: { Authorization: `Bearer ${token}` } }
                );

                if (response.data.success) {
                    // Update appointments with daily queue numbers
                    response.data.data.forEach(queueAppointment => {
                        const index = this.appointments.findIndex(a => a.id === queueAppointment.id);
                        if (index !== -1) {
                            this.appointments[index].daily_queue_number = queueAppointment.queue_number;
                            this.appointments[index].queue_date = queueAppointment.queue_date;
                        }
                    });
                }
            } catch (error) {
                console.error('Error fetching today queue:', error);
            }
        },
        async fetchInitialData() {
            console.log('🚀 === FETCHING INITIAL DATA ===');
            try {
                console.log('🚀 Step 1: Fetching appointments...');
                await this.fetchAppointments(); // Wait for appointments first

                console.log('🚀 Step 2: Fetching stats and services...');
                await Promise.all([
                    this.fetchAppointmentStats(), // Now this will have appointments
                    this.fetchAvailableServices(),
                ]);
                console.log('🚀 All initial data fetched successfully');
            } catch (error) {
                console.error('🚀 ❌ Error fetching initial data:', error);
            }
            console.log('🚀 === END INITIAL DATA FETCH ===');
        },
        showRescheduleModal(appointment) {
            console.log('Opening reschedule modal for appointment:', appointment.id);
            this.selectedAppointment = appointment;
            this.showRescheduleModalFlag = true;  // ✅ FIXED: Use the data property name
        },
        handleAppointmentUpdated(updatedAppointment) {
            console.log('Parent received updated appointment:', updatedAppointment);

            if (updatedAppointment.owner && !updatedAppointment.profile_photo_url && updatedAppointment.owner.profile_photo_url) {
                updatedAppointment.profile_photo_url = updatedAppointment.owner.profile_photo_url;
            }

            this.selectedDetailAppointment = { ...updatedAppointment };

            const index = this.appointments.findIndex(apt => apt.id === updatedAppointment.id);
            if (index !== -1) {
                this.appointments[index] = {
                    ...this.appointments[index],
                    ...updatedAppointment
                };
            }

            console.log('Appointment data updated in parent component');
        },

        // Add this helper method to clean time values
        cleanTimeValue(timeStr) {
            if (!timeStr) return timeStr;

            const cleanTimeStr = String(timeStr).trim();

            // Remove duplicate AM/PM occurrences
            if (cleanTimeStr.match(/(AM.*AM|PM.*PM|AM.*PM|PM.*AM)/i)) {
                const timeMatch = cleanTimeStr.match(/(\d{1,2}:\d{2})/);
                if (timeMatch) {
                    const time = timeMatch[1];
                    const hasPM = cleanTimeStr.toLowerCase().includes('pm');
                    const ampm = hasPM ? 'PM' : 'AM';
                    return `${time} ${ampm}`;
                }
            }

            return cleanTimeStr;
        },
        closeRescheduleModal() {
            console.log('Closing reschedule modal');
            this.showRescheduleModalFlag = false;
            this.selectedAppointment = null;
        },

        async handleAppointmentRescheduled(eventData) {
            console.log('Appointment rescheduled successfully:', eventData);

            try {
                // Update the local appointment data if provided
                if (eventData.updatedAppointment) {
                    const appointmentIndex = this.appointments.findIndex(a => a.id === eventData.appointmentId);
                    if (appointmentIndex > -1) {
                        this.appointments[appointmentIndex] = eventData.updatedAppointment;
                        console.log('✅ Local appointment updated with new schedule');
                    }
                }

                // Refresh appointments and stats
                await this.fetchAppointments();
                await this.fetchAppointmentStats();

                console.log('✅ Appointment reschedule handled successfully');

            } catch (error) {
                console.error('❌ Error handling appointment reschedule:', error);
                // Fallback: refresh all appointments
                await this.fetchAppointments();
            }
        }
        ,
        handlePageChange(page) {
            this.currentPage = page;
            // Optionally scroll to top of appointments section
            this.$nextTick(() => {
                const appointmentsSection = this.$el.querySelector('.appointments-section');
                if (appointmentsSection) {
                    appointmentsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            });
        },

        resetPagination() {
            this.currentPage = 1;
        },
        async fetchAppointments() {
            console.log('🌐 === FETCH APPOINTMENTS DEBUG ===');
            console.log('🌐 activeTab:', this.activeTab);
            this.resetPagination();

            // Prevent multiple simultaneous fetches
            if (this.isFetchingAppointments) {
                console.log('🌐 ⚠️ Fetch already in progress, skipping...');
                return;
            }

            this.isFetchingAppointments = true;

            try {
                const token = localStorage.getItem('authToken');
                console.log('🌐 Auth token exists:', !!token);
                console.log('🌐 Auth token preview:', token ? token.substring(0, 20) + '...' : 'null');

                let url = 'http://localhost:3000/api/staff/appointments';
                console.log('🌐 Final request URL:', url);
                console.log('🌐 Making API request...');

                const response = await axios.get(url, {
                    headers: { Authorization: `Bearer ${token}` }
                });

                console.log('🌐 ✅ Response received!');
                console.log('🌐 Response status:', response.status);
                console.log('🌐 Response data structure:', Object.keys(response.data));
                console.log('🌐 Full response data:', response.data);

                // Check different possible response structures
                let appointmentsData = null;
                if (response.data.data) {
                    appointmentsData = response.data.data;
                    console.log('🌐 Using response.data.data');
                } else if (response.data.appointments) {
                    appointmentsData = response.data.appointments;
                    console.log('🌐 Using response.data.appointments');
                } else if (Array.isArray(response.data)) {
                    appointmentsData = response.data;
                    console.log('🌐 Using response.data directly (array)');
                }

                console.log('🌐 Appointments data:', appointmentsData);
                console.log('🌐 Appointments data length:', appointmentsData ? appointmentsData.length : 0);

                if (appointmentsData && Array.isArray(appointmentsData)) {
                    this.appointments = appointmentsData;
                    console.log('🌐 Updated appointments count:', this.appointments.length);

                    // Log first appointment for structure check
                    if (this.appointments.length > 0) {
                        console.log('🌐 First appointment sample:', this.appointments[0]);
                    }
                } else {
                    console.log('🌐 ❌ Invalid appointments data, setting to empty array');
                    console.log('🌐 Data type received:', typeof appointmentsData);
                    console.log('🌐 Is array?', Array.isArray(appointmentsData));
                    this.appointments = [];
                }

            } catch (error) {
                console.error('🌐 ❌ ERROR during fetch:', error);
                console.error('🌐 Error response:', error.response?.data);
                console.error('🌐 Error status:', error.response?.status);
                console.error('🌐 Error message:', error.message);
                this.appointments = [];
            } finally {
                this.isFetchingAppointments = false;
                console.log('🌐 === END FETCH DEBUG ===');
            }
        },

        async fetchAppointmentStats() {
    try {
        const today = new Date();
        const todayString = today.toLocaleDateString('en-CA');

        const todayAppointments = this.appointments.filter(a => {
            // For no_show appointments, only include if they were SCHEDULED for today
            if (a.status === 'no_show') {
                let appointmentDate = null;
                
                // Check preferred_date (original scheduled date)
                if (a.preferred_date) {
                    const preferredDate = new Date(a.preferred_date);
                    appointmentDate = preferredDate.toLocaleDateString('en-CA');
                    return appointmentDate === todayString;
                }
                return false;
            }

            // For waiting appointments, check if they were marked as waiting today
            if (a.status === 'waiting') {
                const updatedDate = a.updated_at ? new Date(a.updated_at).toLocaleDateString('en-CA') : null;
                if (updatedDate === todayString) {
                    return true;
                }
            }

            // For other appointments, check scheduled date
            let appointmentDate = null;

            if (a.actual_date) {
                const actualDate = new Date(a.actual_date);
                appointmentDate = actualDate.toLocaleDateString('en-CA');
            } else if (a.preferred_date) {
                const preferredDate = new Date(a.preferred_date);
                appointmentDate = preferredDate.toLocaleDateString('en-CA');
            }

            return appointmentDate === todayString;
        });

        // Force reactive update
        this.todayStats = {
            total: todayAppointments.length,
            pending: todayAppointments.filter(a => a.status === 'pending').length,
            confirmed: todayAppointments.filter(a => a.status === 'confirmed').length,
            waiting: todayAppointments.filter(a => a.status === 'waiting').length,
            in_progress: todayAppointments.filter(a => a.status === 'in_progress').length,
            completed: todayAppointments.filter(a => a.status === 'completed').length,
            cancelled: todayAppointments.filter(a => a.status === 'cancelled').length,
            no_show: todayAppointments.filter(a => a.status === 'no_show').length
        };

        console.log('Stats calculated - no_show count:', this.todayStats.no_show);

    } catch (error) {
        console.error('Error calculating stats:', error);
        this.todayStats = {
            total: 0, pending: 0, confirmed: 0, waiting: 0,
            in_progress: 0, completed: 0, cancelled: 0, no_show: 0
        };
    }
},    getSelectedServicePrice() {
            if (!this.selectedAddOnService) return 0;
            const service = this.availableServices.find(s => s.id == this.selectedAddOnService);
            return service ? parseFloat(service.price) : 0;
        },

        // ✅ Calculate new total with additional service
        calculateNewTotal() {
            const currentTotal = parseFloat(this.selectedAppointment?.total_amount || 0);
            const additionalPrice = this.getSelectedServicePrice();
            return (currentTotal + additionalPrice).toFixed(2);
        },

        // ✅ Get selected groomer name for preview
        getSelectedGroomerName() {
            if (!this.selectedGroomer) return '';
            const groomer = this.availableGroomers.find(g => g.id == this.selectedGroomer);
            return groomer ? groomer.name : '';
        },

        // ✅ Enhanced method to check if appointment can be started
        canStartAppointment(appointment) {
            return appointment.status === 'confirmed' && appointment.groomer_id;
        },

        // ✅ Get groomer assignment status for display
        getGroomerStatus(appointment) {
            if (!appointment.groomer_id) {
                return { status: 'unassigned', message: 'No groomer assigned', class: 'warning' };
            }
            if (appointment.groomer_name) {
                return { status: 'assigned', message: `Assigned to ${appointment.groomer_name}`, class: 'success' };
            }
            return { status: 'assigned', message: 'Groomer assigned', class: 'success' };
        },

        // ✅ Enhanced close methods with cleanup
        closeAssignModal() {
            this.showAssignModal = false;
            this.selectedAppointment = null;
            this.selectedGroomer = '';
        },

        closeAddOnModal() {
            this.showAddOnModal = false;
            this.selectedAppointment = null;
            this.selectedAddOnService = '';
        },

        // ✅ Validate appointment before status change
        validateAppointmentForStatus(appointment, newStatus) {
            const validationRules = {
                'in_progress': {
                    check: () => appointment.groomer_id,
                    message: 'Cannot start appointment without assigning a groomer first.'
                },
                'completed': {
                    check: () => appointment.groomer_id,
                    message: 'Cannot complete appointment without groomer assignment.'
                }
            };

            const rule = validationRules[newStatus];
            if (rule && !rule.check()) {
                Swal.fire({
                    title: 'Validation Error',
                    text: rule.message,
                    icon: 'warning',
                    confirmButtonText: 'OK'
                });
                return false;
            }
            return true;
        },
        async startAppointmentEnhanced(appointmentId) {
            const appointment = this.appointments.find(a => a.id === appointmentId);

            if (!appointment) {
                Swal.fire({
                    title: 'Error',
                    text: 'Appointment not found',
                    icon: 'error'
                });
                return;
            }

            // Validate appointment can be started
            if (!this.validateAppointmentForStatus(appointment, 'in_progress')) {
                return;
            }

            // Check groomer assignment with helpful message
            if (!appointment.groomer_id) {
                const result = await Swal.fire({
                    title: 'Groomer Required!',
                    html: `
        <div style="text-align: left; margin: 1rem 0;">
          <p>This appointment needs a groomer assigned before it can be started.</p>
          <br>
          <p><strong>Customer:</strong> ${appointment.owner?.name || appointment.owner_name}</p>
          <p><strong>Pet:</strong> ${appointment.pet?.name}</p>
          <p><strong>Service:</strong> ${appointment.service_name}</p>
        </div>
      `,
                    icon: 'warning',
                    showCancelButton: true,
                    confirmButtonText: 'Assign Groomer Now',
                    cancelButtonText: 'Cancel',
                    confirmButtonColor: '#f59e0b'
                });

                if (result.isConfirmed) {
                    this.showAssignGroomerModal(appointment);
                }
                return;
            }

            // Proceed with starting appointment
            const groomerName = appointment.groomer_name || 'assigned groomer';
            const result = await Swal.fire({
                title: 'Start Grooming Session?',
                html: `
      <div style="text-align: left; margin: 1rem 0;">
        <p><strong>Groomer:</strong> ${groomerName}</p>
        <p><strong>Customer:</strong> ${appointment.owner?.name || appointment.owner_name}</p>
        <p><strong>Pet:</strong> ${appointment.pet?.name}</p>
        <p><strong>Service:</strong> ${appointment.service_name}</p>
      </div>
    `,
                icon: 'info',
                showCancelButton: true,
                confirmButtonText: 'Start Session',
                cancelButtonText: 'Cancel',
                confirmButtonColor: '#10b981'
            });

            if (result.isConfirmed) {
                await this.updateAppointmentStatus(appointmentId, 'in_progress');
            }
        },
        async fetchAvailableServices() {
            try {
                const token = localStorage.getItem('authToken');

                // Use staff services endpoint
                const response = await axios.get('http://localhost:3000/api/staff/appointments/services', {
                    headers: { Authorization: `Bearer ${token}` }
                });

                this.availableServices = response.data.data || response.data || [];
                console.log('✅ Available services loaded:', this.availableServices.length);

                // Debug: log the first service to check structure
                if (this.availableServices.length > 0) {
                    console.log('Sample service:', this.availableServices[0]);
                }
            } catch (error) {
                console.error('❌ Error fetching services:', error);
                this.availableServices = [];
            }
        },
        // In both parent and modal components, replace the formatTime method with this:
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
        // Get combined service name (e.g., "Bath + Haircut + Nail Trim")
        // IMPROVED: getCombinedServiceName method
        getCombinedServiceName(appointment) {
            if (!appointment) {
                console.warn('⚠️ No appointment provided to getCombinedServiceName');
                return 'Unknown Service';
            }

            console.log('🔍 Getting combined service name for appointment:', appointment.id);
            console.log('🔍 Additional services raw data:', appointment.additional_services);

            const services = [];

            // Add primary service
            if (appointment.service_name) {
                services.push(appointment.service_name);
                console.log('✅ Added primary service:', appointment.service_name);
            }

            // Add additional services with better error handling
            if (appointment.additional_services) {
                if (Array.isArray(appointment.additional_services)) {
                    if (appointment.additional_services.length > 0) {
                        console.log(`🔍 Processing ${appointment.additional_services.length} additional services`);

                        appointment.additional_services.forEach((service, index) => {
                            console.log(`🔍 Processing service ${index}:`, service);

                            // Handle multiple possible field names and ensure we get a valid name
                            let serviceName = null;

                            // Try different field names in order of preference
                            if (service.name && typeof service.name === 'string') {
                                serviceName = service.name;
                            } else if (service.service_name && typeof service.service_name === 'string') {
                                serviceName = service.service_name;
                            } else if (service.serviceName && typeof service.serviceName === 'string') {
                                serviceName = service.serviceName;
                            }

                            if (serviceName && serviceName.trim() !== '') {
                                services.push(serviceName.trim());
                                console.log(`✅ Added additional service ${index}:`, serviceName);
                            } else {
                                console.warn(`⚠️ Could not extract valid name from service ${index}:`, service);
                            }
                        });
                    } else {
                        console.log('ℹ️ Additional services array is empty');
                    }
                } else {
                    console.warn('⚠️ additional_services is not an array:', {
                        type: typeof appointment.additional_services,
                        value: appointment.additional_services
                    });
                }
            } else {
                console.log('ℹ️ No additional_services field found');
            }

            const combined = services.length > 0 ? services.join(' + ') : (appointment.service_name || 'Unknown Service');
            console.log('🏷️ Final combined service name:', combined);

            return combined;
        },

        // Get service breakdown with prices (e.g., "Bath (₱100) + Haircut (₱200)")
        getServiceBreakdown(appointment) {
            if (!appointment) return '';

            console.log('💰 Getting service breakdown for appointment:', appointment.id);

            const parts = [];

            // Add primary service with base price
            if (appointment.service_name && appointment.base_price) {
                parts.push(`${appointment.service_name} (₱${parseFloat(appointment.base_price).toFixed(2)})`);
            }

            // Add additional services with their prices
            if (appointment.additional_services && Array.isArray(appointment.additional_services) && appointment.additional_services.length > 0) {
                const additionalParts = appointment.additional_services.map(service => {
                    const price = parseFloat(service.price || service.service_price || 0);
                    const name = service.name || service.service_name || 'Unknown Service';
                    return `${name} (₱${price.toFixed(2)})`;
                }).filter(part => !part.includes('Unknown Service')); // Filter out unknown services

                parts.push(...additionalParts);

                console.log('💰 Additional service parts:', additionalParts);
            }

            // Add matted coat fee if exists
            if (appointment.matted_coat_fee && parseFloat(appointment.matted_coat_fee) > 0) {
                parts.push(`Matted Coat Fee (₱${parseFloat(appointment.matted_coat_fee).toFixed(2)})`);
            }

            const breakdown = parts.join(' + ');
            console.log('💰 Service breakdown:', breakdown);

            return breakdown || `${appointment.service_name} (₱${appointment.base_price})`;
        },
        async fetchAvailableGroomers() {
            try {
                const token = localStorage.getItem('authToken');

                // Use staff groomers endpoint
                const response = await axios.get('http://localhost:3000/api/staff/appointments/groomers', {
                    headers: { Authorization: `Bearer ${token}` }
                });

                this.availableGroomers = response.data.data || response.data || [];
                console.log('✅ Available groomers loaded:', this.availableGroomers.length);

            } catch (error) {
                console.error('❌ Error fetching groomers:', error);
                this.availableGroomers = [];
            }
        },
        onServicesAdded(updateData) {
            console.log('🔄 Services added event received:', updateData);

            if (updateData.success && updateData.updatedAppointment) {
                // Update the appointment in the appointments array
                const index = this.appointments.findIndex(appt =>
                    appt.id === updateData.appointmentId
                );

                if (index !== -1) {
                    // Replace the entire appointment object with the updated one
                    this.appointments[index] = updateData.updatedAppointment;
                    console.log('✅ Appointment updated with matted coat fee:', updateData.updatedAppointment.matted_coat_fee);
                }

                // Also update the selected appointment if it's the same one
                if (this.selectedAppointment && this.selectedAppointment.id === updateData.appointmentId) {
                    this.selectedAppointment = { ...updateData.updatedAppointment };
                }

                if (this.selectedDetailAppointment && this.selectedDetailAppointment.id === updateData.appointmentId) {
                    this.selectedDetailAppointment = { ...updateData.updatedAppointment };
                }

                // Force update to ensure UI refreshes
                this.$nextTick(() => {
                    this.$forceUpdate();
                });
            }
        },
        filterAppointments() {
            console.log('🔍 filterAppointments called - using computed properties now');
            this.resetPagination();
            // No longer needed since we're using computed properties
            // But keeping for backward compatibility
        },
        applyAdditionalFilters(appointments) {
            let filtered = [...appointments];

            console.log('🔧 Applying additional filters to', filtered.length, 'appointments');

            // Apply search filter
            if (this.searchTerm && this.searchTerm.trim()) {
                const searchLower = this.searchTerm.toLowerCase().trim();
                const beforeSearch = filtered.length;
                filtered = filtered.filter(appointment =>
                    (appointment.owner?.name?.toLowerCase().includes(searchLower)) ||
                    (appointment.pet?.name?.toLowerCase().includes(searchLower)) ||
                    (appointment.owner_name?.toLowerCase().includes(searchLower)) ||
                    (appointment.service_name?.toLowerCase().includes(searchLower))
                );
                console.log('🔧 Search filter reduced from', beforeSearch, 'to', filtered.length);
            }

            // Apply status filter
            if (this.selectedStatusFilter) {
                const beforeStatus = filtered.length;
                filtered = filtered.filter(a => a.status === this.selectedStatusFilter);
                console.log('🔧 Status filter reduced from', beforeStatus, 'to', filtered.length);
            }

            // Apply service filter
            if (this.selectedServiceFilter) {
                const beforeService = filtered.length;
                filtered = filtered.filter(a => a.service_id == this.selectedServiceFilter);
                console.log('🔧 Service filter reduced from', beforeService, 'to', filtered.length);
            }

            // ✅ ADD THIS: Apply date filter
            if (this.selectedDateFilter) {
                const beforeDate = filtered.length;
                const today = new Date();
                const todayString = today.toISOString().split('T')[0];

                filtered = filtered.filter(appointment => {
                    const appointmentDate = appointment.preferred_date ? appointment.preferred_date.split('T')[0] : null;
                    if (!appointmentDate) return false;

                    switch (this.selectedDateFilter) {
                        case 'today':
                            return appointmentDate === todayString;

                        case 'tomorrow':
                            const tomorrow = new Date(today);
                            tomorrow.setDate(tomorrow.getDate() + 1);
                            const tomorrowString = tomorrow.toISOString().split('T')[0];
                            return appointmentDate === tomorrowString;

                        case 'this_week':
                            const weekStart = new Date(today);
                            weekStart.setDate(today.getDate() - today.getDay()); // Start of week (Sunday)
                            const weekEnd = new Date(weekStart);
                            weekEnd.setDate(weekStart.getDate() + 6); // End of week (Saturday)

                            const weekStartString = weekStart.toISOString().split('T')[0];
                            const weekEndString = weekEnd.toISOString().split('T')[0];

                            return appointmentDate >= weekStartString && appointmentDate <= weekEndString;

                        case 'this_month':
                            const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
                            const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);

                            const monthStartString = monthStart.toISOString().split('T')[0];
                            const monthEndString = monthEnd.toISOString().split('T')[0];

                            return appointmentDate >= monthStartString && appointmentDate <= monthEndString;

                        default:
                            return true; // "All Dates" or unknown filter
                    }
                });

                console.log('🔧 Date filter reduced from', beforeDate, 'to', filtered.length);
            }

            console.log('🔧 Final filtered count:', filtered.length);
            return filtered;
        },

        updateTabCounts() {
            console.log('📊 Updating tab counts...');

            // These will be automatically updated by computed properties
            this.tabs = [
                {
                    key: 'all',
                    label: 'All Appointments',
                    icon: 'fas fa-list',
                    count: this.allAppointmentsCount
                },
                {
                    key: 'today',
                    label: 'Today',
                    icon: 'fas fa-calendar-day',
                    count: this.todayAppointmentsCount
                },
                {
                    key: 'upcoming',
                    label: 'Upcoming',
                    icon: 'fas fa-calendar-plus',
                    count: this.upcomingAppointmentsCount
                }
            ];

            console.log('📊 Tab counts updated:', {
                all: this.allAppointmentsCount,
                today: this.todayAppointmentsCount,
                upcoming: this.upcomingAppointmentsCount
            });
        },

        async confirmAppointment(appointmentId) {
            const result = await Swal.fire({
                title: 'Confirm Appointment?',
                text: 'Are you sure you want to confirm this appointment?',
                icon: 'question',
                showCancelButton: true,
                confirmButtonText: 'Yes, Confirm',
                cancelButtonText: 'Cancel',
                confirmButtonColor: '#3b82f6'
            });

            if (result.isConfirmed) {
                try {
                    const token = localStorage.getItem('authToken');

                    // Update appointment status using staff API
                    const response = await axios.patch(
                        `http://localhost:3000/api/staff/appointments/${appointmentId}/status`,
                        {
                            status: 'confirmed',
                            send_notification: true // Tell backend to send real-time notification
                        },
                        {
                            headers: { Authorization: `Bearer ${token}` }
                        }
                    );

                    if (response.data.success) {
                        // Refresh appointments to get updated data
                        await this.fetchAppointments();
                        await this.fetchAppointmentStats();

                        // Show success message
                        Swal.fire({
                            icon: 'success',
                            title: 'Appointment Confirmed',
                            text: 'Appointment has been confirmed and notification sent to the customer.',
                            timer: 2000,
                            showConfirmButton: false
                        });

                        // The real-time notification will be received via Socket.io
                        // and will automatically update the UI
                    }
                } catch (error) {
                    console.error('Error confirming appointment:', error);
                    Swal.fire({
                        icon: 'error',
                        title: 'Error',
                        text: error.response?.data?.message || 'Failed to confirm appointment'
                    });
                }
            }
        },
        getTodayAppointments() {
        const today = new Date();
        const todayString = today.toLocaleDateString('en-CA');

        let appointments = this.appointments.filter(a => {
        // For no_show appointments, only include if they were SCHEDULED for today
        if (a.status === 'no_show') {
            let appointmentDate = null;
            // Check preferred_date (original scheduled date)
            if (a.preferred_date) {
                const preferredDate = new Date(a.preferred_date);
                appointmentDate = preferredDate.toLocaleDateString('en-CA');
            }// Only include if originally scheduled for today
            return appointmentDate === todayString;
        }

            // For waiting appointments, check if they were marked as waiting today
            // OR if they are scheduled for today
            if (a.status === 'waiting') {
                const updatedDate = a.updated_at ? new Date(a.updated_at).toLocaleDateString('en-CA') : null;
                const preferredDate = a.preferred_date ? new Date(a.preferred_date).toLocaleDateString('en-CA') : null;

                return updatedDate === todayString || preferredDate === todayString;
            }

            // For other statuses, check preferred_date OR actual_date
            let appointmentDate = null;

            if (a.actual_date) {
                const actualDate = new Date(a.actual_date);
                appointmentDate = actualDate.toLocaleDateString('en-CA');
            } else if (a.preferred_date) {
                const preferredDate = new Date(a.preferred_date);
                appointmentDate = preferredDate.toLocaleDateString('en-CA');
            }

            if (!appointmentDate) return false;

            return appointmentDate === todayString;
        });

        // Sort appointments with queue priority
        appointments = appointments.sort((a, b) => {
            // Priority order: in_progress first, then waiting, then others
            const statusPriority = {
                'in_progress': 1,
                'waiting': 2,
                'confirmed': 3,
                'pending': 4,
                'completed': 5,
                'cancelled': 6,
                'no_show': 7
            };

            const priorityA = statusPriority[a.status] || 999;
            const priorityB = statusPriority[b.status] || 999;

            if (priorityA !== priorityB) {
                return priorityA - priorityB;
            }

            // For appointments with same status, sort by queue order (for waiting/in_progress)
            if (['waiting', 'in_progress'].includes(a.status) && ['waiting', 'in_progress'].includes(b.status)) {
                const queueA = this.computeQueueNumber(a) || 999;
                const queueB = this.computeQueueNumber(b) || 999;

                if (queueA !== queueB) {
                    return queueA - queueB;
                }
            }

            // For other appointments, sort by time
            const timeA = a.actual_time || a.preferred_time;
            const timeB = b.actual_time || b.preferred_time;

            if (timeA && timeB) {
                const timeCompare = this.compareTimes(timeA, timeB);
                if (timeCompare !== 0) return timeCompare;
            }

            // Finally by ID for consistency
            return a.id - b.id;
        });

        return this.applyAdditionalFilters(appointments);
    },
        getUpcomingAppointments() {
            const today = new Date();
            const todayString = today.toLocaleDateString('en-CA');

            let appointments = this.appointments.filter(a => {
                if (!a.preferred_date) return false;

                // If appointment is waiting or in_progress, it's happening today, not upcoming
                if (['waiting', 'in_progress'].includes(a.status)) {
                    return false;
                }

                const appointmentDate = new Date(a.preferred_date);
                const appointmentDateString = appointmentDate.toLocaleDateString('en-CA');

                // Must be a future date (not today)
                const isUpcomingDate = appointmentDateString > todayString;
                const isActiveStatus = ['pending', 'confirmed'].includes(a.status);

                return isUpcomingDate && isActiveStatus;
            });

            return this.applyAdditionalFilters(appointments);
        },
        async startAppointment(appointmentId) {
            const appointment = this.appointments.find(a => a.id === appointmentId);
            if (!appointment) return;

            // Require groomer
            if (!appointment.groomer_id) {
                const result = await Swal.fire({
                    title: 'Groomer Not Assigned!',
                    text: 'You must assign a groomer before starting this appointment. Would you like to assign one now?',
                    icon: 'warning',
                    showCancelButton: true,
                    confirmButtonText: 'Assign Groomer',
                    cancelButtonText: 'Cancel',
                    confirmButtonColor: '#f59e0b'
                });
                if (result.isConfirmed) this.showAssignGroomerModal(appointment);
                return;
            }

            const result = await Swal.fire({
                title: 'Start Appointment?',
                text: `Start session for ${appointment.pet?.name || ''} with ${appointment.groomer_name || 'Assigned'}?`,
                icon: 'question',
                showCancelButton: true,
                confirmButtonColor: '#16a34a',
                cancelButtonColor: '#6b7280',
                confirmButtonText: 'Yes, Start Session',
                cancelButtonText: 'Cancel'
            });

            if (!result.isConfirmed) return;

            try {
                const token = localStorage.getItem('authToken');

                // Update appointment locally FIRST to prevent UI flicker
                const appointmentIndex = this.appointments.findIndex(a => a.id === appointmentId);
                if (appointmentIndex !== -1) {
                    const now = new Date();
                    this.appointments[appointmentIndex].status = 'in_progress';
                    this.appointments[appointmentIndex].session_start_time = now.toISOString();

                    // Keep the actual_date and actual_time from when it was marked as waiting
                    if (!this.appointments[appointmentIndex].actual_date) {
                        this.appointments[appointmentIndex].actual_date = now.toISOString().split('T')[0];
                    }
                    if (!this.appointments[appointmentIndex].actual_time) {
                        this.appointments[appointmentIndex].actual_time = now.toTimeString().split(' ')[0];
                    }

                    // Initialize session duration and start timer
                    this.sessionDurations[appointmentId] = '00:00:01';
                    this.startSessionTimer(appointmentId);
                }

                // Then send to server using staff API
                await axios.post(`http://localhost:3000/api/staff/appointments/${appointmentId}/start-session`,
                    { send_notification: true }, // ← ADD THIS
                    { headers: { Authorization: `Bearer ${token}` } }
                );


                await this.fetchAppointmentStats();

                Swal.fire({
                    icon: 'success',
                    title: 'Session Started',
                    text: 'Grooming session has begun',
                    timer: 2000,
                    showConfirmButton: false
                });
            } catch (e) {
                console.error('Start session failed:', e);
                // Revert local changes on error
                const appointmentIndex = this.appointments.findIndex(a => a.id === appointmentId);
                if (appointmentIndex !== -1) {
                    this.appointments[appointmentIndex].status = 'waiting';
                    delete this.appointments[appointmentIndex].session_start_time;
                    this.stopSessionTimer(appointmentId);
                }

                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: e.response?.data?.message || 'Failed to start session'
                });
            }
        }
        ,

        async handleServiceAdded(eventData) {
            console.log('🎯 SERVICE ADDED - Enhanced approach');

            // First, call the new onServicesAdded method to update local state
            this.onServicesAdded(eventData);

            try {
                // Close modal immediately for better UX
                this.closeAddOnModal();

                // Show success message
                const serviceCount = eventData.addedServices?.length || eventData.selectedServices?.length || 1;
                const serviceNames = eventData.addedServices?.map(s => s.service_name || s.name).join(', ') || 'Selected services';

                Swal.fire({
                    icon: 'success',
                    title: `${serviceCount} Service${serviceCount > 1 ? 's' : ''} Added!`,
                    html: `
                <div style="text-align: left; margin: 1rem 0;">
                    <p><strong>Services:</strong> ${serviceNames}</p>
                    <p><strong>New Total:</strong> ₱${eventData.updatedAppointment?.total_amount || this.calculateNewTotal()}</p>
                    ${eventData.updatedAppointment?.matted_coat_fee ? `<p><strong>Matted Coat Fee:</strong> ₱${eventData.updatedAppointment.matted_coat_fee}</p>` : ''}
                    <p><strong>Appointment updated successfully!</strong></p>
                </div>
            `,
                    timer: 3000,
                    showConfirmButton: false,
                    position: 'top-end',
                    toast: true
                });

                console.log('✅ Service addition completed');

            } catch (error) {
                console.error('❌ Error handling service addition:', error);
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: 'There was an issue updating the appointment. Please refresh the page.',
                    showConfirmButton: true
                });
            }
        },
        getCurrentQueueNumbers() {
            const today = new Date().toLocaleDateString('en-CA');

            const queueAppointments = this.appointments.filter(a => {
                // Only include appointments with today's queue date
                if (!a.queue_date) return false;

                const queueDate = new Date(a.queue_date).toLocaleDateString('en-CA');
                return queueDate === today && a.status === 'in_progress';
            });

            return queueAppointments
                .map(a => a.daily_queue_number)
                .filter(n => n !== null && n !== undefined)
                .sort((a, b) => a - b);

        },
        showServiceAddedSuccess(eventData) {
            if (eventData.addedServices && eventData.addedServices.length > 0) {
                const serviceNames = eventData.addedServices.map(s => s.service_name || s.name).join(', ');
                const newTotal = eventData.summary?.new_total || eventData.updatedAppointment?.total_amount;

                Swal.fire({
                    icon: 'success',
                    title: 'Services Added Successfully!',
                    html: `
                <div style="text-align: left; margin: 1rem 0;">
                    <p><strong>Added Services:</strong> ${serviceNames}</p>
                    ${newTotal ? `<p><strong>New Total:</strong> ₱${newTotal}</p>` : ''}
                </div>
            `,
                    timer: 4000,
                    showConfirmButton: true,
                    confirmButtonText: 'OK'
                });
            } else {
                Swal.fire({
                    icon: 'success',
                    title: 'Services Added!',
                    text: 'Services have been added successfully.',
                    timer: 3000,
                    showConfirmButton: false
                });
            }
        },

        calculateTotalWithAddons(appointment) {
            if (!appointment) return '0.00';

            let total = parseFloat(appointment.base_price || 0);

            // Add matted coat fee if exists (this is the key fix)
            if (appointment.matted_coat_fee) {
                const mattedFee = parseFloat(appointment.matted_coat_fee);
                if (!isNaN(mattedFee)) {
                    total += mattedFee;
                }
            }

            // Add additional services
            if (appointment.additional_services && Array.isArray(appointment.additional_services)) {
                appointment.additional_services.forEach(service => {
                    const servicePrice = parseFloat(service.price || service.service_price || 0);
                    if (!isNaN(servicePrice)) {
                        total += servicePrice;
                    }
                });
            }

            return total.toFixed(2);
        },

        // Debug method to log appointment structure
        debugAppointmentStructure(appointment) {
            console.log('🔍 Appointment structure:', {
                id: appointment.id,
                service_name: appointment.service_name,
                base_price: appointment.base_price,
                total_amount: appointment.total_amount,
                additional_services: appointment.additional_services,
                additional_services_count: appointment.additional_services?.length || 0
            });
        },
        async completeAppointment(appointmentId) {
            const result = await Swal.fire({
                title: 'End Grooming Session?',
                text: 'and mark this appointment as completed?',
                icon: 'success',
                showCancelButton: true,
                confirmButtonText: 'Yes!',
                cancelButtonText: 'Cancel',
                confirmButtonColor: '#16a34a'
            });

            if (!result.isConfirmed) return;

            try {
                // Get current duration before stopping timer
                const currentDuration = this.sessionDurations[appointmentId] || this.getDisplayDuration(
                    this.appointments.find(a => a.id === appointmentId)
                );

                // Parse duration to get a readable format
                const formatDurationForMessage = (duration) => {
                    const [hours, minutes, seconds] = duration.split(':').map(Number);
                    const parts = [];

                    if (hours > 0) parts.push(`${hours} hour${hours !== 1 ? 's' : ''}`);
                    if (minutes > 0) parts.push(`${minutes} minute${minutes !== 1 ? 's' : ''}`);
                    if (parts.length === 0 && seconds > 0) parts.push(`${seconds} second${seconds !== 1 ? 's' : ''}`);

                    return parts.join(' and ') || '0 seconds';
                };

                const formattedDuration = formatDurationForMessage(currentDuration);

                // Stop timer immediately
                this.stopSessionTimer(appointmentId);

                const token = localStorage.getItem('authToken');
                await axios.post(`http://localhost:3000/api/staff/appointments/${appointmentId}/end-session`,
                    { send_notification: true }, // ← ADD THIS
                    { headers: { Authorization: `Bearer ${token}` } }
                );

                // Refresh lists/stats
                await this.fetchAppointments();
                await this.fetchCurrentQueue();
                await this.fetchAppointmentStats();

                Swal.fire({
                    icon: 'success',
                    title: 'Session Completed',
                    html: `Grooming session completed successfully.<br>Duration: ${formattedDuration}`,
                    timer: 3000,
                    showConfirmButton: false
                });
            } catch (e) {
                console.error('End session failed:', e);
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: e.response?.data?.message || 'Failed to end session'
                });
            }
        },
        handleServicesLoaded(services) {
            console.log('Services loaded in parent:', services);
            // Update available services if needed
            if (services && Array.isArray(services)) {
                this.availableServices = services;
            }
        },

        // In your Appointments.vue methods, replace the existing cancelAppointmentWithConfirm method:
        async cancelAppointmentWithConfirm(appointmentId) {
            const appointment = this.appointments.find(a => a.id === appointmentId);
            if (appointment) {
                this.selectedAppointmentForCancellation = appointment;
                this.showCancellationModal = true;
            }
        },

        // Add this new method:
        async handleCancellationConfirm({ appointmentId, cancellationData }) {
            try {
                const token = localStorage.getItem('authToken');
                const response = await fetch(`http://localhost:3000/api/staff/appointments/${appointmentId}/cancel-with-reason`, {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify(cancellationData)
                });

                const result = await response.json();

                if (result.success) {
                    // Use the directly imported Swal instead of this.$swal
                    Swal.fire({
                        title: 'Appointment Cancelled',
                        text: result.data.refund_issued
                            ? 'Appointment cancelled successfully. Refund has been processed.'
                            : 'Appointment cancelled successfully.',
                        icon: 'success',
                        timer: 3000
                    });

                    await this.fetchAppointments(); // Use fetchAppointments instead of loadAppointments
                } else {
                    throw new Error(result.message);
                }
            } catch (error) {
                console.error('Error cancelling appointment:', error);
                Swal.fire({
                    title: 'Error',
                    text: 'Failed to cancel appointment. Please try again.',
                    icon: 'error'
                });
            }
        },
        // Add this method to handle the cancellation event
        async handleAppointmentCancelled(updateData) {
            console.log('Appointment cancelled event received:', updateData);

            // Update the local appointment state
            const appointmentIndex = this.appointments.findIndex(a => a.id === updateData.appointmentId);
            if (appointmentIndex !== -1) {
                // Update the appointment object with ALL the cancellation data
                this.appointments[appointmentIndex].status = 'cancelled';
                this.appointments[appointmentIndex].payment_status = updateData.paymentStatus;
                this.appointments[appointmentIndex].refund_status = updateData.refundStatus; // ← ADD THIS
                this.appointments[appointmentIndex].cancelled_by_role = updateData.cancelledBy;
                this.appointments[appointmentIndex].cancelled_by_user_id = updateData.cancelledByUserId;
                this.appointments[appointmentIndex].cancelled_reason = updateData.cancellationReason; // If available

                console.log('✅ Local appointment updated with cancellation details including refund_status:', updateData.refundStatus);
            }

            // Refresh the appointments list to get the latest data
            await this.fetchAppointments();
        },

        async confirmMarkAsNoShow(appointmentId) {
    const result = await Swal.fire({
        title: 'Mark as No Show?',
        text: 'This will mark the customer as not showing up for their appointment.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, Mark No Show',
        cancelButtonText: 'Cancel',
        confirmButtonColor: '#f97316'
    });

    if (result.isConfirmed) {
        try {
            const token = localStorage.getItem('authToken');
            const now = new Date();
            const actualDate = now.toISOString().split('T')[0];
            const actualTime = now.toTimeString().split(' ')[0];

            // Send to server FIRST using staff API
            await axios.patch(`http://localhost:3000/api/staff/appointments/${appointmentId}/status`, {
                status: 'no_show',
                actual_date: actualDate,
                actual_time: actualTime,
                send_notification: true
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            // THEN refresh appointments to get updated data from server
            await this.fetchAppointments();
            
            // THEN calculate stats after appointments are refreshed
            await this.fetchAppointmentStats();
            
            // Debug the count
            console.log('After marking no-show, debug count:', this.debugNoShowCount());

            Swal.fire({
                icon: 'success',
                title: 'Marked as No Show',
                text: 'Appointment has been marked as no show',
                timer: 2000,
                showConfirmButton: false
            });

        } catch (error) {
            console.error('Error marking as no show:', error);
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Failed to mark appointment as no show'
            });
        }
    }
},

        async confirmReschedule() {
            const result = await Swal.fire({
                title: 'Reschedule Appointment?',
                text: 'Confirm the new date and time for this appointment?',
                icon: 'question',
                showCancelButton: true,
                confirmButtonText: 'Yes, Reschedule',
                cancelButtonText: 'Cancel',
                confirmButtonColor: '#6b7280'
            });

            if (result.isConfirmed) {
                await this.rescheduleAppointmentAction();
            }
        },

        // Add this method to the parent component (Appointments.vue)
        async fetchAppointmentWithRating(appointmentId) {
            try {
                const token = localStorage.getItem('authToken');
                const response = await fetch(`http://localhost:3000/api/staff/appointments/${appointmentId}/ratings`, {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });

                if (response.ok) {
                    const result = await response.json();
                    console.log('✅ Rating data fetched:', result.data);

                    // Find and update the appointment object
                    const appointmentIndex = this.appointments.findIndex(a => a.id === appointmentId);
                    if (appointmentIndex !== -1) {
                        this.appointments[appointmentIndex].rating_data = result.data;
                        this.appointments[appointmentIndex].has_rating = true;
                        console.log('🎯 Updated appointment with rating data');
                        return this.appointments[appointmentIndex];
                    }
                } else if (response.status === 404) {
                    console.log('📝 No rating found for appointment:', appointmentId);
                    const appointmentIndex = this.appointments.findIndex(a => a.id === appointmentId);
                    if (appointmentIndex !== -1) {
                        this.appointments[appointmentIndex].has_rating = false;
                        this.appointments[appointmentIndex].rating_data = null;
                        return this.appointments[appointmentIndex];
                    }
                }
            } catch (error) {
                console.error('❌ Error fetching rating data:', error);
            }

            // Return original appointment if fetch fails
            return this.appointments.find(a => a.id === appointmentId);
        },

        // Replace the existing viewDetails method with this:
        async viewDetails(appointment) {
            console.log('Opening appointment details modal for:', appointment.id);

            // Fetch rating data first
            const appointmentWithRating = await this.fetchAppointmentWithRating(appointment.id);

            // Create a deep copy to prevent object mutation between parent and modal
            const appointmentCopy = JSON.parse(JSON.stringify(appointmentWithRating || appointment));

            // Use the copied appointment object
            this.selectedDetailAppointment = appointmentCopy;
            this.showDetailsModal = true;
        },
        async markAsWaiting(appointmentId) {
            const result = await Swal.fire({
                title: 'Mark as Waiting?',
                text: 'This will move the appointment to the waiting queue.',
                icon: 'question',
                showCancelButton: true,
                confirmButtonText: 'Yes, Mark as Waiting',
                cancelButtonText: 'Cancel',
                confirmButtonColor: '#f59e0b'
            });

            if (result.isConfirmed) {
                try {
                    const token = localStorage.getItem('authToken');
                    const now = new Date();
                    const actualDate = now.toISOString().split('T')[0];
                    const actualTime = now.toTimeString().split(' ')[0];

                    // Update locally first for immediate UI feedback
                    const appointmentIndex = this.appointments.findIndex(a => a.id === appointmentId);
                    if (appointmentIndex !== -1) {
                        this.appointments[appointmentIndex].status = 'waiting';
                        this.appointments[appointmentIndex].actual_date = actualDate;
                        this.appointments[appointmentIndex].actual_time = actualTime;
                    }

                    // Then send to server using staff API
                    await axios.patch(`http://localhost:3000/api/staff/appointments/${appointmentId}/status`, {
                        status: 'waiting',
                        assign_queue: true,
                        actual_date: actualDate,
                        actual_time: actualTime,
                        send_notification: true
                    }, {
                        headers: { Authorization: `Bearer ${token}` }
                    });

                    // Refresh to get queue number from server
                    await this.fetchAppointments();
                    await this.fetchAppointmentStats();

                } catch (error) {
                    console.error('Error marking as waiting:', error);
                    Swal.fire({
                        icon: 'error',
                        title: 'Error',
                        text: 'Failed to mark appointment as waiting'
                    });
                }
            }
        },
        async updateAppointmentStatus(appointmentId, newStatus) {
            try {
                const token = localStorage.getItem('authToken');
                const response = await axios.patch(`http://localhost:3000/api/staff/appointments/${appointmentId}/status`, {
                    status: newStatus,
                    send_notification: true
                }, {
                    headers: { Authorization: `Bearer ${token}` }
                });

                // Check if backend returned specific error about groomer requirement
                if (!response.data.success && response.data.requiresGroomer) {
                    const appointment = this.appointments.find(a => a.id === appointmentId);
                    const result = await Swal.fire({
                        title: 'Groomer Required!',
                        text: response.data.message || 'Please assign a groomer before starting this appointment.',
                        icon: 'warning',
                        showCancelButton: true,
                        confirmButtonText: 'Assign Groomer Now',
                        cancelButtonText: 'Cancel'
                    });

                    if (result.isConfirmed) {
                        this.showAssignGroomerModal(appointment);
                    }
                    return;
                }

                // Fetch all appointments to update counts properly
                await this.fetchAppointments();
                await this.fetchAppointmentStats();

                // Start timers for those now in-progress
                const justStarted = this.appointments.filter(a => a.status === 'in_progress');
                justStarted.forEach(a => this.startSessionTimer(a.id));

                Swal.fire({
                    icon: 'success',
                    title: 'Status Updated',
                    text: `Appointment status updated to ${this.formatStatus(newStatus)}`,
                    timer: 2000,
                    showConfirmButton: false
                });
            } catch (error) {
                console.error('Error updating status:', error);

                // Handle specific error about groomer requirement
                if (error.response?.data?.requiresGroomer) {
                    const appointment = this.appointments.find(a => a.id === appointmentId);
                    const result = await Swal.fire({
                        title: 'Groomer Required!',
                        text: error.response.data.message || 'Please assign a groomer first.',
                        icon: 'warning',
                        showCancelButton: true,
                        confirmButtonText: 'Assign Groomer Now',
                        cancelButtonText: 'Cancel'
                    });

                    if (result.isConfirmed) {
                        this.showAssignGroomerModal(appointment);
                    }
                } else {
                    Swal.fire({
                        icon: 'error',
                        title: 'Error',
                        text: error.response?.data?.message || 'Failed to update appointment status'
                    });
                }
            }
        },

        // Modal methods
        showAssignGroomerModal(appointment) {
            console.log('Opening groomer assignment modal for appointment:', appointment.id);
            this.selectedAppointment = appointment;
            this.showAssignModal = true;
        },
        handleGroomerModalClose() {
            console.log('Groomer modal closed');
            this.showAssignModal = false;
            this.selectedAppointment = null;
        },
        async handleGroomerAssigned(eventData) {
            console.log('Groomer assigned successfully:', eventData);

            try {
                // Update the appointment locally for immediate UI feedback
                const appointmentIndex = this.appointments.findIndex(a => a.id === eventData.appointmentId);
                if (appointmentIndex !== -1) {
                    // Update the appointment with new groomer info
                    this.appointments[appointmentIndex].groomer_id = eventData.groomerId;
                    this.appointments[appointmentIndex].groomer_name = eventData.groomerName;

                    // Refresh the filtered appointments
                    this.filterAppointments();

                    console.log('✅ Appointment updated locally with groomer assignment');
                } else {
                    // If not found locally, refresh all appointments
                    console.log('⚠️ Appointment not found locally, refreshing all appointments');
                    await this.fetchAppointments();
                }

                // Update stats
                await this.fetchAppointmentStats();

            } catch (error) {
                console.error('Error handling groomer assignment:', error);
                // Fallback to full refresh
                await this.fetchAppointments();
            }
        },
        showUploadModal(appointment) {
            console.log('Opening upload modal for appointment:', appointment.id);
            this.selectedUploadAppointment = appointment;
            this.showUploadModalFlag = true;
        },

        closeUploadModal() {
            console.log('Closing upload modal');
            this.showUploadModalFlag = false;
            this.selectedUploadAppointment = null;
        },

        async handleImagesUploaded(eventData) {
            console.log('Images uploaded successfully:', eventData);

            try {
                // Update the appointment locally to show that images are now uploaded
                const appointmentIndex = this.appointments.findIndex(a => a.id === eventData.appointmentId);
                if (appointmentIndex !== -1) {
                    this.appointments[appointmentIndex].has_images = true;
                    console.log('✅ Appointment updated locally with images flag');
                }

                // Optionally refresh appointments to get updated data
                // await this.fetchAppointments();

                Swal.fire({
                    icon: 'success',
                    title: 'Images Uploaded!',
                    text: 'Before and after images have been saved successfully.',
                    timer: 3000,
                    showConfirmButton: false,
                    position: 'top-end',
                    toast: true
                });

            } catch (error) {
                console.error('Error handling image upload:', error);
            }
        },
        // Handle overlay clicks properly
        handleAssignModalOverlayClick() {
            // Only close if not currently assigning
            if (!this.isAssigningGroomer) {
                this.closeAssignModal();
            }
        },

        handleRescheduleModalOverlayClick() {
            this.closeRescheduleModal();
        },

        closeAssignModal() {
            console.log('Closing groomer assignment modal');
            this.showAssignModal = false;
            this.selectedAppointment = null;
            this.selectedGroomer = '';
            this.isAssigningGroomer = false;
        },

        showAddOnServiceModal(appointment) {
            this.selectedAppointment = appointment;
            this.showAddOnModal = true;
        },

        closeAddOnModal() {
            console.log('🚪 Closing add-on service modal');
            this.showAddOnModal = false;
            this.selectedAppointment = null;
            this.selectedAddOnService = '';

            // Reset any modal state
            this.$nextTick(() => {
                console.log('✅ Modal state cleaned');
            });
        },


        viewDetails(appointment) {
            console.log('Opening appointment details modal for:', appointment.id);
            this.selectedDetailAppointment = appointment;
            this.showDetailsModal = true;
        },
        closeDetailsModal() {
            console.log('Closing appointment details modal');
            this.showDetailsModal = false;
            this.selectedDetailAppointment = null;
        },

        handleEditAppointment(appointmentId) {
            console.log('Edit appointment:', appointmentId);
            // Navigate to edit page or show edit modal
            this.$router.push(`/staff/appointments/${appointmentId}/edit`);
        },

        handleAssignGroomerFromDetails(appointment) {
            console.log('Assign groomer from details modal:', appointment.id);
            this.showAssignGroomerModal(appointment);
        },

        handleAddServiceFromDetails(appointment) {
            console.log('Add service from details modal:', appointment.id);
            this.showAddOnServiceModal(appointment);
        },
        // Utility methods
        formatStatus(status) {
            const statusMap = {
                'pending': 'Pending',
                'confirmed': 'Confirmed',
                'waiting': 'Waiting',
                'in_progress': 'In Session',
                'completed': 'Completed',
                'cancelled': 'Cancelled',
                'no_show': 'No Show'
            };
            return statusMap[status] || status;
        },

        formatDate(date) {
            if (!date) return '';

            // Handle both "2025-08-20" and "2025-08-20T16:00:00.000Z" formats
            const dateObj = new Date(date);

            return dateObj.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
        },

        formatTime(time) {
            if (!time) return '';
            const [hours, minutes] = time.split(':');
            const hour = parseInt(hours);
            const ampm = hour >= 12 ? 'PM' : 'AM';
            const displayHour = hour % 12 || 12;
            return `${displayHour}:${minutes} ${ampm}`;
        },
        getAppointmentDate(preferred_date) {
            if (!preferred_date) return null;

            // If it's already in YYYY-MM-DD format, return as is
            if (preferred_date.length === 10 && preferred_date.includes('-')) {
                return preferred_date;
            }

            // If it's in datetime format, extract the date part
            return preferred_date.split('T')[0];
        },
        getFilterDate(filter, baseDate) {
            const date = new Date(baseDate);
            switch (filter) {
                case 'today':
                    return { start: date, end: date };
                case 'tomorrow':
                    date.setDate(date.getDate() + 1);
                    return { start: date, end: date };
                case 'this_week':
                    const weekStart = new Date(date);
                    weekStart.setDate(date.getDate() - date.getDay());
                    const weekEnd = new Date(weekStart);
                    weekEnd.setDate(weekStart.getDate() + 6);
                    return { start: weekStart, end: weekEnd };
                case 'this_month':
                    const monthStart = new Date(date.getFullYear(), date.getMonth(), 1);
                    const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0);
                    return { start: monthStart, end: monthEnd };
                default:
                    return null;
            }
        },

        isDateInRange(appointmentDate, range) {
            if (!range) return true;
            return appointmentDate >= range.start && appointmentDate <= range.end;
        },

        getEmptyStateMessage() {
            if (this.searchTerm || this.selectedStatusFilter || this.selectedDateFilter || this.selectedServiceFilter) {
                return 'No appointments match your current filters. Try adjusting your search criteria.';
            }

            switch (this.activeTab) {
                case 'today':
                    return 'No appointments scheduled for today.';
                case 'pending':
                    return 'No pending appointments at the moment.';
                case 'confirmed':
                    return 'No confirmed appointments found.';
                case 'in_progress':
                    return 'No appointments currently in progress.';
                case 'completed':
                    return 'No completed appointments found.';
                default:
                    return 'No appointments found. Appointments will appear here once customers book services.';
            }
        }
    }
};
</script>
<style scoped>
.appointments-layout {
    display: flex;
    min-height: 100vh;
}

.content-wrapper {
    flex: 1;
    display: flex;
    flex-direction: column;
    margin-left: 250px;
    transition: margin-left 0.3s ease;
}

.main-content {
    flex: 1;
    padding: 2rem;
    background: #f8f9fa;
    padding-top: 100px;
    min-height: 100vh;
    width: 100%;
    box-sizing: border-box;
}

.appointments-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 0.6rem;
    gap: 10rem;
}

.appointments-header h1 {
    font-size: 1.6rem;
    color: var(--primary);
    margin: 0;
}

.header-controls-single-row {
    display: flex;
    gap: 1rem;
    align-items: center;
    flex: 1;
    justify-content: flex-end;
}

.search-container {
    position: relative;
    min-width: 180px;
    flex-shrink: 0;
}

.search-container .search-icon {
    position: absolute;
    left: 1rem;
    top: 50%;
    transform: translateY(-50%);
    color: #9ca3af;
    font-size: 1rem;
}

.search-input {
    width: 100%;
    padding: 0.75rem 0.9rem 0.75rem 2.8rem;
    border: 1px solid #cbd5e1;
    border-radius: 10px;
    font-size: 0.9rem;
    height: 45px;
    transition: all 0.3s ease;
    background: white;
}

.search-input:focus {
    border-color: var(--primary);
    box-shadow: 0 0 0 3px rgba(107, 70, 193, 0.1);
    outline: none;
}

.filter-add-row {
    display: flex;
    gap: 1rem;
    align-items: center;
}


.filter-select {
    padding: 0.6rem 2rem 0.6rem 1rem;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    font-size: 0.9rem;
    background: white url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e") no-repeat right 0.75rem center/16px 16px;
    -webkit-appearance: none;
    -moz-appearance: none;
    appearance: none;
    cursor: pointer;
    height: 45px;
    min-width: 150px;
    box-sizing: border-box;
    transition: border-color 0.3s ease, box-shadow 0.3s ease;
}

.filter-select:focus {
    border-color: var(--primary);
    box-shadow: 0 0 0 3px rgba(107, 70, 193, 0.1);
    outline: none;
}
/* DASHBOARD STATS STYLES - ADDED */
.dashboard-stats {
    margin-top: 2rem;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 1.5rem;
    margin-bottom: 1.3rem;
}

.stat-card {
    background: white;
    padding: 1.5rem;
    border-radius: 12px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    display: flex;
    align-items: center;
    gap: 1rem;
    transition: all 0.3s ease;
}

.stat-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 12px rgba(0, 0, 0, 0.1);
}

.stat-icon {
    width: 60px;
    height: 60px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.5rem;
}

.stat-icon.cancel {
    background: #fee2e2;
  color: #dc2626;
}

.stat-icon.revenue {
    background: #f0ead6;
    color: #a39567;
}

.stat-icon.in-progress {
    background: #d1fae5;
    color: #047857;
}

.stat-icon.completed {
    background: #EADDF0;
    color: #623669;
}

.stat-item {
    display: flex;
    align-items: center;
    gap: 0.5rem;
}

.stat-label {
    font-size: 0.9rem;
    font-weight: 600;
    color: #6b7280;
    margin: 0.5rem 0 0.25rem 0;
}

.stat-subtitle {
    font-size: 0.8rem;
    color: #9ca3af;
    margin: 0;
}


.stat-number {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--primary);
  margin: 0; /* Add this line to remove bottom margin */
  line-height: 1; /* Add this for consistent line height */
}

.stat-number.pending {
    color: #f59e0b;
}

.stat-number.completed {
    color: #10b981;
}

/* Tabs Navigation */
.tabs-nav {
    display: flex;
    gap: 2rem;
    margin-bottom: 1rem;
    border-bottom: 1px solid #e5e7eb;
}


.tab-btn {
    padding: 1rem 0;
    border: none;
    background: transparent;
    color: #6b7280;
    cursor: pointer;
    font-weight: 500;
    transition: all 0.3s ease;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.9rem;
    border-bottom: 2px solid transparent;
    margin-bottom: -1px;
}

.tab-btn:hover {
    color: var(--primary);
}

.tab-btn.active {
    color: var(--primary);
    border-bottom: 2px solid var(--primary);
}

.tab-btn.active {
    color: var(--primary);
    border-bottom: 2px solid var(--primary);
    font-weight: 500;
}


/* Appointments Grid */
.appointments-section {
    margin-top: 1.5rem;
}

.appointments-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
    gap: 1.5rem;
    align-items: start;
    grid-auto-rows: max-content;
}

.appointment-card {
    background: white;
    border-radius: 16px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
    transition: all 0.3s ease;
    border-left: 4px solid #e9ecef;
    position: relative;
    display: flex;
    flex-direction: column;
    height: fit-content;
}

.appointment-card:hover {
    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
    transform: translateY(-2px);
}

.appointment-card.pending {
    border-left-color: #f59e0b;
}

.appointment-card.confirmed {
    border-left-color: #3b82f6;
}

.appointment-card.waiting {
    border-left-color: #facc15;
}

.appointment-card.in_progress {
    border-left-color: #10b981;
}

.appointment-card.completed {
    border-left-color: var(--primary);
}

.appointment-card.cancelled {
    border-left-color: #ef4444;
    opacity: 0.8;
}

.appointment-card.no_show {
    border-left-color: #f97316;
}

.card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1.5rem 1.5rem 0;
}

/* Add this new container for the left side elements */
.header-left {
    display: flex;
    align-items: center;
    gap: 0.75rem;
}

.appointment-id {
    background: var(--primary);
    color: white;
    padding: 0.5rem 1rem;
    border-radius: 20px;
    font-size: 0.85rem;
    font-weight: 600;
}

.queue-badge {
    background: #d1fae5;
    color: #047857;
    padding: 0.25rem 0.5rem;
    border-radius: 50px;
    font-size: 0.75rem;
    font-weight: 500;
    display: inline-block;
    width: fit-content;
    text-align: center;
    /* margin-top: 0.25rem; */
}

.queue-info {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 1.2rem;
    background: #d1fae5;
    color: #047857;
    padding: 0.75rem 1.28rem;
    border-radius: 50px;
}

.queue-label {
    font-size: 0.9rem;
}

.queue-number {
    font-size: 1.2rem;
    font-weight: 700;
}

.individual-queue-badge {
    font-size: 1.2rem;
    font-weight: 700;
}

.status-badge {
    padding: 0.375rem 0.75rem;
    border-radius: 20px;
    font-size: 0.75rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    min-height: 28px;
    display: flex;
    align-items: center;
}

/* Keep your existing status colors */
.status-badge.pending {
    background: #fff7ed;
    color: #ea580c;
}

.status-badge.confirmed {
    background: #dbeafe;
    color: #1d4ed8;
}

.status-badge.waiting {
    background: #fef3c7;
    color: #d97706;
}

.status-badge.in_progress {
    background: #d1fae5;
    color: #047857;
}

.status-badge.completed {
    background: #EADDF0;
    color: var(--primary);
}

.status-badge.cancelled {
    background: #fee2e2;
    color: #dc2626;
}

.status-badge.no_show {
    background: #fed7aa;
    color: #ea580c;
}

.card-content {
    padding: 0.8rem 1.5rem 0.8rem;
}

.customer-info h4 {
    margin: 0 0 0.5rem 0;
    color: var(--primary);
    font-size: 1.1rem;
    font-weight: 600;
}

.contact-info {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    color: #6b7280;
    font-size: 0.85rem;
    margin: 0;
}

.pet-info,
.service-info {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin: 0.5rem 0;
    font-size: 0.9rem;
}

.pet-info i,
.service-info i {
    color: var(--primary);
    width: 16px;
}

.pet-details,
.service-category {
    color: #9ca3af;
    font-size: 0.8rem;
}

.schedule-info {
    padding: 0.75rem;
    background: #f8fafc;
    border-radius: 8px;
}

.service-details {
    display: flex;
    flex-direction: column;
}

.preferred-schedule,
.actual-schedule {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.85rem;
    margin: 0.25rem 0;
}

.preferred-schedule i,
.actual-schedule i {
    color: var(--primary);
    width: 16px;
}

.time {
    font-weight: 600;
    color: var(--primary);
}

.actual-schedule {
    color: #10b981;
    font-weight: 500;
}

.pricing-info {
    margin-top: 0.75rem;
    padding: 0.5rem;
    background-color: #f9fafb;
    border-radius: 0.375rem;
    border: 1px solid #e5e7eb;
}

.payment-status {
    font-size: 0.8rem;
    font-weight: 600;
    text-transform: uppercase;
}

.payment-status.pending {
    color: #f59e0b;
}

.payment-status.paid {
    color: #10b981;
}

.payment-status.refunded {
    color: #6b7280;
}

.payment-status.failed {
    color: #ef4444;
}

.special-notes {
    display: flex;
    align-items: flex-start;
    gap: 0.5rem;
    margin-top: 0.5rem;
    margin-bottom: 0;
    /* Remove bottom margin */
    padding: 0.5rem;
    background: #f8fafc;
    border-radius: 6px;
    border-left: 3px solid #3b82f6;
    max-width: 100%;
    overflow: hidden;
}

.special-notes i {
    color: #3b82f6;
    font-size: 0.85rem;
    margin-top: 0.1rem;
    flex-shrink: 0;
}

.special-notes span {
    color: #374151;
    font-size: 0.85rem;
    line-height: 1.4;
    font-style: italic;
    word-wrap: break-word;
    word-break: break-word;
    overflow-wrap: break-word;
    hyphens: auto;
    flex: 1;
    min-width: 0;
}

/* Card Actions */
.card-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    padding: 0 1.5rem 1.5rem;
    margin-top: 0;
}

.card-actions-tight {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    padding: 0.5rem 1.5rem 1.5rem;
    /* Even less top padding */
    margin-top: 0;
}

.action-btn {
    padding: 0.5rem 0.75rem;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    font-size: 0.8rem;
    font-weight: 600;
    transition: all 0.2s ease;
    display: flex;
    align-items: center;
    gap: 0.375rem;
    flex: 1;
    justify-content: center;
    min-width: 90px;
}

.confirm-btn {
    background: #eff6ff;
    color: #1e40af;
    border: 1px solid #bfdbfe;
    transition: all 0.2s ease;
}

.confirm-btn:hover {
    background: #dbeafe;
    color: #1e40af;
    border-color: #93c5fd;
}

.wait-btn {
    background: #fff7ed;
    color: #ea580c;
    border: 1px solid #fed7aa;
    transition: all 0.2s ease;
}

.wait-btn:hover {
    background: #ffedd5;
    color: #ea580c;
    border-color: #fdba74;
}

.start-btn {
    background: #ecfdf5;
    color: #065f46;
    border: 1px solid #a7f3d0;
    transition: all 0.2s ease;
}

.start-btn:hover {
    background: #d1fae5;
    color: #065f46;
    border-color: #6ee7b7;
}

.complete-btn {
    background: #d1fae5;
    color: #047857;
}

.complete-btn:hover {
    background: #a7f3d0;
    color: #047857;
}

.assign-btn {
    background: #f5f0f7;
    color: #4a2a52;
    border: 1px solid #d9c3dd;
    transition: all 0.2s ease;
}

.assign-btn:hover {
    background: #e8d4eb;
    color: #4a2a52;
    border-color: #c19bc7;
}

.reschedule-btn {
    background: #f8f1e7;
    color: #6b4423;
    border: 1px solid #e0c9a6;
    transition: all 0.2s ease;
}

.reschedule-btn:hover {
    background: #f0e0c9;
    color: #5a3820;
    border-color: #d2b48c;
}

.cancel-btn {
    background: #fef2f2;
    color: #991b1b;
    border: 1px solid #fecaca;
    transition: all 0.2s ease;
}

.cancel-btn:hover {
    background: #fee2e2;
    color: #991b1b;
    border-color: #fca5a5;
}

.view-btn {
    background: var(--primary);
    color: white;
}

.view-btn:hover {
    background: var(--primary-hover);
}

.addon-btn {
    background: #ecfeff;
    color: #155e75;
    border: 1px solid #a5f3fc;
    transition: all 0.2s ease;
}

.addon-btn:hover {
    background: #cffafe;
    color: #155e75;
    border-color: #67e8f9;

}

.no-show-btn {
    background: #ffedd5;
    color: #9a3412;
    border: 1px solid #fed7aa;
    transition: all 0.2s ease;
}

.no-show-btn:hover {
    background: #fed7aa;
    color: #9a3412;
    border-color: #fdba74;
}

/* Empty State */
.empty-state {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 700px;
    padding: 3rem 2rem;
}

.empty-state-content {
    text-align: center;
    max-width: 500px;
}

.empty-icon {
    width: 120px;
    height: 120px;
    filter: grayscale(20%);
    margin-bottom: 1.1rem;
}

.empty-state-content .title {
    font-size: 1.4rem;
    color: var(--primary);
    margin-bottom: 0.75rem;
    font-weight: 600;
}

.empty-state-content .subtitle {
    color: #6b7280;
    line-height: 1.5;
    font-size: 0.95rem;
}

/* Modals */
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
    z-index: 1200;
}

.modal-content {
    background: white;
    border-radius: 12px;
    max-width: 500px;
    width: 90%;
    max-height: 80vh;
    overflow-y: auto;
}

.modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1.5rem;
    border-bottom: 1px solid #e5e7eb;
}

.modal-header h3 {
    margin: 0;
    color: var(--primary);
    font-size: 1.2rem;
}

.close-btn {
    background: none;
    border: none;
    font-size: 1.5rem;
    cursor: pointer;
    color: #9ca3af;
    padding: 0;
    width: 32px;
    height: 32px;
    display: flex;
    align-items: center;
    justify-content: center;
}

.close-btn:hover {
    color: #374151;
}

.modal-body {
    padding: 1.5rem;
}

.modal-body p {
    margin: 0.5rem 0;
    color: #374151;
}

.form-group {
    margin-bottom: 1rem;
}

.form-group label {
    display: block;
    margin-bottom: 0.5rem;
    font-weight: 500;
    color: #374151;
}

.form-control {
    width: 100%;
    padding: 0.75rem;
    border: 2px solid #e5e7eb;
    border-radius: 8px;
    font-size: 0.9rem;
    transition: border-color 0.3s;
}

.form-control:focus {
    border-color: var(--primary);
    outline: none;
    box-shadow: 0 0 0 3px rgba(107, 70, 193, 0.1);
}

.modal-actions {
    display: flex;
    gap: 1rem;
    padding: 1.5rem;
    border-top: 1px solid #e5e7eb;
    justify-content: flex-end;
}

.btn-secondary {
    padding: 0.75rem 1.5rem;
    border: 2px solid #e5e7eb;
    background: white;
    color: #374151;
    border-radius: 8px;
    cursor: pointer;
    font-weight: 500;
    transition: all 0.3s;
}

.btn-secondary:hover {
    background: #f3f4f6;
    border-color: #d1d5db;
}

.btn-primary {
    padding: 0.75rem 1.5rem;
    border: none;
    background: var(--primary);
    color: white;
    border-radius: 8px;
    cursor: pointer;
    font-weight: 500;
    transition: all 0.3s;
}

.btn-primary:hover {
    background: var(--primary-hover);
}

.btn-primary:disabled {
    background: #d1d5db;
    cursor: not-allowed;
}

/* Groomer warning */
.groomer-warning {

    display: flex;
    align-items: flex-start;
    gap: 0.5rem;
    padding: 0.75rem;
    background: #fef3c7;
    border-radius: 8px;
    border-left: 3px solid #f59e0b;
    margin: 0.5rem 0 0 0;
    /* Only top margin */
}

.groomer-warning i {
    color: #f59e0b;
    font-size: 0.8rem;
    margin-top: 0.1rem;
    flex-shrink: 0;
}

.groomer-warning span {
    color: #92400e;
    font-size: 0.8rem;
    line-height: 1.4;
    font-weight: 500;
}

/* Disabled button styling */
.start-btn:disabled,
.start-btn.disabled-btn {
    opacity: 0.6;
    cursor: not-allowed !important;
    background: #d1fae5 !important;
    color: #065f46 !important;
    border: 1px solid #a7f3d0 !important;
}

.start-btn:disabled:hover,
.start-btn.disabled-btn:hover {
    background: #d1fae5 !important;
    /* Same as default disabled state */
    transform: none !important;
    box-shadow: none !important;
}

/* groomer info display */
.groomer-info {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.8rem;
    color: #4a2a52;
    padding: 0.5rem 0.75rem;
    background: #f8f0fa;
    border-radius: 6px;
    border-left: 3px solid #623669;
    margin: 0.5rem 0 0 0;
    /* Only top margin */
}


.current-badge {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    background: #f59e0b;
    color: white;
    font-size: 0.75rem;
    padding: 0.25rem 0.5rem;
    border-radius: 4px;
    margin-top: 0.5rem;
}

.selection-indicator {
    color: #3b82f6;
    font-size: 1.25rem;
    opacity: 0;
    transition: opacity 0.2s;
}

.groomer-card.selected .selection-indicator {
    opacity: 1;
}

/* Current Assignment Info */
.current-assignment {
    background: #fef3c7;
    border: 1px solid #f59e0b;
    border-radius: 8px;
    padding: 1rem;
    margin-top: 1rem;
}

.current-assignment-header {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-weight: 500;
    color: #92400e;
    margin-bottom: 0.5rem;
}

.current-assignment-content {
    color: #451a03;
    font-weight: 500;
}


.upload-btn {
    background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
    border: 1px solid #f59e0b;
    color: #ea580c;
}

.upload-btn:hover {
    background: linear-gradient(135deg, #fde68a 0%, #fcd34d 100%);
    border-color: #d97706;
    color: #c2410c;
    transform: translateY(-1px);
}

/* Session Timer */
.session-timer {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    background-color: #f8f9fa;
    border: 1px solid #e9ecef;
    border-radius: 6px;
    font-size: 0.8rem;
    color: var(--primary);
    padding: 0.25rem 0.5rem;
}

.session-timer i {
    color: var(--primary);
    font-size: 0.8rem;
}

/* Services List Container */
.services-list {
    margin: 0.5rem 0;
    padding: 0.30rem 0.75rem;
    background: #f8fafc;
    border-radius: 8px;
    border-left: 3px solid var(--primary);
    font-size: 0.85rem;
}

/* Individual Service Items */
.service-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.4rem 0;
    border-bottom: 1px solid #e5e7eb;
}

.service-item:last-child:not(.services-total) {
    border-bottom: 1px solid #e5e7eb;
    /* margin-bottom: 0.5rem; */
}

/* Service Name Styling */
.service-name {
    color: var(--primary);
    font-weight: 500;
    display: flex;
    align-items: center;
    font-size: 0.9rem;
    /* gap: 0.5rem; */
}

.service-name i {
    color: var(--primary);
    font-size: 0.8rem;
    width: 14px;
}

/* Service Price Styling */
.service-price {
    color: var(--primary);
    font-weight: 600;
    font-size: 0.9rem;
}


/* Add-on Service Styling */
.service-item.addon .service-name {
    color: #059669;
}

.service-item.addon .service-price {
    color: #059669;
}

.addon-indicator {
    color: #10b981 !important;
    font-size: 0.7rem !important;
}

/* Matted Fee Styling */
.service-item.matted-fee {
    color: #f59e0b;
    font-style: italic;
    font-size: 0.8rem;
}

.service-item.matted-fee .service-name {
    color: #f59e0b;
}

.service-item.matted-fee .service-price {
    color: #f59e0b;
    font-weight: 600;
}

/* Service Group (Multiple Services) */

.service-header {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-weight: 600;
    color: var(--primary);
    margin-bottom: 0.5rem;
    padding-bottom: 0.3rem;
    border-bottom: 1px solid #e5e7eb;
}

.service-breakdown {
    margin-left: 1rem;
    border-left: 2px solid #e5e7eb;
    padding-left: 0.75rem;
}

.service-item.breakdown {
    padding: 0.25rem 0;
    border-bottom: none;
    font-size: 0.8rem;
    color: #6b7280;
    font-weight: normal;
}

.service-item.breakdown .service-name {
    font-weight: normal;
}

/* Total Amount Styling */
.services-total {
    margin-top: 0.5rem;
    padding-top: 0.5rem;
    border-top: 2px solid var(--primary);
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-weight: 700;
    color: var(--primary);
    font-size: 0.9rem;
    margin-bottom: 0.4rem;
}

/* Mobile Responsive */
@media (max-width: 1200px) {
    .appointments-header {
        flex-wrap: wrap;
    }

    .header-controls-single-row {
        flex-wrap: wrap;
        gap: 0.75rem;
    }

    .search-container {
        min-width: 150px;
    }

    .filter-select {
        min-width: 100px;
        font-size: 0.8rem;
    }
}

@media (max-width: 900px) {
    .content-wrapper {
        margin-left: 0;
        width: 100%;
    }
    
    .main-content {
        padding: 1rem;
        padding-top: 90px;
    }
}

@media (max-width: 768px) {
    .dashboard-stats {
        grid-template-columns: repeat(2, 1fr);
        gap: 1rem;
    }

    .stat-card {
        padding: 1rem;
    }

    .stat-icon {
        width: 50px;
        height: 50px;
        font-size: 1.2rem;
    }

    .stat-content h3 {
        font-size: 1.5rem;
    }

    .appointments-header {
        flex-direction: column;
        align-items: stretch;
        gap: 1rem;
    }

    .appointments-header h1 {
        text-align: center;
        order: 1;
    }

    .header-controls-single-row {
        display: flex;
        flex-wrap: wrap;
        gap: 1rem;
        order: 1;
        justify-content: center;
    }

    /* Stats row - keep all stats together */
    .stat-item,
    .stat-divider {
        order: 1;
        flex-shrink: 0;
    }

    /* Force stats to stay on same line */
    .stat-item:nth-child(1),
    .stat-divider:nth-child(2),
    .stat-item:nth-child(3),
    .stat-divider:nth-child(4),
    .stat-item:nth-child(5) {
        flex-basis: auto;
        width: auto;
    }

    /* Search goes to second row, full width */
    .search-container {
        order: 2;
        width: 100%;
        flex-basis: 100%;
        min-width: auto;
    }

    /* Filters go to third row, side by side with equal width */
    .filter-select {
        order: 3;
        flex: 1;
        min-width: 0;
        max-width: calc(33.333%);
    }
}

@media (max-width: 480px) {
    .main-content {
        padding: 0.75rem;
        padding-top: 3.5rem;
    }

    .dashboard-stats {
        grid-template-columns: 1fr;
    }

    .header-controls-single-row {
        gap: 0.5rem;
    }

    .appointments-header h1 {
        font-size: 1.3rem;
    }

    .stat-item {
        flex-direction: column;
        align-items: center;
        gap: 0.25rem;
    }

    .stat-label {
        font-size: 0.75rem;
        text-align: center;
    }

    .stat-number {
        font-size: 1rem;
    }

    .stat-divider {
        display: none;
    }

    .search-container {
        width: 100%;
    }

    .filter-select {
        font-size: 0.8rem;
    }

    .tabs-nav {
        gap: 1rem;
    }

    .tab-btn {
        font-size: 0.8rem;
        gap: 0.375rem;
    }

    .tab-btn i {
        font-size: 0.8rem;
    }


    .modal-header,
    .modal-body,
    .modal-actions {
        padding: 1rem;
    }
}</style>