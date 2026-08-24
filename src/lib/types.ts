// Core application types for StudyPilot AI

export interface UserProfile {
  id: string
  email: string
  full_name?: string
  avatar_url?: string
  provider?: string
  created_at: string
}

export type SourceType = 'pdf' | 'ppt' | 'pptx' | 'doc' | 'docx' | 'txt' | 'csv' | 'md' | 'pasted_text' | 'url' | 'web_search'

export interface SubjectSource {
  id: string
  subject_id: string
  name: string
  type: SourceType
  content: string
  size_bytes?: number
  char_count: number
  summary?: string
  url?: string
  status?: 'UPLOADING' | 'PROCESSING' | 'READY' | 'FAILED'
  created_at: string
}

export interface CustomTopicItem {
  id: string
  unit_id: string
  name: string
  level: number // 1=unit, 2=topic, 3=subtopic
  priority: 'high' | 'medium' | 'low'
  difficulty: 'easy' | 'medium' | 'hard'
  estimated_hours: number
  is_completed: boolean
  is_weak: boolean
  completion_percentage: number
  subtopics: string[]
  source_ids?: string[]
}

export interface CustomUnit {
  id: string
  subject_id: string
  name: string
  order_index: number
  topics: CustomTopicItem[]
  completion_percentage: number
}

export interface Flashcard {
  id: string
  subject_id: string
  topic_id?: string
  topic_name: string
  question: string
  answer: string
  source_name?: string
  is_mastered: boolean
}

export interface NoteDefinition {
  term: string
  definition: string
}

export interface NoteFormula {
  name: string
  formula: string
  description: string
}

export interface NoteQuestion {
  question: string
  answer: string
  topic: string
}

export interface NoteDocument {
  id: string
  subject_id: string
  subject_name: string
  title: string
  status: 'PROCESSING' | 'READY' | 'FAILED'
  raw_text?: string
  summary: string
  key_points: string[]
  definitions: NoteDefinition[]
  formulas: NoteFormula[]
  flashcards: Flashcard[]
  questions: NoteQuestion[]
  revision_notes: string[]
  created_at: string
  updated_at: string
}

export interface GeneratedNotes {
  subject_id: string
  summary: string
  short_notes: string[]
  flashcards: Flashcard[]
  important_questions: Array<{ question: string; answer: string; topic: string }>
  revision_bullet_points: string[]
  exam_focused_questions: string[]
}

export interface CustomSubject {
  id: string
  user_id: string
  name: string
  description?: string
  is_custom: boolean
  color: string
  icon?: string
  exam_name?: string
  exam_date: string
  study_hours_per_day: number
  preparation_level: 'beginner' | 'intermediate' | 'advanced'
  overall_progress: number
  sources: SubjectSource[]
  units: CustomUnit[]
  weak_topics: string[]
  created_at: string
}

export interface Subject {
  id: string
  user_id: string
  name: string
  description?: string
  color: string
  icon?: string
  is_custom?: boolean
  exam_date?: string
  created_at: string
}

export interface Exam {
  id: string
  user_id: string
  subject_id: string
  subject?: Subject
  exam_name: string
  exam_date: string
  study_hours_per_day: number
  preparation_level: 'beginner' | 'intermediate' | 'advanced'
  notes?: string
  is_active: boolean
  created_at: string
}

export interface SyllabusTopic {
  id: string
  exam_id: string
  subject_id: string
  name: string
  parent_id?: string
  level: number // 0=subject, 1=unit, 2=topic, 3=subtopic
  priority: 'high' | 'medium' | 'low'
  estimated_hours: number
  difficulty: 'easy' | 'medium' | 'hard'
  is_completed: boolean
  is_weak: boolean
  completion_percentage: number
  order_index: number
  created_at: string
  children?: SyllabusTopic[]
}

export interface StudyPlanDay {
  id: string
  exam_id: string
  user_id: string
  date: string
  topic_id?: string
  topic?: SyllabusTopic
  topic_name: string
  task_type: 'learn' | 'practice' | 'revision' | 'test'
  estimated_hours: number
  priority: 'high' | 'medium' | 'low'
  is_completed: boolean
  completed_at?: string
  notes?: string
  rescheduled_from?: string
  created_at: string
}

export interface StudySession {
  id: string
  user_id: string
  exam_id?: string
  topic_id?: string
  topic_name?: string
  started_at: string
  ended_at?: string
  duration_minutes: number
  notes?: string
  created_at: string
}

export interface QuizQuestion {
  id: string
  quiz_attempt_id?: string
  topic_id?: string
  question_text: string
  question_type: 'mcq' | 'short_answer' | 'true_false' | 'multiple_select' | 'fill_in_blank'
  options?: string[]
  correct_answer: string
  explanation?: string
  difficulty: 'easy' | 'medium' | 'hard'
  user_answer?: string
  is_correct?: boolean
  source_name?: string
}

export interface QuizAttempt {
  id: string
  user_id: string
  exam_id?: string
  topic_id?: string
  topic_name: string
  subject_name: string
  difficulty: 'easy' | 'medium' | 'hard'
  total_questions: number
  correct_answers: number
  score_percentage: number
  time_taken_minutes: number
  questions?: QuizQuestion[]
  weak_concepts?: string[]
  recommendations?: string[]
  created_at: string
}

export interface AIRecommendation {
  id: string
  user_id: string
  exam_id?: string
  recommendation_type: 'study_now' | 'weak_topic' | 'reschedule' | 'general'
  title: string
  description: string
  action?: string
  priority: 'high' | 'medium' | 'low'
  is_dismissed: boolean
  created_at: string
}

export interface PerformanceSnapshot {
  user_id: string
  exam_id: string
  overall_progress: number
  topics_completed: number
  topics_total: number
  weak_topics: string[]
  strong_topics: string[]
  current_streak: number
  total_hours_studied: number
  avg_quiz_score: number
  last_updated: string
}

export interface StudentGamification {
  xp: number
  level: number
  streak: number
  achievements: Array<{
    id: string
    title: string
    description: string
    icon: string
    unlocked_at?: string
    is_unlocked: boolean
  }>
  daily_goal: {
    study_minutes_target: number
    study_minutes_completed: number
    quizzes_target: number
    quizzes_completed: number
    tasks_target: number
    tasks_completed: number
  }
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: string
  isLoading?: boolean
  sources?: string[]
}

export interface StudyPlanGenerationInput {
  subject: string
  examDate: string
  studyHoursPerDay: number
  preparationLevel: 'beginner' | 'intermediate' | 'advanced'
  syllabus: string
  weakTopics?: string[]
  strongTopics?: string[]
}

export interface GeneratedStudyPlan {
  overview: string
  totalDays: number
  topics: Array<{
    name: string
    unit: string
    priority: 'high' | 'medium' | 'low'
    difficulty: 'easy' | 'medium' | 'hard'
    estimatedHours: number
    reason: string
  }>
  dailyPlan: Array<{
    date: string
    topicName: string
    taskType: 'learn' | 'practice' | 'revision' | 'test'
    estimatedHours: number
    priority: 'high' | 'medium' | 'low'
    notes: string
  }>
  recommendations: string[]
}

export interface WeeklyProgress {
  week: string
  hoursStudied: number
  topicsCompleted: number
  quizScore: number
}
