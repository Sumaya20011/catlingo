import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUser } from '../context/UserContext'
import catImg from '../assets/cat.jpeg'
import happyCat from '../assets/happy.jpeg'
import sadCat from '../assets/sad.jpeg'
import { playCorrect, playWrong, playComplete, playClick, speakGerman, toggleSound } from '../utils/audio'
import './Lesson.css'

// Подкаст — история с пропусками
const podcastStory = {
  title: 'Mein Tag in Berlin',
  audio: 'Guten Morgen! Ich stehe um sieben Uhr auf. Dann frühstücke ich und trinke Kaffee. Um acht Uhr fahre ich mit der U-Bahn zur Arbeit. Ich arbeite in einem Büro. Mittags esse ich in einem Restaurant. Am Abend gehe ich nach Hause und koche das Abendessen.',
  sentences: [
    {
      text: ['Guten', '___', '!'],
      options: ['Morgen', 'Abend', 'Nacht', 'Tag'],
      correct: 'Morgen',
      audio: 'Guten Morgen!'
    },
    {
      text: ['Ich', 'stehe', 'um', 'sieben', '___', 'auf.'],
      options: ['Uhr', 'Stunden', 'Zeit', 'Minute'],
      correct: 'Uhr',
      audio: 'Ich stehe um sieben Uhr auf.'
    },
    {
      text: ['Dann', '___', 'ich', 'und', 'trinke', 'Kaffee.'],
      options: ['frühstücke', 'schlafe', 'arbeite', 'koche'],
      correct: 'frühstücke',
      audio: 'Dann frühstücke ich und trinke Kaffee.'
    },
    {
      text: ['Um', 'acht', 'Uhr', 'fahre', 'ich', 'mit', 'der', '___', 'zur', 'Arbeit.'],
      options: ['U-Bahn', 'Auto', 'Fahrrad', 'Bus'],
      correct: 'U-Bahn',
      audio: 'Um acht Uhr fahre ich mit der U-Bahn zur Arbeit.'
    },
    {
      text: ['Ich', 'arbeite', 'in', 'einem', '___', '.'],
      options: ['Büro', 'Restaurant', 'Schule', 'Park'],
      correct: 'Büro',
      audio: 'Ich arbeite in einem Büro.'
    },
    {
      text: ['Mittags', 'esse', 'ich', 'in', 'einem', '___', '.'],
      options: ['Restaurant', 'Büro', 'Zug', 'Hotel'],
      correct: 'Restaurant',
      audio: 'Mittags esse ich in einem Restaurant.'
    },
    {
      text: ['Am', 'Abend', 'gehe', 'ich', 'nach', '___', '.'],
      options: ['Hause', 'Arbeit', 'Schule', 'Stadt'],
      correct: 'Hause',
      audio: 'Am Abend gehe ich nach Hause.'
    },
    {
      text: ['und', 'koche', 'das', '___', '.'],
      options: ['Abendessen', 'Frühstück', 'Mittagessen', 'Snack'],
      correct: 'Abendessen',
      audio: 'und koche das Abendessen.'
    }
  ]
}

export default function Lesson7() {
  const [currentSentence, setCurrentSentence] = useState(0)
  const [selectedWord, setSelectedWord] = useState(null)
  const [showResult, setShowResult] = useState(false)
  const [isCorrect, setIsCorrect] = useState(false)
  const [xpEarned, setXpEarned] = useState(0)
  const [lessonComplete, setLessonComplete] = useState(false)
  const [shake, setShake] = useState(false)
  const [soundOn, setSoundOn] = useState(true)
  const [storyStarted, setStoryStarted] = useState(false)
  const { user, updateUser } = useUser()
  const navigate = useNavigate()

  const sentence = podcastStory.sentences[currentSentence]
  const progress = (currentSentence / podcastStory.sentences.length) * 100

  useEffect(() => {
    if (storyStarted && sentence.audio) {
      const timer = setTimeout(() => speakGerman(sentence.audio), 500)
      return () => clearTimeout(timer)
    }
  }, [currentSentence, storyStarted])

  const handleWordSelect = (word) => {
    if (showResult) return
    playClick()
    setSelectedWord(word)
  }

  const handleCheck = () => {
    if (!selectedWord) return
    const correct = selectedWord === sentence.correct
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
    if (currentSentence + 1 < podcastStory.sentences.length) {
      setCurrentSentence(prev => prev + 1)
      setSelectedWord(null)
      setShowResult(false)
      setIsCorrect(false)
    } else {
      playComplete()
      updateUser({
        stats: { ...user.stats, xp: user.stats.xp + xpEarned, lessonsCompleted: user.stats.lessonsCompleted + 1, wordsLearned: user.stats.wordsLearned + 8 }
      })
      setLessonComplete(true)
    }
  }

  const getCatImage = () => {
    if (!storyStarted) return catImg
    if (!showResult) return catImg
    return isCorrect ? happyCat : sadCat
  }

  const getCatMessage = () => {
    if (!storyStarted) return 'Готов к истории? 📖'
    if (!showResult) return 'Слушай внимательно! 👂'
    if (isCorrect) return ['Отлично! 🎉', 'Правильно! ⭐', 'Супер! 🔥'][Math.floor(Math.random() * 3)]
    return ['Не беда! 📚', 'Запомни! 💡', 'Всё получится! 🐱'][Math.floor(Math.random() * 3)]
  }

  if (lessonComplete) {
    return (
      <div className="lesson-complete">
        <div className="complete-box">
          <img src={happyCat} alt="happy" className="complete-cat" />
          <h1>Подкаст завершён! 🎧</h1>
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
                <div className="stat-value">{podcastStory.sentences.length}</div>
                <div className="stat-label">Предложений</div>
              </div>
            </div>
          </div>
          <button className="continue-btn" onClick={() => navigate('/home')}>Продолжить</button>
        </div>
      </div>
    )
  }

  if (!storyStarted) {
    return (
      <div className="lesson-container">
        <div className="story-intro">
          <img src={catImg} alt="cat" className="story-cat" />
          <h1>🎧 Подкаст</h1>
          <h2>{podcastStory.title}</h2>
          <p className="story-desc">Мой день в Берлине</p>
          <p className="story-instruction">Слушай историю и выбирай правильные слова</p>
          <button className="start-story-btn" onClick={() => setStoryStarted(true)}>
            Начать историю
          </button>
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

        <div className="story-title">{podcastStory.title}</div>

        <div className={`question-body ${shake ? 'shake' : ''}`}>
          <div className="podcast-sentence">
            {sentence.text.map((part, i) => (
              <span key={i} className="podcast-part">
                {part === '___' ? (
                  <span className={`podcast-blank ${selectedWord ? 'filled' : ''}`}>
                    {selectedWord || '____'}
                  </span>
                ) : part}
              </span>
            ))}
          </div>

          <button className="replay-btn" onClick={() => speakGerman(sentence.audio)}>
            🔊 Прослушать снова
          </button>

          <div className="options-grid">
            {sentence.options.map((opt, i) => (
              <button
                key={i}
                className={`option-btn ${selectedWord === opt ? 'selected' : ''} ${showResult && opt === sentence.correct ? 'correct' : ''} ${showResult && selectedWord === opt && !isCorrect ? 'wrong' : ''}`}
                onClick={() => handleWordSelect(opt)}
                disabled={showResult}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        {showResult && (
          <div className={`result-panel ${isCorrect ? 'correct' : 'wrong'}`}>
            <div className="result-content">
              <h3>{isCorrect ? '✅ Правильно!' : '❌ Неправильно'}</h3>
              <p className="explanation">Правильный ответ: <strong>{sentence.correct}</strong></p>
            </div>
          </div>
        )}
      </div>

      <div className="lesson-footer">
        {!showResult ? (
          <button className="check-btn" onClick={handleCheck} disabled={!selectedWord}>Проверить</button>
        ) : (
          <button className={`continue-btn-footer ${isCorrect ? 'correct' : 'wrong'}`} onClick={handleNext}>
            {currentSentence + 1 < podcastStory.sentences.length ? 'Продолжить' : 'Завершить'}
          </button>
        )}
      </div>
    </div>
  )
}