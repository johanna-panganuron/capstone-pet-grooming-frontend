<!-- src\views\owner\Settings.vue -->
<template>
  <div class="settings-layout">
     <OwnerSidebar />
     <div class="content-wrapper">
       <OwnerNavbar />
       <div class="main-content">
       <div class="settings-header">
         <h1>Shop Settings</h1>
         <p class="subtitle">Manage your shop's contact information</p>
       </div>
 
       <div class="settings-card" v-if="contactInfo">
         <div class="card-header">
           <h2>Contact Information</h2>
           <button @click="editContact" class="edit-btn">
             <i class="fas fa-edit"></i> 
             <span class="btn-text">Edit</span>
           </button>
         </div>
 
         <div class="info-display" v-if="!editMode">
           <div class="info-row">
             <span class="info-label">Shop Name:</span>
             <span class="info-value">{{ contactInfo.shop_name }}</span>
           </div>
           <div class="info-row">
             <span class="info-label">Description:</span>
             <span class="info-value">{{ contactInfo.description || 'Not specified' }}</span>
           </div>
           <div class="info-row">
             <span class="info-label">Address:</span>
             <span class="info-value">{{ contactInfo.address }}</span>
           </div>
           <div class="info-row">
             <span class="info-label">Phone Number:</span>
             <span class="info-value">{{ contactInfo.phone_number }}</span>
           </div>
           <div class="info-row">
             <span class="info-label">Email:</span>
             <span class="info-value">{{ contactInfo.email }}</span>
           </div>
           <div class="info-row">
             <span class="info-label">Business Hours:</span>
             <span class="info-value">{{ contactInfo.business_hours }}</span>
           </div>
         </div>
 
         <div class="edit-form" v-else>
           <div class="form-group floating">
             <input v-model="editData.shop_name" type="text" id="shop_name" required />
             <label for="shop_name">Shop Name *</label>
           </div>
           
           <div class="form-group floating">
             <textarea v-model="editData.description" id="description"></textarea>
             <label for="description">Description</label>
           </div>
           
           <div class="form-group floating">
             <input v-model="editData.address" type="text" id="address" required />
             <label for="address">Address *</label>
           </div>
           
           <div class="form-group floating">
             <input v-model="editData.phone_number" type="tel" id="phone_number" required />
             <label for="phone_number">Phone Number *</label>
           </div>
           
           <div class="form-group floating">
             <input v-model="editData.email" type="email" id="email" required />
             <label for="email">Email *</label>
           </div>
           
           <div class="form-group floating">
             <input v-model="editData.business_hours" type="text" id="business_hours" required />
             <label for="business_hours">Business Hours *</label>
           </div>
 
           <div class="form-actions">
             <button @click="cancelEdit" class="cancel-btn">
               <span>Cancel</span>
             </button>
             <button @click="saveChanges" class="save-btn">
               <span>Save Changes</span>
             </button>
           </div>
         </div>
       </div>
 
       <div class="empty-state" v-else>
         <div class="empty-content">
           <img src="/contact.png" alt="No contact info" class="empty-icon" />
           <h2>No Contact Information Set</h2>
           <p>Add your shop's contact details to help customers reach you</p>
           <button @click="initializeContactInfo" class="primary-btn">
             <i class="fas fa-plus"></i> 
             <span>Add Contact Information</span>
           </button>
         </div>
       </div>
     </div>
   </div>  </div>
 
 </template>
 
 <script>
 import axios from 'axios';
 import OwnerSidebar from '@/components/owner/OwnerSidebar.vue';
 import OwnerNavbar from '@/components/owner/OwnerNavbar.vue';
 import Swal from 'sweetalert2';
 
 export default {
   components: { 
     OwnerSidebar,
     OwnerNavbar 
   },
   data() {
     return {
       contactInfo: null,
       editMode: false,
       editData: {
         shop_name: '',
         description: '',
         address: '',
         phone_number: '',
         email: '',
         business_hours: ''
       },
       loading: true
     };
   },
   async created() {
     await this.fetchContactInfo();
   },
   methods: {
     async fetchContactInfo() {
       try {
         const token = localStorage.getItem('authToken');
         const response = await axios.get('http://localhost:3000/api/owner/contact-info', {
           headers: { Authorization: `Bearer ${token}` }
         });
         this.contactInfo = response.data.data;
       } catch (error) {
         console.error('Error fetching contact info:', error);
         if (error.response?.status === 401) {
           this.$router.push('/login');
         }
       } finally {
         this.loading = false;
       }
     },
 
     initializeContactInfo() {
       this.editData = {
         shop_name: '',
         description: '',
         address: '',
         phone_number: '',
         email: '',
         business_hours: ''
       };
       this.editMode = true;
       this.$nextTick(() => {
         document.getElementById('shop_name')?.focus();
       });
     },
 
     editContact() {
       this.editData = { ...this.contactInfo };
       this.editMode = true;
     },
 
     cancelEdit() {
       this.editMode = false;
     },
 
     async saveChanges() {
       // Validate required fields
       if (!this.editData.shop_name || !this.editData.address || 
           !this.editData.phone_number || !this.editData.email || 
           !this.editData.business_hours) {
         Swal.fire('Error', 'Please fill in all required fields', 'error');
         return;
       }
 
       // Validate email format
       const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
       if (!emailRegex.test(this.editData.email)) {
         Swal.fire('Error', 'Please enter a valid email address', 'error');
         return;
       }
 
       try {
         const token = localStorage.getItem('authToken');
         const response = await axios.post('http://localhost:3000/api/owner/contact-info', this.editData, {
           headers: { Authorization: `Bearer ${token}` }
         });
 
         this.editMode = false;
         await this.fetchContactInfo();
 
         Swal.fire({
           toast: true,
           position: 'top-end',
           title: 'Contact information saved successfully!',
           showConfirmButton: false,
           timer: 3000,
           timerProgressBar: true,
           didOpen: (toast) => {
             toast.style.background = '#28a745';
             toast.style.color = '#fff';
           },
         });
       } catch (error) {
         console.error('Error saving contact info:', error);
         Swal.fire('Error', 'Failed to save contact information', 'error');
       }
     }
   }
 };
 </script>
 
 <style scoped>
 /* Base Styles */
 .settings-layout {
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
 
 .settings-header {
   margin-bottom: 2rem;
 }
 
 .settings-header h1 {
   font-size: clamp(1.25rem, 4vw, 1.6rem);
   color: var(--primary);
   margin: 0 0 0.5rem 0;
 }
 
 .settings-header .subtitle {
   color: #718096;
   margin: 0;
   font-size: clamp(0.875rem, 2.5vw, 1rem);
 }
 
 .settings-card {
   background: white;
   border-radius: 12px;
   padding: 2rem;
   box-shadow: 0 2px 8px rgba(0,0,0,0.1);
   max-width: 100%;
   overflow-x: hidden;
 }
 
 .card-header {
   display: flex;
   justify-content: space-between;
   align-items: center;
   margin-bottom: 1.5rem;
   border-bottom: 1px solid #e2e8f0;
   padding-bottom: 1rem;
   flex-wrap: wrap;
   gap: 1rem;
 }
 
 .card-header h2 {
   font-size: clamp(1.1rem, 3vw, 1.3rem);
   color: var(--primary);
   margin: 0;
   flex-shrink: 0;
 }
 
 .edit-btn {
   background: #e2e8f0;
   color: #2d3748;
   border: none;
   padding: 0.5rem 1rem;
   border-radius: 6px;
   font-size: 0.9rem;
   cursor: pointer;
   display: inline-flex;
   align-items: center;
   gap: 0.5rem;
   transition: all 0.3s ease;
   white-space: nowrap;
   min-width: fit-content;
 }
 
 .edit-btn:hover {
   background: #cbd5e0;
   transform: translateY(-1px);
 }
 
 .btn-text {
   display: inline;
 }
 
 /* Info Display */
 .info-display {
   display: grid;
   grid-template-columns: 1fr;
   gap: 1rem;
 }
 
 .info-row {
   display: grid;
   grid-template-columns: minmax(120px, 150px) 1fr;
   gap: 1rem;
   padding: 0.75rem 0;
   border-bottom: 1px solid #f1f5f9;
   word-break: break-word;
 }
 
 .info-label {
   font-weight: 500;
   color: #4a5568;
   font-size: clamp(0.875rem, 2.5vw, 1rem);
 }
 
 .info-value {
   color: #2d3748;
   font-size: clamp(0.875rem, 2.5vw, 1rem);
   word-break: break-all;
 }
 
 /* Form Styles */
 .edit-form {
   display: grid;
   grid-template-columns: 1fr;
   gap: 1.5rem;
 }
 
 .form-group {
   margin-bottom: 1rem;
 }
 
 .form-group.floating {
   position: relative;
   margin-bottom: 1.5rem;
 }
 
 .form-group.floating label {
   position: absolute;
   top: 1rem;
   left: 1rem;
   color: #718096;
   background: white;
   padding: 0 0.25rem;
   transition: all 0.2s ease;
   pointer-events: none;
   transform-origin: left center;
   font-size: clamp(0.875rem, 2.5vw, 1rem);
 }
 
 .form-group.floating input,
 .form-group.floating textarea {
   width: 100%;
   padding: 1rem;
   border: 1px solid #cbd5e0;
   border-radius: 6px;
   font-size: clamp(0.875rem, 2.5vw, 1rem);
   transition: all 0.3s ease;
   box-sizing: border-box;
   background: white;
 }
 
 .form-group.floating textarea {
   min-height: 100px;
   resize: vertical;
   font-family: inherit;
 }
 
 /* Floating label effect */
 .form-group.floating input:focus + label,
 .form-group.floating input:not(:placeholder-shown) + label,
 .form-group.floating textarea:focus + label,
 .form-group.floating textarea:not(:placeholder-shown) + label {
   transform: translateY(-1.75rem) scale(0.85);
   color: var(--primary);
   background: white;
   padding: 0 0.5rem;
 }
 
 .form-group.floating input:focus,
 .form-group.floating textarea:focus {
   border-color: var(--primary);
   outline: none;
   box-shadow: 0 0 0 3px rgba(107, 70, 193, 0.1);
 }
 
 .form-group.floating label::after {
   content: ' *';
   color: #e53e3e;
   display: inline;
 }
 
 .form-group.floating textarea + label::after {
   display: none;
 }
 
 /* Form Actions */
 .form-actions {
   display: flex;
   justify-content: flex-end;
   gap: 1rem;
   margin-top: 1.5rem;
   padding-top: 1.5rem;
   border-top: 1px solid #e2e8f0;
   flex-wrap: wrap;
 }
 
 .cancel-btn,
 .save-btn {
   padding: 0.75rem 1.5rem;
   border-radius: 6px;
   cursor: pointer;
   font-weight: 500;
   transition: all 0.3s ease;
   border: none;
   font-size: clamp(0.875rem, 2.5vw, 1rem);
   min-width: 100px;
   display: inline-flex;
   align-items: center;
   justify-content: center;
   white-space: nowrap;
 }
 
 .cancel-btn {
   background: #e2e8f0;
   color: #4a5568;
 }
 
 .cancel-btn:hover {
   background: #cbd5e0;
   transform: translateY(-1px);
 }
 
 .save-btn {
   background: var(--primary);
   color: white;
 }
 
 .save-btn:hover {
   background: var(--primary-hover);
   transform: translateY(-1px);
 }
 
 /* Empty State */
 .empty-state {
   display: flex;
   justify-content: center;
   align-items: center;
   min-height: 400px;
   padding: 2rem;
 }
 
 .empty-content {
   text-align: center;
   max-width: 450px;
   width: 100%;
 }
 
 .empty-icon {
   width: clamp(120px, 30vw, 180px);
   height: clamp(120px, 30vw, 180px);
   margin-bottom: 1.5rem;
   opacity: 0.7;
   object-fit: contain;
 }
 
 .empty-state h2 {
   font-size: clamp(1.2rem, 4vw, 1.5rem);
   color: var(--primary);
   margin-bottom: 0.5rem;
 }
 
 .empty-state p {
   color: #718096;
   margin-bottom: 1.5rem;
   font-size: clamp(0.875rem, 2.5vw, 1rem);
 }
 
 .primary-btn {
   background: var(--primary);
   color: white;
   border: none;
   padding: 0.75rem 1.5rem;
   border-radius: 8px;
   cursor: pointer;
   font-weight: 500;
   transition: all 0.3s ease;
   display: inline-flex;
   align-items: center;
   gap: 0.5rem;
   font-size: clamp(0.875rem, 2.5vw, 1rem);
   white-space: nowrap;
 }
 
 .primary-btn:hover {
   background: var(--primary-hover);
   transform: translateY(-1px);
 }
 
 /* Responsive Breakpoints */
 
 /* Large Desktop (1200px+) */
 @media (min-width: 1200px) {
   .main-content {
     padding: 3rem;
     padding-top: 110px;
   }
   
   .settings-card {
     padding: 3rem;
   }
   
   .info-row {
     grid-template-columns: 180px 1fr;
   }
 }
 
 /* Desktop (992px - 1199px) */
 @media (min-width: 992px) and (max-width: 1199px) {
   .main-content {
     padding: 2.5rem;
     padding-top: 100px;
   }
   
   .settings-card {
     padding: 2.5rem;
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
   
   .settings-card {
     padding: 2rem;
   }
   
   .card-header {
     flex-direction: row;
     justify-content: space-between;
     align-items: center;
   }
   
   .info-row {
     grid-template-columns: 130px 1fr;
     gap: 0.75rem;
   }
   
   .form-actions {
     justify-content: center;
     gap: 1rem;
   }
   
   .cancel-btn,
   .save-btn {
     flex: 1;
     max-width: 150px;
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
   
   .settings-card {
     padding: 1.5rem;
   }
   
   .card-header {
     flex-direction: column;
     align-items: stretch;
     text-align: center;
     gap: 1rem;
   }
   
   .edit-btn {
     align-self: center;
     width: fit-content;
   }
   
   .btn-text {
     display: inline;
   }
   
   .info-row {
     grid-template-columns: 1fr;
     gap: 0.25rem;
     text-align: left;
   }
   
   .info-label {
     font-weight: 600;
     margin-bottom: 0.25rem;
   }
   
   .form-actions {
     justify-content: center;
     gap: 0.75rem;
   }
   
   .cancel-btn,
   .save-btn {
     flex: 1;
     min-width: 0;
     padding: 0.75rem 1rem;
   }
 }
 
/* Mobile (320px - 575px) - Updated */
@media (max-width: 575px) {
  .content-wrapper {
    margin-left: 0;
  }
  
  .main-content {
    padding: 1rem;
    padding-top: 80px;
  }
  
  .settings-header {
    text-align: center;
    margin-bottom: 1.5rem;
  }
  
  .settings-card {
    padding: 1rem;
    border-radius: 8px;
    margin: 0; /* Remove any default margins */
    width: 100%;
    box-sizing: border-box;
  }
  
  .card-header {
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: 1rem;
    margin-bottom: 1rem;
  }
  
  .edit-btn {
    width: 100%;
    justify-content: center;
    padding: 0.75rem;
    font-size: 1rem; /* Prevent zoom on iOS */
  }
  
  .btn-text {
    display: inline;
  }
  
  .info-row {
    grid-template-columns: 1fr;
    gap: 0.25rem;
    padding: 1rem 0;
    text-align: left;
    border-bottom: 1px solid #f1f5f9;
  }
  
  .info-label {
    font-weight: 600;
    margin-bottom: 0.25rem;
    color: var(--primary);
  }
  
  .info-value {
    padding-left: 0;
    word-break: break-word;
    overflow-wrap: break-word;
  }
  
  .edit-form {
    gap: 1rem;
  }
  
  .form-group.floating {
    margin-bottom: 1.25rem;
  }
  
  .form-group.floating input,
  .form-group.floating textarea {
    padding: 1rem 0.75rem;
    font-size: 16px; /* Prevents zoom on iOS */
    width: 100%;
    box-sizing: border-box;
    border-radius: 8px;
  }
  
  .form-group.floating textarea {
    min-height: 80px;
    resize: vertical;
  }
  
  .form-group.floating label {
    left: 0.75rem;
    font-size: 1rem;
  }
  
  .form-group.floating input:focus + label,
  .form-group.floating input:not(:placeholder-shown) + label,
  .form-group.floating textarea:focus + label,
  .form-group.floating textarea:not(:placeholder-shown) + label {
    transform: translateY(-1.75rem) scale(0.85);
    background: white;
    padding: 0 0.5rem;
  }
  
  .form-actions {
    flex-direction: row;
    justify-content: space-between;
    gap: 0.75rem;
    margin-top: 1rem;
    padding-top: 1rem;
  }

  .cancel-btn,
  .save-btn {
    flex: 1;
    padding: 1rem;
    font-size: 1rem; /* Prevent zoom on iOS */
    justify-content: center;
    min-height: 44px; /* iOS touch target */
    border-radius: 8px;
  }
  
  .empty-state {
    min-height: 300px;
    padding: 1rem;
  }
  
  .empty-content {
    padding: 1rem;
  }
  
  .primary-btn {
    width: 100%;
    justify-content: center;
    padding: 1rem;
    font-size: 1rem;
    min-height: 44px;
  }
}
 
 /* Extra Small Mobile (max-width: 320px) */
 @media (max-width: 320px) {
  .main-content {
    padding: 0.75rem;
    padding-top: 80px;
  }
  
  .settings-card {
    padding: 0.75rem;
  }
  
  .form-group.floating input,
  .form-group.floating textarea {
    padding: 0.875rem 0.5rem;
    font-size: 16px;
  }
  
  .form-group.floating label {
    left: 0.5rem;
    font-size: 0.9rem;
  }
  
  .cancel-btn,
  .save-btn {
    padding: 0.875rem 0.5rem;
    font-size: 0.9rem;
  }
}

 
 /* Touch device optimizations */
 @media (hover: none) and (pointer: coarse) {
   .edit-btn,
   .cancel-btn,
   .save-btn,
   .primary-btn {
     min-height: 44px; /* iOS touch target minimum */
     padding: 0.75rem 1rem;
   }
   
   .form-group.floating input,
   .form-group.floating textarea {
     min-height: 44px;
     font-size: 16px; /* Prevents zoom on iOS Safari */
   }
 }
 
 /* High DPI displays */
 @media (-webkit-min-device-pixel-ratio: 2), (min-resolution: 192dpi) {
   .settings-card {
     box-shadow: 0 1px 4px rgba(0,0,0,0.15);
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
 
 /* Print styles */
 @media print {
   .edit-btn,
   .form-actions,
   .primary-btn {
     display: none;
   }
   
   .settings-card {
     box-shadow: none;
     border: 1px solid #ccc;
   }
   
   .main-content {
     padding: 1rem;
     background: white;
   }
 }
 </style>