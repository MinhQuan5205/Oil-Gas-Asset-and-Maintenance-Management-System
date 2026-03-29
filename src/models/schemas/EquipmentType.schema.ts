import { model, Schema } from 'mongoose'
export interface IEquipmenType {
  name: string
  code?: string
  description: string
  is_active: boolean
}

const equipmentTypeSchema = new Schema<IEquipmenType>(
  {
    name: { type: String, required: true, unique: true },
    code: { type: String, unique: true },
    description: { type: String, default: '' },
    is_active: { type: Boolean, default: true }
  },
  {
    timestamps: true
  }
)

export const EquipmentTypeModel = model<IEquipmenType>('EquipmentType', equipmentTypeSchema)
