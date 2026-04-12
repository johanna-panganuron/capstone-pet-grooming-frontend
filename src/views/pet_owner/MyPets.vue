<template>
  <div class="dashboard">
    <PetOwnerSidebar />
    <div class="main-area">
      <PetOwnerNavbar :user="user" @refresh="refreshUser" @user-updated="handleUserUpdated" />

      <main class="content">
        <div class="top-actions-bar" v-if="pets.length > 0">
          <div class="pets-title">
            <h1>My Pets ({{ pets.length }})</h1>
          </div>

          <div class="action-controls">
            <div class="search-container">
              <input type="text" v-model="searchQuery" placeholder="Search pets..." class="search-input">
              <i class="fas fa-search search-icon"></i>
            </div>

            <div class="category-container">
              <select v-model="selectedPetType" class="category-select">
                <option value="">All Pet Types ({{ pets.length }})</option>
                <option v-for="type in petTypesWithCount" :key="type.name" :value="type.name">
                  {{ capitalizeFirst(type.name) }} ({{ type.count }})
                </option>
              </select>
            </div>

            <button class="add-pet-btn" @click="showModal = true">
              <i class="fas fa-plus-circle"></i> Add Pet
            </button>
          </div>
        </div>

        <div v-if="pets.length > 0">
          <div v-if="filteredPets.length > 0" class="pets-container">
            <div v-for="pet in paginatedPets" :key="pet.id" class="pet-card">
              <div class="pet-photo">
                <img :src="getPhotoUrl(pet.photo_url)" :alt="pet.name" @error="handleImageError" />
              </div>
              <div class="pet-header">
                <h3>{{ pet.name }}</h3>
              </div>
              <div class="pet-details">
                <div class="pet-detail">
                  <span class="detail-label">BREED:</span>
                  <span class="detail-value">{{ pet.breed || 'Not specified' }}</span>
                </div>
                <!-- <div class="pet-detail">
                  <span class="detail-label">AGE:</span>
                  <span class="detail-value">{{ getFormattedAge(pet) }}</span>
                </div> -->
                <div class="pet-detail">
                  <span class="detail-label">GENDER:</span>
                  <span class="detail-value">{{ capitalizeFirst(pet.gender) || 'Not specified' }}</span>
                </div>
                <div class="pet-detail">
                  <span class="detail-label">WEIGHT:</span>
                  <span class="detail-value">{{ formatWeight(pet.weight) }} (KG)</span>
                </div>
                <div class="pet-detail">
                  <span class="detail-label">SIZE:</span>
                  <span class="detail-value">{{ pet.size || 'Not specified' }}</span>
                </div>
                <!-- <div class="pet-detail">
                  <span class="detail-label">LAST GROOMED:</span>
                  <span class="detail-value">{{ formatLastGroomed(pet.last_groomed) }}</span>
                </div> -->
              </div>
              <div class="pet-actions">

                <button class="action-btn history-btn" @click="viewGroomingHistory(pet)">
                  <i class="fas fa-history"></i> History
                </button>
                <button class="action-btn edit-btn" @click="editPet(pet)">
                  <i class="fa-solid fa-pen-to-square"></i> Edit
                </button>
                <button class="action-btn delete-btn" @click="confirmDelete(pet)">
                  <i class="fas fa-trash-alt"></i>
                  Delete
                </button>
              </div>

            </div>
            <div class="pagination-wrapper">
              <Pagination :total-items="filteredPets.length" :items-per-page="itemsPerPage" :current-page="currentPage"
                itemLabel="Pets" @page-changed="handlePageChange" />
            </div>
          </div>

          <div v-else class="empty-search-state">
            <div class="empty-state-content">
              <img src="/search-empty.png" alt="No results" class="empty-icon" />
              <h2 class="title">No matching pets found</h2>
              <p class="subtitle">
                Try adjusting your search or filters, or add a new pet.
              </p>
              <div class="button-row">
                <button @click="searchQuery = ''; selectedPetType = '';" class="secondary-btn">
                  <i class="fas fa-times"></i> Clear Search
                </button>
                <button @click="showModal = true" class="primary-btn">
                  <i class="fas fa-plus"></i> Add New Pet
                </button>
              </div>
            </div>
          </div>
        </div>

        <div v-else-if="loadError" class="error-container">
          <i class="fas fa-exclamation-circle error-icon"></i>
          <h2>Failed to load pets</h2>
          <p>There was an error loading your pets. Please try again.</p>
          <button @click="checkAuthAndFetchPets()" class="retry-btn">
            <i class="fas fa-redo"></i> Retry
          </button>
        </div>

        <div v-else-if="!loading && pets.length === 0" class="empty-search-state">
          <div class="empty-state-content">
            <img src="/add-dog.png" alt="No Pets" class="empty-icon" />
            <h2 class="title">No Pets Added Yet!</h2>
            <p class="subtitle">
              Your pet deserves the best care! Add their details to get started.
            </p>
            <button @click="showModal = true" class="primary-btn">
              <i class="fas fa-plus"></i> Add Your First Pet
            </button>
          </div>
        </div>
      </main>

      <AddPetModal :show="showModal" @close="showModal = false" @add-pet="handleAddPet" />
      <EditPetModal :show="showEditModal" :pet="selectedPet" @close="showEditModal = false"
        @pet-updated="handlePetUpdated" />
      <GroomingHistory :show="showGroomingHistory" :pet="selectedPetForHistory" @close="showGroomingHistory = false" />
    </div>
  </div>
</template>

<script>
import Swal from 'sweetalert2'
import axios from 'axios'
import PetOwnerSidebar from '@/components/pet_owner/PetOwnerSidebar.vue'
import PetOwnerNavbar from '@/components/pet_owner/PetOwnerNavbar.vue'
import AddPetModal from '@/components/pet_owner/AddPetModal.vue'
import EditPetModal from '@/components/pet_owner/EditPetModal.vue'
import GroomingHistory from '@/components/pet_owner/GroomingHistory.vue'
import Pagination from '@/components/Pagination.vue';

export default {
  name: 'MyPets',
  components: {
    PetOwnerSidebar,
    PetOwnerNavbar,
    AddPetModal,
    EditPetModal,
    GroomingHistory,
    Pagination
  },
  data() {
    return {
      user: null,
      showModal: false,
      showEditModal: false,
      showGroomingHistory: false,
      pets: [],
      currentPage: 1,
      itemsPerPage: 8,
      searchQuery: '',
      selectedPet: null,
      selectedPetForHistory: null,
      selectedPetType: '',
      loadError: false,
      loading: true
    }
  },
  computed: {
    petTypesWithCount() {
      if (!Array.isArray(this.pets)) {
        return [];
      }

      // Count pets by type
      const typeCounts = {};
      this.pets.forEach(pet => {
        if (pet.type) {
          typeCounts[pet.type] = (typeCounts[pet.type] || 0) + 1;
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

    paginatedPets() {
      const start = (this.currentPage - 1) * this.itemsPerPage;
      const end = start + this.itemsPerPage;
      return this.filteredPets.slice(start, end);
    },

    filteredPets() {
      let filtered = this.pets;

      if (this.selectedPetType) {
        filtered = filtered.filter(pet => pet.type === this.selectedPetType);
      }

      if (this.searchQuery) {
        const query = this.searchQuery.toLowerCase();
        filtered = filtered.filter(pet =>
          pet.name.toLowerCase().includes(query) ||
          (pet.breed && pet.breed.toLowerCase().includes(query)) ||
          (pet.type && pet.type.toLowerCase().includes(query))
        );
      }
      return filtered;
    }
  },
  created() {
    this.checkAuthAndFetchPets()
  },
  methods: {
    capitalizeFirst(str) {
      if (!str) return '';
      return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
    },
    formatLastGroomed(lastGroomedDate) {
      if (!lastGroomedDate) return 'Not Yet';

      const date = new Date(lastGroomedDate);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    },
    getFormattedAge(pet) {
      // If pet has a pre-calculated age field, use it as fallback
      if (!pet.birth_date && pet.age) {
        return pet.age;
      }

      // If no birth date, return 'Not specified'
      if (!pet.birth_date) {
        return 'Not specified';
      }

      try {
        const birthDate = new Date(pet.birth_date);
        const today = new Date();

        // Calculate the difference in time
        const diffTime = today - birthDate;
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

        // If less than 30 days, show days
        if (diffDays < 30) {
          if (diffDays === 0) {
            return 'Born today';
          } else if (diffDays === 1) {
            return '1 day old';
          } else {
            return `${diffDays} days old`;
          }
        }

        // If less than 365 days (1 year), show months
        if (diffDays < 365) {
          const months = Math.floor(diffDays / 30);
          if (months === 1) {
            return '1 month old';
          } else {
            return `${months} months old`;
          }
        }

        // If 1 year or older, show years
        const years = Math.floor(diffDays / 365);
        const remainingMonths = Math.floor((diffDays % 365) / 30);

        if (years === 1) {
          if (remainingMonths === 0) {
            return '1 year old';
          } else if (remainingMonths === 1) {
            return '1 year 1 month old';
          } else {
            return `1 year ${remainingMonths} months old`;
          }
        } else {
          if (remainingMonths === 0) {
            return `${years} years old`;
          } else if (remainingMonths === 1) {
            return `${years} years 1 month old`;
          } else {
            return `${years} years ${remainingMonths} months old`;
          }
        }

      } catch (error) {
        console.error('Error calculating age:', error);
        return pet.age || 'Not specified';
      }
    },
    async checkAuthAndFetchPets() {
      const userJson = localStorage.getItem('user')
      if (!userJson) {
        this.$router.push('/login')
        return
      }

      try {
        this.user = JSON.parse(userJson)
        this.loadError = false
        // Only fetch if pets array is empty (first load)
        if (this.pets.length === 0) {
          await this.fetchPets()
        }
      } catch (error) {
        console.error('Error:', error)
        this.showErrorToast('Session expired. Please login again.')
        this.$router.push('/login')
      }
    },

    handleUserUpdated(updatedUser) {
      this.user = updatedUser;
    },
    handlePageChange(page) {
      this.currentPage = page;
      // Optional: scroll to top when page changes
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    formatWeight(weight) {
      if (!weight) return 'Not specified';
      const num = parseFloat(weight);
      return num % 1 === 0 ? num.toFixed(0) : num.toFixed(2);
    },
    async refreshUser() {
      try {
        if (!this.user?.id) return

        const token = localStorage.getItem('authToken')
        const res = await axios.get(`http://localhost:3000/api/users/${this.user.id}`, {
          headers: { Authorization: `Bearer ${token}` }
        })

        this.user = res.data
        localStorage.setItem('user', JSON.stringify(this.user))
      } catch (error) {
        console.error('Error refreshing user:', error)
      }
    },

    async fetchPets() {
      try {
        this.loading = true  // Add this
        const token = localStorage.getItem('authToken')
        const response = await fetch('http://localhost:3000/api/pets', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        })

        if (!response.ok) {
          if (response.status === 401) {
            this.showErrorToast('Session expired. Please login again.')
            this.$router.push('/login')
          }
          throw new Error('Failed to fetch pets')
        }

        this.pets = await response.json()
        this.loadError = false
      } catch (error) {
        console.error('Error fetching pets:', error)
        this.loadError = true
        this.showErrorToast('Error loading pets. Please try again.')
      } finally {
        this.loading = false  // Add this
      }
    },

    async handleAddPet(newPet) {
      try {
        const completePet = {
          id: newPet.id,
          name: newPet.name,
          type: newPet.type,
          breed: newPet.breed,
          gender: newPet.gender,
          weight: newPet.weight,
          birth_date: newPet.birthDate,
          size: newPet.size,
          age: newPet.age,
          photo_url: newPet.photo_url
        }

        this.pets.unshift(completePet)
        this.showSuccessToast('Pet added successfully!')
        await this.fetchPets()
      } catch (error) {
        console.error('Error handling new pet:', error)
        this.showErrorToast('Failed to add pet. Please try again.')
      }
    },

    editPet(pet) {
      this.selectedPet = pet
      this.showEditModal = true
    },

    viewGroomingHistory(pet) {
      this.selectedPetForHistory = pet
      this.showGroomingHistory = true
    },

    handlePetUpdated(updatedPet) {
      const index = this.pets.findIndex(p => p.id === updatedPet.id)
      if (index !== -1) {
        this.pets.splice(index, 1, {
          ...this.pets[index],
          ...updatedPet,
          name: updatedPet.name,
          type: updatedPet.type,
          breed: updatedPet.breed,
          gender: updatedPet.gender,
          weight: updatedPet.weight,
          birth_date: updatedPet.birth_date || updatedPet.birthDate,
          size: updatedPet.size,
          age: updatedPet.age,
          photo_url: updatedPet.photo_url
        })
      }
      this.showSuccessToast('Pet updated successfully!')
      this.showEditModal = false
      this.fetchPets();
    },

    showSuccessToast(message) {
      Swal.fire({
        toast: true,
        position: 'top-end',
        title: message,
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
        didOpen: (toast) => {
          toast.style.background = '#28a745';
          toast.style.color = '#fff';
        }
      });
    },

    showErrorToast(message) {
      Swal.fire({
        toast: true,
        position: 'top-end',
        icon: 'error',
        title: message,
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true
      });
    },

    confirmDelete(pet) {
      Swal.fire({
        title: 'Delete Pet Profile?',
        html: `
          <p>Are you sure you want to delete <strong>${pet.name}</strong>'s profile?</p>
          <p class="warning-text">⚠️ Warning: This cannot be undone!</p>
          <p class="grooming-warning">
            <i class="fa-solid fa-scissors"></i> Any upcoming grooming appointments for ${pet.name} will be cancelled.
          </p>
        `,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: 'var(--primary)',
        confirmButtonText: 'Delete',
        cancelButtonText: 'Cancel',
        focusCancel: true,
        customClass: {
          popup: 'delete-confirmation-dialog',
          htmlContainer: 'delete-confirmation-content'
        }
      }).then((result) => {
        if (result.isConfirmed) {
          this.deletePet(pet.id);
        }
      });
    },

    async deletePet(petId) {
      try {
        const token = localStorage.getItem('authToken');
        const response = await fetch(`http://localhost:3000/api/pets/${petId}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (!response.ok) {
          throw new Error('Failed to delete pet');
        }

        this.pets = this.pets.filter(pet => pet.id !== petId);

        Swal.fire({
          toast: true,
          position: 'top-end',
          title: 'Pet deleted successfully',
          showConfirmButton: false,
          timer: 3000,
          timerProgressBar: true,
          background: '#28a745',
          color: '#fff'
        });
        await this.fetchPets();
      } catch (error) {
        console.error('Error deleting pet:', error);
        Swal.fire({
          toast: true,
          position: 'top-end',
          title: 'Failed to delete pet',
          icon: 'error',
          showConfirmButton: false,
          timer: 3000,
          timerProgressBar: true
        });
      }
    },

    getPhotoUrl(photoPath) {
      // If no photo path provided, use default image
      if (!photoPath) {
        return '/default-pet.png'
      }

      // If it's already a full URL, return as is
      if (photoPath.startsWith('http')) {
        return photoPath
      }

      // If it's a server upload path, prepend server URL
      if (photoPath.startsWith('/uploads/')) {
        return `http://localhost:3000${photoPath}`
      }

      // Otherwise return as is (could be a local path like /default-pet.png)
      return photoPath
    },

    handleImageError(event) {
      // If image fails to load, fallback to default pet image
      event.target.src = '/default-pet.png'
    }
  }
}
</script>

<style scoped>
@import "@/assets/css/pet_owner/views/my-pets.css";
</style>