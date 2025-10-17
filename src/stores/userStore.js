// src/stores/userStore.js
import Vue from 'vue';

export const userStore = Vue.observable({
  user: null
});

export function setUser(data) {
  userStore.user = data;
  localStorage.setItem('user', JSON.stringify(data));
}

export function loadUserFromStorage() {
  const userJson = localStorage.getItem('user');
  if (userJson) {
    userStore.user = JSON.parse(userJson);
  }
}
