<template>
  <div id="app">
    <Navigation />
    <main class="main-content">
      <router-view />
    </main>
    
    <!-- Глобальное уведомление -->
    <div v-if="notification.show" class="global-notification" :class="notification.type">
      {{ notification.message }}
    </div>
  </div>
</template>

<script>
import { reactive, provide } from 'vue'
import Navigation from './components/Navigation.vue'

export default {
  name: 'App',
  components: {
    Navigation
  },
  setup() {
    const notification = reactive({
      show: false,
      message: '',
      type: 'info'
    })

    const showNotification = (message, type = 'info') => {
      notification.message = message
      notification.type = type
      notification.show = true
      
      setTimeout(() => {
        notification.show = false
      }, 3000)
    }

    provide('showNotification', showNotification)

    return {
      notification
    }
  }
}
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  background-color: #f5f5f5;
  color: #333;
}

#app {
  min-height: 100vh;
}

.main-content {
  padding: 2rem;
  max-width: 1400px;
  margin: 0 auto;
  width: 100%;
}

.global-notification {
  position: fixed;
  bottom: 20px;
  right: 20px;
  padding: 1rem 1.5rem;
  border-radius: 8px;
  color: white;
  font-weight: 500;
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
  animation: slideIn 0.3s ease;
}

.global-notification.info {
  background: #667eea;
}

.global-notification.success {
  background: #28a745;
}

.global-notification.error {
  background: #dc3545;
}

@keyframes slideIn {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}
</style>