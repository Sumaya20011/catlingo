import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUser } from '../context/UserContext'
import catImg from '../assets/cat.jpeg'
import happyCat from '../assets/happy.jpeg'
import sadCat from '../assets/sad.jpeg'
import { playCorrect, playWrong, playComplete, playClick, speakGerman, toggleSound } from '../utils/audio'
import './Lesson.css'

const lessonData = [
  {
    type: 'choice',
    prompt: 'Как переводится',
    word: 'Ich bin 25 Jahre alt',
    options: ['Мне 25 лет', 'Я родился в 25', 'У меня 25 друзей', 'Я работаю 25 часов'],
    correct: 0,
    explanation: '"Ich bin ... Jahre alt" = "Мне ... лет". Дословно: "Я есть ... годов старый"'
  },
  {
    type: 'fill',
    sentence: ['Ich', '___', 'aus Russland.'],
    bank: ['komme', 'gehe', 'bin', 'habe'],
    correct: 'komme',
    explanation: '"Ich komme aus..." = "Я из...". Глагол "kommen" — приходить, происходить'
  },
  {
    type: 'listen',
    audio: 'Ich wohne in Berlin',
    options: ['Я живу в Берлине', 'Я работаю в Берлине', 'Я учусь в Берлине', 'Я путешествую в Берлин'],
    correct: 0,
    explanation: '"Ich wohne in..." = "Я живу в...". Глагол "wohnen" — жить, проживать'
  },
  {
    type: 'order',
    words: ['Ich', 'spreche', 'Russisch', 'und', 'Deutsch'],
    bank: ['und', 'Ich', 'Deutsch', 'spreche', 'Russisch'],
    explanation: '"Ich spreche Russisch und Deutsch" = "Я говорю по-русски и по-немецки"'
  },
  {
    type: 'type',
    prompt: 'Переведи на русский',
    word: 'Ich bin Student',
    correct: 'я студент',
    explanation: '"Ich bin Student" = "Я студент". "Student" — студент университета (муж. род)'
  },
  {
    type: 'match',
    pairs: [
      { left: 'der Beruf', right: 'профессия' },
      { left: 'das Hobby', right: 'хобби' },
      { left: 'die Sprache', right: 'язык' },
      { left: 'das Alter', right: 'возраст' }
    ],
    explanation: 'Тема "О себе": Beruf — профессия, Hobby — хобби, Sprache — язык, Alter — возраст'
  },
  {
    type: 'fill',
    sentence: ['Mein', 'Hobby', 'ist', '___', '.'],
    bank: ['Lesen', 'der', 'ein', 'und'],
    correct: 'Lesen',
    explanation: '"Mein Hobby ist Lesen" = "Моё хобби — чтение". После "ist" идёт инфинитив с большой буквы'
  },
  {
    type: 'choice',
    prompt: 'Что означает',
    word: 'Ich habe einen Hund',
    options: ['У меня есть собака', 'Я люблю собак', 'Я вижу собаку', 'Я кормлю собаку'],
    correct: 0,
    explanation: '"Ich habe..." = "У меня есть...". "einen Hund" — винительный падеж (Akkusativ)'
  },
  {
    type: 'type',
    prompt: 'Напиши по-немецки',
    word: 'Я люблю музыку',
    correct: 'ich liebe musik',
    explanation: '"Я люблю музыку" = "Ich liebe Musik". "lieben" — любить (кого/что-то)'
  },
  {
    type: 'listen',
    audio: 'Ich lerne Deutsch seit einem Jahr',
    options: ['Я учу немецкий уже год', 'Я выучил немецкий за год', 'Я буду учить немецкий год', 'Я преподаю немецкий год'],
    correct: 0,
    explanation: '"seit einem Jahr" = "уже год" (длительность). "lernen" — учить, изучать'
  }
]

function normalize(str) {
  return str
    .trim()
    .toLowerCase()
    .replace(/ä/g, 'a')
    .replace(/ö/g, 'o')
    .replace(/ü/g, 'u')
    .replace(/ß/g, 'ss')
}

export default function Lesson3() {
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [selected, setSelected] = useState(null)
  const [fillWord, setFillWord] = useState(null)
  const [orderWords, setOrderWords] = useState([])
  const [typedText, setTypedText] = useState('')
  const [matched, setMatched] = useState([])
  const [leftSel, setLeftSel] = useState(null)
  const [showResult, setShowResult] = useState(false)
  const [isCorrect, setIsCorrect] = useState(false)
  const [xpEarned, setXpEarned] = useState(0)
  const [lessonComplete, setLessonComplete] = useState(false)
  const [shake, setShake] = useState(false)
  const [soundOn, setSoundOn] = useState(true)
  const { user, updateUser } = useUser()
  const navigate = useNavigate()

  const question = lessonData[currentQuestion]
  const progress = (currentQuestion / lessonData.length) * 100

  useEffect(() => {
    if (question.type === 'listen') {
      const timer = setTimeout(() => speakGerman(question.audio), 400)
      return () => clearTimeout(timer)
    }
  }, [currentQuestion])

  const isReady = () => {
    switch (question.type) {
      case 'choice':
      case 'listen':
        return selected !== null
      case 'fill':
        return fillWord !== null
      case 'order':
        return orderWords.length === question.words.length
      case 'type':
        return typedText.trim().length > 0
      case 'match':
        return matched.length === question.pairs.length
      default:
        return false
    }
  }

  const checkCorrectness = () => {
    switch (question.type) {
      case 'choice':
      case 'listen':
        return selected === question.correct
      case 'fill':
        return fillWord === question.correct
      case 'order':
        return orderWords.join(' ') === question.words.join(' ')
      case 'type':
        return normalize(typedText) === normalize(question.correct)
      case 'match':
        return true
      default:
        return false
    }
  }

  const handleCheck = () => {
    const correct = checkCorrectness()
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
    if (currentQuestion + 1 < lessonData.length) {
      setCurrentQuestion(prev => prev + 1)
      setSelected(null)
      setFillWord(null)
      setOrderWords([])
      setTypedText('')
      setMatched([])
      setLeftSel(null)
      setShowResult(false)
      setIsCorrect(false)
    } else {
      playComplete()
      const newStats = {
        ...user.stats,
        xp: user.stats.xp + xpEarned,
        lessonsCompleted: user.stats.lessonsCompleted + 1,
        wordsLearned: user.stats.wordsLearned + 10
      }
      updateUser({ stats: newStats })
      setLessonComplete(true)
    }
  }

  const handleChoice = (i) => {
    if (showResult) return
    playClick()
    setSelected(i)
  }

  const handleFillPick = (word) => {
    if (showResult) return
    playClick()
    setFillWord(word)
  }

  const handleOrderPick = (word, fromBank) => {
    if (showResult) return
    playClick()
    if (fromBank) {
      setOrderWords(prev => [...prev, word])
    } else {
      setOrderWords(prev => prev.filter((w, i) => i !== prev.indexOf(word)))
    }
  }

  const handleMatchLeft = (idx) => {
    if (showResult || matched.includes(idx)) return
    playClick()
    setLeftSel(idx)
  }

  const handleMatchRight = (rightIdx) => {
    if (showResult || leftSel === null) return
    const pair = question.pairs[leftSel]
    if (pair.right === rightIdx) {
      playCorrect()
      setMatched(prev => [...prev, leftSel])
      setLeftSel(null)
      if (matched.length + 1 === question.pairs.length) {
        setTimeout(() => {
          setIsCorrect(true)
          setShowResult(true)
          setXpEarned(prev => prev + 10)
        }, 400)
      }
    } else {
      playWrong()
      setShake(true)
      setTimeout(() => setShake(false), 500)
      setLeftSel(null)
    }
  }

  const getCatImage = () => {
    if (!showResult) return catImg
    return isCorrect ? happyCat : sadCat
  }

  const getCatMessage = () => {
    if (!showResult) {
      const m = ['Расскажи о себе! 🐱', 'Поехали! 💪', 'Ты справишься! 🚀', 'Вперёд! 😺']
      return m[Math.floor(Math.random() * m.length)]
    }
    if (isCorrect) {
      const m = ['Отлично! 🎉', 'Правильно! ⭐', 'Молодец! 🌟', 'Супер! 🔥']
      return m[Math.floor(Math.random() * m.length)]
    }
    const m = ['Не расстраивайся! 📚', 'Запомни на будущее! 💡', 'Всё получится! 🐱']
    return m[Math.floor(Math.random() * m.length)]
  }

  const renderBody = () => {
    switch (question.type) {
      case 'choice':
        return (
          <>
            <p className="question-text">{question.prompt}:</p>
            <div className="word-card-wrap">
              <div className="word-card">
                <span className="word-text">{question.word}</span>
                <button className="speaker-btn" onClick={() => speakGerman(question.word)}>🔊</button>
              </div>
            </div>
            <div className="options-grid">
              {question.options.map((opt, i) => (
                <button
                  key={i}
                  className={`option-btn ${selected === i ? 'selected' : ''} ${showResult && i === question.correct ? 'correct' : ''} ${showResult && selected === i && !isCorrect ? 'wrong' : ''}`}
                  onClick={() => handleChoice(i)}
                  disabled={showResult}
                >
                  {opt}
                </button>
              ))}
            </div>
          </>
        )

      case 'listen':
        return (
          <>
            <p className="question-text">Что ты слышишь? 👂</p>
            <button className="big-speaker" onClick={() => speakGerman(question.audio)}>
              🔊
            </button>
            <div className="options-grid">
              {question.options.map((opt, i) => (
                <button
                  key={i}
                  className={`option-btn ${selected === i ? 'selected' : ''} ${showResult && i === question.correct ? 'correct' : ''} ${showResult && selected === i && !isCorrect ? 'wrong' : ''}`}
                  onClick={() => handleChoice(i)}
                  disabled={showResult}
                >
                  {opt}
                </button>
              ))}
            </div>
          </>
        )

      case 'fill': {
        const remainingBank = question.bank.filter(w => w !== fillWord)
        return (
          <>
            <div className="fill-sentence">
              {question.sentence.map((part, i) => (
                <span key={i} className="fill-part">
                  {part === '___' ? (
                    <span className={`fill-blank ${fillWord ? 'filled' : ''}`} onClick={() => fillWord && handleFillPick(null)}>
                      {fillWord || '____'}
                    </span>
                  ) : part}
                </span>
              ))}
            </div>
            <div className="word-bank">
              {remainingBank.map((word, i) => (
                <button key={i} className="word-chip" onClick={() => handleFillPick(word)} disabled={showResult}>
                  {word}
                </button>
              ))}
            </div>
          </>
        )
      }

      case 'order': {
        const remainingBank = question.bank.filter(w => !orderWords.includes(w))
        return (
          <>
            <p className="question-text">Составь предложение:</p>
            <div className="order-answer">
              {orderWords.length === 0 ? (
                <p className="order-hint">Нажимай на слова</p>
              ) : (
                orderWords.map((word, i) => (
                  <button key={i} className="word-chip placed" onClick={() => handleOrderPick(word, false)} disabled={showResult}>
                    {word}
                  </button>
                ))
              )}
            </div>
            <div className="word-bank">
              {remainingBank.map((word, i) => (
                <button key={i} className="word-chip" onClick={() => handleOrderPick(word, true)} disabled={showResult}>
                  {word}
                </button>
              ))}
            </div>
          </>
        )
      }

      case 'type':
        return (
          <>
            <p className="question-text">{question.prompt}:</p>
            <div className="word-card-wrap">
              <div className="word-card">
                <span className="word-text">{question.word}</span>
                {/^[a-zäöüß]/i.test(question.word) && (
                  <button className="speaker-btn" onClick={() => speakGerman(question.word)}>🔊</button>
                )}
              </div>
            </div>
            <input
              type="text"
              className="type-input"
              placeholder="Введи перевод..."
              value={typedText}
              onChange={(e) => setTypedText(e.target.value)}
              disabled={showResult}
              onKeyDown={(e) => e.key === 'Enter' && isReady() && !showResult && handleCheck()}
            />
          </>
        )

      case 'match': {
        const shuffledRight = [...question.pairs].sort(() => Math.random() - 0.5)
        return (
          <>
            <p className="question-text">Соедини пары 🐾</p>
            <div className="match-columns">
              <div className="match-col">
                {question.pairs.map((p, i) => (
                  <button
                    key={i}
                    className={`match-item ${matched.includes(i) ? 'done' : ''} ${leftSel === i ? 'selected' : ''}`}
                    onClick={() => handleMatchLeft(i)}
                    disabled={matched.includes(i) || showResult}
                  >
                    {p.left}
                  </button>
                ))}
              </div>
              <div className="match-col">
                {shuffledRight.map((p, i) => (
                  <button
                    key={i}
                    className={`match-item ${question.pairs.some((orig, oi) => orig.right === p.right && matched.includes(oi)) ? 'done' : ''}`}
                    onClick={() => handleMatchRight(p.right)}
                    disabled={showResult}
                  >
                    {p.right}
                  </button>
                ))}
              </div>
            </div>
          </>
        )
      }

      default:
        return null
    }
  }

  if (lessonComplete) {
    return (
      <div className="lesson-complete">
        <div className="complete-box">
          <img src={happyCat} alt="happy" className="complete-cat" />
          <h1>Урок завершён! 🎉</h1>
          <div className="complete-stats">
            <div className="stat">
              <span className="stat-icon">⭐</span>
              <div>
                <div className="stat-value">+{xpEarned}</div>
                <div className="stat-label">XP получено</div>
              </div>
            </div>
            <div className="stat">
              <span className="stat-icon">📚</span>
              <div>
                <div className="stat-value">{lessonData.length}</div>
                <div className="stat-label">Заданий выполнено</div>
              </div>
            </div>
          </div>
          <button className="continue-btn" onClick={() => navigate('/home')}>
            Продолжить
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="lesson-container">
      <header className="lesson-header">
        <button className="close-btn" onClick={() => {
          if (window.confirm('Выйти из урока? Прогресс будет потерян.')) navigate('/home')
        }}>✕</button>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${progress}%` }}></div>
        </div>
        <button 
          className="sound-toggle" 
          onClick={() => {
            setSoundOn(!soundOn)
            toggleSound(!soundOn)
          }}
        >
          {soundOn ? '🔊' : '🔇'}
        </button>
      </header>

      <div className="lesson-content">
        <div className="cat-section">
          <img src={getCatImage()} alt="cat" className={`lesson-cat ${isCorrect ? 'happy' : ''}`} />
          <div className="cat-bubble">
            <p>{getCatMessage()}</p>
          </div>
        </div>

        <div className={`question-body ${shake ? 'shake' : ''}`}>
          {renderBody()}
        </div>

        {showResult && (
          <div className={`result-panel ${isCorrect ? 'correct' : 'wrong'}`}>
            <div className="result-content">
              <h3>{isCorrect ? '✅ Правильно!' : '❌ Неправильно'}</h3>
              <p className="explanation">{question.explanation}</p>
            </div>
          </div>
        )}
      </div>

      <div className="lesson-footer">
        {!showResult ? (
          question.type === 'match' ? (
            <button className="check-btn" disabled>Соедини все пары</button>
          ) : (
            <button className="check-btn" onClick={handleCheck} disabled={!isReady()}>
              Проверить
            </button>
          )
        ) : (
          <button
            className={`continue-btn-footer ${isCorrect ? 'correct' : 'wrong'}`}
            onClick={handleNext}
          >
            {currentQuestion + 1 < lessonData.length ? 'Продолжить' : 'Завершить урок'}
          </button>
        )}
      </div>
    </div>
  )
}