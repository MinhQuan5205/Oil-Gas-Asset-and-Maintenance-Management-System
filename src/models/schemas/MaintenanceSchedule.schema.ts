import { model, Schema, Types } from 'mongoose'
import { CalibrationResult, MaintenanceStatus, MaintenanceType, PriorityLevel } from '../../constants/enum'

export interface EquipmentMaintenanceData {
  equipment_id: Types.ObjectId
  reason: string // Lý do bảo trì
  repair_actions?: string[] // Hành động sửa chữa (từ engineer khi submit report)
  rejection_reasons?: string[] // Lý do từ chối (nếu có)
}
export interface IMaintenanceSchedule {
  instrument_id: Types.ObjectId
  equipments: EquipmentMaintenanceData[] // Danh sách thiết bị cần bảo trì
  created_by: Types.ObjectId //Engineer tạo đơn
  assigned_to: Types.ObjectId //Engineer thực hiện
  status: MaintenanceStatus
  priority: PriorityLevel
  scheduled_date: Date
  maintenance_type: MaintenanceType //'urgent' hoặc 'periodic'
  description?: string

  // Approval fields
  approved_by?: Types.ObjectId | null // Supervisor/Admin duyệt
  approved_date?: Date | null
  rejection_reason?: string | null

  // Completion
  completed_by?: Types.ObjectId | null
  completed_date?: Date | null

  is_deleted: boolean
  createdAt?: Date
  updatedAt?: Date
}

const EquipmentMaintenanceDataSchema = new Schema(
  {
    equipment_id: { type: Schema.Types.ObjectId, ref: 'Equipment', required: true },
    reason: { type: String, required: true }, // Lý do bảo trì
    repair_actions: { type: [String], default: [] },
    rejection_reasons: { type: [String], default: [] }
  },
  { _id: false }
)

const MaintenanceScheduleSchema = new Schema<IMaintenanceSchedule>(
  {
    instrument_id: { type: Schema.Types.ObjectId, ref: 'Instrument', required: true },
    equipments: { type: [EquipmentMaintenanceDataSchema], require: true, default: [] },
    created_by: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    assigned_to: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    status: {
      type: String,
      enum: Object.values(MaintenanceStatus),
      default: MaintenanceStatus.SCHEDULE,
      required: true
    },
    priority: { type: String, enum: Object.values(PriorityLevel), default: PriorityLevel.MEDIUM },
    scheduled_date: { type: Date, required: true, default: Date.now() },
    maintenance_type: { type: String, enum: Object.values(MaintenanceType), required: true },
    description: { type: String, default: '' },
    // Approval
    approved_by: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    approved_date: { type: Date, default: null },
    rejection_reason: { type: String, default: '' },
    // Completion
    completed_by: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    completed_date: { type: Date, default: null },
    is_deleted: { type: Boolean, default: false }
  },
  {
    timestamps: true,
    toJSON: {
      transform: function (doc, ret: any) {
        ret.id = ret._id
        delete ret._id
        delete ret.__v
        return ret
      }
    }
  }
)

// Index để tối ưu query
MaintenanceScheduleSchema.index({ instrument_id: 1, status: 1 })
MaintenanceScheduleSchema.index({ assigned_to: 1, status: 1 })
MaintenanceScheduleSchema.index({ created_by: 1 })

export const MaintenanceScheduleModel = model('MaintenanceSchedule', MaintenanceScheduleSchema)
