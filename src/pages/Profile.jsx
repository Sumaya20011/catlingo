import { useUser } from '../context/UserContext'
import { useNavigate } from 'react-router-dom'
import catImg from '../assets/cat.jpeg'
import './Profile.css'

export default function Profile() {
  const { user, logout, ALL_ACHIEVEMENTS } = useUser()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const goalText = {
    travel: '🌍 Путешествия',
    work: '💼 Работа',
    study: '📚 Учёба',
    hobby: '🎯 Хобби'
  }

  return (
    <div className="profile-container">
      <header className="profile-header">
        <h1>👤 Профиль</h1>
      </header>

      <div className="profile-content">
        {/* Карточка пользователя */}
        <div className="user-card">
          <img src={catImg} alt="avatar" className="user-avatar" />
          <h2 className="user-name">{user?.name || 'Ученик'}</h2>
          <p className="user-email">{user?.email}</p>
          <div className="user-badges">
            <span className="badge">🎯 {user?.currentLevel || 'A1'}</span>
            <span className="badge">{goalText[user?.learningGoal] || '📖 Изучение'}</span>
          </div>
        </div>

        {/* Статистика */}
        <div className="stats-section">
          <h3 className="section-title">📊 Статистика</h3>
          <div className="stats-grid">
            <div className="stat-card">
              <span className="stat-emoji">🔥</span>
              <div className="stat-value">{user?.stats?.streak || 0}</div>
              <div className="stat-label">Серия дней</div>
            </div>
            <div className="stat-card">
              <span className="stat-emoji">⭐</span>
              <div className="stat-value">{user?.stats?.xp || 0}</div>
              <div className="stat-label">Опыт (XP)</div>
            </div>
            <div className="stat-card">
              <span className="stat-emoji">📚</span>
              <div className="stat-value">{user?.stats?.lessonsCompleted || 0}</div>
              <div className="stat-label">Уроков</div>
            </div>
            <div className="stat-card">
              <span className="stat-emoji">📝</span>
              <div className="stat-value">{user?.stats?.wordsLearned || 0}</div>
              <div className="stat-label">Слов</div>
            </div>
          </div>
        </div>

        {/* Достижения */}
        <div className="achievements-section">
          <h3 className="section-title">
            🏆 Достижения
            <span className="achievements-count">
              {user?.achievements?.length || 0} / {ALL_ACHIEVEMENTS.length}
            </span>
          </h3>
          <div className="achievements-grid">
            {ALL_ACHIEVEMENTS.map((achievement) => {
              const isUnlocked = user?.achievements?.includes(achievement.id)
              return (
                <div
                  key={achievement.id}
                  className={`achievement-card ${isUnlocked ? 'unlocked' : 'locked'}`}
                >
                  <div className="achievement-icon">{achievement.icon}</div>
                  <div className="achievement-title">{achievement.title}</div>
                  <div className="achievement-desc">{achievement.description}</div>
                  {!isUnlocked && <div className="achievement-lock">🔒</div>}
                </div>
              )
            })}
          </div>
        </div>

        {/* Кнопка выхода */}
        <button className="logout-btn" onClick={handleLogout}>
          Выйти из аккаунта
        </button>
      </div>

      <nav className="bottom-nav">
        <button onClick={() => navigate('/home')}>🏠 Главная</button>
        <button className="active" onClick={() => navigate('/profile')}>👤 Профиль</button>
      </nav>
    </div>
  )
}