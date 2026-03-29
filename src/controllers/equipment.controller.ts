import { SearchEquipmentReqQuery } from './../models/requests/Equipment.request'
import { NextFunction, Request, Response } from 'express'
import HTTP_STATUS from '../constants/httpStatus'
import {
  CreateEquipmentReqBody,
  UpdateEquipmentReqBody,
  GetListEquipmentReqQuery,
  GetEquipmentsByInstrumentIdReqQuery,
  GetEquipmentMaintenanceHistoryReqQuery
} from '../models/requests/Equipment.request'
import equipmentService from '../services/equipment.service'
import { EQUIPMENT_MESSAGES } from '../constants/messages'
import { LocationType } from '../constants/enum'

export const createEquipmentController = async (req: Request<any, any, CreateEquipmentReqBody>, res: Response) => {
  const result = await equipmentService.createEquipment(req.body)
  return res.status(HTTP_STATUS.CREATED).json({
    message: EQUIPMENT_MESSAGES.CREATE_EQUIPMENT_SUCCESS,
    result
  })
}

export const updateEquipmentController = async (
  req: Request<{ id: string }, any, UpdateEquipmentReqBody>,
  res: Response
) => {
  const { id } = req.params
  const result = await equipmentService.updateEquipment(id, req.body)
  return res.status(HTTP_STATUS.OK).json({
    message: EQUIPMENT_MESSAGES.UPDATE_EQUIPMENT_SUCCESS,
    result
  })
}

export const deleteEquipmentController = async (req: Request<{ id: string }>, res: Response) => {
  const { id } = req.params
  await equipmentService.deleteEquipment(id)
  return res.status(HTTP_STATUS.OK).json({
    message: EQUIPMENT_MESSAGES.DELETE_EQUIPMENT_SUCCESS
  })
}

export const getEquipmentDetailController = async (req: Request<{ id: string }>, res: Response) => {
  const { id } = req.params
  const result = await equipmentService.getEquipmentById(id)

  if (!result) {
    return res.status(HTTP_STATUS.NOT_FOUND).json({
      message: EQUIPMENT_MESSAGES.EQUIPMENT_NOT_FOUND
    })
  }

  return res.status(HTTP_STATUS.OK).json({
    message: EQUIPMENT_MESSAGES.GET_EQUIPMENT_SUCCESS,
    result
  })
}

export const getListEquipmentController = async (
  req: Request<any, any, any, GetListEquipmentReqQuery>,
  res: Response
) => {
  const result = await equipmentService.getListEquipment(req.query)

  if (result.equipments.length === 0) {
    return res.status(HTTP_STATUS.OK).json({
      message: EQUIPMENT_MESSAGES.NO_EQUIPMENT_FOUND,
      result: {
        equipments: [],
        pagination: result.pagination,
        total: result.total
      }
    })
  }

  return res.status(HTTP_STATUS.OK).json({
    message: EQUIPMENT_MESSAGES.GET_ALL_EQUIPMENTS_SUCCESS,
    result: {
      equipments: result.equipments,
      pagination: result.pagination,
      total: result.total
    }
  })
}

export const searchEquipmentController = async (
  req: Request<any, any, any, SearchEquipmentReqQuery>,
  res: Response
) => {
  const query = req.query as SearchEquipmentReqQuery

  const result = await equipmentService.searchEquipment(query)

  return res.json({
    message: EQUIPMENT_MESSAGES.GET_ALL_EQUIPMENTS_SUCCESS,
    result
  })
}

export const getEquipmentsByWarehouseController = async (req: Request, res: Response) => {
  const { warehouseId } = req.params

  const page = Number(req.query.page) || 1
  const limit = Number(req.query.limit) || 10

  const result = await equipmentService.getEquipmentsByWarehouseService(warehouseId as string, page, limit)

  res.json({
    message: EQUIPMENT_MESSAGES.GET_EQUIPMENTS_BY_WAREHOUSE_SUCCESS,
    result
  })
}

export const transferEquipmentController = async (
  req: Request<{ id: string }, any, { location_type: LocationType; location_id: string }>,
  res: Response
) => {
  const { id } = req.params
  const { location_type, location_id } = req.body

  const result = await equipmentService.transferEquipment(id, location_type, location_id)

  res.json({
    message: EQUIPMENT_MESSAGES.TRANSFER_EQUIPMENT_SUCCESS,
    result
  })
}

export const getEquipmentsByInstrumentIdController = async (req: Request<{ instrumentId: string }>, res: Response) => {
  const { instrumentId } = req.params
  const result = await equipmentService.getEquipmentsByInstrumentId(instrumentId)
  res.json({
    message: EQUIPMENT_MESSAGES.GET_EQUIPMENTS_BY_INSTRUMENT_SUCCESS,
    result
  })
}

export const getEquipmentMaintenanceHistoryController = async (
  req: Request<{ id: string }, any, any, GetEquipmentMaintenanceHistoryReqQuery>,
  res: Response
) => {
  const { id } = req.params
  const result = await equipmentService.getEquipmentMaintenanceHistory(id, req.query)

  return res.status(HTTP_STATUS.OK).json({
    message:
      result.length === 0
        ? EQUIPMENT_MESSAGES.NO_EQUIPMENT_MAINTENANCE_HISTORY_FOUND
        : EQUIPMENT_MESSAGES.GET_EQUIPMENT_MAINTENANCE_HISTORY_SUCCESS,
    result
  })
}
