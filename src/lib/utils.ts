import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format, differenceInDays, parseISO } from 'date-fns'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string | Date, formatStr = 'MMM d, yyyy') {
  const d = typeof date === 'string' ? parseISO(date) : date
  return format(d, formatStr)
}

export function getDaysUntil(targetDate: string): number {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const target = parseISO(targetDate)
  return differenceInDays(target, today)
}

export function getProgressColor(percentage: number): string {
  if (percentage >= 80) return 'text-green-500'
  if (percentage >= 50) return 'text-yellow-500'
  return 'text-red-500'
}

export function getPriorityColor(priority: 'high' | 'medium' | 'low') {
  const colors = {
    high: 'bg-red-100 text-red-700 border-red-200',
    medium: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    low: 'bg-green-100 text-green-700 border-green-200',
  }
  return colors[priority]
}

export function getDifficultyColor(difficulty: 'easy' | 'medium' | 'hard') {
  const colors = {
    easy: 'bg-green-100 text-green-700',
    medium: 'bg-yellow-100 text-yellow-700',
    hard: 'bg-red-100 text-red-700',
  }
  return colors[difficulty]
}

export function getTaskTypeColor(type: 'learn' | 'practice' | 'revision' | 'test') {
  const colors = {
    learn: 'bg-blue-100 text-blue-700',
    practice: 'bg-purple-100 text-purple-700',
    revision: 'bg-orange-100 text-orange-700',
    test: 'bg-red-100 text-red-700',
  }
  return colors[type]
}

export function getTaskTypeIcon(type: 'learn' | 'practice' | 'revision' | 'test') {
  const icons = {
    learn: '📚',
    practice: '✏️',
    revision: '🔄',
    test: '📝',
  }
  return icons[type]
}

export function generateId(): string {
  return Math.random().toString(36).substr(2, 9)
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength) + '...'
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes}m`
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`
}

export function getGreeting(): string {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

// Subject color palette
export const SUBJECT_COLORS = [
  '#6366f1', '#8b5cf6', '#ec4899', '#f43f5e',
  '#f97316', '#eab308', '#22c55e', '#06b6d4',
  '#3b82f6', '#84cc16',
]

export function getRandomColor(): string {
  return SUBJECT_COLORS[Math.floor(Math.random() * SUBJECT_COLORS.length)]
}
