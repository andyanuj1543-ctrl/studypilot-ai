import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IPerformance extends Document {
  userId: mongoose.Types.ObjectId
  subjectId?: mongoose.Types.ObjectId
  overallProgress: number
  topicsCompleted: number
  topicsTotal: number
  weakTopics: string[]
  strongTopics: string[]
  currentStreak: number
  totalHoursStudied: number
  avgQuizScore: number
  updatedAt: Date
}

const PerformanceSchema = new Schema<IPerformance>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    subjectId: { type: Schema.Types.ObjectId, ref: 'Subject' },
    overallProgress: { type: Number, default: 0 },
    topicsCompleted: { type: Number, default: 0 },
    topicsTotal: { type: Number, default: 0 },
    weakTopics: { type: [String], default: [] },
    strongTopics: { type: [String], default: [] },
    currentStreak: { type: Number, default: 0 },
    totalHoursStudied: { type: Number, default: 0 },
    avgQuizScore: { type: Number, default: 0 },
  },
  { timestamps: true }
)

export const Performance: Model<IPerformance> =
  mongoose.models.Performance || mongoose.model<IPerformance>('Performance', PerformanceSchema)
