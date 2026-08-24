import type { StudentGamification } from './types'

const GAMIFICATION_KEY = 'studypilot_student_gamification'

const INITIAL_GAMIFICATION: StudentGamification = {
  xp: 340,
  level: 3,
  streak: 7,
  achievements: [
    { id: 'ach_first_quiz', title: 'First Quiz', description: 'Completed your first AI quiz', icon: '🏆', is_unlocked: true, unlocked_at: '2026-08-20' },
    { id: 'ach_100_xp', title: 'First 100 XP', description: 'Earned 100 XP by studying', icon: '⚡', is_unlocked: true, unlocked_at: '2026-08-21' },
    { id: 'ach_3_streak', title: '3-Day Streak', description: 'Maintained a 3-day study streak', icon: '🔥', is_unlocked: true, unlocked_at: '2026-08-22' },
    { id: 'ach_7_streak', title: '7-Day Streak', description: 'Maintained a 7-day study streak', icon: '👑', is_unlocked: true, unlocked_at: '2026-08-24' },
    { id: 'ach_perfect_quiz', title: 'Perfect Quiz', description: 'Scored 100% on a targeted quiz', icon: '⭐', is_unlocked: false },
    { id: 'ach_mastery', title: 'Subject Mastery', description: 'Achieved 85%+ overall preparation in a subject', icon: '🎓', is_unlocked: false }
  ],
  daily_goal: {
    study_minutes_target: 60,
    study_minutes_completed: 45,
    quizzes_target: 3,
    quizzes_completed: 2,
    tasks_target: 5,
    tasks_completed: 4,
  }
}

export function getGamificationState(): StudentGamification {
  if (typeof window === 'undefined') return INITIAL_GAMIFICATION
  try {
    const raw = localStorage.getItem(GAMIFICATION_KEY)
    if (!raw) {
      try {
        localStorage.setItem(GAMIFICATION_KEY, JSON.stringify(INITIAL_GAMIFICATION))
      } catch {
        // Silently ignore storage quota
      }
      return INITIAL_GAMIFICATION
    }
    return JSON.parse(raw)
  } catch {
    return INITIAL_GAMIFICATION
  }
}

export function addStudentXP(points: number, reason?: string): StudentGamification {
  const current = getGamificationState()
  const newXP = current.xp + points
  const newLevel = Math.floor(newXP / 100) + 1

  const updated: StudentGamification = {
    ...current,
    xp: newXP,
    level: newLevel,
  }

  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(GAMIFICATION_KEY, JSON.stringify(updated))
    } catch (err: any) {
      console.warn('Gamification storage quota reached:', err?.message)
    }
    window.dispatchEvent(new Event('studypilot_gamification_change'))
  }
  return updated
}

export function updateDailyProgress(updates: { studyMinutes?: number; quizzes?: number; tasks?: number }): StudentGamification {
  const current = getGamificationState()
  const updated: StudentGamification = {
    ...current,
    daily_goal: {
      ...current.daily_goal,
      study_minutes_completed: current.daily_goal.study_minutes_completed + (updates.studyMinutes || 0),
      quizzes_completed: current.daily_goal.quizzes_completed + (updates.quizzes || 0),
      tasks_completed: current.daily_goal.tasks_completed + (updates.tasks || 0),
    }
  }

  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(GAMIFICATION_KEY, JSON.stringify(updated))
    } catch (err: any) {
      console.warn('Gamification storage quota reached:', err?.message)
    }
    window.dispatchEvent(new Event('studypilot_gamification_change'))
  }
  return updated
}
