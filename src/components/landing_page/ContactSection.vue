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
        const response = await axios.post('http://localhost:3000/api/contact', this.form);

        if (response.data.success) {
          Swal.fire({
            icon: 'success',
            title: 'Message Sent!',
            text: 'Thank you for contacting us. We will get back to you soon.',
            confirmButtonColor: '#623669'
          });

          this.form = {
            name: '',
            email: '',
            subject: '',
            message: ''
          };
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
    },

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

.contact {
  padding: 50px 0;
  background-color: var(--secondary);
  scroll-margin-top: 80px;
}

.section-title {
  margin-top: 0;
  margin-bottom: 2rem;
}
.form-group.floating-label-group {
  position: relative;
  margin-bottom: 30px;
}

.floating-label-group input,
.floating-label-group textarea {
  width: 100%;
  padding: 15px;
  border: 1px solid #ddd;
  border-radius: 5px;
  font-size: 15px;
  background: white;
  transition: all 0.3s ease;
}

.floating-label-group label {
  position: absolute;
  left: 15px;
  top: 15px;
  color: #999;
  font-size: smaller;
  pointer-events: none;
  transition: all 0.3s ease;
  background: transparent;
}

.floating-label-group input:focus,
.floating-label-group textarea:focus {
  border-color: var(--primary);
  outline: none;
}

.floating-label-group input:focus + label,
.floating-label-group textarea:focus + label,
.floating-label-group input:not(:placeholder-shown) + label,
.floating-label-group textarea:not(:placeholder-shown) + label {
  top: -10px;
  left: 10px;
  font-size: 12px;
  color: var(--primary);
  background: white;
  padding: 0 5px;
}

.floating-label-group input::placeholder,
.floating-label-group textarea::placeholder {
  color: transparent;
}


.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.contact-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 50px;
}

.contact-info {
  order: 1;
}

.contact-form {
  order: 2;
}

.contact-info h3 {
  font-size: 1.8rem;
  margin-bottom: 30px;
  color: var(--primary);
}

.map-container {
  margin-bottom: 25px;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
}

.contact-form .form-group {
  margin-bottom: 20px;
}

.contact-form input,
.contact-form textarea {
  width: 100%;
  padding: 15px;
  border: 1px solid #ddd;
  border-radius: 5px;
  font-size: 15px;
  transition: all 0.3s ease;
}

.contact-form input:focus,
.contact-form textarea:focus {
  border-color: var(--primary);
  outline: none;
  box-shadow: 0 0 10px rgba(108, 99, 255, 0.1);
}

.contact-form textarea {
  resize: vertical;
}

.contact-form button {
  width: 100%;
}

.btn {
  font-size: smaller;
  transition: background 0.3s ease;
}

.btn:hover {
  background: #7a4484;
}

.btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.animate-title {
  opacity: 0;
  transform: translateY(30px);
  transition: all 0.8s ease-out;
}

.animate-info {
  opacity: 0;
  transform: translateX(-30px);
  transition: all 0.8s ease-out 0.2s;
}

.animate-form {
  opacity: 0;
  transform: translateX(30px);
  transition: all 0.8s ease-out 0.4s;
}

.animate-title.animate,
.animate-info.animate,
.animate-form.animate {
  opacity: 1;
  transform: translate(0);
}

@media (max-width: 768px) {
  .contact-content {
    grid-template-columns: 1fr;
  }

  .contact-info,
  .contact-form {
    order: initial;
  }

  .map-container {
    height: 250px;
  }

  .animate-info,
  .animate-form {
    transform: translateY(30px);
  }
}
</style>
