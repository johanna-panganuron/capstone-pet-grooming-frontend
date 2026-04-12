<!-- src/views/staff/FAQs.vue -->
<template>
    <div class="faq-layout">
      <StaffSidebar />
      <div class="content-wrapper">
        <StaffNavbar />
        <div class="main-content">
          <div class="faq-header">
            <h1>Frequently Asked Questions (FAQs)</h1>
            <div class="header-actions">
              <div class="search-container">
                <i class="fas fa-search search-icon"></i>
                <input v-model="searchQuery" type="text" placeholder="Search FAQs..." class="search-input">
              </div>
              <button @click="showAddModal = true" class="add-faq-btn">
                <i class="fas fa-plus"></i> <span>Add FAQ</span>
              </button>
            </div>
          </div>
  
          <!-- Two Column FAQ Grid -->
          <div class="faq-grid" v-if="filteredFaqs.length > 0">
            <div class="faq-column">
              <div class="faq-card" v-for="faq in firstColumnFaqs" :key="faq.id">
                <div class="faq-card-header">
    <h2>{{ faq.question }}</h2>
    <span class="faq-date">{{ formatDate(faq.created_at) }}</span>
  </div>
  <p>{{ faq.answer }}</p>
  <div class="faq-footer">
    <span v-if="faq.created_by_name" class="creator-badge" :class="faq.created_by_role">
      <i class="fas fa-user"></i> {{ faq.created_by_name }}
    </span>
    <div class="faq-actions">
      <button @click="editFaq(faq)" class="edit-btn">
        <i class="fas fa-edit"></i> Edit
      </button>
      <button @click="deleteFaq(faq.id)" class="delete-btn">
        <i class="fas fa-trash-alt"></i> Delete
      </button>
    </div>
                </div>
              </div>
            </div>
  
            <div class="faq-column">
              <div class="faq-card" v-for="faq in secondColumnFaqs" :key="faq.id">
                <div class="faq-card-header">
    <h2>{{ faq.question }}</h2>
    <span class="faq-date">{{ formatDate(faq.created_at) }}</span>
  </div>
  <p>{{ faq.answer }}</p>
  <div class="faq-footer">
    <span v-if="faq.created_by_name" class="creator-badge" :class="faq.created_by_role">
      <i class="fas fa-user"></i> {{ faq.created_by_name }}
    </span>
    <div class="faq-actions">
      <button @click="editFaq(faq)" class="edit-btn">
        <i class="fas fa-edit"></i> Edit
      </button>
      <button @click="deleteFaq(faq.id)" class="delete-btn">
        <i class="fas fa-trash-alt"></i> Delete
      </button>
    </div>
  </div>
              </div>
            </div>
          </div>
  
          <!-- Empty State -->
          <div v-if="filteredFaqs.length === 0" class="empty-state">
            <div class="empty-state-content">
              <img src="/faq.png" alt="No FAQs" class="empty-icon" />
              <h2 class="title">No FAQs Found</h2>
              <p class="subtitle">
                {{ searchQuery ? 'No matching FAQs found' : 'Add your first FAQ to help customers with common questions' }}
              </p>
              <button @click="showAddModal = true" class="primary-btn">
                <i class="fas fa-plus"></i> Add First FAQ
              </button>
            </div>
          </div>
  
          <!-- Add FAQ Modal -->
          <div v-if="showAddModal" class="modal-overlay">
            <div class="modal-content">
              <div class="modal-header">
                <h3>Add New FAQ</h3>
                <button @click="closeModal" class="close-btn">
                  <i class="fas fa-times"></i>
                </button>
              </div>
              <div class="modal-body">
                <div class="form-group">
                  <label>Question</label>
                  <input v-model="newFaq.question" type="text" placeholder="Enter question" />
                </div>
                <div class="form-group">
                  <label>Answer</label>
                  <textarea v-model="newFaq.answer" placeholder="Enter answer"></textarea>
                </div>
              </div>
              <div class="modal-footer">
                <button @click="closeModal" class="cancel-btn">Cancel</button>
                <button @click="addFaq" class="confirm-btn">Add FAQ</button>
              </div>
            </div>
          </div>
  
          <!-- Edit FAQ Modal -->
          <div v-if="showEditModal" class="modal-overlay">
            <div class="modal-content">
              <div class="modal-header">
                <h3>Edit FAQ</h3>
                <button @click="closeModal" class="close-btn">
                  <i class="fas fa-times"></i>
                </button>
              </div>
              <div class="modal-body">
                <div class="form-group">
                  <label>Question</label>
                  <input v-model="editingFaq.question" type="text" />
                </div>
                <div class="form-group">
                  <label>Answer</label>
                  <textarea v-model="editingFaq.answer"></textarea>
                </div>
              </div>
              <div class="modal-footer">
                <button @click="closeModal" class="cancel-btn">Cancel</button>
                <button @click="updateFaq" class="confirm-btn">Update FAQ</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </template>
  
  <script>
  import axios from 'axios';
  import StaffSidebar from '@/components/staff/StaffSidebar.vue';
  import StaffNavbar from '@/components/staff/StaffNavbar.vue';
  import Swal from 'sweetalert2';
  
  export default {
    components: { StaffSidebar, StaffNavbar },
    data() {
      return {
        faqs: [],
        searchQuery: '',
        newFaq: {
          question: '',
          answer: ''
        },
        editingFaq: {
          id: null,
          question: '',
          answer: '',
          created_at: null
        },
        showAddModal: false,
        showEditModal: false
      };
    },
    computed: {
      filteredFaqs() {
        if (!this.searchQuery) return this.faqs;
        const query = this.searchQuery.toLowerCase();
        return this.faqs.filter(faq =>
          faq.question.toLowerCase().includes(query) ||
          faq.answer.toLowerCase().includes(query)
        );
      },
      firstColumnFaqs() {
        const mid = Math.ceil(this.filteredFaqs.length / 2);
        return this.filteredFaqs.slice(0, mid);
      },
      secondColumnFaqs() {
        const mid = Math.ceil(this.filteredFaqs.length / 2);
        return this.filteredFaqs.slice(mid);
      }
    },
    async created() {
      await this.fetchFaqs();
    },
    methods: {
      formatDate(dateString) {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        });
      },
      async fetchFaqs() {
        try {
          const token = localStorage.getItem('authToken');
          const res = await axios.get('http://localhost:3000/api/staff/faqs', {
            headers: { Authorization: `Bearer ${token}` }
          });
          this.faqs = res.data.data;
        } catch (err) {
          console.error('Error fetching FAQs:', err);
          if (err.response?.status === 401) this.$router.push('/login');
        }
      },
      async addFaq() {
        if (!this.newFaq.question || !this.newFaq.answer) {
          Swal.fire('Error', 'Please fill in both question and answer', 'error');
          return;
        }
  
        try {
          const token = localStorage.getItem('authToken');
          await axios.post('http://localhost:3000/api/staff/faqs', this.newFaq, {
            headers: { Authorization: `Bearer ${token}` }
          });
  
          this.showAddModal = false;
          this.newFaq = { question: '', answer: '' };
          await this.fetchFaqs();
  
          Swal.fire({
            toast: true,
            position: 'top-end',
            title: 'FAQ added successfully!',
            showConfirmButton: false,
            timer: 3000,
            timerProgressBar: true,
            didOpen: (toast) => {
              toast.style.background = '#28a745';
              toast.style.color = '#fff';
            },
          });
        } catch (err) {
          console.error('Error adding FAQ:', err);
          Swal.fire('Error', 'Failed to add FAQ', 'error');
        }
      },
      editFaq(faq) {
        this.editingFaq = { ...faq };
        this.showEditModal = true;
      },
      async updateFaq() {
        try {
          const token = localStorage.getItem('authToken');
          await axios.put(`http://localhost:3000/api/staff/faqs/${this.editingFaq.id}`, {
            question: this.editingFaq.question,
            answer: this.editingFaq.answer
          }, {
            headers: { Authorization: `Bearer ${token}` }
          });
  
          this.showEditModal = false;
          await this.fetchFaqs();
  
          Swal.fire({
            toast: true,
            position: 'top-end',
            title: 'FAQ updated successfully!',
            showConfirmButton: false,
            timer: 3000,
            timerProgressBar: true,
            didOpen: (toast) => {
              toast.style.background = '#28a745';
              toast.style.color = '#fff';
            },
          });
        } catch (err) {
          console.error('Error updating FAQ:', err);
          Swal.fire('Error', 'Failed to update FAQ', 'error');
        }
      },
      async deleteFaq(id) {
        const result = await Swal.fire({
          title: 'Are you sure?',
          text: 'You won\'t be able to revert this!',
          icon: 'warning',
          showCancelButton: true,
          confirmButtonColor: '#d33',
          cancelButtonColor: 'var(--primary)',
          confirmButtonText: 'Yes, delete it!',
          cancelButtonText: 'Cancel'
        });
  
        if (result.isConfirmed) {
          try {
            const token = localStorage.getItem('authToken');
            await axios.delete(`http://localhost:3000/api/staff/faqs/${id}`, {
              headers: { Authorization: `Bearer ${token}` }
            });
  
            await this.fetchFaqs();
  
            Swal.fire({
              toast: true,
              position: 'top-end',
              title: 'FAQ deleted successfully!',
              showConfirmButton: false,
              timer: 3000,
              timerProgressBar: true,
              didOpen: (toast) => {
                toast.style.background = '#28a745';
                toast.style.color = '#fff';
              },
            });
          } catch (err) {
            console.error('Error deleting FAQ:', err);
            Swal.fire('Error', 'Failed to delete FAQ', 'error');
          }
        }
      },
      closeModal() {
        this.showAddModal = false;
        this.showEditModal = false;
      }
    }
  };
  </script>
    
  <style scoped>
  @import "@/assets/css/staff/views/faqs.css";
  </style>