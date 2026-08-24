import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IDocumentChunk extends Document {
  userId: mongoose.Types.ObjectId
  subjectId: mongoose.Types.ObjectId
  sourceId: mongoose.Types.ObjectId
  chunkIndex: number
  content: string
  embedding?: number[]
  metadata?: Record<string, any>
  createdAt: Date
}

const DocumentChunkSchema = new Schema<IDocumentChunk>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    subjectId: { type: Schema.Types.ObjectId, ref: 'Subject', required: true, index: true },
    sourceId: { type: Schema.Types.ObjectId, ref: 'Source', required: true, index: true },
    chunkIndex: { type: Number, required: true },
    content: { type: String, required: true },
    embedding: { type: [Number], select: false },
    metadata: { type: Schema.Types.Mixed },
  },
  { timestamps: true }
)

DocumentChunkSchema.index({ userId: 1, subjectId: 1 })

export const DocumentChunk: Model<IDocumentChunk> =
  mongoose.models.DocumentChunk || mongoose.model<IDocumentChunk>('DocumentChunk', DocumentChunkSchema)
