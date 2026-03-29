import { model, Schema } from 'mongoose'

export interface IInstrumentType {
  name: string
  code?: string
  description?: string
  is_active: boolean
}

const instrumentTypeSchema = new Schema<IInstrumentType>(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    code: {
      type: String,
      unique: true
    },
    description: {
      type: String,
      default: ''
    },

    is_active: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
)

export const InstrumentTypeModel = model<IInstrumentType>('InstrumentType', instrumentTypeSchema)
