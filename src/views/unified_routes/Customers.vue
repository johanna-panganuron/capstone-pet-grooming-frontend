<template>
  <StaffCustomers v-if="userRole === 'staff'" />
  <OwnerCustomers v-else-if="userRole === 'owner'" />
</template>
  
<script>
import StaffCustomers from '@/views/staff/Customers.vue'
import OwnerCustomers from '@/views/owner/Customers.vue'

export default {
  name: 'Customers',
  components: { StaffCustomers, OwnerCustomers },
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