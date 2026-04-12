import { createRouter, createWebHistory } from 'vue-router'
import axios from 'axios'

axios.defaults.withCredentials = true

const routes = [
  // Landing Pages
  {
    path: '/',
    name: 'Home',
    component: () => import('@/views/landing_page/HomePage.vue')
  },
  {
    path: '/faqs',
    name: 'FAQsView',
    component: () => import('@/views/landing_page/FAQs.vue')
  },
  {
    path: '/grooming-services',
    name: 'GroomingServicesView',
    component: () => import('@/views/landing_page/GroomingServices.vue')
  },
  {
    path: '/services/:id',
    name: 'ServiceDetail',
    component: () => import('@/views/landing_page/ServiceDetailView.vue')
  },
  {
    path: '/gallery',
    name: 'GalleryView',
    component: () => import('@/views/landing_page/Gallery.vue')
  },
  {
    path: '/reviews',
    name: 'ReviewsView',
    component: () => import('@/views/landing_page/PetOwnerReviews.vue')
  },
  {
    path: '/about-us',
    name: 'AboutUs',
    component: () => import('@/views/landing_page/AboutUsPage.vue')
  },
  {
    path:'/privacy-policy',
    name: 'PrivacyPolicy',
    component: () => import('@/views/landing_page/PrivacyPolicy.vue')
  },
  {
    path:'/terms-of-service',
    name: 'TermsOfService',
    component: () => import('@/views/landing_page/TermsOfService.vue')
  },
  {
    path: '/signup',
    name: 'Signup',
    component: () => import('@/views/landing_page/Signup.vue')
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/landing_page/Login.vue')
  },
  {
    path: '/forgot-password',
    name: 'ForgotPassword',
    component: () => import('@/views/landing_page/ForgotPassword.vue')
  },
  {
    path: '/reset-password',
    name: 'ResetPassword',
    component: () => import('@/views/landing_page/ResetPassword.vue')
  },
  {
    path: '/complete-profile',
    name: 'CompleteProfile',
    component: () => import('@/views/landing_page/CompleteProfileNumber.vue')
  },
  {
    path: '/owner-setup',
    name: 'OwnerSetup',
    component: () => import('@/views/landing_page/OwnerSetup.vue')
  },
  // UNIFIED ROUTES - same path for all roles, router guards handle access
  {
    path: '/home',
    name: 'Dashboard',
    component: () => import('@/views/unified_routes/DashboardRouter.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/appointments',
    name: 'Appointments',
    component: () => import('@/views/unified_routes/Appointments.vue'),
    meta: { requiresAuth: true, roles: ['staff', 'owner'] }
  },
  {
    path: '/walk-ins',
    name: 'WalkIns',
    component: () => import('@/views/unified_routes/Walk-In.vue'),
    meta: { requiresAuth: true, roles: ['staff', 'owner'] }
  },
  {
    path: '/customers',
    name: 'Customers',
    component: () => import('@/views/unified_routes/Customers.vue'),
    meta: { requiresAuth: true, roles: ['staff', 'owner'] }
  },
  {
    path: '/pet-records',
    name: 'PetRecords',
    component: () => import('@/views/unified_routes/PetRecords.vue'),
    meta: { requiresAuth: true, roles: ['staff', 'owner'] }
  },
  {
    path: '/gallerys',
    name: 'Gallerys',
    component: () => import('@/views/unified_routes/Gallery.vue'),
    meta: { requiresAuth: true, roles: ['staff', 'owner'] }
  },
  {
    path: '/groomingservices',
    name: 'GroomingServices',
    component: () => import('@/views/unified_routes/GroomingServices.vue'),
    meta: { requiresAuth: true, roles: ['staff', 'owner', 'pet_owner'] }
  },
  {
    path: '/faq',
    name: 'FAQs',
    component: () => import('@/views/unified_routes/FAQs.vue'),
    meta: { requiresAuth: true, roles: ['staff', 'owner', 'pet_owner'] }
  },

  // Pet Owner Only Routes
  {
    path: '/service-details/:id',
    name: 'ServiceDetails',
    component: () => import('@/views/pet_owner/ServiceDetail.vue'),
    meta: { requiresAuth: true, role: 'pet_owner' }
  },

  {
    path: '/myappointments',
    name: 'MyAppointments',
    component: () => import('@/views/pet_owner/MyAppointments.vue'),
    meta: { requiresAuth: true, role: 'pet_owner' }
  },
  {
    path: '/book-appointment',
    name: 'BookAppointment',
    component: () => import('@/views/pet_owner/BookAppointment.vue'),
    meta: { requiresAuth: true, role: 'pet_owner' }
  },
  {
    path: '/mywalk-ins',
    name: 'MyWalkIns',
    component: () => import('@/views/pet_owner/MyWalk-Ins.vue'),
    meta: { requiresAuth: true, role: 'pet_owner' }
  },
  {
    path: '/mypets',
    name: 'MyPets',
    component: () => import('@/views/pet_owner/MyPets.vue'),
    meta: { requiresAuth: true, role: 'pet_owner' }
  },
  {
    path: '/help-support',
    name: 'HelpAndSupport',
    component: () => import('@/views/pet_owner/HelpAndSupport.vue'),
    meta: { requiresAuth: true, role: 'pet_owner' }
  },

  // Owner Only Routes
  {
    path: '/staffs',
    name: 'Staffs',
    component: () => import('@/views/owner/Staff.vue'),
    meta: { requiresAuth: true, role: 'owner' }
  },
 
  {
    path: '/transactions',
    name: 'Transactions',
    component: () => import('@/views/owner/TransactionHistory.vue'),
    meta: { requiresAuth: true, role: 'owner' }
  },
  {
    path: '/reports',
    name: 'Reports',
    component: () => import('@/views/owner/Reports.vue'),
    meta: { requiresAuth: true, role: 'owner' }
  },
  {
    path: '/activity-log',
    name: 'ActivityLog',
    component: () => import('@/views/owner/ActivityLog.vue'),
    meta: { requiresAuth: true, role: 'owner' }
  },

  {
    path: '/settings',
    name: 'Settings',
    component: () => import('@/views/owner/Settings.vue'),
    meta: { requiresAuth: true, role: 'owner' }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    // Handle navigation from ReviewsView back to home FIRST
    if (from.path === '/reviews' && to.path === '/') {
      return new Promise((resolve) => {
        setTimeout(() => {
          const reviewsSection = document.querySelector('#reviews')
          if (reviewsSection) {
            const navbar = document.querySelector('.navbar')
            const navbarHeight = navbar ? navbar.offsetHeight : 80
            const elementPosition = reviewsSection.getBoundingClientRect().top + window.pageYOffset
            const offsetPosition = elementPosition - navbarHeight - 20
  
            resolve({
              top: offsetPosition,
              behavior: 'smooth'
            })
          } else {
            resolve({ top: 0, left: 0 })
          }
        }, 100)
      })
    }
  
    // Handle navigation from GalleryView back to home
    if (from.path === '/gallery' && to.path === '/') {
      return new Promise((resolve) => {
        setTimeout(() => {
          const gallerySection = document.querySelector('#gallery')
          if (gallerySection) {
            const navbar = document.querySelector('.navbar')
            const navbarHeight = navbar ? navbar.offsetHeight : 80
            const elementPosition = gallerySection.getBoundingClientRect().top + window.pageYOffset
            const offsetPosition = elementPosition - navbarHeight - 20
  
            resolve({
              top: offsetPosition,
              behavior: 'smooth'
            })
          } else {
            resolve({ top: 0, left: 0 })
          }
        }, 100)
      })
    }
  
    if (to.path === '/' && to.hash) {
      return new Promise((resolve) => {
        setTimeout(() => {
          const element = document.querySelector(to.hash)
          if (element) {
            const navbar = document.querySelector('.navbar')
            const navbarHeight = navbar ? navbar.offsetHeight : 80
            const elementPosition = element.getBoundingClientRect().top + window.pageYOffset
            const offsetPosition = elementPosition - navbarHeight - 20
  
            resolve({
              top: offsetPosition,
              behavior: 'smooth'
            })
          } else {
            resolve({ top: 0, left: 0 })
          }
        }, 100)
      })
    }
  
    if (savedPosition) return savedPosition
    if (to.path !== from.path) return { top: 0, left: 0 }
    return { top: 0, left: 0 }
  }
})

router.beforeEach(async (to, from, next) => {
  const requiresAuth = to.meta.requiresAuth
  const requiredRole = to.meta.role
  const allowedRoles = to.meta.roles

  if (!requiresAuth) return next()

  const token = localStorage.getItem('authToken')
  const userStr = localStorage.getItem('user')

  if (token && userStr) {
    try {
      const user = JSON.parse(userStr)
      
      // Check single role
      if (requiredRole && user.role !== requiredRole) {
        return next('/')
      }
      
      // Check multiple roles
      if (allowedRoles && !allowedRoles.includes(user.role)) {
        return next('/')
      }
      
      return next()
    } catch (error) {
      return next('/login')
    }
  }

  try {
    const res = await axios.get('http://localhost:3000/api/auth/me')
    const user = res.data.user

    if (!user) return next('/login')
    
    if (requiredRole && user.role !== requiredRole) return next('/')
    if (allowedRoles && !allowedRoles.includes(user.role)) return next('/')

    localStorage.setItem('userRole', user.role)
    localStorage.setItem('userName', user.name)
    return next()
  } catch (error) {
    console.error('Auth check failed:', error)
    return next('/login')
  }
})

export default router