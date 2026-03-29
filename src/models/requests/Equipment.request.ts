export interface CreateEquipmentReqBody {
  name: string // Bắt buộc: 3-100 ký tự. Tránh ký tự đặc biệt, nên bao gồm tên thiết bị + vị trí (ví dụ: Mud Pump 01)
  type: string
  serial_number: string // Bắt buộc: Duy nhất (Unique). Định dạng: In hoa, không khoảng trắng, chỉ dùng chữ, số và dấu gạch ngang (-)
  model?: string
  manufacturer?: string
  installation_date?: Date // Không bắt buộc: Định dạng Date. Quy tắc: Phải <= ngày hiện tại (không thể lắp đặt ở tương lai)
  description?: string // Không bắt buộc: Tối đa 500 ký tự. Mô tả sơ lược về công năng hoặc tình trạng hiện tại
  inventory: string
}

export interface UpdateEquipmentReqBody {
  name?: string // Không bắt buộc: 3-100 ký tự. Tránh ký tự đặc biệt, nên bao gồm tên thiết bị + vị trí (ví dụ: Mud Pump 01)
  type?: string
  assigned_location?: string // Không bắt buộc nếu muốn cập nhật vị trí: Enum (Warehouse, Instrument, Inventory). Nếu cập nhật assigned_location thì phải kèm theo warehouse hoặc instrument tương ứng
  status?: string // Không bắt buộc: Enum (Active, Inactive, Maintenance). Mặc định khi tạo mới thường là 'Inactive'
  description?: string // Không bắt buộc: Tối đa 500 ký tự. Mô tả sơ lược về công năng hoặc tình trạng hiện tại
}

export interface GetEquipmentReqParams {
  id: string
}

export interface DeleteEquipmentReqParams {
  id: string
}

export interface GetListEquipmentReqQuery {
  page?: string
  limit?: string
  name?: string
  type?: string
  status?: string
  assigned_location?: string
}

export interface SearchEquipmentReqQuery {
  page?: string
  limit?: string
  name?: string
  type?: string
  status?: string
  assigned_location?: string
}

export interface TransferEquipmentReqBody {
  target_type: string
  target_id: string
}

export interface GetEquipmentsByInstrumentIdReqQuery {
  assign_location: string
}

export interface GetEquipmentMaintenanceHistoryReqQuery {
  startDate?: string
  endDate?: string
}
