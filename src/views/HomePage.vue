<template>
  <div class="home-page">
    <h1>Генератор цветовых палитр</h1>
    
    <div class="features">
      <div class="feature">
        <h3>Генерация палитр</h3>
        <p>Случайные, монохромные, триады и другие типы палитр</p>
      </div>
      <div class="feature">
        <h3>Сохранение</h3>
        <p>Библиотека с поиском и фильтрацией</p>
      </div>
      <div class="feature">
        <h3>Анализ</h3>
        <p>Проверка контрастности по WCAG</p>
      </div>
      <div class="feature">
        <h3>Экспорт</h3>
        <p>CSS, SCSS, Tailwind и другие форматы</p>
      </div>
    </div>
    
    <router-link to="/generator" class="start-btn">
      Начать работу
    </router-link>
  </div>
</template>

<script>
export default {
  name: 'HomePage'
}
</script>

<style scoped>
.home-page {
  text-align: center;
  padding: 3rem 1rem;
}

h1 {
  font-size: 2.5rem;
  margin-bottom: 1rem;
  color: #2c3e50;
}

.subtitle {
  font-size: 1.2rem;
  color: #666;
  margin-bottom: 3rem;
}

.features {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 2rem;
  margin: 3rem auto;
  max-width: 1200px;
}

.feature {
  background: white;
  padding: 2rem;
  border-radius: 10px;
  box-shadow: 0 4px 6px rgba(0,0,0,0.1);
}

.feature h3 {
  color: #2c3e50;
  margin-bottom: 1rem;
}

.start-btn {
  display: inline-block;
  background: #667eea;
  color: white;
  padding: 1rem 2rem;
  border-radius: 5px;
  text-decoration: none;
  font-weight: bold;
  font-size: 1.1rem;
  margin-top: 2rem;
  transition: background 0.3s;
}

.start-btn:hover {
  background: #5a67d8;
}
</style>