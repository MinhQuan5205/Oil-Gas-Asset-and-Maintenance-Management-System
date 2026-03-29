export interface InventoryReportResponse {
  items: {
    type: string
    quantity: number
  }[]
  message?: string
}

export interface CreateInventoryRes {
  name: string
  quantity_range: number
  type?: string
  date_received?: Date
}
