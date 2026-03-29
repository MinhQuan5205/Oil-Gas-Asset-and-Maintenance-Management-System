import { ParamsDictionary } from 'express-serve-static-core'
import { InstrumentLocationType, InstrumentStatus, MaintenanceType, PriorityLevel } from '../../constants/enum'

export interface CreateInstrumentReqBody {
  name: string
  code: string
  type: string
  equipment_ids?: string[]
  engineerResponsible_ids?: string[]
  primarySupervisor_id: string
  location: InstrumentLocationType
  manufacturer: string
  model: string
  installation_date?: Date | string
  status?: InstrumentStatus
  description?: string
  is_active?: boolean
}

export interface UpdateInstrumentReqBody {
  name?: string
  type?: string
  equipment_ids?: string[]
  engineerResponsible_ids?: string[]
  location?: InstrumentLocationType
  installation_date?: Date | string
  status?: InstrumentStatus.Inactive | InstrumentStatus.Active
  description?: string
  is_active?: boolean
}

export interface GetListInstrumentReqQuery {
  memberId?: string
  page?: number
  limit?: number
  status?: string
  code?: string
}

export interface ScheduleMaintenanceParams extends ParamsDictionary {
  id: string
}

//Dữ liệu từ client gửi lên
//Chứa các field cần thiết
export interface ScheduleMaintenanceReqBody {
  maintenanceType: MaintenanceType
  priority: PriorityLevel
  scheduledDate: Date | string
  responsibleEngineer: string
  notes?: string
}

//Dữ liệu đã validate/transform dùng trong nội bộ
interface ScheduleMaintenanceReqDTO {
  instrumentId: string
  maintenanceType: MaintenanceType
  priority?: PriorityLevel
  scheduledDate: string | Date
  responsibleEngineer?: string | null
  scheduledBy?: string | null
  notes?: string
}

export interface UpdateMaintenanceStatusParams extends ParamsDictionary {
  id: string
}

export interface UpdateMaintenanceStatusReqBody {
  status: string
  actualCompletionDate?: Date | string
  notes?: string
}

export interface ViewMaintenanceHistoryReqQuery {
  instrument_id?: string // Ít nhất 1 trong 2 phải có
  equipment_id?: string // Ít nhất 1 trong 2 phải có
}
export interface GetInstrumentParams extends ParamsDictionary {
  id: string
}

export interface GetEngineerParams extends ParamsDictionary {
  engineerId: string
}

export interface ViewMaintenanceHistoryReqQuery {
  instrument_id?: string // Ít nhất 1 trong 2 phải có
  equipment_id?: string // Ít nhất 1 trong 2 phải có
}
export interface GetAllInstrumentsReqQuery {
  page?: string
  limit?: string
  member_id?: string
}
export interface GetDeletedInstrumentsReqQuery {
  page?: string
  limit?: string
  search?: string
  sort_by?: 'deletedAt' | 'name' | 'code'
  sort_order?: 'asc' | 'desc'
}
