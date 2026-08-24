import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IStudySession extends Document {
  userId: mongoose.Types.ObjectId
  subjectId?: mongoose.Types.ObjectId
  topicId?: mongoose.Types.ObjectId
  startedAt: Date
  endedAt?: Date
  durationMinutes: number
  notes?: string
  createdAt: Date
}

const StudySessionSchema = new Schema<IStudySession>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    subjectId: { type: Schema.Types.ObjectId, ref: 'Subject' },
    topicId: { type: Schema.Types.ObjectId, ref: 'Topic' },
    startedAt: { type: Date, default: Date.now },
    endedAt: { type: Date },
    durationMinutes: { type: Number, default: 0 },
    notes: { type: String },
  },
  { timestamps: true }
)

export const StudySession: Model<IStudySession> =
  mongoose.models.StudySession || mongoose.model<IStudySession>('StudySession', StudySessionSchema)
