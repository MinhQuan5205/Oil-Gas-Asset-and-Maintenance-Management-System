import { model, Schema, Types } from 'mongoose'

export interface ISensor {
  [key: string]: string | number // flexible sensor data: pressure, temperature, load, etc.
}

export interface IThresholdRule {
  warningAbove?: number
  warningBelow?: number
  errorAbove?: number
  errorBelow?: number
  unit?: string
  message?: string
}

export interface IThresholds {
  [sensorKey: string]: IThresholdRule
}

export type EquipmentControlStatus = 'active' | 'inactive' | 'warning'

export interface IEquipmentControl {
  equipment_id: Types.ObjectId
  key?: string // unique identifier: 'bop', 'crane', 'drill_pipe', 'lifeboat'
  label: string // display name: 'Blowout Preventer (BOP)', 'Crane System'
  status?: EquipmentControlStatus
  sensors?: ISensor // flexible sensor object with dynamic keys
  thresholds?: IThresholds // per-sensor thresholds
  last_updated?: Date
}

const equipmentControlSchema = new Schema<IEquipmentControl>(
  {
    equipment_id: {
      type: Schema.Types.ObjectId,
      ref: 'Equipment',
      required: false,
      unique: true // one equipment can only have one control information
    },
    key: {
      type: String,
      required: false
    },
    label: {
      type: String,
      required: false
    },
    status: {
      type: String,
      enum: ['active', 'warning'],
      default: 'active'
    },
    sensors: {
      type: Schema.Types.Mixed, // Flexible object structure
      required: false
    },
    thresholds: {
      type: Schema.Types.Mixed,
      default: {}
    },
    last_updated: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
)

// Indexes for efficient querying
equipmentControlSchema.index({ equipment_id: 1 })

export const EquipmentControlModel = model<IEquipmentControl>('EquipmentControl', equipmentControlSchema)
