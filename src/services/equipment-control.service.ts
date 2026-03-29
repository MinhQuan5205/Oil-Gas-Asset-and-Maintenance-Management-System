import {
  EquipmentControlModel,
  EquipmentControlStatus,
  IThresholdRule,
  IThresholds
} from '../models/schemas/EquipmentControl.schema'
import { InstrumentModel } from '../models/schemas/Instrument.schema'
import { EquipmentModel } from '../models/schemas/Equipment.schema'
import {
  EquipmentControlByInstrumentResponse,
  EquipmentControlEquipmentResponse,
  EquipmentControlResponse
} from '../models/response/EquipmentControl.response'
import {
  CreateEquipmentControlReqBody,
  UpdateEquipmentControlByEquipmentIdReqBody
} from '../models/requests/EquipmentControl.request'
import { eq } from 'lodash'

class EquipmentControlService {
  private readonly thresholdFields = ['warningAbove', 'warningBelow', 'errorAbove', 'errorBelow'] as const

  private toNumber(value: unknown): number | null {
    if (typeof value === 'number' && !Number.isNaN(value)) {
      return value
    }

    if (typeof value === 'string' && value.trim() !== '') {
      const parsed = Number(value)
      return Number.isNaN(parsed) ? null : parsed
    }

    return null
  }

  private evaluateStatus(
    sensors: Record<string, string | number>,
    thresholds?: IThresholds
  ): Extract<EquipmentControlStatus, 'active' | 'warning' | 'error'> {
    let hasWarning = false

    if (thresholds && Object.keys(thresholds).length > 0) {
      for (const sensorKey of Object.keys(thresholds)) {
        const rule = thresholds[sensorKey]
        const sensorValue = this.toNumber(sensors[sensorKey])

        if (!rule || sensorValue === null) {
          continue
        }

        if (
          (typeof rule.errorAbove === 'number' && sensorValue >= rule.errorAbove) ||
          (typeof rule.errorBelow === 'number' && sensorValue <= rule.errorBelow)
        ) {
          return 'warning'
        }

        if (
          (typeof rule.warningAbove === 'number' && sensorValue >= rule.warningAbove) ||
          (typeof rule.warningBelow === 'number' && sensorValue <= rule.warningBelow)
        ) {
          hasWarning = true
        }
      }

      return hasWarning ? 'warning' : 'active'
    }

    return 'active'
  }

  private getSafetyGap(baseValue: number): number {
    const magnitude = Math.abs(baseValue)
    return Math.max(0.1, magnitude * 0.05)
  }

  private buildWarningValue(rule: IThresholdRule, currentValue: number | null): number {
    const reference = currentValue ?? rule.warningAbove ?? rule.warningBelow ?? rule.errorAbove ?? rule.errorBelow ?? 1

    const gap = this.getSafetyGap(reference)

    if (typeof rule.warningAbove === 'number') {
      return rule.warningAbove + gap
    }

    if (typeof rule.warningBelow === 'number') {
      return rule.warningBelow - gap
    }

    if (typeof rule.errorAbove === 'number') {
      return rule.errorAbove + gap
    }

    if (typeof rule.errorBelow === 'number') {
      return rule.errorBelow - gap
    }

    return currentValue ?? 0
  }

  private buildSafeValue(rule: IThresholdRule, currentValue: number | null): number {
    const warningAbove = rule.warningAbove
    const warningBelow = rule.warningBelow

    if (typeof warningAbove === 'number' && typeof warningBelow === 'number') {
      return (warningAbove + warningBelow) / 2
    }

    if (typeof warningAbove === 'number') {
      return warningAbove - this.getSafetyGap(warningAbove)
    }

    if (typeof warningBelow === 'number') {
      return warningBelow + this.getSafetyGap(warningBelow)
    }

    if (typeof rule.errorAbove === 'number') {
      return rule.errorAbove - this.getSafetyGap(rule.errorAbove)
    }

    if (typeof rule.errorBelow === 'number') {
      return rule.errorBelow + this.getSafetyGap(rule.errorBelow)
    }

    return currentValue ?? 0
  }

  private mapEquipmentInfo(equipment: any): EquipmentControlEquipmentResponse | undefined {
    if (!equipment || typeof equipment !== 'object') {
      return undefined
    }

    return {
      _id: equipment._id.toString(),
      name: equipment.name,
      serial_number: equipment.serial_number,
      type: equipment.type,
      model: equipment.model,
      manufacturer: equipment.manufacturer,
      status: equipment.status
    }
  }

  private mapEquipmentControl(control: any): EquipmentControlResponse {
    const equipment = this.mapEquipmentInfo(control.equipment_id)

    return {
      _id: control._id.toString(),
      equipment_id: equipment?._id || control.equipment_id.toString(),
      name: equipment?.name || control.name,
      key: control.key,
      label: control.label,
      status: control.status,
      sensors: control.sensors,
      thresholds: control.thresholds
    }
  }

  /**
   * Get equipment control information by equipment ID
   * @param equipmentId - Equipment ObjectId
   * @returns Equipment control data with populated equipment details
   */
  async getEquipmentControlByEquipmentId(equipmentId: string): Promise<EquipmentControlResponse> {
    const control = await EquipmentControlModel.findOne({ equipment_id: equipmentId }).lean()

    if (!control) {
      throw new Error('Equipment control information not found')
    }

    return this.mapEquipmentControl(control)
  }

  /**
   * Get equipment control information by key (e.g., 'bop', 'crane')
   * @param key - Unique key identifier
   * @returns Equipment control data
   */
  async getEquipmentControlByKey(key: string, equipmentId: string): Promise<EquipmentControlResponse> {
    const equipment = await EquipmentModel.findById(equipmentId).where('status').in(['active', 'maintenance']).lean()

    if (!equipment) {
      throw new Error('No live data available for this equipment')
    }

    const control = await EquipmentControlModel.findOne({ key, equipment_id: equipmentId }).lean()

    if (!control) {
      throw new Error('Equipment control information not found')
    }

    return this.mapEquipmentControl(control)
  }

  /**
   * Get equipment control information by instrument ID
   * Since instrument is linked from equipment, we need to find equipment first
   * @param instrumentId - Instrument ObjectId
   * @returns Equipment control data
   */
  async getEquipmentControlByInstrumentId(instrumentId: string): Promise<EquipmentControlByInstrumentResponse> {
    // Find equipments that use this instrument
    const equipments = await EquipmentModel.find({ instrument: instrumentId }).select('_id').lean()

    if (!equipments.length) {
      throw new Error('No equipment found for this instrument')
    }

    const equipmentIds = equipments.map((e) => e._id)

    // Get control info for those equipments
    const controls = await EquipmentControlModel.find({
      equipment_id: { $in: equipmentIds }
    })
      .populate({ path: 'equipment_id', select: 'name status' })
      .lean()

    return {
      controls: controls.map((control) => this.mapEquipmentControl(control)),
      count: controls.length
    }
  }

  async getEquipmentControlByInstrumentId_NULL(): Promise<EquipmentControlByInstrumentResponse> {
    // Find equipments that use this instrument
    const equipments = await EquipmentModel.find({
      $or: [{ instrument: null }, { instrument: { $exists: false } }]
    })
      .select('_id name')
      .lean()

    if (!equipments.length) {
      throw new Error('No equipment without instrument found')
    }

    const equipmentIds = equipments.map((e) => e._id)

    // Get control info for those equipments
    const controls = await EquipmentControlModel.find({
      equipment_id: { $in: equipmentIds }
    })
      .populate({ path: 'equipment_id', select: 'name status' })
      .lean()

    return {
      controls: controls.map((control) => this.mapEquipmentControl(control)),
      count: controls.length
    }
  }

  /**
   * Get equipments by instrument ID and populate equipment control by equipment_id
   * @param instrumentId - Instrument ObjectId
   * @returns Equipment list with their control information
   */
  async getEquipmentsWithControlByInstrumentId(instrumentId: string): Promise<{
    instrument_id: string
    equipments: Array<{
      _id: string
      name: string
      serial_number: string
      status: string
      control_status: EquipmentControlStatus
    }>
    count: number
  }> {
    const controls = await EquipmentControlModel.find()
      .populate({
        path: 'equipment_id',
        match: { instrument: instrumentId }, // 🔥 filter theo instrument ở đây
        select: 'name serial_number status'
      })
      .lean()

    // ❗ loại bỏ những control không match instrument
    const filtered = controls.filter((c) => c.equipment_id)

    if (!filtered.length) {
      throw new Error('No equipment found for this instrument')
    }

    return {
      instrument_id: instrumentId,
      equipments: filtered.map((item: any) => ({
        _id: item.equipment_id._id.toString(),
        name: item.equipment_id.name,
        serial_number: item.equipment_id.serial_number,
        status: item.equipment_id.status,
        control_status: item.status // 🔥 status của EquipmentControl
      })),
      count: filtered.length
    }
  }

  /**
   * Get all equipment controls with optional status filter
   * @param filters - Optional status filter
   * @returns Array of equipment control data
   */
  async getAllEquipmentControls(filters?: { status?: string }): Promise<EquipmentControlResponse[]> {
    const query: any = {}

    if (filters?.status) {
      query.status = filters.status
    }

    const controls = await EquipmentControlModel.find(query).sort({ last_updated: -1 }).lean()

    return controls.map((control) => this.mapEquipmentControl(control))
  }

  /**
   * Get equipment controls with critical status (error or warning)
   * Useful for monitoring dashboard
   * @returns Array of equipment control data with issues
   */
  async getCriticalEquipmentControls(): Promise<EquipmentControlResponse[]> {
    const controls = await EquipmentControlModel.find({
      status: { $in: ['error', 'warning'] }
    })
      .sort({ status: -1, last_updated: -1 })
      .lean()

    return controls.map((control) => this.mapEquipmentControl(control))
  }

  async updateThresholds(equipmentId: string, thresholds: IThresholds): Promise<EquipmentControlResponse> {
    const control = await EquipmentControlModel.findOne({ equipment_id: equipmentId }).lean()

    if (!control) {
      throw new Error('Equipment control information not found')
    }

    const nextStatus = this.evaluateStatus(control.sensors || {}, thresholds)

    const updatedControl = await EquipmentControlModel.findOneAndUpdate(
      { equipment_id: equipmentId },
      {
        $set: {
          thresholds,
          status: nextStatus,
          last_updated: new Date()
        }
      },
      { new: true }
    ).lean()

    if (!updatedControl) {
      throw new Error('Equipment control information not found')
    }

    return this.mapEquipmentControl(updatedControl)
  }

  async updateSensors(
    equipmentId: string,
    sensors: Record<string, string | number>
  ): Promise<EquipmentControlResponse> {
    const control = await EquipmentControlModel.findOne({ equipment_id: equipmentId }).lean()

    if (!control) {
      throw new Error('Equipment control information not found')
    }

    const mergedSensors = {
      ...(control.sensors || {}),
      ...sensors
    }

    const nextStatus = this.evaluateStatus(mergedSensors, control.thresholds)

    const updatedControl = await EquipmentControlModel.findOneAndUpdate(
      { equipment_id: equipmentId },
      {
        $set: {
          sensors: mergedSensors,
          status: nextStatus,
          last_updated: new Date()
        }
      },
      { new: true }
    ).lean()

    if (!updatedControl) {
      throw new Error('Equipment control information not found')
    }

    return this.mapEquipmentControl(updatedControl)
  }

  async forceWarningByEquipmentId(equipmentId: string): Promise<void> {
    const control = await EquipmentControlModel.findOne({ equipment_id: equipmentId }).lean()

    if (!control) {
      throw new Error('Equipment control information not found')
    }

    const thresholds = control.thresholds || {}
    const thresholdKeys = Object.keys(thresholds)

    if (!thresholdKeys.length) {
      throw new Error('No threshold configuration available for this equipment control')
    }

    const nextSensors: Record<string, string | number> = {
      ...(control.sensors || {})
    }

    for (const sensorKey of thresholdKeys) {
      const rule = thresholds[sensorKey]

      if (!rule) {
        continue
      }

      const hasBoundary = this.thresholdFields.some((field) => typeof rule[field] === 'number')

      if (!hasBoundary) {
        continue
      }

      const currentValue = this.toNumber(nextSensors[sensorKey])
      nextSensors[sensorKey] = this.buildWarningValue(rule, currentValue)
    }

    await EquipmentControlModel.findOneAndUpdate(
      { equipment_id: equipmentId },
      {
        $set: {
          sensors: nextSensors,
          status: 'warning',
          last_updated: new Date()
        }
      }
    )
  }

  async forceNormalByEquipmentId(equipmentId: string): Promise<void> {
    const control = await EquipmentControlModel.findOne({ equipment_id: equipmentId }).lean()

    if (!control) {
      throw new Error('Equipment control information not found')
    }

    const thresholds = control.thresholds || {}
    const thresholdKeys = Object.keys(thresholds)

    if (!thresholdKeys.length) {
      throw new Error('No threshold configuration available for this equipment control')
    }

    const nextSensors: Record<string, string | number> = {
      ...(control.sensors || {})
    }

    for (const sensorKey of thresholdKeys) {
      const rule = thresholds[sensorKey]

      if (!rule) {
        continue
      }

      const hasBoundary = this.thresholdFields.some((field) => typeof rule[field] === 'number')

      if (!hasBoundary) {
        continue
      }

      const currentValue = this.toNumber(nextSensors[sensorKey])
      nextSensors[sensorKey] = this.buildSafeValue(rule, currentValue)
    }

    const nextStatus = this.evaluateStatus(nextSensors, thresholds)

    await EquipmentControlModel.findOneAndUpdate(
      { equipment_id: equipmentId },
      {
        $set: {
          sensors: nextSensors,
          status: nextStatus,
          last_updated: new Date()
        }
      }
    )
  }

  async createEquipmentControl(body: CreateEquipmentControlReqBody): Promise<EquipmentControlResponse> {
    const existingControl = await EquipmentControlModel.findOne({ equipment_id: body.equipment_id })

    if (existingControl) {
      throw new Error('Equipment control already exists for this equipment')
    }

    const control = await EquipmentControlModel.create({
      ...body,
      last_updated: new Date()
    })

    return this.mapEquipmentControl(control.toObject())
  }

  async updateEquipmentControlByEquipmentId(
    equipmentId: string,
    body: UpdateEquipmentControlByEquipmentIdReqBody
  ): Promise<EquipmentControlResponse> {
    const control = await EquipmentControlModel.findOneAndUpdate(
      { equipment_id: equipmentId },
      {
        $set: {
          ...body,
          last_updated: new Date()
        }
      },
      { new: true }
    ).lean()

    if (!control) {
      throw new Error('Equipment control not found')
    }

    return this.mapEquipmentControl(control)
  }

  async deleteEquipmentControl(id: string): Promise<void> {
    const result = await EquipmentControlModel.findByIdAndDelete(id)

    if (!result) {
      throw new Error('Equipment control not found')
    }
  }
}

const equipmentControlService = new EquipmentControlService()
export default equipmentControlService
