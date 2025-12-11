<template>
  <div 
    class="color-card" 
    :style="{ backgroundColor: modelValue }"
    @click="copyToClipboard"
    :class="{ 'locked': isLocked, 'copied': isCopied }"
  >
    <!-- Информация о цвете -->
    <div class="color-info">
      <span class="color-index">#{{ index + 1 }}</span>
      <span class="color-value">{{ displayValue }}</span>
    </div>
    
    <!-- Индикатор копирования (Практика 27) -->
    <div v-if="isCopied" class="copied-indicator">
      ✓ Скопировано!
    </div>
  </div>
</template>

<script>
import { ref, computed } from 'vue'

export default {
  name: 'ColorCard',
  props: {
    // v-model для двустороннего связывания (Практика 28)
    modelValue: {
      type: String,
      required: true,
      validator: (value) => {
        return /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(value)
      }
    },
    // Пропсы (Практика 28)
    format: {
      type: String,
      default: 'hex',
      validator: (value) => ['hex', 'rgb', 'hsl'].includes(value)
    },
    index: {
      type: Number,
      required: true
    },
    isLocked: {
      type: Boolean,
      default: false
    }
  },
  // Определяем эмитируемые события (Практика 28)
  emits: ['update:modelValue', 'copy', 'lock'],
  
  setup(props, { emit }) {
    const isCopied = ref(false)
    
    // Вычисляемое свойство для отображения (Практика 28)
    const displayValue = computed(() => {
      if (!props.modelValue) return '#000000'
      
      const hex = props.modelValue.length === 4 ? 
        `#${props.modelValue[1]}${props.modelValue[1]}${props.modelValue[2]}${props.modelValue[2]}${props.modelValue[3]}${props.modelValue[3]}` : 
        props.modelValue
        
      if (props.format === 'rgb') {
        const r = parseInt(hex.slice(1, 3), 16)
        const g = parseInt(hex.slice(3, 5), 16)
        const b = parseInt(hex.slice(5, 7), 16)
        return `rgb(${r}, ${g}, ${b})`
      }
      
      return hex.toUpperCase()
    })
    
    // Копирование в буфер (Практика 27)
    const copyToClipboard = async () => {
      try {
        await navigator.clipboard.writeText(displayValue.value)
        isCopied.value = true
        emit('copy', displayValue.value)
        
        setTimeout(() => {
          isCopied.value = false
        }, 1500)
      } catch (err) {
        console.error('Ошибка копирования:', err)
      }
    }
    
    // Переключение блокировки
    const toggleLock = () => {
      emit('lock', props.index)
    }
    
    return {
      isCopied,
      displayValue,
      copyToClipboard,
      toggleLock
    }
  }
}
</script>

<style scoped>
.color-card {
  position: relative;
  border-radius: 8px;
  padding: 1rem;
  height: 140px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  cursor: pointer;
  transition: all 0.3s ease;
  overflow: hidden;
  box-shadow: 0 4px 6px rgba(0,0,0,0.1);
  color: white;
}

.color-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 15px rgba(0,0,0,0.2);
}

.color-card.locked {
  border: 3px solid gold;
}

.color-card.copied {
  animation: pulse 0.5s ease;
}

@keyframes pulse {
  0% { transform: scale(1); }
  50% { transform: scale(1.05); }
  100% { transform: scale(1); }
}

/* Информация о цвете */
.color-info {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.color-index {
  font-size: 0.9rem;
  opacity: 0.9;
  font-weight: 600;
}

.color-value {
  font-family: 'Monaco', 'Menlo', monospace;
  font-size: 1rem;
  font-weight: 700;
  text-shadow: 1px 1px 2px rgba(0,0,0,0.3);
}

/* Кнопка блокировки */
.lock-btn {
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  background: rgba(255, 255, 255, 0.2);
  border: none;
  border-radius: 50%;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
  cursor: pointer;
  color: white;
  backdrop-filter: blur(4px);
  transition: all 0.3s;
}

.lock-btn:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: scale(1.1);
}

/* Индикатор копирования */
.copied-indicator {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: rgba(0, 0, 0, 0.8);
  color: white;
  padding: 0.75rem 1.5rem;
  border-radius: 6px;
  font-weight: 600;
  font-size: 0.9rem;
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translate(-50%, -40%);
  }
  to {
    opacity: 1;
    transform: translate(-50%, -50%);
  }
}
</style>