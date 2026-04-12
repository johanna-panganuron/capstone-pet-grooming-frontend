<template>
  <StaffAppointments v-if="userRole === 'staff'" />
  <OwnerAppointments v-else-if="userRole === 'owner'" />
</template>
  
<script>
import StaffAppointments from '@/views/staff/Appointments.vue'
import OwnerAppointments from '@/views/owner/Appointments.vue'

export default {
  components: { StaffAppointments, OwnerAppointments },
  data() {
    return { userRole: JSON.parse(localStorage.getItem('user')).role }
  }
}
</script>