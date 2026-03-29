export interface GetInventoryReportReqQuery {
  item_type?: string
  min_quantity?: string
  max_quantity?: string
}

export interface UpdateInventoryReqBody {
  type?: string
  quantity_range?: number
}

export interface CreateInventoryReqBody {
  name: string
  quantity_range: number
}

export interface GetListInventoryReqParams {
  page: number
  limit: number
  is_active?: boolean
}
