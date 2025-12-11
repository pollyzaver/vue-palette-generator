<template>
  <div class="export-page">
    <h2>Экспорт палитр</h2>
    
    <!-- Выбор формата -->
    <div class="format-selector">
      <h3>Выберите формат экспорта:</h3>
      <div class="formats">
        <button 
          v-for="format in exportFormats" 
          :key="format.id"
          @click="selectedFormat = format.id"
          :class="{ active: selectedFormat === format.id }"
          class="format-btn"
        >
          {{ format.name }}
        </button>
      </div>
    </div>
    
    <!-- Текущая палитра -->
    <div class="current-palette">
      <h3>Текущая палитра для экспорта:</h3>
      <div v-if="currentColors.length === 0" class="no-colors">
        <p>Сначала создайте палитру в генераторе</p>
        <router-link to="/generator" class="btn">Создать палитру</router-link>
      </div>
      
      <div v-else class="export-colors">
        <div 
          v-for="(color, index) in currentColors" 
          :key="index"
          class="export-color"
          :style="{ backgroundColor: color }"
        >
          <span class="color-name">color-{{ index + 1 }}</span>
          <span class="color-value">{{ color.toUpperCase() }}</span>
        </div>
      </div>
    </div>
    
    <!-- Результат экспорта -->
    <div class="export-result">
      <h3>Код для копирования:</h3>
      <pre class="code-block">{{ exportedCode }}</pre>
      
      <div class="export-actions">
        <button @click="copyToClipboard" class="copy-btn">📋 Скопировать код</button>
        <button @click="downloadFile" class="download-btn">💾 Скачать файл</button>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'

export default {
  name: 'ExportPage',
  setup() {
    const currentColors = ref([])
    const selectedFormat = ref('css')
    
    const exportFormats = [
      { id: 'css', name: 'CSS Variables', extension: '.css' },
      { id: 'scss', name: 'SCSS Variables', extension: '.scss' },
      { id: 'tailwind', name: 'Tailwind Config', extension: '.js' },
      { id: 'json', name: 'JSON', extension: '.json' }
    ]
    
    // Загрузка текущей палитры
    const loadCurrentPalette = () => {
      const saved = localStorage.getItem('currentPalette')
      currentColors.value = saved ? JSON.parse(saved) : []
    }
    
    // Генерация кода для экспорта
    const exportedCode = computed(() => {
      if (currentColors.value.length === 0) {
        return '// Сначала создайте палитру в генераторе'
      }
      
      switch(selectedFormat.value) {
        case 'css':
          return generateCSSVariables()
        case 'scss':
          return generateSCSSVariables()
        case 'tailwind':
          return generateTailwindConfig()
        case 'json':
          return generateJSON()
        default:
          return ''
      }
    })
    
    const generateCSSVariables = () => {
      let code = ':root {\n'
      currentColors.value.forEach((color, index) => {
        code += `  --color-${index + 1}: ${color};\n`
      })
      code += '}'
      return code
    }
    
    const generateSCSSVariables = () => {
      let code = ''
      currentColors.value.forEach((color, index) => {
        code += `$color-${index + 1}: ${color};\n`
      })
      return code
    }
    
    const generateTailwindConfig = () => {
      let code = 'module.exports = {\n  theme: {\n    extend: {\n      colors: {\n'
      currentColors.value.forEach((color, index) => {
        code += `        'color-${index + 1}': '${color}',\n`
      })
      code += '      }\n    }\n  }\n}'
      return code
    }
    
    const generateJSON = () => {
      const palette = {
        name: 'Экспортированная палитра',
        colors: currentColors.value,
        exportedAt: new Date().toISOString()
      }
      return JSON.stringify(palette, null, 2)
    }
    
    // Копирование в буфер обмена
    const copyToClipboard = async () => {
      try {
        await navigator.clipboard.writeText(exportedCode.value)
        alert('Код скопирован в буфер обмена!')
      } catch (err) {
        console.error('Ошибка копирования:', err)
      }
    }
    
    // Скачивание файла
    const downloadFile = () => {
      const format = exportFormats.find(f => f.id === selectedFormat.value)
      const blob = new Blob([exportedCode.value], { type: 'text/plain' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `palette${format.extension}`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    }
    
    onMounted(loadCurrentPalette)
    
    return {
      currentColors,
      selectedFormat,
      exportFormats,
      exportedCode,
      copyToClipboard,
      downloadFile
    }
  }
}
</script>

<style scoped>
.export-page {
  max-width: 800px;
  margin: 0 auto;
}

h2 {
  text-align: center;
  margin-bottom: 2rem;
  color: #2c3e50;
}

/* Выбор формата */
.format-selector {
  background: white;
  border-radius: 10px;
  padding: 2rem;
  margin-bottom: 2rem;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.format-selector h3 {
  margin-top: 0;
  margin-bottom: 1rem;
  color: #495057;
}

.formats {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.format-btn {
  padding: 0.75rem 1.5rem;
  border: 2px solid #dee2e6;
  background: white;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s;
}

.format-btn:hover {
  border-color: #667eea;
}

.format-btn.active {
  background: #667eea;
  border-color: #667eea;
  color: white;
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
  margin-bottom: 1rem;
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

.export-colors {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.export-color {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  border-radius: 6px;
  color: white;
  font-weight: 600;
}

.color-name {
  font-family: 'Monaco', 'Menlo', monospace;
  font-size: 0.9rem;
}

.color-value {
  font-family: 'Monaco', 'Menlo', monospace;
  background: rgba(0,0,0,0.3);
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
}

/* Результат экспорта */
.export-result {
  background: white;
  border-radius: 10px;
  padding: 2rem;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.export-result h3 {
  margin-top: 0;
  margin-bottom: 1rem;
  color: #495057;
}

.code-block {
  background: #f8f9fa;
  padding: 1.5rem;
  border-radius: 6px;
  font-family: 'Monaco', 'Menlo', monospace;
  font-size: 0.9rem;
  overflow-x: auto;
  margin-bottom: 1.5rem;
  border: 2px solid #e9ecef;
}

.export-actions {
  display: flex;
  gap: 1rem;
}

.copy-btn, .download-btn {
  flex: 1;
  padding: 0.75rem;
  border: none;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.3s;
}

.copy-btn {
  background: #28a745;
  color: white;
}

.download-btn {
  background: #17a2b8;
  color: white;
}

.copy-btn:hover, .download-btn:hover {
  opacity: 0.9;
}
</style>