import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUser } from '../context/UserContext'
import catImg from '../assets/cat.jpeg'
import happyCat from '../assets/happy.jpeg'
import sadCat from '../assets/sad.jpeg'
import { playCorrect, playWrong, playComplete, playClick, speakGerman, toggleSound } from '../utils/audio'
import './Lesson.css'

// Диалог — разговор с выбором реплик
const dialogue = {
  title: 'Im Café',
  characters: [
    { name: 'Kellner', avatar: '👨‍🍳' },
    { name: 'Du', avatar: '🐱' }
  ],
  steps: [
    {
      speaker: 0,
      text: 'Guten Tag! Was möchten Sie bestellen?',
      audio: 'Guten Tag! Was möchten Sie bestellen?'
    },
    {
      speaker: 1,
      options: [
        'Ich hätte gern einen Kaffee, bitte.',
        'Ich bin müde.',
        'Das Wetter ist schön.',
        'Ich komme aus Deutschland.'
      ],
      correct: 0,
      explanation: '"Ich hätte gern..." — вежливая форма заказа'
    },
    {
      speaker: 0,
      text: 'Möchten Sie auch etwas essen?',
      audio: 'Möchten Sie auch etwas essen?'
    },
    {
      speaker: 1,
      options: [
        'Ja, ein Brötchen bitte.',
        'Nein, ich bin voll.',
        'Ich habe Hunger.',
        'Das ist lecker.'
      ],
      correct: 0,
      explanation: '"ein Brötchen" — булочка, популярный заказ в кафе'
    },
    {
      speaker: 0,
      text: 'Sonst noch etwas?',
      audio: 'Sonst noch etwas?'
    },
    {
      speaker: 1,
      options: [
        'Nein, das ist alles. Die Rechnung bitte!',
        'Ja, ich möchte noch mehr.',
        'Ich gehe jetzt.',
        'Das ist zu teuer.'
      ],
      correct: 0,
      explanation: '"Die Rechnung, bitte!" — Счёт, пожалуйста!'
    },
    {
      speaker: 0,
      text: 'Das macht zusammen 8 Euro.',
      audio: 'Das macht zusammen 8 Euro.'
    },
    {
      speaker: 1,
      options: [
        'Hier bitte. Danke schön!',
        'Das ist billig.',
        'Ich habe kein Geld.',
        'Auf Wiedersehen!'
      ],
      correct: 0,
      explanation: '"Hier bitte" — Вот, пожалуйста (при оплате)'
    },
    {
      speaker: 0,
      text: 'Danke! Einen schönen Tag noch!',
      audio: 'Danke! Einen schönen Tag noch!'
    },
    {
      speaker: 1,
      options: [
        'Danke, gleichfalls!',
        'Tschüss!',
        'Gute Nacht!',
        'Bis morgen!'
      ],
      correct: 0,
      explanation: '"gleichfalls" — взаимно, likewise'
    }
  ]
}

export default function Lesson8() {
  const [currentStep, setCurrentStep] = useState(0)
  const [selectedOption, setSelectedOption] = useState(null)
  const [showResult, setShowResult] = useState(false)
  const [isCorrect, setIsCorrect] = useState(false)
  const [xpEarned, setXpEarned] = useState(0)
  const [lessonComplete, setLessonComplete] = useState(false)
  const [shake, setShake] = useState(false)
  const [soundOn, setSoundOn] = useState(true)
  const [dialogueStarted, setDialogueStarted] = useState(false)
  const { user, updateUser } = useUser()
  const navigate = useNavigate()

  const step = dialogue.steps[currentStep]
  const isUserTurn = step.speaker === 1
  const progress = (currentStep / dialogue.steps.length) * 100

  useEffect(() => {
    if (dialogueStarted && step.audio) {
      const timer = setTimeout(() => speakGerman(step.audio), 400)
      return () => clearTimeout(timer)
    }
  }, [currentStep, dialogueStarted])

  const handleOptionSelect = (index) => {
    if (showResult) return
    playClick()
    setSelectedOption(index)
  }

  const handleCheck = () => {
    if (selectedOption === null) return
    const correct = selectedOption === step.correct
    setIsCorrect(correct)
    setShowResult(true)
    if (correct) {
      playCorrect()
      setXpEarned(prev => prev + 10)
    } else {
      playWrong()
      setShake(true)
      setTimeout(() => setShake(false), 500)
    }
  }

  const handleNext = () => {
    if (currentStep + 1 < dialogue.steps.length) {
      setCurrentStep(prev => prev + 1)
      setSelectedOption(null)
      setShowResult(false)
      setIsCorrect(false)
    } else {
      playComplete()
      updateUser({
        stats: { ...user.stats, xp: user.stats.xp + xpEarned, lessonsCompleted: user.stats.lessonsCompleted + 1, wordsLearned: user.stats.wordsLearned + 10 }
      })
      setLessonComplete(true)
    }
  }

  const getCatImage = () => {
    if (!dialogueStarted) return catImg
    if (!isUserTurn) return catImg
    if (!showResult) return catImg
    return isCorrect ? happyCat : sadCat
  }

  const getCatMessage = () => {
    if (!dialogueStarted) return 'Готов к диалогу? 💬'
    if (!isUserTurn) return 'Слушаю... 👂'
    if (!showResult) return 'Выбирай ответ! 💭'
    if (isCorrect) return ['Отлично! 🎉', 'Правильно! ⭐', 'Супер! 🔥'][Math.floor(Math.random() * 3)]
    return ['Не беда! 📚', 'Запомни! 💡', 'Всё получится! 🐱'][Math.floor(Math.random() * 3)]
  }

  if (lessonComplete) {
    return (
      <div className="lesson-complete">
        <div className="complete-box">
          <img src={happyCat} alt="happy" className="complete-cat" />
          <h1>Диалог завершён! 💬</h1>
          <div className="complete-stats">
            <div className="stat">
              <span className="stat-icon">⭐</span>
              <div><div className="stat-value">+{xpEarned}</div><div className="stat-label">XP получено</div></div>
            </div>
            <div className="stat">
              <span className="stat-icon">💬</span>
              <div><div className="stat-value">{dialogue.steps.filter(s => s.speaker === 1).length}</div><div className="stat-label">Реплик</div></div>
            </div>
          </div>
          <button className="continue-btn" onClick={() => navigate('/home')}>Продолжить</button>
        </div>
      </div>
    )
  }

  if (!dialogueStarted) {
    return (
      <div className="lesson-container">
        <div className="story-intro">
          <img src={catImg} alt="cat" className="story-cat" />
          <h1>💬 Диалог</h1>
          <h2>{dialogue.title}</h2>
          <p className="story-desc">В кафе</p>
          <p className="story-instruction">Выбирай правильные реплики в разговоре</p>
          <button className="start-story-btn" onClick={() => setDialogueStarted(true)}>Начать диалог</button>
        </div>
      </div>
    )
  }

  return (
    <div className="lesson-container">
      <header className="lesson-header">
        <button className="close-btn" onClick={() => { if (window.confirm('Выйти из урока?')) navigate('/home') }}>✕</button>
        <div className="progress-bar"><div className="progress-fill" style={{ width: `${progress}%` }}></div></div>
        <button className="sound-toggle" onClick={() => { setSoundOn(!soundOn); toggleSound(!soundOn) }}>{soundOn ? '🔊' : '🔇'}</button>
      </header>

      <div className="lesson-content">
        <div className="cat-section">
          <img src={getCatImage()} alt="cat" className={`lesson-cat ${isCorrect ? 'happy' : ''}`} />
          <div className="cat-bubble"><p>{getCatMessage()}</p></div>
        </div>

        <div className="dialogue-title">{dialogue.title}</div>

        <div className={`question-body ${shake ? 'shake' : ''}`}>
          <div className="dialogue-bubble-wrapper">
            <div className={`dialogue-bubble ${step.speaker === 0 ? 'other' : 'user'}`}>
              <div className="dialogue-avatar">{dialogue.characters[step.speaker].avatar}</div>
              <div className="dialogue-text">
                {isUserTurn ? (
                  <>
                    <p className="dialogue-prompt">Что ответишь?</p>
                    {selectedOption !== null && (
                      <p className="dialogue-selected">{step.options[selectedOption]}</p>
                    )}
                  </>
                ) : (
                  <>
                    <p>{step.text}</p>
                    <button className="mini-speaker" onClick={() => speakGerman(step.audio)}>🔊</button>
                  </>
                )}
              </div>
            </div>
          </div>

          {isUserTurn && !showResult && (
            <div className="options-grid">
              {step.options.map((opt, i) => (
                <button
                  key={i}
                  className={`option-btn ${selectedOption === i ? 'selected' : ''}`}
                  onClick={() => handleOptionSelect(i)}
                >
                  {opt}
                </button>
              ))}
            </div>
          )}
        </div>

        {showResult && (
          <div className={`result-panel ${isCorrect ? 'correct' : 'wrong'}`}>
            <div className="result-content">
              <h3>{isCorrect ? '✅ Правильно!' : '❌ Неправильно'}</h3>
              <p className="explanation">{step.explanation}</p>
            </div>
          </div>
        )}
      </div>

      <div className="lesson-footer">
        {!showResult ? (
          isUserTurn ? (
            <button className="check-btn" onClick={handleCheck} disabled={selectedOption === null}>Проверить</button>
          ) : (
            <button className="check-btn" onClick={handleNext}>Далее →</button>
          )
        ) : (
          <button className={`continue-btn-footer ${isCorrect ? 'correct' : 'wrong'}`} onClick={handleNext}>
            {currentStep + 1 < dialogue.steps.length ? 'Продолжить' : 'Завершить'}
          </button>
        )}
      </div>
    </div>
  )
}