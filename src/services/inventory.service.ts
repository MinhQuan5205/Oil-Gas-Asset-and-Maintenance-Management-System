import { InventoryModel } from '../models/schemas/Inventory.schema'
import { EquipmentModel } from '../models/schemas/Equipment.schema'
import { WareHouseModel } from '../models/schemas/Warehouse.schema'
import { CreateInventoryRes, InventoryReportResponse } from '../models/response/Inventory.response'
import { EquipmentType } from '../constants/enum'
import { Types } from 'mongoose'
import { GetListInventoryReqParams } from '../models/requests/Inventory.request'

export interface CreateInventoryDto {
  type: EquipmentType
}

export interface UpdateInventoryDto {
  type?: EquipmentType
  quantity_range?: number
}

export interface GetInventoryReportDto {
  item_type?: string
  min_quantity?: number
  max_quantity?: number
}

class InventoryService {
  async createInventory(payload: CreateInventoryRes) {
    const inventory = await InventoryModel.findOne({ name: payload.name }).lean()

    if (inventory) {
      throw new Error('Inventory with the same name already exists')
    }
    const newInventory = await InventoryModel.create({
      name: payload.name,
      quantity_range: payload.quantity_range || 0
    })

    return newInventory
  }

  async updateInventory(id: string, data: UpdateInventoryDto) {
    const inventory = await InventoryModel.findById(id)

    if (!inventory) {
      throw new Error('Inventory not found')
    }

    const updatedInventory = await InventoryModel.findByIdAndUpdate(id, { $set: data }, { new: true })

    return updatedInventory
  }

  async deleteInventory(id: string) {
    const inventory = await InventoryModel.findById(id)

    if (!inventory) {
      throw new Error('Inventory not found')
    }

    await InventoryModel.findByIdAndDelete(id)

    return { message: 'Inventory deleted successfully' }
  }

  async getAllInventory(query: GetListInventoryReqParams) {
    const page = query.page ?? 1
    const limit = query.limit ?? 10
    const skip = (page - 1) * limit

    const filter: any = {}

    const [inventory, total] = await Promise.all([
      WareHouseModel.find(filter).select('_id name quantity_range').sort({ name: 1 }).skip(skip).limit(limit).lean(),
      WareHouseModel.countDocuments(filter)
    ])

    return {
      inventory,
      total,
      page,
      limit,
      total_pages: Math.ceil(total / limit)
    }
  }

  async getInventoryReport(filters: GetInventoryReportDto): Promise<InventoryReportResponse> {
    const { item_type, min_quantity, max_quantity } = filters

    // Build query filter
    const query: any = {}

    if (item_type) {
      query.type = item_type
    }

    if (min_quantity !== undefined || max_quantity !== undefined) {
      query.quantity_range = {}
      if (min_quantity !== undefined) {
        query.quantity_range.$gte = min_quantity
      }
      if (max_quantity !== undefined) {
        query.quantity_range.$lte = max_quantity
      }
    }

    // Get inventory items with equipment details
    const inventoryItems = await InventoryModel.find(query)

    if (!inventoryItems || inventoryItems.length === 0) {
      return {
        items: [],
        message: 'No inventory available'
      }
    }

    // Format response
    const items = inventoryItems.map((item: any) => ({
      type: item.type,
      quantity: item.quantity_range
    }))

    return {
      items
    }
  }
}

export default new InventoryService()
