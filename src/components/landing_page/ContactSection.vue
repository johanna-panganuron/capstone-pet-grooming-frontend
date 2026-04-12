<template>
  <section id="contact" class="contact" ref="contactSection">
    <div class="container">
      <h2 class="section-title animate-title"><span>Get in Touch</span></h2>
      <div class="contact-content">
        <div class="contact-info animate-info">
          <h3>Find Us</h3>
          <div class="map-container">
            <iframe 
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3926.0418120724453!2d123.95412557600234!3d10.258211568536462!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x33a99b4beff3c225%3A0x33aecbefb1ccbbfe!2sMimi&#39;s%20Pet%20Corner-%20Gabi%20branch!5e0!3m2!1sen!2sph!4v1751299174017!5m2!1sen!2sph" 
              width="100%" 
              height="300"
              style="border:0;" 
              allowfullscreen="" 
              loading="lazy" 
              referrerpolicy="no-referrer-when-downgrade">
            </iframe>
          </div>
        </div>

        <form class="contact-form animate-form" @submit.prevent="submitForm">
          <div class="form-group floating-label-group">
            <input type="text" id="name" v-model="form.name" required placeholder=" ">
            <label for="name">Your Name</label>
          </div>
          <div class="form-group floating-label-group">
            <input type="email" id="email" v-model="form.email" required placeholder=" ">
            <label for="email">Your Email</label>
          </div>
          <div class="form-group floating-label-group">
            <input type="text" id="subject" v-model="form.subject" placeholder=" ">
            <label for="subject">Subject</label>
          </div>
          <div class="form-group floating-label-group">
            <textarea id="message" v-model="form.message" rows="5" required placeholder=" "></textarea>
            <label for="message">Your Message</label>
          </div>
          <button type="submit" class="btn" :disabled="isSubmitting">
            <i v-if="isSubmitting" class="fas fa-spinner fa-spin"></i>
            <span v-else>
              <i class="fa-solid fa-paper-plane"></i> Send Message
            </span>
          </button>
        </form>
      </div>
    </div>
  </section>
</template>

<script>
import axios from 'axios'
import Swal from 'sweetalert2'

export default {
  name: 'ContactSection',
  data() {
    return {
      form: {
        name: '',
        email: '',
        subject: '',
        message: ''
      },
      isSubmitting: false,
      observer: null
    }
  },
  mounted() {
    this.setupIntersectionObserver();
  },
  beforeUnmount() {
    if (this.observer) {
      this.observer.disconnect();
    }
  },
  methods: {
    async submitForm() {
  if (this.isSubmitting) return;

  this.isSubmitting = true;

  try {
    const apiBase =
      window.location.hostname === 'localhost'
        ? 'http://localhost:3000'
        : 'http://10.179.192.60:3000'; // your local IP

    const response = await axios.post(`${apiBase}/api/contact`, this.form);

    if (response.data.success) {
      Swal.fire({
        icon: 'success',
        title: 'Message Sent!',
        text: 'Thank you for contacting us. We will get back to you soon.',
        confirmButtonColor: '#623669'
      });

      this.form = { name: '', email: '', subject: '', message: '' };
    } else {
      Swal.fire({
        icon: 'error',
        title: 'Failed to Send',
        text: 'Please try again later.',
        confirmButtonColor: '#d33'
      });
    }
  } catch (error) {
    console.error(error);
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: 'An error occurred while sending your message. Please try again later.',
      confirmButtonColor: '#d33'
    });
  } finally {
    this.isSubmitting = false;
  }
}
,
    setupIntersectionObserver() {
      this.observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('animate');
          }
        });
      }, {
        threshold: 0.1
      });

      document.querySelectorAll('.animate-title, .animate-info, .animate-form').forEach(el => {
        this.observer.observe(el);
      });
    }
  }
}
</script>

<style scoped>
@import "@/assets/css/landing_page/components/contact-section.css";
</style>
