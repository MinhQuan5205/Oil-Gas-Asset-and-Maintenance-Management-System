import { ParamsDictionary } from 'express-serve-static-core'
import { Request, Response } from 'express'
import HTTP_STATUS from '../constants/httpStatus'
import {
  CreateInventoryReqBody,
  GetInventoryReportReqQuery,
  GetListInventoryReqParams,
  UpdateInventoryReqBody
} from '../models/requests/Inventory.request'
import inventoryService from '../services/inventory.service'
import { INVENTORY_MESSAGES, WAREHOUSE_MESSAGES } from '../constants/messages'
import { EquipmentType } from '../constants/enum'

export const createInventoryController = async (req: Request<any, any, CreateInventoryReqBody>, res: Response) => {
  const result = await inventoryService.createInventory(req.body)

  return res.status(HTTP_STATUS.CREATED).json({
    message: INVENTORY_MESSAGES.CREATE_INVENTORY_SUCCESS,
    result
  })
}

export const updateInventoryController = async (
  req: Request<{ id: string }, any, UpdateInventoryReqBody>,
  res: Response
) => {
  const { id } = req.params
  const { type, quantity_range } = req.body

  const updateData: any = {}
  if (type) updateData.type = type as EquipmentType
  if (quantity_range !== undefined) updateData.quantity_range = quantity_range

  const result = await inventoryService.updateInventory(id, updateData)

  return res.status(HTTP_STATUS.OK).json({
    message: INVENTORY_MESSAGES.UPDATE_INVENTORY_SUCCESS,
    result
  })
}

export const deleteInventoryController = async (req: Request<{ id: string }>, res: Response) => {
  const { id } = req.params

  const result = await inventoryService.deleteInventory(id)

  return res.status(HTTP_STATUS.OK).json({
    message: INVENTORY_MESSAGES.DELETE_INVENTORY_SUCCESS,
    result
  })
}

export const getInventoryReportController = async (
  req: Request<any, any, any, GetInventoryReportReqQuery>,
  res: Response
) => {
  const { item_type, min_quantity, max_quantity } = req.query

  const filters = {
    ...(item_type && { item_type: item_type as string }),
    ...(min_quantity && { min_quantity: Number(min_quantity) }),
    ...(max_quantity && { max_quantity: Number(max_quantity) })
  }

  const result = await inventoryService.getInventoryReport(filters)

  if (result.items.length === 0) {
    return res.status(HTTP_STATUS.OK).json({
      message: INVENTORY_MESSAGES.NO_INVENTORY_AVAILABLE,
      result: result.items
    })
  }

  return res.status(HTTP_STATUS.OK).json({
    message: INVENTORY_MESSAGES.GET_INVENTORY_REPORT_SUCCESS,
    result: result.items
  })
}

export const getAllInventoryController = async (
  req: Request<ParamsDictionary, any, any, GetListInventoryReqParams>,
  res: Response
) => {
  const { page = 1, limit = 10, is_active } = req.query
  const result = await inventoryService.getAllInventory({ page, limit, is_active })

  return res.status(HTTP_STATUS.OK).json({
    message: INVENTORY_MESSAGES.GET_LIST_INVENTORY_SUCCESS,
    result: {
      inventories: result.inventory,
      pagination: {
        total: result.total,
        page: result.page,
        limit: result.limit,
        total_pages: result.total_pages
      }
    }
  })
}
