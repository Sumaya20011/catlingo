let audioCtx = null
let soundEnabled = true

function getCtx() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)()
  }
  return audioCtx
}

// Включить/выключить звуки
export function toggleSound(enabled) {
  soundEnabled = enabled
}

export function isSoundEnabled() {
  return soundEnabled
}

// Играет одну ноту с плавным затуханием
function playNote(freq, startTime, duration, type = 'sine', volume = 0.2) {
  const ctx = getCtx()
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  
  osc.type = type
  osc.frequency.value = freq
  
  // Плавное нарастание и затухание
  gain.gain.setValueAtTime(0, startTime)
  gain.gain.linearRampToValueAtTime(volume, startTime + 0.02)
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration)
  
  osc.connect(gain)
  gain.connect(ctx.destination)
  
  osc.start(startTime)
  osc.stop(startTime + duration)
}

// ✅ Правильный ответ — приятный мажорный аккорд (C-E-G)
export function playCorrect() {
  if (!soundEnabled) return
  const ctx = getCtx()
  const now = ctx.currentTime
  
  // Мажорный аккорд C (C5-E5-G5) — звучит радостно
  playNote(523.25, now, 0.4, 'sine', 0.25)        // C5
  playNote(659.25, now, 0.4, 'sine', 0.25)        // E5
  playNote(783.99, now, 0.5, 'sine', 0.25)        // G5
  
  // Добавляем октаву выше для яркости
  playNote(1046.5, now + 0.1, 0.4, 'sine', 0.15)  // C6
}

// ❌ Неправильный ответ — мягкий минорный звук (не резкий)
export function playWrong() {
  if (!soundEnabled) return
  const ctx = getCtx()
  const now = ctx.currentTime
  
  // Минорный аккорд (A3-C4-E4) — мягкий, не пугающий
  playNote(220, now, 0.3, 'sine', 0.2)            // A3
  playNote(261.63, now, 0.3, 'sine', 0.2)         // C4
  playNote(329.63, now, 0.4, 'sine', 0.2)         // E4
}

// 🎉 Завершение урока — восходящая мелодия
export function playComplete() {
  if (!soundEnabled) return
  const ctx = getCtx()
  const now = ctx.currentTime
  
  // Восходящая арпеджио C мажор
  const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5]
  notes.forEach((freq, i) => {
    playNote(freq, now + i * 0.12, 0.5, 'sine', 0.2)
  })
  
  // Финальный аккорд
  setTimeout(() => {
    playNote(523.25, ctx.currentTime, 0.8, 'sine', 0.2)
    playNote(659.25, ctx.currentTime, 0.8, 'sine', 0.2)
    playNote(783.99, ctx.currentTime, 0.8, 'sine', 0.2)
    playNote(1046.5, ctx.currentTime, 1.0, 'sine', 0.25)
  }, 700)
}

// 🔘 Клик по кнопке — тихий мягкий тик
export function playClick() {
  if (!soundEnabled) return
  const ctx = getCtx()
  const now = ctx.currentTime
  
  playNote(800, now, 0.05, 'sine', 0.08)
}

// 🗣️ Озвучка немецкого текста — улучшенная версия
export function speakGerman(text) {
  if (!soundEnabled) return
  if (!('speechSynthesis' in window)) return
  
  window.speechSynthesis.cancel()
  
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'de-DE'
  utterance.rate = 0.85  // Чуть медленнее для изучения
  utterance.pitch = 1.0
  utterance.volume = 1.0
  
  // Пытаемся найти лучший немецкий голос
  const voices = window.speechSynthesis.getVoices()
  
  // Приоритет голосов (от лучшего к худшему)
  const preferredVoices = [
    'Google Deutsch',           // Google TTS (если есть)
    'Anna',                     // macOS немецкий
    'Petra',                    // macOS немецкий
    'Vicki',                    // iOS немецкий
    'Microsoft Hedda',          // Windows немецкий
    'Microsoft Katja',          // Windows немецкий
  ]
  
  let selectedVoice = null
  for (const preferred of preferredVoices) {
    selectedVoice = voices.find(v => v.name.includes(preferred))
    if (selectedVoice) break
  }
  
  // Если не нашли предпочтительный — любой немецкий
  if (!selectedVoice) {
    selectedVoice = voices.find(v => v.lang.startsWith('de'))
  }
  
  if (selectedVoice) {
    utterance.voice = selectedVoice
  }
  
  window.speechSynthesis.speak(utterance)
}

// Загружаем голоса (нужно для некоторых браузеров)
if ('speechSynthesis' in window) {
  window.speechSynthesis.onvoiceschanged = () => {
    window.speechSynthesis.getVoices()
  }
}