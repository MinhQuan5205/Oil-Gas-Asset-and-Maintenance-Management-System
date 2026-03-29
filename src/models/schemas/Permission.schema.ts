import mongoose, { Schema, Document } from 'mongoose'

export interface IPermission extends Document {
  _id: mongoose.Types.ObjectId
  name: string
  description: string
  created_at: Date
  updated_at: Date
}

const permissionSchema = new Schema<IPermission>(
  {
    name: {
      type: String,
      required: [true, 'Permission name is required'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^[a-z_]+$/, 'Permission name must contain only lowercase letters and underscores']
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters']
    }
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    versionKey: false
  }
)

export const PermissionModel = mongoose.model<IPermission>('Permission', permissionSchema)
