import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IAIRecommendation extends Document {
  userId: mongoose.Types.ObjectId
  subjectId?: mongoose.Types.ObjectId
  recommendationType: 'study_now' | 'weak_topic' | 'reschedule' | 'general'
  title: string
  description: string
  action?: string
  priority: 'high' | 'medium' | 'low'
  isDismissed: boolean
  createdAt: Date
}

const AIRecommendationSchema = new Schema<IAIRecommendation>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    subjectId: { type: Schema.Types.ObjectId, ref: 'Subject' },
    recommendationType: {
      type: String,
      enum: ['study_now', 'weak_topic', 'reschedule', 'general'],
      required: true,
    },
    title: { type: String, required: true },
    description: { type: String, required: true },
    action: { type: String },
    priority: { type: String, enum: ['high', 'medium', 'low'], default: 'medium' },
    isDismissed: { type: Boolean, default: false },
  },
  { timestamps: true }
)

export const AIRecommendation: Model<IAIRecommendation> =
  mongoose.models.AIRecommendation || mongoose.model<IAIRecommendation>('AIRecommendation', AIRecommendationSchema)
