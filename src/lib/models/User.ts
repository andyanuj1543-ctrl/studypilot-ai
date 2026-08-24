import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IUser extends Document {
  email: string
  passwordHash?: string
  fullName?: string
  avatarUrl?: string
  provider: 'email' | 'google'
  createdAt: Date
  updatedAt: Date
}

const UserSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true, index: true, lowercase: true, trim: true },
    passwordHash: { type: String },
    fullName: { type: String, trim: true },
    avatarUrl: { type: String },
    provider: { type: String, enum: ['email', 'google'], default: 'email' },
  },
  { timestamps: true }
)

export const User: Model<IUser> = mongoose.models.User || mongoose.model<IUser>('User', UserSchema)
