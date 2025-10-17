<template>
    <transition name="modal-fade">
      <div v-if="visible" class="modal-overlay" @click.self="close">
        <div class="modal-content">
          <div class="modal-header">
            <h2>{{ title }}</h2>
            <button class="close-button" @click="close">
              <i class="fas fa-times"></i>
            </button>
          </div>
          <div class="modal-body">
            <slot />
          </div>
          <div class="modal-footer">
            <button class="close-btn" @click="close">Close</button>
          </div>
        </div>
      </div>
    </transition>
  </template>
  
  <script>
  export default {
    name: 'PolicyModal',
    props: {
      visible: { type: Boolean, required: true },
      title: { type: String, default: 'Modal Title' }
    },
    emits: ['close'],
    methods: {
      close() {
        this.$emit('close');
      }
    }
  };
  </script>
  
  <style scoped>
  .modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: rgba(0, 0, 0, 0.45);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 9999;
  }
  
  .modal-content {
    background: white;
    width: 90%;
    max-width: 600px;
    max-height: 80vh;
    overflow-y: auto;
    border-radius: 10px;
    box-shadow: 0 4px 24px rgba(0, 0, 0, 0.2);
    padding: 1.5rem;
    position: relative;
  }
  
  /* Transition Animation for open/close */
  .modal-fade-enter-active,
  .modal-fade-leave-active {
    transition: opacity 0.3s ease, transform 0.3s ease;
  }
  
  .modal-fade-enter-from,
  .modal-fade-leave-to {
    opacity: 0;
    transform: translateY(-20px);
  }
  
  .modal-fade-enter-to,
  .modal-fade-leave-from {
    opacity: 1;
    transform: translateY(0);
  }
  
  .modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1rem;
  }
  
  .modal-header h2 {
    font-size: 1.2rem;
    font-weight: bold;
    color: var(--primary);
  }
  
  .close-button {
    background: none;
    border: none;
    font-size: 1.2rem;
    color: #888;
    cursor: pointer;
  }
  
  .modal-body {
    font-size: 0.9rem;
    color: #333;
    line-height: 1.6;
  }
  
  .modal-footer {
    text-align: right;
    margin-top: 1.5rem;
  }
  
  .close-btn {
    padding: 8px 16px;
    background-color: var(--primary);
    color: white;
    border: none;
    border-radius: 5px;
    font-size: 0.85rem;
    cursor: pointer;
  }
  
  .close-btn:hover {
    background-color: #7a4484;
  }
  </style>
  