<template>
  <StaffPetRecords v-if="userRole === 'staff'" />
  <OwnerPetRecords v-else-if="userRole === 'owner'" />
</template>
  
<script>
import StaffPetRecords from '@/views/staff/PetRecords.vue'
import OwnerPetRecords from '@/views/owner/PetRecords.vue'

export default {
  name: 'PetRecords',
  components: { StaffPetRecords, OwnerPetRecords },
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