import { ParamsDictionary } from 'express-serve-static-core'
import { ActionOfSupervisorAndAdmin, MaintenanceStatus, MaintenanceType, PriorityLevel } from '../../constants/enum'

export interface EquipmentMaintenanceInfo {
  equipment_id: string
  reason: string // Lý do bảo trì (bắt buộc)
}

export interface CreateMaintenanceScheduleReqBody {
  instrument_id: string
  maintenance_type: MaintenanceType // 'urgent' hoặc 'periodic'
  equipments: EquipmentMaintenanceInfo[] // Bắt buộc, ít nhất 1 item
  priority?: PriorityLevel
  description?: string
}

//Duyệt Kế hoạch
export interface ApproveScheduleReqBody {
  maintenanceId: string
  action: ActionOfSupervisorAndAdmin
  rejection_reason?: string
}

export interface UpdateMaintenanceScheduleReqBody {
  maintenanceId: string
  action: ActionOfSupervisorAndAdmin
  completion_date?: string | Date
  notes?: string
}

export interface ApproveReportReqBody {
  maintenance_id: string
  action: ActionOfSupervisorAndAdmin
  rejection_reason?: string
}

export interface GetMyTasksReqQuery {
  page?: string
  limit?: string
  status?: MaintenanceStatus
}

export interface GetPendingApprovalsReqQuery {
  page?: string
  limit?: string
  status?: MaintenanceStatus
}

export interface GetMaintenanceListReqQuery {
  page?: string // Query từ URL luôn là string, controller sẽ parse ra number
  limit?: string
  status?: MaintenanceStatus
  priority?: PriorityLevel
}

export interface GetNotificationsReqQuery {
  page?: string
  limit?: string
  is_read?: boolean
}

export interface EquipmentFormData {
  equipment_id: string
  equipment_name: string
  equipment_code: string
  reason: string // Lý do bảo trì gốc
  old_parameters: Record<string, any> // Chỉ để xem
  rejection_reasons?: string[] // Nếu từng bị reject
}

//Lấy form thực thi (GET - response)
export interface ExecutionFormResponse {
  maintenance_id: string
  instrument: {
    _id: string
    name: string
    code: string
  }
  maintenance_type: MaintenanceType
  status: MaintenanceStatus
  equipment_updates: EquipmentFormData[]
}

// Gửi báo cáo (Submit Report)
export interface SubmitMaintenanceReportReqBody {
  maintenance_id: string
  repair_details: RepairDetail[] // Bắt buộc, phải đủ tất cả equipment
}

export interface RepairDetail {
  equipment_id: string
  repair_actions: string[] // Mảng string mô tả hành động (bắt buộc, không được rỗng)
}

//Duyệt Báo cáo
export interface ApproveReportReqBody {
  maintenance_id: string
  action: ActionOfSupervisorAndAdmin
  rejection_details?: RejectionDetail[] // Bắt buộc nếu reject, gắn lý do cho từng equipment
}

export interface RejectionDetail {
  equipment_id: string
  reason: string
}

//Khởi động lại Giàn khoan
export interface RestartInstrumentReqBody {
  instrument_id: string
}

export interface GetMaintenancesByInstrumentReqQuery {
  page?: string
  limit?: string
  status?: MaintenanceStatus
  priority?: PriorityLevel
}

export interface GetMaintenancesByInstrumentParams extends ParamsDictionary {
  instrument_id: string
}
