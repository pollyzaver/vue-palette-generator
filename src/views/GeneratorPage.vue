<template>
  <div class="generator-page">
    <h2>Генератор палитр</h2>
    
    <!-- Контролы генерации -->
    <div class="controls">
      
      <!-- Тип палитры (Практика 28) -->
      <div class="control-group">
        <label>Тип палитры:</label>
        <select v-model="paletteType" class="select">
          <option value="random">Случайная</option>
          <option value="monochromatic">Монохромная</option>
          <option value="triadic">Триада</option>
          <option value="complementary">Комплементарная</option>
        </select>
      </div>
      
      <!-- Настроение (Практика 28) -->
      <div class="control-group">
        <label>Настроение:</label>
        <select v-model="mood" class="select">
          <option value="calm">Спокойное</option>
          <option value="energetic">Энергичное</option>
          <option value="professional">Профессиональное</option>
        </select>
      </div>
      
      <!-- Количество цветов (Практика 27) -->
      <div class="control-group">
        <label>Количество:</label>
        <select v-model="colorCount" class="select">
          <option value="3">3 цвета</option>
          <option value="5">5 цветов</option>
          <option value="7">7 цветов</option>
        </select>
      </div>
      
      <!-- Кнопки -->
      <button @click="generatePalette" class="btn generate">Сгенерировать</button>
      <button @click="saveCurrentPalette" class="btn save">Сохранить</button>
    </div>
    
    <!-- Поиск (с кастомным v-model компонентом - Практика 28) -->
    <SearchInput 
      v-model="paletteName"
      label="Название палитры:"
      placeholder="Введите название..."
      @search="saveCurrentPalette"
    />
    
    <!-- Отображение палитры -->
    <div class="palette-display">
      <div v-if="currentPalette.colors.length === 0" class="empty">
        <p>Нажмите "Сгенерировать" для создания палитры</p>
      </div>
      
      <div v-else class="colors-grid">
        <ColorCard
          v-for="(color, index) in currentPalette.colors"
          :key="index"
          v-model="currentPalette.colors[index]"
          :format="format"
          :index="index"
          @copy="handleCopy"
        />
      </div>
    </div>
    
    <!-- Форматы отображения (Практика 27) -->
    <div class="format-selector">
      <button 
        v-for="f in ['hex', 'rgb']" 
        :key="f"
        @click="format = f"
        :class="{ active: format === f }"
        class="format-btn"
      >
        {{ f.toUpperCase() }}
      </button>
    </div>
    
    <!-- Предпросмотр (Практика 27) -->
    <div class="preview-section">
      <h3>Предпросмотр палитры</h3>
      
      <div class="preview" :class="{ 'dark': isDark }">
        <div class="preview-header" :style="{ backgroundColor: currentPalette.colors[0] || '#667eea' }">
          <h4 :style="{ color: getContrastColor(currentPalette.colors[0] || '#667eea') }">
            Заголовок
          </h4>
        </div>
        
        <div class="preview-body">
          <button 
            class="preview-btn"
            :style="{ 
              backgroundColor: currentPalette.colors[1] || '#764ba2',
              color: getContrastColor(currentPalette.colors[1] || '#764ba2')
            }"
          >
            Кнопка
          </button>
          
          <div 
            class="preview-card"
            :style="{ backgroundColor: currentPalette.colors[2] || '#f093fb' }"
          >
            <p :style="{ color: getContrastColor(currentPalette.colors[2] || '#f093fb') }">
              Текст на карточке
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, reactive, onMounted, inject } from 'vue'
import ColorCard from '../components/ColorCard.vue'
import SearchInput from '../components/SearchInput.vue'

export default {
  name: 'GeneratorPage',
  components: {
    ColorCard,
    SearchInput
  },
  setup() {
    const showNotification = inject('showNotification')
    
    // Состояние (Практика 27 + 28)
    const baseColor = ref('#4f61b6ff')
    const paletteType = ref('random')
    const mood = ref('calm')
    const colorCount = ref(5)
    const format = ref('hex')
    const isDark = ref(false)
    const paletteName = ref('')
    
    // Текущая палитра
    const currentPalette = reactive({
      id: null,
      name: '',
      colors: [],
      type: 'random',
      mood: 'calm',
      createdAt: null
    })
    
    // Методы
    
    // Генерация случайного цвета
    const generateRandomColor = () => {
      return '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0')
    }
    
    // Генерация цвета с учетом настроения
    const generateColorWithMood = (hue, saturation = 70, lightness = 50) => {
      let newHue = hue
      let newSaturation = saturation
      let newLightness = lightness
      
      switch(mood.value) {
        case 'calm':
          // Спокойные тона: приглушенные, менее насыщенные
          newSaturation = Math.max(30, saturation - 20)
          newLightness = Math.min(70, lightness + 10)
          break
        
        case 'energetic':
          // Энергичные: яркие, насыщенные
          newSaturation = Math.min(100, saturation + 20)
          newLightness = Math.max(40, lightness - 10)
          break
        
        case 'professional':
          // Профессиональные: приглушенные, нейтральные
          newSaturation = Math.max(20, saturation - 30)
          newLightness = Math.min(60, lightness + 5)
          break
      }
      
      return hslToHex(newHue, newSaturation, newLightness)
    }
    
    // Преобразование HSL в HEX
    const hslToHex = (h, s, l) => {
      h /= 360
      s /= 100
      l /= 100
      
      let r, g, b
      
      if (s === 0) {
        r = g = b = l
      } else {
        const hue2rgb = (p, q, t) => {
          if (t < 0) t += 1
          if (t > 1) t -= 1
          if (t < 1/6) return p + (q - p) * 6 * t
          if (t < 1/2) return q
          if (t < 2/3) return p + (q - p) * (2/3 - t) * 6
          return p
        }
        
        const q = l < 0.5 ? l * (1 + s) : l + s - l * s
        const p = 2 * l - q
        
        r = hue2rgb(p, q, h + 1/3)
        g = hue2rgb(p, q, h)
        b = hue2rgb(p, q, h - 1/3)
      }
      
      const toHex = (x) => {
        const hex = Math.round(x * 255).toString(16)
        return hex.length === 1 ? '0' + hex : hex
      }
      
      return `#${toHex(r)}${toHex(g)}${toHex(b)}`
    }
    
    // Генерация гармоничной палитры на основе базового цвета (Практика 28)
    const generateHarmoniousPalette = () => {
      // Конвертируем базовый цвет в HSL
      const hex = baseColor.value.startsWith('#') ? baseColor.value.slice(1) : baseColor.value
      const r = parseInt(hex.slice(0, 2), 16) / 255
      const g = parseInt(hex.slice(2, 4), 16) / 255
      const b = parseInt(hex.slice(4, 6), 16) / 255
      
      const max = Math.max(r, g, b)
      const min = Math.min(r, g, b)
      let h, s, l = (max + min) / 2
      
      if (max === min) {
        h = s = 0 // achromatic
      } else {
        const d = max - min
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
        
        switch(max) {
          case r: h = (g - b) / d + (g < b ? 6 : 0); break
          case g: h = (b - r) / d + 2; break
          case b: h = (r - g) / d + 4; break
        }
        h /= 6
      }
      
      const baseHue = Math.round(h * 360)
      const baseSaturation = Math.round(s * 100)
      const baseLightness = Math.round(l * 100)
      
      const colors = []
      
      switch(paletteType.value) {
        case 'monochromatic':
          // Монохромная - разные оттенки одного цвета
          for (let i = 0; i < colorCount.value; i++) {
            const lightnessShift = (i - Math.floor(colorCount.value / 2)) * 10
            colors.push(generateColorWithMood(
              baseHue,
              baseSaturation,
              Math.min(90, Math.max(10, baseLightness + lightnessShift))
            ))
          }
          break
        
        case 'triadic':
          // Триада - три равноудаленных цвета
          for (let i = 0; i < colorCount.value; i++) {
            const hueShift = (i * 120) % 360
            colors.push(generateColorWithMood(
              (baseHue + hueShift) % 360,
              baseSaturation,
              baseLightness
            ))
          }
          break
        
        case 'complementary':
          // Комплементарная - противоположные цвета
          for (let i = 0; i < colorCount.value; i++) {
            if (i === 0) {
              colors.push(generateColorWithMood(baseHue, baseSaturation, baseLightness))
            } else if (i === 1) {
              colors.push(generateColorWithMood((baseHue + 180) % 360, baseSaturation, baseLightness))
            } else {
              // Дополнительные промежуточные цвета
              const hueShift = Math.floor(360 / (colorCount.value - 1)) * (i - 1)
              colors.push(generateColorWithMood(
                (baseHue + hueShift) % 360,
                baseSaturation,
                baseLightness
              ))
            }
          }
          break
        
        default: // random
          // Случайная палитра
          for (let i = 0; i < colorCount.value; i++) {
            const randomHue = Math.floor(Math.random() * 360)
            colors.push(generateColorWithMood(randomHue, 70, 50))
          }
      }
      
      return colors
    }
    
    // Основная функция генерации
    const generatePalette = () => {
      // Генерируем случайный базовый цвет
      baseColor.value = generateRandomColor()
      
      const colors = generateHarmoniousPalette()
      
      currentPalette.colors = colors
      currentPalette.type = paletteType.value
      currentPalette.mood = mood.value
      currentPalette.createdAt = new Date().toISOString()
      
      // Сохраняем текущую палитру
      localStorage.setItem('currentPalette', JSON.stringify(currentPalette.colors))
      
      showNotification('Палитра сгенерирована!', 'success')
    }
    
    // Сохранение палитры в библиотеку (Практика 27)
    const saveCurrentPalette = () => {
      if (currentPalette.colors.length === 0) {
        showNotification('Сначала создайте палитру!', 'error')
        return
      }
      
      const savedPalettes = JSON.parse(localStorage.getItem('palettes') || '[]')
      const paletteToSave = {
        id: Date.now(),
        name: paletteName.value || `Палитра ${new Date().toLocaleDateString('ru-RU')}`,
        colors: [...currentPalette.colors],
        type: currentPalette.type,
        mood: currentPalette.mood,
        createdAt: new Date().toISOString()
      }
      
      savedPalettes.push(paletteToSave)
      localStorage.setItem('palettes', JSON.stringify(savedPalettes))
      
      showNotification('Палитра сохранена в библиотеку!', 'success')
      paletteName.value = ''
    }
    
    // Копирование цвета
    const handleCopy = (color) => {
      showNotification(`Скопировано: ${color}`, 'info')
    }
    
    // Получение контрастного цвета текста
    const getContrastColor = (hex) => {
      if (!hex || hex.length !== 7) return '#000'
      const r = parseInt(hex.slice(1, 3), 16)
      const g = parseInt(hex.slice(3, 5), 16)
      const b = parseInt(hex.slice(5, 7), 16)
      const brightness = (r * 299 + g * 587 + b * 114) / 1000
      return brightness > 128 ? '#000' : '#fff'
    }
    
    // Загрузка из localStorage при старте (Практика 27)
    onMounted(() => {
      const saved = localStorage.getItem('currentPalette')
      if (saved) {
        currentPalette.colors = JSON.parse(saved)
        colorCount.value = currentPalette.colors.length
      } else {
        generatePalette()
      }
    })
    
    return {
      // Состояние
      baseColor,
      paletteType,
      mood,
      colorCount,
      format,
      isDark,
      paletteName,
      currentPalette,
      
      // Методы
      generatePalette,
      saveCurrentPalette,
      handleCopy,
      getContrastColor
    }
  }
}
</script>

<style scoped>
.generator-page {
  max-width: 1200px;
  margin: 0 auto;
}

h2 {
  text-align: center;
  margin-bottom: 2rem;
  color: #2c3e50;
}

/* Контролы */
.controls {
  display: flex;
  flex-wrap: wrap;
  gap: 1.5rem;
  margin-bottom: 2rem;
  padding: 1.5rem;
  background: white;
  border-radius: 10px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.control-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  min-width: 150px;
}

.control-group label {
  font-weight: 600;
  color: #495057;
}

.color-input {
  width: 60px;
  height: 40px;
  border: none;
  cursor: pointer;
  padding: 0;
}

.select {
  padding: 0.5rem;
  border: 2px solid #dee2e6;
  border-radius: 6px;
  font-size: 1rem;
}

.btn {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  align-self: flex-end;
}

.generate {
  background: #667eea;
  color: white;
}

.save {
  background: #28a745;
  color: white;
}

.btn:hover {
  opacity: 0.9;
}

/* Отображение палитры */
.palette-display {
  margin: 2rem 0;
}

.empty {
  text-align: center;
  padding: 3rem;
  color: #6c757d;
  background: #f8f9fa;
  border-radius: 10px;
  border: 2px dashed #dee2e6;
}

.colors-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 1rem;
}

/* Форматы */
.format-selector {
  display: flex;
  gap: 1rem;
  margin: 1.5rem 0;
  justify-content: center;
}

.format-btn {
  padding: 0.5rem 1.5rem;
  border: 2px solid #dee2e6;
  background: white;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
}

.format-btn.active {
  background: #667eea;
  color: white;
  border-color: #667eea;
}

/* Предпросмотр */
.preview-section {
  margin-top: 3rem;
  padding-top: 2rem;
  border-top: 2px solid #e9ecef;
}

.preview-section h3 {
  margin-bottom: 1rem;
  color: #2c3e50;
}

.preview {
  border: 2px solid #dee2e6;
  border-radius: 8px;
  overflow: hidden;
  background: white;
}

.preview.dark {
  background: #1a1a1a;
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

.preview-body {
  padding: 2rem;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  align-items: center;
}

.preview-btn {
  padding: 1rem 2rem;
  border: none;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  min-width: 200px;
}

.preview-card {
  padding: 1.5rem;
  border-radius: 8px;
  max-width: 300px;
  width: 100%;
}

@media (max-width: 768px) {
  .controls {
    flex-direction: column;
  }
  
  .colors-grid {
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  }
}
</style>