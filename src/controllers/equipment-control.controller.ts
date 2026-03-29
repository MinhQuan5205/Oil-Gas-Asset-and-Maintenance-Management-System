import { Request, Response } from 'express'
import HTTP_STATUS from '../constants/httpStatus'
import equipmentControlService from '../services/equipment-control.service'
import {
  CreateEquipmentControlReqBody,
  EquipmentControlIdParams,
  GetEquipmentControlParams,
  GetEquipmentControlQuery,
  UpdateEquipmentControlReqBody,
  UpdateEquipmentControlByEquipmentIdReqBody,
  UpdateSensorsReqBody,
  UpdateThresholdsReqBody
} from '../models/requests/EquipmentControl.request'

/**
 * View equipment control information by equipment ID
 * Actor: Admin, Supervisor, Engineer, Field Operator
 * Input: Equipment ID
 * Output: Control parameters, operational settings, alarms, current status, and alerts
 */
export const viewEquipmentControlController = async (
  req: Request<GetEquipmentControlParams, any, any, GetEquipmentControlQuery>,
  res: Response
) => {
  const { equipmentId, instrumentId } = req.params

  let result

  if (equipmentId) {
    result = await equipmentControlService.getEquipmentControlByEquipmentId(equipmentId)

    if (result.status === 'inactive') {
      return res.status(HTTP_STATUS.OK).json({
        message: 'No live data available. ',
        result
      })
    }
  } else if (instrumentId) {
    result = await equipmentControlService.getEquipmentControlByInstrumentId(instrumentId)

    const inactiveControls = result.controls.filter((c) => c.status === 'inactive')
    if (inactiveControls.length === result.count) {
      return res.status(HTTP_STATUS.OK).json({
        message: 'No live data available',
        result
      })
    }
  } else {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      message: 'Equipment ID or Instrument ID is required'
    })
  }

  return res.status(HTTP_STATUS.OK).json({
    message: 'Get equipment control information successfully',
    result
  })
}

/**
 * View equipments by instrument ID and include equipment control data by equipment_id
 * Actor: Admin, Supervisor, Engineer, Field Operator
 * Input: Instrument ID
 * Output: Equipment information with equipment control data
 */
export const viewEquipmentsWithControlByInstrumentController = async (
  req: Request<{ instrumentId: string }>,
  res: Response
) => {
  const { instrumentId } = req.params
  const result = await equipmentControlService.getEquipmentsWithControlByInstrumentId(instrumentId)

  return res.status(HTTP_STATUS.OK).json({
    message: 'Get equipment with equipment control information successfully',
    result
  })
}

/**
 * View equipment control information by key
 * Actor: Admin, Supervisor, Engineer, Field Operator
 * Input: Equipment key (e.g., 'bop', 'crane')
 * Output: Control parameters, operational settings, alarms, current status, and alerts
 */
export const viewEquipmentControlByKeyController = async (
  req: Request<{ key: string; equipmentId: string }>,
  res: Response
) => {
  const { key, equipmentId } = req.params
  const result = await equipmentControlService.getEquipmentControlByKey(key, equipmentId)

  // Check if equipment is offline
  if (result.status === 'inactive') {
    return res.status(HTTP_STATUS.OK).json({
      message: 'No live data available.',
      result
    })
  }

  return res.status(HTTP_STATUS.OK).json({
    message: 'Get equipment control information successfully',
    result
  })
}

/**
 * View all equipment controls with optional status filter
 * Actor: Admin, Supervisor, Engineer
 * Output: List of all equipment control information
 */
export const viewAllEquipmentControlsController = async (
  req: Request<any, any, any, GetEquipmentControlQuery>,
  res: Response
) => {
  const { status } = req.query
  const result = await equipmentControlService.getAllEquipmentControls({ status })

  return res.status(HTTP_STATUS.OK).json({
    message: 'Get all equipment controls successfully',
    result: {
      total: result.length,
      controls: result
    }
  })
}

/**
 * View critical equipment controls (error or warning status)
 * Actor: Admin, Supervisor, Engineer
 * Output: List of equipment with critical status
 */
export const viewCriticalEquipmentControlsController = async (req: Request, res: Response) => {
  const result = await equipmentControlService.getCriticalEquipmentControls()

  return res.status(HTTP_STATUS.OK).json({
    message: 'Get critical equipment controls successfully',
    result: {
      total: result.length,
      controls: result
    }
  })
}

/**
 * Update thresholds by equipment ID
 * Actor: Admin, Supervisor, Engineer
 * Input: Dynamic threshold rules per sensor
 */
export const updateEquipmentControlThresholdsController = async (
  req: Request<{ equipmentId: string }, any, UpdateThresholdsReqBody>,
  res: Response
) => {
  const { equipmentId } = req.params
  const { thresholds } = req.body

  const result = await equipmentControlService.updateThresholds(equipmentId, thresholds)

  return res.status(HTTP_STATUS.OK).json({
    message: 'Update equipment control thresholds successfully',
    result
  })
}

/**
 * Update sensors by equipment ID and auto-evaluate status
 * Actor: Admin, Supervisor, Engineer, Field Operator
 * Input: Dynamic sensor values
 */
export const updateEquipmentControlSensorsController = async (
  req: Request<{ equipmentId: string }, any, UpdateSensorsReqBody>,
  res: Response
) => {
  const { equipmentId } = req.params
  const { sensors } = req.body

  const result = await equipmentControlService.updateSensors(equipmentId, sensors)

  return res.status(HTTP_STATUS.OK).json({
    message: 'Update equipment control sensors successfully',
    result
  })
}

/**
 * Force sensor values to exceed warning threshold and mark equipment control as warning
 * Input: equipment_id
 * Output: no content
 */
export const forceEquipmentControlWarningController = async (req: Request<{ id: string }>, res: Response) => {
  const { id } = req.params
  await equipmentControlService.forceWarningByEquipmentId(id)

  return res.status(HTTP_STATUS.NO_CONTENT).send()
}

/**
 * Force sensor values to be in safe threshold range
 * Input: equipment_id
 * Output: no content
 */
export const forceEquipmentControlNormalController = async (req: Request<{ id: string }>, res: Response) => {
  const { id } = req.params
  await equipmentControlService.forceNormalByEquipmentId(id)

  return res.status(HTTP_STATUS.NO_CONTENT).send()
}

/**
 * Create equipment control
 * Actor: Admin
 */
export const createEquipmentControlController = async (
  req: Request<any, any, CreateEquipmentControlReqBody>,
  res: Response
) => {
  const result = await equipmentControlService.createEquipmentControl(req.body)

  return res.status(HTTP_STATUS.CREATED).json({
    message: 'Create equipment control successfully',
    result
  })
}

/**
 * Update equipment control
 * Actor: Admin, Supervisor
 */
export const updateEquipmentControlByEquipmentIdController = async (
  req: Request<{ equipmentId: string }, any, UpdateEquipmentControlByEquipmentIdReqBody>,
  res: Response
) => {
  const { equipmentId } = req.params
  const result = await equipmentControlService.updateEquipmentControlByEquipmentId(equipmentId, req.body)

  return res.status(HTTP_STATUS.OK).json({
    message: 'Update equipment control successfully',
    result
  })
}

/**
 * Delete equipment control
 * Actor: Admin
 */
export const deleteEquipmentControlController = async (req: Request<EquipmentControlIdParams>, res: Response) => {
  const { id } = req.params
  await equipmentControlService.deleteEquipmentControl(id)

  return res.status(HTTP_STATUS.OK).json({
    message: 'Delete equipment control successfully'
  })
}

export const viewEquipmentsByInstrument_NULLController = async (req: Request, res: Response) => {
  const result = await equipmentControlService.getEquipmentControlByInstrumentId_NULL()

  return res.status(HTTP_STATUS.OK).json({
    message: 'Get equipment with equipment control information successfully',
    result
  })
}
