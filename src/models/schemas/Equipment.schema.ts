import { model, Schema, Types } from 'mongoose'
import { EquipmentStatus, LocationType } from '../../constants/enum'

export interface IEquipment {
  name: string
  type: Types.ObjectId
  serial_number: string
  model?: string
  manufacturer?: string
  installation_date?: Date
  last_maintenance_date?: Date
  assigned_location: LocationType
  status: EquipmentStatus
  description?: string

  inventory?: Types.ObjectId
  warehouse?: Types.ObjectId
  instrument?: Types.ObjectId
}

const equipmentSchema = new Schema<IEquipment>(
  {
    name: { type: String, required: true },
    type: { type: Schema.Types.ObjectId, ref: 'EquipmentType', required: true },
    serial_number: { type: String, required: true, unique: true },
    model: { type: String, required: false },
    manufacturer: { type: String, required: false },
    installation_date: { type: Date, required: false },
    last_maintenance_date: { type: Date, required: false },
    assigned_location: { type: String, required: true, default: LocationType.INVENTORY },
    status: {
      type: String,
      enum: Object.values(EquipmentStatus),
      default: EquipmentStatus.InActive
    },
    description: { type: String, default: '' },
    warehouse: {
      type: Schema.Types.ObjectId,
      ref: 'WareHouse',
      required: false,
      default: null
    },
    instrument: {
      type: Schema.Types.ObjectId,
      ref: 'Instrument',
      required: false,
      default: null
    },
    inventory: {
      type: Schema.Types.ObjectId,
      ref: 'Inventory',
      required: false
    }
  },
  {
    timestamps: true
  }
)
equipmentSchema.index({ warehouse: 1 })
equipmentSchema.index({ instrument: 1 })

export const EquipmentModel = model<IEquipment>('Equipment', equipmentSchema)
