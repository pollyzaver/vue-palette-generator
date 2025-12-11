<template>
  <nav class="navigation">
    <router-link to="/" class="nav-link">Главная</router-link>
    <router-link to="/generator" class="nav-link">Генератор</router-link>
    <router-link to="/library" class="nav-link">Библиотека</router-link>
    <router-link to="/accessibility" class="nav-link">Доступность</router-link>
    <router-link to="/export" class="nav-link">Экспорт</router-link>
  </nav>
</template>

<script>
export default {
  name: 'Navigation'
}
</script>

<style scoped>
.navigation {
  background: #2c3e50;
  padding: 1rem 2rem;
  display: flex;
  gap: 2rem;
  flex-wrap: wrap;
}

.nav-link {
  color: white;
  text-decoration: none;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  transition: background-color 0.3s;
}

.nav-link:hover {
  background-color: #34495e;
}

.nav-link.router-link-active {
  background-color: #42b883;
}
</style>