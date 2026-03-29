export interface EquipmentControlEquipmentResponse {
  _id: string
  name?: string
  serial_number?: string
  type?: string
  model?: string
  manufacturer?: string
  status?: string
}

export interface EquipmentControlResponse {
  _id: string
  equipment_id: string
  name: string
  key: string
  label: string
  status: 'active' | 'inactive' | 'warning'
  sensors: SensorResponse // flexible object instead of array
  thresholds?: Record<string, ThresholdRuleResponse>
}

export interface SensorResponse {
  [key: string]: string | number // flexible sensor data
}

export interface ThresholdRuleResponse {
  warningAbove?: number
  warningBelow?: number
  unit?: string
  message?: string
}

export interface EquipmentControlByInstrumentResponse {
  controls: EquipmentControlResponse[]
  count: number
}
