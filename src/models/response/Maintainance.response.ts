import { Types } from 'mongoose'
import { MaintenanceStatus, MaintenanceType, PriorityLevel } from '../../constants/enum'

export interface MaintenanceListItemResponse {
  schedule_id: Types.ObjectId
  instrument: {
    _id: Types.ObjectId
    name: string
    code: string
  }
  created_by?: {
    _id: Types.ObjectId
    full_name: string
    email: string
    username: string
  }
  maintenance_type: MaintenanceType
  priority: PriorityLevel
  status: MaintenanceStatus
  scheduled_date: Date
  approved_date?: Date
  created_date: Date
}
