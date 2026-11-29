import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUser } from '../context/UserContext'
import './Onboarding.css'

export default function Onboarding() {
  const [step, setStep] = useState(1)
  const [goal, setGoal] = useState('')
  const [level, setLevel] = useState('')
  const { updateUser } = useUser()
  const navigate = useNavigate()

  const handleComplete = () => {
    updateUser({
      onboardingCompleted: true,
      learningGoal: goal,
      currentLevel: level
    })
    navigate('/home')
  }

  return (
    <div className="onboarding-container">
      <div className="onboarding-box">
        <div className="onboarding-emoji">🐱</div>

        {step === 1 && (
          <div>
            <h2>Какая у вас цель? 🎯</h2>
            <div className="options">
              <button 
                className={goal === 'travel' ? 'selected' : ''} 
                onClick={() => setGoal('travel')}
              >
                🌍 Путешествия
              </button>
              <button 
                className={goal === 'work' ? 'selected' : ''} 
                onClick={() => setGoal('work')}
              >
                💼 Работа
              </button>
              <button 
                className={goal === 'study' ? 'selected' : ''} 
                onClick={() => setGoal('study')}
              >
                📚 Учёба
              </button>
              <button 
                className={goal === 'hobby' ? 'selected' : ''} 
                onClick={() => setGoal('hobby')}
              >
                🎯 Хобби
              </button>
            </div>
            <button
              className="next-btn"
              onClick={() => setStep(2)}
              disabled={!goal}
            >
              Далее →
            </button>
          </div>
        )}

        {step === 2 && (
          <div>
            <h2>Ваш уровень немецкого? 📖</h2>
            <div className="options">
              <button
                className={level === 'A1' ? 'selected' : ''}
                onClick={() => setLevel('A1')}
              >
                A1 - Начальный
              </button>
              <button
                className={level === 'A2' ? 'selected' : ''}
                onClick={() => setLevel('A2')}
              >
                A2 - Элементарный
              </button>
              <button
                className={level === 'B1' ? 'selected' : ''}
                onClick={() => setLevel('B1')}
              >
                B1 - Средний
              </button>
              <button
                className={level === 'B2' ? 'selected' : ''}
                onClick={() => setLevel('B2')}
              >
                B2 - Выше среднего
              </button>
            </div>
            <div className="buttons-row">
              <button className="back-btn" onClick={() => setStep(1)}>
                ← Назад
              </button>
              <button
                className="next-btn"
                onClick={handleComplete}
                disabled={!level}
              >
                Начать обучение 🚀
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}