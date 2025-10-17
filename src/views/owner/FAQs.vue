<!-- src\views\owner\FAQs.vue -->
<template>
    <div class="faq-layout">
      <OwnerSidebar />
      <div class="content-wrapper"> <!-- ADD THIS WRAPPER DIV -->
      <OwnerNavbar /> <!-- ADD THIS LINE -->
      <div class="main-content">
      <div class="faq-header">
        <h1>Frequently Asked Questions (FAQs)</h1>
        <div class="header-actions">
          <div class="search-container">
            <i class="fas fa-search search-icon"></i>
            <input 
              v-model="searchQuery" 
              type="text" 
              placeholder="Search FAQs..." 
              class="search-input"
            >
          </div>
          <button @click="showAddModal = true" class="add-faq-btn">
            <i class="fas fa-plus"></i> Add FAQ
          </button>
        </div>
      </div>

       <!-- Two Column FAQ Grid -->
      <div class="faq-grid" v-if="filteredFaqs.length > 0">
        <div class="faq-column">
          <div class="faq-card" v-for="(faq, index) in firstColumnFaqs" :key="faq.id">
            <div class="faq-card-header">
              <h2>{{ faq.question }}</h2>
              <span class="faq-date">{{ formatDate(faq.created_at) }}</span>
            </div>
            <p>{{ faq.answer }}</p>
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
          
        <div class="faq-column">
          <div class="faq-card" v-for="faq in secondColumnFaqs" :key="faq.id">
            <div class="faq-card-header">
              <h2>{{ faq.question }}</h2>
              <span class="faq-date">{{ formatDate(faq.created_at) }}</span>
            </div>
            <p>{{ faq.answer }}</p>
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
import OwnerSidebar from '@/components/owner/OwnerSidebar.vue';
import OwnerNavbar from '@/components/owner/OwnerNavbar.vue';
import Swal from 'sweetalert2';

export default {
  components: { OwnerSidebar, OwnerNavbar },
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
    },
      firstColumnFaqs() {
        const mid = Math.ceil(this.faqs.length / 2);
        return this.faqs.slice(0, mid);
      },
      secondColumnFaqs() {
        const mid = Math.ceil(this.faqs.length / 2);
        return this.faqs.slice(mid);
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
          const res = await axios.get('http://localhost:3000/api/owner/faqs', {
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
          const response = await axios.post('http://localhost:3000/api/owner/faqs', this.newFaq, {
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
          await axios.put(`http://localhost:3000/api/owner/faqs/${this.editingFaq.id}`, {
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
            await axios.delete(`http://localhost:3000/api/owner/faqs/${id}`, {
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
.faq-layout {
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
  padding-top: 90px;
  max-width: 100%;
  overflow-x: hidden;
}

.faq-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.faq-header h1 {
  font-size: 1.6rem;
  color: var(--primary);
  margin: 0;
}

.add-faq-btn {
  background: var(--primary);
  color: white;
  border: none;
  padding: 0.6rem 1.2rem;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  transition: background-color 0.3s ease;
  height: 43px;
}

.add-faq-btn:hover {
  background: var(--primary-hover);
}

.faq-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1.5rem;
}

.faq-column {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.faq-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.faq-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
}

.faq-card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
}

.faq-card h2 {
  font-size: 1.2rem;
  color: var(--primary);
  margin: 0;
  flex: 1;
}

.faq-date {
  font-size: 0.8rem;
  color: #718096;
  margin-left: 1rem;
  white-space: nowrap;
}

.faq-card p {
  color: #4a5568;
  line-height: 1.6;
  margin-bottom: 1rem;
}

.edit-btn, .delete-btn {
  padding: 0.5rem 1rem;
  border-radius: 6px;
  font-size: 0.9rem;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  transition: all 0.3s ease;
}

.edit-btn {
  background: #e2e8f0;
  color: #2d3748;
  border: none;
}

.edit-btn:hover {
  background: #cbd5e0;
}

.delete-btn {
  background: #fed7d7;
  color: #c53030;
  border: none;
  margin-left: 0.5rem;
}

.delete-btn:hover {
  background: #feb2b2;
}

.faq-actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 1rem;
}

.empty-state {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 500px;
  padding: 3rem 2rem;
}

.empty-state-content {
  text-align: center;
  max-width: 450px;
}

.empty-icon {
  width: 180px;
  height: 180px;
  filter: grayscale(20%);
}

.empty-state-content .title {
  font-size: 1.5rem;
  color: var(--primary);
  margin-bottom: 0.5rem;
  font-weight: 600;
}

.empty-state-content .subtitle {
  color: #636e72;
  margin-bottom: 2rem;
  line-height: 1.5;
}

.primary-btn {
  background: var(--primary);
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 500;
  transition: background-color 0.3s ease;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
}

.primary-btn:hover {
  background: var(--primary-hover);
}

.header-actions {
  display: flex;
  gap: 1rem;
  align-items: center;
}

.search-container {
  position: relative;
  flex: 1;
  max-width: 300px;
}

.search-icon {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: #718096;
}

.search-input {
  width: 100%;
  padding: 0.6rem 1.2rem 0.6rem 2.5rem;
  border: 1px solid #cbd5e0;
  border-radius: 8px;
  font-size: 0.9rem;
  transition: border-color 0.3s ease;
}

.search-input:focus {
  outline: none;
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(107, 70, 193, 0.1);
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1200;
}

.modal-content {
  background: white;
  border-radius: 12px;
  width: 100%;
  max-width: 500px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
}

.modal-header {
  padding: 1.5rem;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-header h3 {
  margin: 0;
  font-size: 1.25rem;
  color: var(--primary);
}

.close-btn {
  background: none;
  border: none;
  font-size: 1.25rem;
  cursor: pointer;
  color: #718096;
  padding: 0.25rem;
}

.close-btn:hover {
  color: #2d3748;
}

.modal-body {
  padding: 1.5rem;
}

.form-group {
  margin-bottom: 1.5rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: #4a5568;
}

.form-group input,
.form-group textarea {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #cbd5e0;
  border-radius: 6px;
  font-size: 1rem;
  transition: border-color 0.3s ease;
}

.form-group input:focus,
.form-group textarea:focus {
  border-color: var(--primary);
  outline: none;
  box-shadow: 0 0 0 3px rgba(107, 70, 193, 0.1);
}

.form-group textarea {
  min-height: 120px;
  resize: vertical;
}

.modal-footer {
  padding: 1.5rem;
  border-top: 1px solid #e2e8f0;
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
}

.cancel-btn {
  background: #e2e8f0;
  color: #4a5568;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 500;
  transition: background-color 0.3s ease;
}

.cancel-btn:hover {
  background: #cbd5e0;
}

.confirm-btn {
  background: var(--primary);
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 500;
  transition: background-color 0.3s ease;
}

.confirm-btn:hover {
  background: var(--primary-hover);
}

/* ===== RESPONSIVE BREAKPOINTS ===== */

/* Large Desktop (1200px+) */
@media (min-width: 1200px) {
  .main-content {
    padding: 3rem;
    padding-top: 110px;
  }
}

/* Desktop (992px - 1199px) */
@media (min-width: 992px) and (max-width: 1199px) {
  .main-content {
    padding: 2.5rem;
    padding-top: 100px;
  }
}

/* Tablet (768px - 991px) */
@media (min-width: 768px) and (max-width: 991px) {
  .content-wrapper {
    margin-left: 0;
  }
  
  .main-content {
    padding: 2rem;
    padding-top: 100px;
  }
  
  .faq-grid {
    grid-template-columns: 1fr;
  }
  
  .header-actions {
    flex-direction: row;
    gap: 1rem;
    width: 100%;
  }
  
  .search-container {
    flex: 2; /* CHANGE: Give search more space */
    min-width: 200px; /* CHANGE: Ensure minimum width */
    max-width: none;
  }
  
  .search-input {
    width: 100%;
    padding: 0.75rem 1rem 0.75rem 2.5rem; /* CHANGE: Adequate padding */
    font-size: 1rem; /* CHANGE: Ensure readable font size */
  }
  
  .add-faq-btn {
    width: auto;
    min-width: 140px;
    flex-shrink: 0;
    white-space: nowrap;
  }
  
  .faq-header {
    flex-direction: column;
    gap: 1rem;
  }
  
  .faq-header h1 {
    font-size: 1.3rem;
  }
}

/* Small Tablet (576px - 767px) */
@media (min-width: 576px) and (max-width: 767px) {
  .content-wrapper {
    margin-left: 0;
  }
  
  .main-content {
    padding: 1.5rem;
    padding-top: 90px;
  }
  
  .faq-grid {
    grid-template-columns: 1fr;
  }
  
  .header-actions {
    flex-direction: row;
    gap: 0.75rem;
    width: 100%;
  }
  
  .search-container {
    flex: 2; /* CHANGE: Give search more space */
    min-width: 180px; /* CHANGE: Ensure minimum width */
  }
  
  .search-input {
    width: 100%;
    padding: 0.7rem 0.9rem 0.7rem 2.3rem;
    font-size: 0.95rem;
  }
  
  .add-faq-btn {
    width: auto;
    min-width: 130px;
    flex-shrink: 0;
    white-space: nowrap;
  }
  
  .faq-header {
    flex-direction: column;
    gap: 1rem;
    text-align: center;
  }
}

/* Mobile (320px - 575px) */
@media (max-width: 575px) {
  .content-wrapper {
    margin-left: 0;
  }
  
  .main-content {
    padding: 1rem;
    padding-top: 80px;
  }
  
  .faq-header {
    flex-direction: column;
    gap: 1rem;
    text-align: center;
    margin-bottom: 1.5rem;
  }
  
  .faq-header h1 {
    font-size: 1.25rem;
  }
  
  .header-actions {
    flex-direction: row;
    gap: 0.75rem;
    width: 100%;
  }
  
  .search-container {
    flex: 1; /* CHANGE: Let search take available space */
    max-width: none;
  }
  
  .add-faq-btn {
    flex-shrink: 0; /* CHANGE: Prevent button from shrinking */
    width: auto; /* CHANGE: Auto width instead of 100% */
    min-width: 120px; /* CHANGE: Set minimum width */
    justify-content: center;
    padding: 0.75rem 1rem;
    font-size: 0.9rem;
    white-space: nowrap; /* CHANGE: Prevent text wrapping */
  }
  
  .faq-grid {
    grid-template-columns: 1fr;
    gap: 1rem;
  }
  
  .faq-card {
    padding: 1rem;
    border-radius: 8px;
    margin: 0;
    width: 100%;
    box-sizing: border-box;
  }
  
  .faq-card-header {
    flex-direction: column;
    align-items: stretch;
    gap: 0.5rem;
    margin-bottom: 0.75rem;
  }
  
  .faq-card h2 {
    font-size: 1.1rem;
    text-align: left;
  }
  
  .faq-date {
    margin-left: 0;
    align-self: flex-end;
    font-size: 0.75rem;
  }
  
  .faq-card p {
    font-size: 0.9rem;
    line-height: 1.5;
    margin-bottom: 0.75rem;
  }
  
  .faq-actions {
    flex-direction: row;
    justify-content: space-between;
    gap: 0.5rem;
    margin-top: 0.75rem;
  }
  
  .edit-btn,
  .delete-btn {
    flex: 1;
    justify-content: center;
    padding: 0.75rem;
    font-size: 0.9rem;
    min-height: 44px;
  }
  
  .delete-btn {
    margin-left: 0;
  }
  
  .empty-state {
    min-height: 400px;
    padding: 1.5rem 1rem;
  }
  
  .empty-icon {
    width: 120px;
    height: 120px;
  }
  
  .empty-state-content .title {
    font-size: 1.2rem;
  }
  
  .empty-state-content .subtitle {
    font-size: 0.9rem;
  }
  
  .primary-btn {
    width: 100%;
    justify-content: center;
    padding: 1rem;
    font-size: 1rem;
  }
  
  .modal-content {
    margin: 1rem;
    width: calc(100% - 2rem);
  }
  
  .modal-header,
  .modal-body,
  .modal-footer {
    padding: 1rem;
  }
  
  .form-group input,
  .form-group textarea {
    padding: 1rem;
    font-size: 16px; /* Prevent zoom on iOS */
  }
  
  .cancel-btn,
  .confirm-btn {
    flex: 1;
    padding: 1rem;
    font-size: 1rem;
    min-height: 44px;
  }
}
/* Extra Small Mobile (max-width: 400px) */
@media (max-width: 400px) {
  .header-actions {
    gap: 0.5rem; /* CHANGE: Reduce gap on very small screens */
  }
  
  .add-faq-btn {
    min-width: 100px; /* CHANGE: Smaller minimum width */
    padding: 0.75rem 0.5rem;
    font-size: 0.85rem;
  }
  
  .add-faq-btn span {
    display: none; /* CHANGE: Hide text, show only icon on very small screens */
  }
  
  .add-faq-btn i {
    margin: 0; /* CHANGE: Remove gap when text is hidden */
  }
}
/* Extra Small Mobile (max-width: 320px) */
@media (max-width: 320px) {
  .main-content {
    padding: 0.75rem;
    padding-top: 80px;
  }
  .header-actions {
    gap: 0.25rem; /* CHANGE: Even smaller gap */
  }
  
  .add-faq-btn {
    min-width: 80px; /* CHANGE: Even smaller button */
    padding: 0.75rem 0.25rem;
  }
  .faq-card {
    padding: 0.75rem;
  }
  
  .edit-btn,
  .delete-btn {
    padding: 0.875rem 0.5rem;
    font-size: 0.9rem;
  }
  
  .empty-state {
    min-height: 350px;
    padding: 1rem 0.5rem;
  }
  
  .empty-icon {
    width: 100px;
    height: 100px;
  }
}

/* Touch device optimizations */
@media (hover: none) and (pointer: coarse) {
  .edit-btn,
  .delete-btn,
  .add-faq-btn,
  .primary-btn,
  .cancel-btn,
  .confirm-btn {
    min-height: 44px; /* iOS touch target minimum */
    padding: 0.75rem 1rem;
  }
  
  .search-input {
    min-height: 44px;
    font-size: 16px; /* Prevents zoom on iOS Safari */
  }
}

/* Landscape orientation on mobile */
@media (max-width: 767px) and (orientation: landscape) {
  .main-content {
    padding-top: 70px;
  }
  
  .empty-state {
    min-height: 250px;
  }
  
  .empty-icon {
    width: 100px;
    height: 100px;
  }
}

/* High DPI displays */
@media (-webkit-min-device-pixel-ratio: 2), (min-resolution: 192dpi) {
  .faq-card {
    box-shadow: 0 1px 4px rgba(0,0,0,0.15);
  }
}

/* Print styles */
@media print {
  .add-faq-btn,
  .faq-actions,
  .primary-btn,
  .header-actions {
    display: none;
  }
  
  .faq-card {
    box-shadow: none;
    border: 1px solid #ccc;
  }
  
  .main-content {
    padding: 1rem;
    background: white;
  }
}
</style>