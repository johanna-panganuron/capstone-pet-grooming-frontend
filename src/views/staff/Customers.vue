<template>
    <div class="customer-layout">
        <StaffSidebar />
        
        <div class="content-wrapper">
            <StaffNavbar />
            

        <div class="main-content">
            <div class="customer-header">
                <h1>Customer Management</h1>
                <div class="header-actions">
                    <div class="search-container">
                        <i class="fas fa-search search-icon"></i>
                        <input v-model="searchQuery" type="text" placeholder="Search customers..." class="search-input"
                            @input="filterCustomers">
                    </div>
                    <div class="filter-add-row">
                        <div class="filter-container">
                            <select v-model="selectedCustomerType" @change="filterCustomers" class="filter-select">
                                <option value="">All Types</option>
                                <option value="Online">Online</option>
                                <option value="Walk In">Walk In</option>
                            </select>
                        </div>
                        <button @click="showAddModal = true" class="add-customer-btn">
                            <i class="fas fa-plus"></i> Add Customer
                        </button>
                    </div>
                </div>
            </div>

            <!-- Customer Statistics Cards -->
            <div class="stats-grid" v-if="customerStats">
                <div class="stat-card">
                    <div class="stat-icon total">
                        <i class="fas fa-users"></i>
                    </div>
                    <div class="stat-content">
                        <h3>{{ customerStats.total_customers }}</h3>
                        <p>Total Customers</p>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon online">
                        <i class="fas fa-globe"></i>
                    </div>
                    <div class="stat-content">
                        <h3>{{ customerStats.online_customers }}</h3>
                        <p>Online Customers</p>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon walkin">
                        <i class="fas fa-walking"></i>
                    </div>
                    <div class="stat-content">
                        <h3>{{ customerStats.walk_in_customers }}</h3>
                        <p>Walk-In Customers</p>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon new">
                        <i class="fas fa-user-plus"></i>
                    </div>
                    <div class="stat-content">
                        <h3>{{ customerStats.new_customers_this_month }}</h3>
                        <p>New This Month</p>
                    </div>
                </div>
            </div>

            <!-- Customer Table -->
            <div class="table-responsive" v-if="filteredCustomers.length > 0">
                <table class="customer-table">
                    <thead>
                        <tr>
                            <th>Customer</th>
                            <th>Email</th>
                            <th>Contact</th>
                            <th>Type</th>
                            <th>Pets</th>                          
                            <th>Joined</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="customer in paginatedCustomers" :key="customer.id">
                            <td>
                                <div class="customer-info">
                                    <img :src="getImageUrl(customer.profile_photo_url)" alt="Profile"
                                        class="profile-img">
                                    <span>{{ customer.name }}</span>
                                </div>
                            </td>
                            <td>{{ customer.email }}</td>
                            <td>{{ customer.contact_number }}</td>
                            <td>
                                <span class="customer-type" :class="customer.customer_type.toLowerCase().replace(' ', '-')">
                                    {{ customer.customer_type }}
                                </span>
                            </td>
                            <td>
                                <span class="pet-count">{{ customer.total_pets }}</span>
                            </td>
                           
                            <td>{{ formatDate(customer.created_at) }}</td>
                            <td>
                                <div class="action-buttons">
                                    <button @click="viewCustomerDetails(customer.id)" class="view-btn" title="View Details">
                                        <i class="fas fa-eye"></i>
                                    </button>
                                </div>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <!-- Pagination -->
          
<Pagination
    v-if="totalPages > 1"
    :total-items="totalCustomers"
    :items-per-page="limit"
    :current-page="currentPage"
    item-label="customers"
    @page-changed="changePage"
/>


            <!-- Empty State -->
            <div v-if="filteredCustomers.length === 0 && !loading" class="empty-state">
                <div class="empty-state-content">
                    <img src="/customer.png" alt="No Customers" class="empty-icon" />
                    <h2 class="title">No Customers Found</h2>
                    <p class="subtitle">
                        {{ searchQuery || selectedCustomerType ? 'No matching customers found with current filters' : 'Your customers will appear here once they register or visit your business' }}
                    </p>
                    <button @click="clearFilters" v-if="searchQuery || selectedCustomerType" class="primary-btn">
                        <i class="fas fa-times"></i> Clear Filters
                    </button>
                </div>
            </div>

            <!-- Loading State -->
            <div v-if="loading" class="loading-state">
                <div class="loading-spinner"></div>
                <p>Loading customers...</p>
            </div>
        </div>

        <!-- Modal Components -->
        <AddCustomerModal 
            :show="showAddModal" 
            @close="showAddModal = false"
            @customer-added="handleCustomerAdded" 
        />
        
        <CustomerDetailsModal 
            :show="showDetailsModal" 
            :customer-details="customerDetails"
            @close="closeDetailsModal"
            @edit-customer="handleEditCustomer"
        />
        
        <EditCustomerModal 
            :show="showEditModal" 
            :customer-data="selectedCustomer"
            @close="showEditModal = false"
            @customer-updated="handleCustomerUpdated"
        />
    </div> </div>
</template>

<script>
import axios from 'axios';
import StaffSidebar from '@/components/staff/StaffSidebar.vue';
import StaffNavbar from '@/components/staff/StaffNavbar.vue';
import AddCustomerModal from '@/components/staff/AddCustomerModal.vue';
import CustomerDetailsModal from '@/components/staff/CustomerDetailsModal.vue';
import EditCustomerModal from '@/components/staff/EditCustomerModal.vue';
import Pagination from '@/components/Pagination.vue';
import Swal from 'sweetalert2';

export default {
    components: { 
        StaffSidebar,        StaffNavbar,

        AddCustomerModal,
        CustomerDetailsModal,
        EditCustomerModal,Pagination
    },
    data() {
        return {
            customers: [],
            filteredCustomers: [],
            customerStats: null,
            customerDetails: null,
            selectedCustomer: null,
            searchQuery: '',
            selectedCustomerType: '',
            loading: false,
            showAddModal: false,
            showDetailsModal: false,
            showEditModal: false,
            // Pagination
            currentPage: 1,
            totalPages: 1,
            totalCustomers: 0,
            limit: 10
        };
    },
    computed: {
        paginatedCustomers() {
            return this.filteredCustomers;
        }
    },
    async created() {
        await this.fetchCustomerStats();
        await this.fetchCustomers();
    },
    methods: {
        // Get proper image URL
        getImageUrl(photoUrl) {
            if (!photoUrl) return '/default-profile.png';
            if (photoUrl.startsWith('http')) return photoUrl;
            return `http://localhost:3000${photoUrl}`;
        },

        formatDate(dateString) {
            if (!dateString) return '';
            const date = new Date(dateString);
            return date.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
        },

        async fetchCustomers() {
            this.loading = true;
            try {
                const token = localStorage.getItem('authToken');
                const params = new URLSearchParams({
                    page: this.currentPage,
                    limit: this.limit,
                    search: this.searchQuery,
                    customer_type: this.selectedCustomerType
                });

                const res = await axios.get(`http://localhost:3000/api/staff/customers?${params}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });

                this.customers = res.data.customers;
                this.filteredCustomers = res.data.customers;
                
                // Update pagination info
                this.currentPage = res.data.pagination.current_page;
                this.totalPages = res.data.pagination.total_pages;
                this.totalCustomers = res.data.pagination.total_customers;
                
            } catch (err) {
                console.error('Error fetching customers:', err);
                if (err.response?.status === 401) this.$router.push('/login');
                Swal.fire('Error', 'Failed to fetch customers', 'error');
            } finally {
                this.loading = false;
            }
        },

        async fetchCustomerStats() {
            try {
                const token = localStorage.getItem('authToken');
                const res = await axios.get('http://localhost:3000/api/staff/customers/stats', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                this.customerStats = res.data.stats;
            } catch (err) {
                console.error('Error fetching customer stats:', err);
            }
        },

        async filterCustomers() {
            // Reset to first page when filtering
            this.currentPage = 1;
            await this.fetchCustomers();
        },

        async changePage(page) {
            if (page >= 1 && page <= this.totalPages) {
                this.currentPage = page;
                await this.fetchCustomers();
            }
        },

        clearFilters() {
            this.searchQuery = '';
            this.selectedCustomerType = '';
            this.currentPage = 1;
            this.fetchCustomers();
        },

        async viewCustomerDetails(customerId) {
            try {
                const token = localStorage.getItem('authToken');
                const res = await axios.get(`http://localhost:3000/api/staff/customers/${customerId}/details`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                
                this.customerDetails = res.data;
                this.showDetailsModal = true;
            } catch (err) {
                console.error('Error fetching customer details:', err);
                Swal.fire('Error', 'Failed to fetch customer details', 'error');
            }
        },

        closeDetailsModal() {
            this.showDetailsModal = false;
            this.customerDetails = null;
        },

        handleEditCustomer(customerData) {
            this.selectedCustomer = customerData;
            this.showDetailsModal = false;
            this.showEditModal = true;
        },

        async handleCustomerAdded() {
            await this.fetchCustomerStats();
            await this.fetchCustomers();
        },

        async handleCustomerUpdated() {
            this.showDetailsModal = false;
            await this.fetchCustomerStats();
            await this.fetchCustomers();
        }
    }
};
</script>

<style scoped>
@import "@/assets/css/staff/views/customers.css";
</style>