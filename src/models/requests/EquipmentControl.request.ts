export interface GetEquipmentControlParams {
  equipmentId?: string
  instrumentId?: string
}

export interface GetEquipmentControlQuery {
  status?: 'active' | 'inactive' | 'warning' | 'error'
}

export interface ThresholdRuleReqBody {
  warningAbove?: number
  warningBelow?: number
  unit?: string
  message?: string
}

export interface UpdateThresholdsReqBody {
  thresholds: Record<string, ThresholdRuleReqBody>
}

export interface UpdateSensorsReqBody {
  sensors: Record<string, string | number>
}

export interface EquipmentControlEquipmentIdReqBody {
  equipment_id: string
}

export interface CreateEquipmentControlReqBody {
  equipment_id: string
  key: string
  label: string
  status: 'active' | 'inactive' | 'warning'
  sensors: Record<string, string | number>
  thresholds?: Record<
    string,
    {
      warningAbove?: number
      unit?: string
      message?: string
    }
  >
}

export interface UpdateEquipmentControlReqBody {
  equipment_id?: string
  key?: string
  label?: string
  status?: 'active' | 'inactive' | 'warning'
  sensors?: Record<string, string | number>
  thresholds?: Record<
    string,
    {
      warningAbove?: number
      unit?: string
      message?: string
    }
  >
}

export interface UpdateEquipmentControlByEquipmentIdReqBody {
  key?: string
  label?: string
  sensors?: Record<string, string | number>
  thresholds?: Record<
    string,
    {
      warningAbove?: number
      unit?: string
      message?: string
    }
  >
}

export interface EquipmentControlIdParams {
  id: string
}
