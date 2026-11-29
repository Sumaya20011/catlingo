import { useUser } from '../context/UserContext'
import { useNavigate } from 'react-router-dom'
import catImg from '../assets/cat.jpeg'
import happyCat from '../assets/happy.jpeg'
import './Home.css'

const baseSections = [
  {
    id: 1,
    title: 'Раздел 1',
    subtitle: 'Основы немецкого',
    lessons: [
      { id: 1, title: 'Приветствия', icon: '👋', description: 'Hallo, Wie geht\'s?', route: '/lesson' },
      { id: 2, title: 'Еда и напитки', icon: '🍽️', description: 'Ich hätte gern...', route: '/lesson2' },
      { id: 3, title: 'Числа', icon: '🔢', description: 'eins, zwei, drei...', route: '/lesson3' }
    ]
  },
  {
    id: 2,
    title: 'Раздел 2',
    subtitle: 'В городе',
    lessons: [
      { id: 4, title: 'Транспорт', icon: '🚂', description: 'der Zug, das Auto', route: '/lesson4' },
      { id: 5, title: 'Город', icon: '🏙️', description: 'die Stadt, der Platz', route: '/lesson5' },
      { id: 6, title: 'Магазин', icon: '🛒', description: 'Was kostet das?', route: '/lesson6' }
    ]
  },
  {
    id: 3,
    title: 'Раздел 3',
    subtitle: 'Истории и диалоги',
    lessons: [
      { id: 7, title: 'Подкаст', icon: '🎧', description: 'Mein Tag in Berlin', route: '/lesson7' },
      { id: 8, title: 'Диалог', icon: '💬', description: 'Im Café', route: '/lesson8' }
    ]
  }
]

export default function Home() {
  const { user } = useUser()
  const navigate = useNavigate()

  const completedCount = user?.stats?.lessonsCompleted || 0

  const sections = baseSections.map(section => ({
    ...section,
    lessons: section.lessons.map(lesson => {
      const isCompleted = lesson.id <= completedCount
      const isCurrent = lesson.id === completedCount + 1
      return { ...lesson, completed: isCompleted, current: isCurrent }
    })
  }))

  const handleLessonClick = (lesson) => {
    if (lesson.completed || lesson.current) {
      navigate(lesson.route)
    }
  }

  return (
    <div className="home-container">
      <header className="home-header">
        <div className="header-left">
          <img src={catImg} alt="cat" className="header-cat" />
          <div>
            <h1>Привет, {user?.name || 'Ученик'}! 👋</h1>
            <p className="header-level">Уровень {user?.currentLevel || 'A1'}</p>
          </div>
        </div>
        <div className="stats-bar">
          <div className="stat">
            <span className="stat-icon">🔥</span>
            <span className="stat-value">{user?.stats?.streak || 0}</span>
          </div>
          <div className="stat">
            <span className="stat-icon">⭐</span>
            <span className="stat-value">{user?.stats?.xp || 0}</span>
          </div>
        </div>
      </header>

      <div className="map-container">
        {sections.map((section) => (
          <div key={section.id} className="map-section">
            <div className="section-header">
              <div className="section-badge">{section.id}</div>
              <div>
                <h2 className="section-title">{section.title}</h2>
                <p className="section-subtitle">{section.subtitle}</p>
              </div>
            </div>

            <div className="lessons-path">
              {section.lessons.map((lesson, index) => {
                const position = index % 3 === 0 ? 'center' : index % 3 === 1 ? 'left' : 'right'
                const isLocked = !lesson.completed && !lesson.current

                return (
                  <div key={lesson.id} className="lesson-node-wrapper">
                    {index > 0 && <div className="connector"></div>}

                    <div className={`lesson-node ${position} ${lesson.completed ? 'completed' : ''} ${lesson.current ? 'current' : ''} ${isLocked ? 'locked' : ''}`}>
                      <button
                        className={`lesson-circle ${lesson.completed ? 'completed' : ''} ${lesson.current ? 'current' : ''} ${isLocked ? 'locked' : ''}`}
                        onClick={() => handleLessonClick(lesson)}
                        disabled={isLocked}
                      >
                        {lesson.completed ? (
                          <span className="check-icon">✓</span>
                        ) : isLocked ? (
                          <span className="lock-icon">🔒</span>
                        ) : (
                          <span className="lesson-icon">{lesson.icon}</span>
                        )}
                        {lesson.current && (
                          <img src={happyCat} alt="cat" className="mascot-cat" />
                        )}
                      </button>

                      <div className="lesson-info">
                        <h3 className="lesson-title">{lesson.title}</h3>
                        <p className="lesson-desc">{lesson.description}</p>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>

      <nav className="bottom-nav">
        <button className="active" onClick={() => navigate('/home')}>🏠 Главная</button>
        <button onClick={() => navigate('/profile')}>👤 Профиль</button>
      </nav>
    </div>
  )
}