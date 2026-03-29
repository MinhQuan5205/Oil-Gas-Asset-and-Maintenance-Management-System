export interface EquipmentGetListResponse {
  equipments: {
    id: string
    name: string
    type: string
    status: string
    serial_number: string
    assigned_location: string
    last_maintenance_date?: Date
  }[]
  total: number
  pagination: {
    page: number
    limit: number
    total_pages: number
  }
}

export interface IEquipmentGetByInstrumentResponse {
  equipments: {
    _id: string
    name: string
    type: string
    serial_number: string
    assigned_location: string
    status: string
  }[]
  count: number
}
