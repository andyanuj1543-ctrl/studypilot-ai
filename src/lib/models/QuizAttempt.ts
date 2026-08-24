import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IQuizAttempt extends Document {
  userId: mongoose.Types.ObjectId
  quizId: mongoose.Types.ObjectId
  subjectId?: mongoose.Types.ObjectId
  topicName: string
  scorePercentage: number
  totalQuestions: number
  correctAnswers: number
  timeTakenMinutes: number
  userAnswers: Record<string, string>
  weakConcepts: string[]
  recommendations: string[]
  createdAt: Date
}

const QuizAttemptSchema = new Schema<IQuizAttempt>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    quizId: { type: Schema.Types.ObjectId, ref: 'Quiz', required: true, index: true },
    subjectId: { type: Schema.Types.ObjectId, ref: 'Subject' },
    topicName: { type: String, required: true },
    scorePercentage: { type: Number, required: true },
    totalQuestions: { type: Number, required: true },
    correctAnswers: { type: Number, required: true },
    timeTakenMinutes: { type: Number, default: 0 },
    userAnswers: { type: Schema.Types.Mixed, default: {} },
    weakConcepts: { type: [String], default: [] },
    recommendations: { type: [String], default: [] },
  },
  { timestamps: true }
)

export const QuizAttempt: Model<IQuizAttempt> =
  mongoose.models.QuizAttempt || mongoose.model<IQuizAttempt>('QuizAttempt', QuizAttemptSchema)
