import { Schema, Types, model } from 'mongoose'

export interface IUser {
  email: string
  password: string
  username: string
  full_name?: string
  date_of_birth?: Date
  phone?: string
  sex?: string
  department?: string
  instrumentResponsible?: Types.ObjectId
  image_url?: string
  refresh_token?: string
  role_name?: string
  fail_login_attempts?: number
  status?: string
  email_verify_token?: string
  forgot_password_token?: string
  reset_password_token?: string
}

const userSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true, select: false },
    username: { type: String, required: true, unique: true },
    full_name: { type: String, default: '' },
    date_of_birth: { type: Date, default: null },
    phone: { type: String, default: '' },
    sex: { type: String, default: '' },
    department: { type: String, default: '' },
    instrumentResponsible: { type: Types.ObjectId, ref: 'Instrument', default: null },
    image_url: { type: String, default: '' },
    refresh_token: { type: String, select: false, default: null },
    role_name: { type: String, default: 'engineer' },
    fail_login_attempts: { type: Number, default: 0 },
    status: { type: String, default: 'active' },
    email_verify_token: { type: String, select: false, default: '' },
    forgot_password_token: { type: String, select: false, default: '' },
    reset_password_token: { type: String, select: false, default: '' }
  },
  {
    timestamps: true
  }
)

export const UserModel = model<IUser>('User', userSchema)
