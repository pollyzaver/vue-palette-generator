<template>
  <div class="accessibility-page">
    <h2>🔍 Проверка доступности цветов</h2>
    <p>Проверка контрастности по стандарту WCAG</p>
    
    <!-- Текущая палитра -->
    <div class="current-palette">
      <h3>Текущая палитра:</h3>
      <div v-if="currentColors.length === 0" class="no-colors">
        <p>Сначала создайте палитру в генераторе</p>
        <router-link to="/generator" class="btn">Перейти к генератору</router-link>
      </div>
      
      <div v-else class="colors-list">
        <div 
          v-for="(color, index) in currentColors" 
          :key="index"
          class="accessibility-color"
          :style="{ backgroundColor: color }"
        >
          <span class="color-hex">{{ color.toUpperCase() }}</span>
          <span class="contrast-ratio">{{ contrastRatios[index] }}</span>
        </div>
      </div>
    </div>
    
    <!-- Результаты проверки -->
    <div class="results">
      <h3>Результаты проверки WCAG:</h3>
      
      <div class="wcag-levels">
        <div class="level" :class="{ 'passed': hasAA }">
          <h4>Уровень AA (минимальный)</h4>
          <p>Контрастность ≥ 4.5:1 для обычного текста</p>
          <span class="status">{{ hasAA ? '✅ Соответствует' : '❌ Не соответствует' }}</span>
        </div>
        
        <div class="level" :class="{ 'passed': hasAAA }">
          <h4>Уровень AAA (повышенный)</h4>
          <p>Контрастность ≥ 7:1 для обычного текста</p>
          <span class="status">{{ hasAAA ? '✅ Соответствует' : '❌ Не соответствует' }}</span>
        </div>
      </div>
      
      <!-- Рекомендации -->
      <div class="recommendations">
        <h4>Рекомендации:</h4>
        <ul>
          <li v-if="!hasAA">Некоторые цвета имеют недостаточный контраст</li>
          <li>Используйте темный текст на светлом фоне</li>
          <li>Проверяйте пары цветов перед использованием</li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'

export default {
  name: 'AccessibilityPage',
  setup() {
    const currentColors = ref([])
    
    // Загрузка текущей палитры
    const loadCurrentPalette = () => {
      const saved = localStorage.getItem('currentPalette')
      currentColors.value = saved ? JSON.parse(saved) : []
    }
    
    // Расчет контрастности (упрощенный)
    const calculateContrast = (hexColor) => {
      if (!hexColor || hexColor.length !== 7) return 1
      
      const r = parseInt(hexColor.slice(1, 3), 16) / 255
      const g = parseInt(hexColor.slice(3, 5), 16) / 255
      const b = parseInt(hexColor.slice(5, 7), 16) / 255
      
      // Расчет относительной яркости
      const rs = r <= 0.03928 ? r / 12.92 : Math.pow((r + 0.055) / 1.055, 2.4)
      const gs = g <= 0.03928 ? g / 12.92 : Math.pow((g + 0.055) / 1.055, 2.4)
      const bs = b <= 0.03928 ? b / 12.92 : Math.pow((b + 0.055) / 1.055, 2.4)
      
      const L = 0.2126 * rs + 0.7152 * gs + 0.0722 * bs
      
      // Контраст с белым
      const contrastWhite = (1 + 0.05) / (L + 0.05)
      // Контраст с черным
      const contrastBlack = (L + 0.05) / (0.05)
      
      return Math.round(Math.max(contrastWhite, contrastBlack) * 10) / 10
    }
    
    // Вычисляемые свойства
    const contrastRatios = computed(() => {
      return currentColors.value.map(color => {
        const ratio = calculateContrast(color)
        return `${ratio}:1`
      })
    })
    
    const hasAA = computed(() => {
      return contrastRatios.value.some(ratio => {
        const value = parseFloat(ratio)
        return value >= 4.5
      })
    })
    
    const hasAAA = computed(() => {
      return contrastRatios.value.some(ratio => {
        const value = parseFloat(ratio)
        return value >= 7
      })
    })
    
    onMounted(loadCurrentPalette)
    
    return {
      currentColors,
      contrastRatios,
      hasAA,
      hasAAA
    }
  }
}
</script>

<style scoped>
.accessibility-page {
  max-width: 800px;
  margin: 0 auto;
}

h2 {
  text-align: center;
  margin-bottom: 0.5rem;
  color: #2c3e50;
}

p {
  text-align: center;
  color: #6c757d;
  margin-bottom: 2rem;
}

/* Текущая палитра */
.current-palette {
  background: white;
  border-radius: 10px;
  padding: 2rem;
  margin-bottom: 2rem;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.current-palette h3 {
  margin-top: 0;
  color: #495057;
}

.no-colors {
  text-align: center;
  padding: 2rem;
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

.colors-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.accessibility-color {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  border-radius: 6px;
  color: white;
  font-weight: 600;
}

.color-hex {
  font-family: 'Monaco', 'Menlo', monospace;
}

.contrast-ratio {
  background: rgba(0,0,0,0.3);
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.9rem;
}

/* Результаты */
.results {
  background: white;
  border-radius: 10px;
  padding: 2rem;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.wcag-levels {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
  margin: 1.5rem 0;
}

.level {
  padding: 1.5rem;
  border: 2px solid #dee2e6;
  border-radius: 8px;
}

.level.passed {
  border-color: #28a745;
  background: #d4edda;
}

.level h4 {
  margin: 0 0 0.5rem 0;
  color: #2c3e50;
}

.level p {
  text-align: left;
  margin: 0 0 1rem 0;
  color: #6c757d;
  font-size: 0.9rem;
}

.status {
  font-weight: 600;
}

.level.passed .status {
  color: #28a745;
}

/* Рекомендации */
.recommendations {
  margin-top: 2rem;
  padding-top: 1.5rem;
  border-top: 2px solid #e9ecef;
}

.recommendations h4 {
  margin: 0 0 1rem 0;
  color: #2c3e50;
}

.recommendations ul {
  margin: 0;
  padding-left: 1.5rem;
  color: #495057;
}

.recommendations li {
  margin-bottom: 0.5rem;
}
</style>