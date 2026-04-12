<template>
    <StaffFAQs v-if="userRole === 'staff'" />
    <OwnerFAQs v-else-if="userRole === 'owner'" />
  </template>
    
  <script>
  import StaffFAQs from '@/views/staff/FAQs.vue'
  import OwnerFAQs from '@/views/owner/FAQs.vue'
  
  export default {
    name: 'FAQs',
    components: { StaffFAQs, OwnerFAQs },
    data() {
      return {
        userRole: this.getUserRole()
      }
    },
    methods: {
      getUserRole() {
        try {
          const user = JSON.parse(localStorage.getItem('user'))
          return user?.role || 'staff'
        } catch (e) {
          console.error('Error parsing user data:', e)
          return 'staff'
        }
      }
    }
  }
  </script>