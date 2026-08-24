import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IStudyPlan extends Document {
  userId: mongoose.Types.ObjectId
  subjectId: mongoose.Types.ObjectId
  overview?: string
  totalDays: number
  createdAt: Date
  updatedAt: Date
}

const StudyPlanSchema = new Schema<IStudyPlan>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    subjectId: { type: Schema.Types.ObjectId, ref: 'Subject', required: true, index: true },
    overview: { type: String },
    totalDays: { type: Number, required: true },
  },
  { timestamps: true }
)

export const StudyPlan: Model<IStudyPlan> =
  mongoose.models.StudyPlan || mongoose.model<IStudyPlan>('StudyPlan', StudyPlanSchema)
