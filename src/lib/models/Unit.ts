import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IUnit extends Document {
  userId: mongoose.Types.ObjectId
  subjectId: mongoose.Types.ObjectId
  name: string
  order: number
  createdAt: Date
}

const UnitSchema = new Schema<IUnit>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    subjectId: { type: Schema.Types.ObjectId, ref: 'Subject', required: true, index: true },
    name: { type: String, required: true },
    order: { type: Number, default: 1 },
  },
  { timestamps: true }
)

export const Unit: Model<IUnit> = mongoose.models.Unit || mongoose.model<IUnit>('Unit', UnitSchema)
