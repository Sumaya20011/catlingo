import { createContext, useContext, useState, useEffect } from 'react'

const UserContext = createContext(null)

export const ALL_ACHIEVEMENTS = [
  {
    id: 'first_lesson',
    title: 'Первые шаги',
    description: 'Пройди первый урок',
    icon: '👶',
    check: (user) => user.stats.lessonsCompleted >= 1
  },
  {
    id: 'three_lessons',
    title: 'Ученик',
    description: 'Пройди 3 урока',
    icon: '📚',
    check: (user) => user.stats.lessonsCompleted >= 3
  },
  {
    id: 'ten_words',
    title: 'Словарный запас',
    description: 'Выучи 10 новых слов',
    icon: '📖',
    check: (user) => user.stats.wordsLearned >= 10
  },
  {
    id: 'fifty_xp',
    title: 'Набирай обороты',
    description: 'Набери 50 XP',
    icon: '⭐',
    check: (user) => user.stats.xp >= 50
  },
  {
    id: 'hundred_xp',
    title: 'XP Мастер',
    description: 'Набери 100 XP',
    icon: '🏆',
    check: (user) => user.stats.xp >= 100
  },
  {
    id: 'introduce',
    title: 'Знакомство',
    description: 'Научись представляться',
    icon: '🤝',
    check: (user) => user.stats.lessonsCompleted >= 1 && user.currentLevel
  },
  {
    id: 'foodie',
    title: 'Гастроном',
    description: 'Пройди урок "Еда и напитки"',
    icon: '🍽️',
    check: (user) => user.stats.lessonsCompleted >= 2
  },
  {
    id: 'storyteller',
    title: 'Рассказчик',
    description: 'Научись рассказывать о себе',
    icon: '🎤',
    check: (user) => user.stats.lessonsCompleted >= 3
  }
]

export function UserProvider({ children }) {
  // ВАЖНО: сразу читаем из localStorage при инициализации (синхронно)
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user')
    return savedUser ? JSON.parse(savedUser) : null
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Имитируем небольшую задержку для проверки (можно убрать setTimeout)
    const timer = setTimeout(() => {
      setLoading(false)
    }, 100)
    return () => clearTimeout(timer)
  }, [])

  const checkAchievements = (updatedUser) => {
    const newAchievements = []
    ALL_ACHIEVEMENTS.forEach(achievement => {
      if (
        achievement.check(updatedUser) &&
        !updatedUser.achievements.includes(achievement.id)
      ) {
        newAchievements.push(achievement.id)
      }
    })
    return newAchievements
  }

  const register = (userData) => {
    const newUser = {
      ...userData,
      id: Date.now(),
      stats: {
        streak: 0,
        xp: 0,
        lessonsCompleted: 0,
        wordsLearned: 0
      },
      achievements: [],
      onboardingCompleted: false
    }
    localStorage.setItem('user', JSON.stringify(newUser))
    setUser(newUser)
    return newUser
  }

  const login = (email, password) => {
    const savedUser = JSON.parse(localStorage.getItem('user'))
    if (savedUser && savedUser.email === email && savedUser.password === password) {
      setUser(savedUser)
      return savedUser
    }
    return null
  }

  const logout = () => {
    localStorage.removeItem('user')
    setUser(null)
  }

  const updateUser = (updates) => {
    const updatedUser = { ...user, ...updates }
    
    const newAchievements = checkAchievements(updatedUser)
    if (newAchievements.length > 0) {
      updatedUser.achievements = [...updatedUser.achievements, ...newAchievements]
    }
    
    localStorage.setItem('user', JSON.stringify(updatedUser))
    setUser(updatedUser)
    return newAchievements
  }

  return (
    <UserContext.Provider value={{ user, loading, register, login, logout, updateUser, ALL_ACHIEVEMENTS }}>
      {children}
    </UserContext.Provider>
  )
}

export function useUser() {
  const context = useContext(UserContext)
  if (!context) {
    throw new Error('useUser must be used within UserProvider')
  }
  return context
}