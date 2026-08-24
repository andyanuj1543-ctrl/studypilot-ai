import mongoose, { Schema, Document, Model } from 'mongoose'

export interface ITopic extends Document {
  userId: mongoose.Types.ObjectId
  subjectId: mongoose.Types.ObjectId
  unitId?: mongoose.Types.ObjectId
  name: string
  priority: 'high' | 'medium' | 'low'
  difficulty: 'easy' | 'medium' | 'hard'
  estimatedHours: number
  isCompleted: boolean
  isWeak: boolean
  subtopics: string[]
  createdAt: Date
}

const TopicSchema = new Schema<ITopic>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    subjectId: { type: Schema.Types.ObjectId, ref: 'Subject', required: true, index: true },
    unitId: { type: Schema.Types.ObjectId, ref: 'Unit' },
    name: { type: String, required: true },
    priority: { type: String, enum: ['high', 'medium', 'low'], default: 'medium' },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
    estimatedHours: { type: Number, default: 2 },
    isCompleted: { type: Boolean, default: false },
    isWeak: { type: Boolean, default: false },
    subtopics: { type: [String], default: [] },
  },
  { timestamps: true }
)

export const Topic: Model<ITopic> = mongoose.models.Topic || mongoose.model<ITopic>('Topic', TopicSchema)
