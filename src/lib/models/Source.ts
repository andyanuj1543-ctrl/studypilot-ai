import mongoose, { Schema, Document, Model } from 'mongoose'

export interface ISource extends Document {
  userId: mongoose.Types.ObjectId
  subjectId: mongoose.Types.ObjectId
  title: string
  sourceType: 'pdf' | 'ppt' | 'pptx' | 'doc' | 'docx' | 'txt' | 'pasted_text' | 'url' | 'web_search'
  status: 'UPLOADING' | 'PROCESSING' | 'EXTRACTING' | 'ANALYZING' | 'INDEXING' | 'COMPLETED' | 'FAILED'
  fileUrl?: string
  rawText?: string
  tokenCount?: number
  createdAt: Date
  updatedAt: Date
}

const SourceSchema = new Schema<ISource>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    subjectId: { type: Schema.Types.ObjectId, ref: 'Subject', required: true, index: true },
    title: { type: String, required: true },
    sourceType: {
      type: String,
      enum: ['pdf', 'ppt', 'pptx', 'doc', 'docx', 'txt', 'pasted_text', 'url', 'web_search'],
      required: true,
    },
    status: {
      type: String,
      enum: ['UPLOADING', 'PROCESSING', 'EXTRACTING', 'ANALYZING', 'INDEXING', 'COMPLETED', 'FAILED'],
      default: 'COMPLETED',
    },
    fileUrl: { type: String },
    rawText: { type: String },
    tokenCount: { type: Number, default: 0 },
  },
  { timestamps: true }
)

export const Source: Model<ISource> = mongoose.models.Source || mongoose.model<ISource>('Source', SourceSchema)
