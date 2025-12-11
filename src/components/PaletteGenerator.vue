<template>
  <div class="palette-generator">
    <h2>Генератор цветовых палитр</h2>
    
    <!-- Контролы (Практика 27) -->
    <div class="controls">
      <div class="control-group">
        <label>Количество цветов:</label>
        <select v-model="colorCount" class="control-select">
          <option value="3">3 цвета</option>
          <option value="5">5 цветов</option>
          <option value="7">7 цветов</option>
        </select>
      </div>
      
      <div class="control-group">
        <label>Формат отображения:</label>
        <div class="format-tabs">
          <button 
            v-for="format in formats" 
            :key="format"
            @click="selectedFormat = format"
            :class="{ active: selectedFormat === format }"
            class="format-tab"
          >
            {{ format.toUpperCase() }}
          </button>
        </div>
      </div>
      
      <button @click="generateRandomPalette" class="generate-btn">
        🎲 Случайная палитра
      </button>
      
      <label class="checkbox-label">
        <input type="checkbox" v-model="useLocalStorage">
        💾 Сохранять в localStorage
      </label>
    </div>
    
    <!-- Отображение палитры (Практика 27) -->
    <div class="palette-display">
      <div v-if="palette.length === 0" class="empty-palette">
        <p>Нажмите "Случайная палитра" для генерации</p>
      </div>
      
      <div v-else class="palette-container">
        <!-- Используем компонент ColorCard с v-model (Практика 28) -->
        <ColorCard
          v-for="(color, index) in palette"
          :key="index"
          v-model="palette[index]"
          :format="selectedFormat"
          :index="index"
          @copy="handleCopyColor"
        />
      </div>
    </div>
    
    <!-- Предпросмотр (Практика 27) -->
    <div class="preview-section">
      <h3>Предпросмотр:</h3>
      <div class="preview-controls">
        <button @click="toggleTheme" class="theme-toggle">
          {{ isDark ? '☀️ Светлая тема' : '🌙 Темная тема' }}
        </button>
      </div>
      
      <div class="preview" :class="{ 'dark': isDark }">
        <div class="preview-header" :style="{ backgroundColor: palette[0] || '#667eea' }">
          <h4 :style="{ color: getContrastColor(palette[0] || '#667eea') }">
            Заголовок приложения
          </h4>
        </div>
        
        <div class="preview-content">
          <button 
            class="preview-btn"
            :style="{ 
              backgroundColor: palette[1] || '#764ba2',
              color: getContrastColor(palette[1] || '#764ba2')
            }"
          >
            Основная кнопка
          </button>
          
          <div 
            class="preview-card"
            :style="{ backgroundColor: palette[2] || '#4facfe' }"
          >
            <h5 :style="{ color: getContrastColor(palette[2] || '#4facfe') }">
              Карточка
            </h5>
            <p :style="{ color: getContrastColor(palette[2] || '#4facfe') }">
              Пример текста на карточке
            </p>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Уведомление о копировании -->
    <div v-if="notification" class="notification">
      {{ notification }}
    </div>
  </div>
</template>

<script>
import { ref, onMounted, watch } from 'vue'
import ColorCard from './ColorCard.vue'

export default {
  name: 'PaletteGenerator',
  components: {
    ColorCard
  },
  setup() {
    // Реактивные переменные (Практика 27)
    const colorCount = ref(5)
    const selectedFormat = ref('hex')
    const palette = ref([])
    const useLocalStorage = ref(true)
    const isDark = ref(false)
    const notification = ref('')
    
    // Данные
    const formats = ['hex', 'rgb', 'hsl']
    
    // Генерация случайного цвета
    const generateRandomColor = () => {
      return '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0')
    }
    
    // Генерация всей палитры
    const generateRandomPalette = () => {
      palette.value = Array.from({ length: colorCount.value }, generateRandomColor)
      if (useLocalStorage.value) {
        saveToLocalStorage()
      }
      showNotification('Новая палитра сгенерирована!')
    }
    
    // Сохранение в localStorage (Практика 27)
    const saveToLocalStorage = () => {
      localStorage.setItem('palette', JSON.stringify(palette.value))
    }
    
    // Загрузка из localStorage (Практика 27)
    const loadFromLocalStorage = () => {
      const saved = localStorage.getItem('palette')
      if (saved) {
        palette.value = JSON.parse(saved)
        colorCount.value = palette.value.length
      } else {
        generateRandomPalette()
      }
    }
    
    // Обработка копирования цвета
    const handleCopyColor = (color) => {
      showNotification(`📋 Скопировано: ${color}`)
    }
    
    // Переключение темы предпросмотра
    const toggleTheme = () => {
      isDark.value = !isDark.value
    }
    
    // Определение контрастного цвета текста
    const getContrastColor = (hex) => {
      if (!hex || hex.length !== 7) return '#000000'
      const r = parseInt(hex.slice(1, 3), 16)
      const g = parseInt(hex.slice(3, 5), 16)
      const b = parseInt(hex.slice(5, 7), 16)
      const brightness = (r * 299 + g * 587 + b * 114) / 1000
      return brightness > 128 ? '#000000' : '#FFFFFF'
    }
    
    // Показать уведомление
    const showNotification = (message) => {
      notification.value = message
      setTimeout(() => {
        notification.value = ''
      }, 2000)
    }
    
    // Наблюдаем за изменениями (Практика 27)
    watch(colorCount, (newCount, oldCount) => {
      if (newCount > oldCount) {
        // Добавляем новые цвета
        while (palette.value.length < newCount) {
          palette.value.push(generateRandomColor())
        }
      } else if (newCount < oldCount) {
        // Удаляем лишние цвета
        palette.value = palette.value.slice(0, newCount)
      }
      if (useLocalStorage.value) {
        saveToLocalStorage()
      }
    })
    
    watch(useLocalStorage, (enabled) => {
      if (enabled) {
        saveToLocalStorage()
      }
    })
    
    // Инициализация
    onMounted(() => {
      loadFromLocalStorage()
    })
    
    return {
      // Состояние
      colorCount,
      selectedFormat,
      palette,
      useLocalStorage,
      isDark,
      notification,
      
      // Данные
      formats,
      
      // Методы
      generateRandomPalette,
      handleCopyColor,
      toggleTheme,
      getContrastColor
    }
  }
}
</script>

<style scoped>
.palette-generator {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
}

h2 {
  margin-bottom: 1.5rem;
  color: #2c3e50;
  text-align: center;
}

/* Контролы */
.controls {
  display: flex;
  flex-wrap: wrap;
  gap: 1.5rem;
  margin-bottom: 2rem;
  padding: 1.5rem;
  background: #f8f9fa;
  border-radius: 8px;
  align-items: center;
}

.control-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.control-group label {
  font-weight: 600;
  color: #495057;
  font-size: 0.9rem;
}

.control-select {
  padding: 0.5rem;
  border: 2px solid #dee2e6;
  border-radius: 6px;
  font-size: 1rem;
  min-width: 120px;
}

.format-tabs {
  display: flex;
  gap: 0.5rem;
}

.format-tab {
  padding: 0.5rem 1rem;
  border: 2px solid #dee2e6;
  border-radius: 6px;
  background: white;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s;
}

.format-tab:hover {
  border-color: #667eea;
}

.format-tab.active {
  background: #667eea;
  border-color: #667eea;
  color: white;
}

.generate-btn {
  padding: 0.75rem 1.5rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.3s;
}

.generate-btn:hover {
  transform: translateY(-2px);
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  font-weight: 500;
}

/* Отображение палитры */
.palette-display {
  margin-bottom: 2rem;
}

.empty-palette {
  text-align: center;
  padding: 3rem;
  color: #6c757d;
  font-style: italic;
  background: #f8f9fa;
  border-radius: 8px;
  border: 2px dashed #dee2e6;
}

.palette-container {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 1rem;
}

/* Предпросмотр */
.preview-section {
  margin-top: 2rem;
  padding-top: 2rem;
  border-top: 2px solid #e9ecef;
}

.preview-section h3 {
  margin-bottom: 1rem;
  color: #2c3e50;
}

.preview-controls {
  margin-bottom: 1rem;
}

.theme-toggle {
  padding: 0.5rem 1rem;
  background: #6c757d;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 500;
}

.preview {
  border: 2px solid #dee2e6;
  border-radius: 8px;
  overflow: hidden;
  transition: background-color 0.3s;
}

.preview.dark {
  background-color: #1a1a1a;
  border-color: #333;
}

.preview-header {
  padding: 1.5rem;
  text-align: center;
}

.preview-header h4 {
  margin: 0;
  font-size: 1.5rem;
}

.preview-content {
  padding: 2rem;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  align-items: center;
}

.preview-btn {
  padding: 1rem 2rem;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  font-size: 1rem;
  cursor: pointer;
  min-width: 200px;
  transition: opacity 0.3s;
}

.preview-btn:hover {
  opacity: 0.9;
}

.preview-card {
  padding: 1.5rem;
  border-radius: 8px;
  max-width: 300px;
  width: 100%;
}

.preview-card h5 {
  margin: 0 0 0.5rem 0;
  font-size: 1.2rem;
}

.preview-card p {
  margin: 0;
  font-size: 0.9rem;
  opacity: 0.9;
}

/* Уведомление */
.notification {
  position: fixed;
  bottom: 2rem;
  right: 2rem;
  background: #28a745;
  color: white;
  padding: 1rem 1.5rem;
  border-radius: 6px;
  font-weight: 500;
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
  animation: slideIn 0.3s ease;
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

/* Адаптивность */
@media (max-width: 768px) {
  .controls {
    flex-direction: column;
    align-items: stretch;
  }
  
  .palette-container {
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  }
  
  .preview-content {
    padding: 1rem;
  }
}
</style>