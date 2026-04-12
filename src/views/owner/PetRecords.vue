<template>
  <div class="pet-records-layout">
    <OwnerSidebar />

    <div class="content-wrapper">
      <OwnerNavbar />

      <div class="main-content">
        <div class="records-header">
          <h1>Pet Records</h1>
          <div class="header-controls">
            <!-- Desktop: All controls in a row -->
            <div class="search-container desktop-only">
              <i class="fas fa-search search-icon-left"></i>
              <input type="text" v-model="searchQuery" placeholder="Search pets or pet owner..." class="search-input">
            </div>
            <div class="category-container desktop-only">
              <select v-model="selectedPetType" class="category-select">
                <option value="">All Pet Types ({{ petRecords.length }})</option>
                <option v-for="type in petTypesWithCount" :key="type.name" :value="type.name">
                  {{ capitalizeFirst(type.name) }} ({{ type.count }})
                </option>
              </select>
              <button @click="openAddPetModal" class="add-pet-btn">
                <i class="fas fa-plus"></i> Add Pet
              </button>
            </div>

            <!-- Mobile: Search and Pet Type side by side -->
            <div class="search-category-row mobile-only">
              <div class="search-container">
                <i class="fas fa-search search-icon-left"></i>
                <input type="text" v-model="searchQuery" placeholder="Search pets..." class="search-input">
              </div>
              <div class="category-container">
                <select v-model="selectedPetType" class="category-select">
                  <option value="">All Pet Types ({{ petRecords.length }})</option>
                  <option v-for="type in petTypesWithCount" :key="type.name" :value="type.name">
                    {{ capitalizeFirst(type.name) }} ({{ type.count }})
                  </option>
                </select>
                <button @click="openAddPetModal" class="add-pet-btn">
                  <i class="fas fa-plus"></i> Add Pet
                </button>
              </div>
            </div>
          </div>
        </div>

        <div class="records-grid" v-if="filteredRecords && filteredRecords.length > 0">
          <div v-for="record in paginatedRecords" :key="record.pet_id" class="pet-card">
            <div class="card-header">
              <div class="pet-avatar">
                <img :src="getPetImage(record.pet_photo_url)" :alt="record.pet_name">
              </div>
              <div class="pet-basic-info">
                <h3 class="pet-name">{{ record.pet_name }}</h3>
                <p class="pet-breed">{{ record.breed }}</p>
              </div>
            </div>

            <div class="pet-details">
              <div class="detail-row">
                <span class="label">Owner:</span>
                <span class="value">{{ record.owner?.name || 'N/A' }}</span>
              </div>
              <div class="detail-row">
                <span class="label">Size:</span>
                <span class="value">{{ formatSize(record.size) }}</span>
              </div>
              <div class="detail-row">
                <span class="label">Birthday:</span>
                <span class="value">{{ formatDate(record.birth_date) }}</span>
              </div>
              <div class="detail-row">
                <span class="label">Age:</span>
                <span class="value">{{ calculateAge(record.birth_date) }} old</span>
              </div>
              <div class="detail-row" v-if="record.last_visit">
                <span class="label">Last Groomed:</span>
                <span class="value1">{{ formatLastGroomed(record.last_visit) }}</span>
              </div>
              <div class="detail-row" v-else>
                <span class="label">Last Groomed:</span>
                <span class="value1">hasn't been groomed yet.</span>
              </div>
            </div>

            <div class="card-actions">
              <button @click="viewDetails(record)" class="view-btn">
                <i class="fas fa-eye"></i> View Details
              </button>
              <button @click="viewHistory(record)" class="history-btn">
                <i class="fas fa-history"></i> History
              </button>
            </div>
          </div>
        </div>

        <!-- Pagination -->
        <div class="pagination-wrapper" v-if="filteredRecords && filteredRecords.length > itemsPerPage">
          <Pagination :total-items="filteredRecords.length" :items-per-page="itemsPerPage" :current-page="currentPage"
            itemLabel="pet records" @page-changed="handlePageChange" />
        </div>

        <!-- Show when search returns no results OR when no data exists -->
        <div v-if="!loading && (!filteredRecords || filteredRecords.length === 0)" class="empty-search-state">
          <div class="empty-state-content">
            <img src="/search-empty.png" alt="No results" class="empty-icon" />
            <h2 class="title">
              {{ (searchQuery || selectedPetType) ? 'No matching pet records found' : 'No pet records found' }}
            </h2>
            <p class="subtitle">
              {{ (searchQuery || selectedPetType) ? 'Try adjusting your search criteria.' : 'No pets have been registered yet.' }}
            </p>
            <button v-if="searchQuery || selectedPetType" @click="clearSearch" class="primary-btn">
              Clear Search
            </button>
            <button v-else @click="fetchPetRecords" class="primary-btn">
              Refresh
            </button>
          </div>
        </div>

        <!-- Loading state -->
        <div v-if="loading" class="loading-state">
          <div class="loading-spinner"></div>
          <p>Loading pet records...</p>
        </div>

        <!-- Add Pet Modal -->
        <AddPetModal :show="showAddPetModal" @close="closeAddPetModal" @success="handleAddPetSuccess"
          @error="handleAddPetError" />

        <!-- View Pet Details Modal -->
        <ViewPetDetailsModal :show="showDetailsModal" :selected-pet="selectedPet" @close="closeDetailsModal"
          @edit-pet="openEditModal" @view-history="viewHistoryFromModal" @pet-deleted="handlePetDeleted" />

        <!-- Pet Grooming History Modal -->
        <PetGroomingHistory :show="showHistoryModal" :selected-pet="selectedPet" @close="closeHistoryModal"
          @error="handleHistoryError" />

        <!-- Edit Pet Modal -->
        <EditPetModal :show="showEditModal" :pet-data="selectedPet" @close="closeEditModal"
          @success="handleEditPetSuccess" @error="handleEditPetError" />
      </div>
    </div>
  </div>
</template>

<script>
import OwnerSidebar from '@/components/owner/OwnerSidebar.vue';
import OwnerNavbar from '@/components/owner/OwnerNavbar.vue';
import Pagination from '@/components/Pagination.vue';
import AddPetModal from '@/components/owner/AddPetModal.vue';
import ViewPetDetailsModal from '@/components/owner/ViewPetDetailsModal.vue';
import PetGroomingHistory from '@/components/owner/PetGroomingHistory.vue';
import EditPetModal from '@/components/owner/EditPetModal.vue';
import axios from 'axios';
import Swal from 'sweetalert2';

export default {
  components: {
    OwnerSidebar,
    Pagination, OwnerNavbar,
    AddPetModal,
    ViewPetDetailsModal, PetGroomingHistory,
    EditPetModal
  },
  data() {
    return {
      petRecords: [],
      searchQuery: '',
      selectedPetType: '',
      currentPage: 1,
      itemsPerPage: 8,
      loading: false,
      showDetailsModal: false,
      showEditModal: false,
      selectedPet: null,
      showAddPetModal: false,
      showHistoryModal: false
    };
  },
  computed: {
    petTypesWithCount() {
      if (!Array.isArray(this.petRecords)) {
        return [];
      }

      // Count pets by type
      const typeCounts = {};
      this.petRecords.forEach(record => {
        if (record.species) {
          typeCounts[record.species] = (typeCounts[record.species] || 0) + 1;
        }
      });

      // Convert to array of objects with name and count
      return Object.keys(typeCounts)
        .sort()
        .map(type => ({
          name: type,
          count: typeCounts[type]
        }));
    },

    uniquePetTypes() {
      if (!Array.isArray(this.petRecords)) {
        return [];
      }
      const types = new Set(this.petRecords.map(record => record.species).filter(Boolean));
      return Array.from(types).sort();
    },

    filteredRecords() {
      if (!Array.isArray(this.petRecords)) {
        return [];
      }

      let filtered = this.petRecords;

      if (this.searchQuery) {
        filtered = filtered.filter(record =>
          record.pet_name?.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
          record.owner?.name?.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
          record.breed?.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
          record.species?.toLowerCase().includes(this.searchQuery.toLowerCase())
        );
      }

      if (this.selectedPetType) {
        filtered = filtered.filter(record =>
          record.species === this.selectedPetType
        );
      }

      return filtered;
    },

    paginatedRecords() {
      if (!this.filteredRecords || !Array.isArray(this.filteredRecords)) {
        return [];
      }

      const start = (this.currentPage - 1) * this.itemsPerPage;
      const end = start + this.itemsPerPage;
      return this.filteredRecords.slice(start, end);
    }
  },
  async created() {
    await this.fetchPetRecords();
  },
  methods: {
    formatLastGroomed(lastGroomedDate) {
      if (!lastGroomedDate) {
        return 'Never groomed';
      }

      try {
        const groomedDate = new Date(lastGroomedDate);
        const today = new Date();
        const diffTime = today - groomedDate;
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

        // Format the date
        const formattedDate = groomedDate.toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric'
        });

        if (diffDays === 0) {
          return `Today (${formattedDate})`;
        } else if (diffDays === 1) {
          return `Yesterday (${formattedDate})`;
        } else if (diffDays <= 7) {
          return `${diffDays} days ago (${formattedDate})`;
        } else if (diffDays <= 30) {
          const weeks = Math.floor(diffDays / 7);
          return `${weeks} ${weeks === 1 ? 'week' : 'weeks'} ago (${formattedDate})`;
        } else if (diffDays <= 365) {
          const months = Math.floor(diffDays / 30);
          return `${months} ${months === 1 ? 'month' : 'months'} ago (${formattedDate})`;
        } else {
          const years = Math.floor(diffDays / 365);
          return `${years} ${years === 1 ? 'year' : 'years'} ago (${formattedDate})`;
        }

      } catch (error) {
        console.error('Error formatting last groomed date:', error);
        return 'Invalid date';
      }
    },
    capitalizeFirst(str) {
      if (!str) return '';
      return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
    },

    handlePageChange(page) {
      this.currentPage = page;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },

    getPetImage(imagePath) {
      if (!imagePath) return '/default-pet.png';
      return imagePath.startsWith('http') ? imagePath : `http://localhost:3000${imagePath}`;
    },

    // Add Pet Modal Methods
    openAddPetModal() {
      console.log('Add Pet button clicked');
      this.showAddPetModal = true;
    },

    closeAddPetModal() {
      this.showAddPetModal = false;
    },

    handleAddPetSuccess(data) {
      this.closeAddPetModal();
      // Refresh the pet records
      this.fetchPetRecords();
      // Swal.fire({
      //   icon: 'success',
      //   title: 'Success!',
      //   text: data.message || 'Pet has been added successfully.',
      // });
    },

    handlePetDeleted(data) {
      console.log('Pet deleted:', data);

      // Remove the deleted pet from the local array immediately
      if (data.deletedPet && data.deletedPet.pet_id) {
        this.petRecords = this.petRecords.filter(pet => pet.pet_id !== data.deletedPet.pet_id);

        // Adjust pagination if needed
        const totalPages = Math.ceil(this.filteredRecords.length / this.itemsPerPage);
        if (this.currentPage > totalPages && totalPages > 0) {
          this.currentPage = totalPages;
        } else if (this.filteredRecords.length === 0) {
          this.currentPage = 1;
        }
      }

      // Close the modal
      this.closeDetailsModal();

      // Optional: Also refresh from server to ensure data consistency
      // can uncomment this if we want to double-check with the server
      // this.fetchPetRecords();
    },

    handleAddPetError(error) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.message || 'Failed to add pet. Please try again.',
      });
    },

    // View Details Modal Methods
    viewDetails(record) {
      this.selectedPet = record;
      this.showDetailsModal = true;
    },

    closeDetailsModal() {
      this.showDetailsModal = false;
      this.selectedPet = null;
    },

    // Edit Pet Modal Methods
    openEditModal(pet) {
      this.closeDetailsModal(); // Close view modal first
      this.selectedPet = pet;
      this.showEditModal = true;
    },

    closeEditModal() {
      this.showEditModal = false;
      // Don't clear selectedPet here in case we want to reopen view modal
    },

    handleEditPetSuccess(data) {
      this.closeEditModal();
      // Refresh the pet records
      this.fetchPetRecords();
      // Swal.fire({
      //   icon: 'success',
      //   title: 'Success!',
      //   text: data.message || 'Pet has been updated successfully.',
      // });
    },

    handleEditPetError(error) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.message || 'Failed to update pet. Please try again.',
      });
    },

    // History Methods
    viewHistory(record) {
      this.selectedPet = record;
      this.showHistoryModal = true;
    },
    closeHistoryModal() {
      this.showHistoryModal = false;
      this.selectedPet = null;
    },
    viewHistoryFromModal(pet) {
      this.closeDetailsModal(); // Close modal first
      this.selectedPet = pet;
      this.showHistoryModal = true;
    },

    async fetchPetRecords() {
      try {
        this.loading = true;
        const token = localStorage.getItem('authToken');

        console.log('Fetching pet records...');

        const res = await axios.get('http://localhost:3000/api/owner/pet-records', {
          headers: { Authorization: `Bearer ${token}` }
        });

        console.log('API Response:', res.data);

        let records = [];
        if (res.data && Array.isArray(res.data)) {
          records = res.data;
        } else if (res.data.data && Array.isArray(res.data.data)) {
          records = res.data.data;
        } else if (res.data.records && Array.isArray(res.data.records)) {
          records = res.data.records;
        } else if (res.data.pets && Array.isArray(res.data.pets)) {
          records = res.data.pets;
        }

        console.log('Processed records:', records);

        // DEBUG: Log the first record to see the structure
        if (records.length > 0) {
          console.log('First record structure:', records[0]);
          console.log('First record last_visit:', records[0].last_visit);
        }

        this.petRecords = records;
        this.currentPage = 1;

        if (records.length === 0) {
          console.log('No pet records found in API response');
        } else {
          console.log(`Loaded ${records.length} pet records`);
        }

      } catch (error) {
        console.error("Fetch error:", error);
        console.error("Error response:", error.response?.data);

        this.petRecords = [];

        if (error.response?.status === 401) {
          this.$router.push('/login');
        } else {
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: `Failed to load pet records: ${error.response?.data?.message || error.message}`,
          });
        }
      } finally {
        this.loading = false;
      }
    },

    formatSize(size) {
      if (!size) return 'Unknown';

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

    formatDate(dateString) {
      if (!dateString) return 'N/A';
      try {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        });
      } catch (error) {
        return 'Invalid Date';
      }
    },
    handleHistoryError(error) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.message || 'Failed to load grooming history. Please try again.',
      });
    },
    // In the methods section, update calculateAge method
    calculateAge(birthday) {
      if (!birthday) return 'Unknown';
      try {
        const birthDate = new Date(birthday);
        const today = new Date();

        const diffTime = today - birthDate;
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays < 0) return '0 days';

        let years = today.getFullYear() - birthDate.getFullYear();
        let months = today.getMonth() - birthDate.getMonth();
        let days = today.getDate() - birthDate.getDate();

        if (days < 0) {
          months--;
          const lastMonth = new Date(today.getFullYear(), today.getMonth(), 0);
          days += lastMonth.getDate();
        }

        if (months < 0) {
          years--;
          months += 12;
        }

        if (years >= 1) {
          if (months === 0) {
            return `${years} ${years === 1 ? 'year' : 'years'}`;
          } else {
            return `${years} ${years === 1 ? 'year' : 'years'}, ${months} ${months === 1 ? 'month' : 'months'}`;
          }
        } else if (months >= 1) {
          if (days === 0) {
            return `${months} ${months === 1 ? 'month' : 'months'}`;
          } else {
            return `${months} ${months === 1 ? 'month' : 'months'}, ${days} ${days === 1 ? 'day' : 'days'}`;
          }
        } else {
          return `${diffDays} ${diffDays === 1 ? 'day' : 'days'}`;
        }

      } catch (error) {
        return 'Unknown';
      }
    },

    clearSearch() {
      this.searchQuery = '';
      this.selectedPetType = '';
      this.currentPage = 1;
    }
  }
};
</script>

<style scoped>
@import "@/assets/css/owner/views/pet-records.css";
</style>