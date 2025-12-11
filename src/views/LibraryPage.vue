<template>
  <div class="library-page">
    <h2>Библиотека палитр</h2>
    
    <!-- Поиск (Практика 28) -->
    <SearchInput 
      v-model="searchQuery"
      label="Поиск палитр:"
      placeholder="Введите название или цвет..."
      @search="performSearch"
      @reset="resetSearch"
    />
    
    <!-- Сохраненные палитры -->
    <div v-if="loading" class="loading">
      <p>Загрузка палитр...</p>
    </div>
    
    <div v-else-if="filteredPalettes.length === 0" class="empty">
      <p>Библиотека пуста. Создайте первую палитру!</p>
      <router-link to="/generator" class="btn">Создать палитру</router-link>
    </div>
    
    <div v-else class="palettes-grid">
      <div 
        v-for="palette in filteredPalettes" 
        :key="palette.id"
        class="palette-card"
      >
        <div class="palette-header">
          <h3>{{ palette.name }}</h3>
          <span class="date">{{ formatDate(palette.createdAt) }}</span>
        </div>
        
        <!-- Бейджи типа палитры и настроения -->
        <div class="palette-info">
          <span class="count">{{ palette.colors.length }} цветов</span>
        </div>
        
        <!-- Отображение цветов с кодами -->
        <div class="palette-colors">
          <div 
            v-for="(color, index) in palette.colors" 
            :key="index"
            class="library-color"
            :style="{ backgroundColor: color }"
            :title="color"
          >
            <!-- Текст с цветовым кодом -->
            <div 
              class="color-code"
              :style="{ color: getContrastColor(color) }"
              @click="copyToClipboard(color)"
            >
              {{ color.toUpperCase() }}
            </div>
          </div>
        </div>
        
        <div class="palette-actions">
          <button @click="loadPalette(palette)" class="action-btn">📋 Загрузить</button>
          <button @click="deletePalette(palette.id)" class="action-btn delete">🗑️ Удалить</button>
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
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import SearchInput from '../components/SearchInput.vue'

export default {
  name: 'LibraryPage',
  components: {
    SearchInput
  },
  setup() {
    const router = useRouter()
    const palettes = ref([])
    const loading = ref(true)
    const searchQuery = ref('')
    const notification = ref('')
    
    // Загрузка палитр из localStorage
    const loadPalettes = () => {
      const saved = localStorage.getItem('palettes')
      palettes.value = saved ? JSON.parse(saved) : []
      loading.value = false
    }
    
    // Фильтрация по поисковому запросу (Практика 28)
    const filteredPalettes = computed(() => {
      if (!searchQuery.value.trim()) return palettes.value
      
      const query = searchQuery.value.toLowerCase()
      return palettes.value.filter(palette => 
        palette.name.toLowerCase().includes(query) ||
        palette.colors.some(color => color.toLowerCase().includes(query)) ||
        palette.type.toLowerCase().includes(query) ||
        palette.mood.toLowerCase().includes(query)
      )
    })
    
    // Форматирование даты
    const formatDate = (dateString) => {
      return new Date(dateString).toLocaleDateString('ru-RU')
    }
    
    // Получение читаемого названия типа палитры
    const getPaletteTypeLabel = (type) => {
      const labels = {
        'random': 'Случайная',
        'monochromatic': 'Монохромная',
        'triadic': 'Триада',
        'complementary': 'Комплементарная'
      }
      return labels[type] || type
    }
    
    // Получение читаемого названия настроения
    const getMoodLabel = (mood) => {
      const labels = {
        'calm': 'Спокойное',
        'energetic': 'Энергичное',
        'professional': 'Профессиональное'
      }
      return labels[mood] || mood
    }
    
    // Получение контрастного цвета текста
    const getContrastColor = (hex) => {
      if (!hex || hex.length !== 7) return '#000000'
      const r = parseInt(hex.slice(1, 3), 16)
      const g = parseInt(hex.slice(3, 5), 16)
      const b = parseInt(hex.slice(5, 7), 16)
      const brightness = (r * 299 + g * 587 + b * 114) / 1000
      return brightness > 128 ? '#000000' : '#FFFFFF'
    }
    
    // Копирование в буфер обмена
    const copyToClipboard = (color) => {
      navigator.clipboard.writeText(color).then(() => {
        showNotification(`Скопировано: ${color}`)
      })
    }
    
    // Показать уведомление
    const showNotification = (message) => {
      notification.value = message
      setTimeout(() => {
        notification.value = ''
      }, 2000)
    }
    
    // Загрузка палитры в редактор
    const loadPalette = (palette) => {
      localStorage.setItem('currentPalette', JSON.stringify(palette.colors))
      // Можно также сохранить и другие параметры
      localStorage.setItem('currentPaletteType', palette.type)
      localStorage.setItem('currentPaletteMood', palette.mood)
      localStorage.setItem('currentPaletteName', palette.name)
      
      showNotification(`Палитра "${palette.name}" загружена в редактор`)
      
      // Добавим небольшую задержку для лучшего UX
      setTimeout(() => {
        router.push('/generator')
      }, 500)
    }
    
    // Удаление палитры
    const deletePalette = (id) => {
      if (confirm('Удалить эту палитру?')) {
        const paletteName = palettes.value.find(p => p.id === id)?.name || 'палитру'
        palettes.value = palettes.value.filter(p => p.id !== id)
        localStorage.setItem('palettes', JSON.stringify(palettes.value))
        showNotification(`Палитра "${paletteName}" удалена`)
      }
    }
    
    // Поиск
    const performSearch = () => {
      // Поиск уже выполняется в computed свойстве
    }
    
    const resetSearch = () => {
      searchQuery.value = ''
    }
    
    onMounted(loadPalettes)
    
    return {
      palettes,
      loading,
      searchQuery,
      filteredPalettes,
      notification,
      formatDate,
      getPaletteTypeLabel,
      getMoodLabel,
      getContrastColor,
      copyToClipboard,
      loadPalette,
      deletePalette,
      performSearch,
      resetSearch
    }
  }
}
</script>

<style scoped>
.library-page {
  max-width: 1200px;
  margin: 0 auto;
}

h2 {
  text-align: center;
  margin-bottom: 2rem;
  color: #2c3e50;
}

.loading, .empty {
  text-align: center;
  padding: 3rem;
  color: #6c757d;
}

.btn {
  display: inline-block;
  margin-top: 1rem;
  padding: 0.75rem 1.5rem;
  background: #667eea;
  color: white;
  text-decoration: none;
  border-radius: 6px;
  font-weight: 600;
}

/* Сетка палитр */
.palettes-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 1.5rem;
  margin-top: 2rem;
}

.palette-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 4px 12px rgba(0,0,0,0.08);
  transition: all 0.3s ease;
  border: 1px solid #e9ecef;
}

.palette-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 20px rgba(0,0,0,0.12);
}

.palette-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
}

.palette-header h3 {
  margin: 0;
  font-size: 1.25rem;
  color: #2c3e50;
  font-weight: 600;
}

.date {
  font-size: 0.85rem;
  color: #6c757d;
  white-space: nowrap;
}

.palette-info {
  display: flex;
  gap: 0.5rem;
  margin: 1rem 0;
  flex-wrap: wrap;
  align-items: center;
}

.badge {
  padding: 0.25rem 0.75rem;
  background: #f1f3f5;
  color: #495057;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 500;
  border: 1px solid #e9ecef;
}

.count {
  margin-left: auto;
  font-size: 0.9rem;
  color: #6c757d;
  font-weight: 500;
}

/* Отображение цветов */
.palette-colors {
  display: flex;
  height: 80px;
  border-radius: 8px;
  overflow: hidden;
  margin: 1.5rem 0;
  border: 1px solid #e9ecef;
}

.library-color {
  flex: 1;
  position: relative;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.library-color:hover {
  flex: 1.2;
  z-index: 2;
}

.color-code {
  padding: 0.25rem 0.5rem;
  background: rgba(0, 0, 0, 0.3);
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 600;
  font-family: 'Monaco', 'Consolas', monospace;
  backdrop-filter: blur(4px);
  text-shadow: 0 1px 2px rgba(0,0,0,0.3);
  transition: all 0.2s;
  opacity: 0;
}

.library-color:hover .color-code {
  opacity: 1;
}

.palette-actions {
  display: flex;
  gap: 0.75rem;
  margin-top: 1rem;
}

.action-btn {
  flex: 1;
  padding: 0.6rem;
  border: 2px solid #dee2e6;
  background: white;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: 500;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.25rem;
}

.action-btn:hover {
  border-color: #667eea;
  background: #667eea;
  color: white;
}

.action-btn.delete:hover {
  border-color: #dc3545;
  background: #dc3545;
  color: white;
}

/* Уведомление */
.notification {
  position: fixed;
  bottom: 2rem;
  right: 2rem;
  background: #28a745;
  color: white;
  padding: 1rem 1.5rem;
  border-radius: 8px;
  font-weight: 500;
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
  animation: slideIn 0.3s ease;
  z-index: 1000;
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
  .palettes-grid {
    grid-template-columns: 1fr;
  }
  
  .palette-header {
    flex-direction: column;
    gap: 0.5rem;
  }
  
  .palette-colors {
    height: 70px;
  }
  
  .color-code {
    font-size: 0.7rem;
    padding: 0.15rem 0.35rem;
  }
}
</style>