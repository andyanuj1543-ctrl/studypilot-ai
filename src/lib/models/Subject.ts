import mongoose, { Schema, Document, Model } from 'mongoose'

export interface ISubject extends Document {
  userId: mongoose.Types.ObjectId
  name: string
  type: 'predefined' | 'custom'
  description?: string
  color?: string
  icon?: string
  examDate?: Date
  dailyStudyMinutes: number
  preparationLevel: 'beginner' | 'intermediate' | 'advanced'
  progress: number
  createdAt: Date
  updatedAt: Date
}

const SubjectSchema = new Schema<ISubject>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true },
    type: { type: String, enum: ['predefined', 'custom'], default: 'custom' },
    description: { type: String },
    color: { type: String, default: '#8b5cf6' },
    icon: { type: String, default: '📚' },
    examDate: { type: Date },
    dailyStudyMinutes: { type: Number, default: 120 },
    preparationLevel: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'intermediate' },
    progress: { type: Number, default: 0 },
  },
  { timestamps: true }
)

SubjectSchema.index({ userId: 1, name: 1 })

export const Subject: Model<ISubject> = mongoose.models.Subject || mongoose.model<ISubject>('Subject', SubjectSchema)
