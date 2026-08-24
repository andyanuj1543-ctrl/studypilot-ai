import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IStudyTask extends Document {
  userId: mongoose.Types.ObjectId
  subjectId: mongoose.Types.ObjectId
  planId: mongoose.Types.ObjectId
  topicId?: mongoose.Types.ObjectId
  topicName: string
  date: string
  taskType: 'learn' | 'practice' | 'revision' | 'test'
  estimatedHours: number
  priority: 'high' | 'medium' | 'low'
  isCompleted: boolean
  notes?: string
  rescheduledFrom?: string
  createdAt: Date
}

const StudyTaskSchema = new Schema<IStudyTask>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    subjectId: { type: Schema.Types.ObjectId, ref: 'Subject', required: true, index: true },
    planId: { type: Schema.Types.ObjectId, ref: 'StudyPlan', required: true, index: true },
    topicId: { type: Schema.Types.ObjectId, ref: 'Topic' },
    topicName: { type: String, required: true },
    date: { type: String, required: true, index: true },
    taskType: { type: String, enum: ['learn', 'practice', 'revision', 'test'], required: true },
    estimatedHours: { type: Number, default: 2 },
    priority: { type: String, enum: ['high', 'medium', 'low'], default: 'medium' },
    isCompleted: { type: Boolean, default: false },
    notes: { type: String },
    rescheduledFrom: { type: String },
  },
  { timestamps: true }
)

export const StudyTask: Model<IStudyTask> =
  mongoose.models.StudyTask || mongoose.model<IStudyTask>('StudyTask', StudyTaskSchema)
