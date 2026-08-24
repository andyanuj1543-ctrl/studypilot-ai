import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IQuizQuestion {
  questionText: string
  questionType: 'mcq' | 'short_answer' | 'true_false' | 'multiple_select' | 'fill_in_blank'
  options?: string[]
  correctAnswer: string
  explanation?: string
  difficulty: 'easy' | 'medium' | 'hard'
}

export interface IQuiz extends Document {
  userId: mongoose.Types.ObjectId
  subjectId?: mongoose.Types.ObjectId
  topicId?: mongoose.Types.ObjectId
  topicName: string
  difficulty: 'easy' | 'medium' | 'hard'
  questions: IQuizQuestion[]
  createdAt: Date
}

const QuizQuestionSchema = new Schema<IQuizQuestion>({
  questionText: { type: String, required: true },
  questionType: { type: String, enum: ['mcq', 'short_answer', 'true_false', 'multiple_select', 'fill_in_blank'], default: 'mcq' },
  options: { type: [String] },
  correctAnswer: { type: String, required: true },
  explanation: { type: String },
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
})

const QuizSchema = new Schema<IQuiz>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    subjectId: { type: Schema.Types.ObjectId, ref: 'Subject' },
    topicId: { type: Schema.Types.ObjectId, ref: 'Topic' },
    topicName: { type: String, required: true },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
    questions: { type: [QuizQuestionSchema], required: true },
  },
  { timestamps: true }
)

export const Quiz: Model<IQuiz> = mongoose.models.Quiz || mongoose.model<IQuiz>('Quiz', QuizSchema)
