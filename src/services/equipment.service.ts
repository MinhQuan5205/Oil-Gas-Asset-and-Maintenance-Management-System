import { EquipmentGetListResponse } from '../models/response/Equipment.response'
import { EquipmentStatus, EquipmentType, InstrumentStatus, LocationType } from '../constants/enum'
import mongoose, { model } from 'mongoose'
import {
  CreateEquipmentReqBody,
  SearchEquipmentReqQuery,
  TransferEquipmentReqBody
} from '../models/requests/Equipment.request'
import { IEquipmentGetByInstrumentResponse } from '../models/response/Equipment.response'
import { EquipmentModel, IEquipment } from '../models/schemas/Equipment.schema'
import { ObjectId } from 'mongodb'
import { Types } from 'mongoose'
import { EquipmentTypeModel } from '../models/schemas/EquipmentType.schema'
import { InstrumentModel } from '../models/schemas/Instrument.schema'
import { WareHouseModel } from '../models/schemas/Warehouse.schema'
import { MaintenanceScheduleModel } from '../models/schemas/MaintenanceSchedule.schema'
import e from 'express'
import { EQUIPMENT_MESSAGES } from '../constants/messages'
import { ErrorWithStatus } from '../models/Errors'
import HTTP_STATUS from '../constants/httpStatus'
import { serialize } from 'v8'
import { GetEquipmentMaintenanceHistoryReqQuery } from '../models/requests/Equipment.request'
import { eq, filter } from 'lodash'
import { buildFilter } from '../utils/buildFilter'
import { EquipmentControlModel } from '../models/schemas/EquipmentControl.schema'

class EquipmentService {
  async isSerialNumberExisted(serial_number: string): Promise<boolean> {
    const equipment = await EquipmentModel.findOne({ serial_number }).lean()
    return Boolean(equipment)
  }

  async isEquipmentNameExisted(name: string): Promise<boolean> {
    const equipment = await EquipmentModel.findOne({ name }).lean()
    return Boolean(equipment)
  }

  async createEquipment(payload: CreateEquipmentReqBody) {
    const { name, type, serial_number, model, manufacturer, installation_date, description, inventory } = payload

    const isSerialExist = await this.isSerialNumberExisted(serial_number)
    if (isSerialExist) {
      throw new Error(EQUIPMENT_MESSAGES.SERIAL_NUMBER_ALREADY_EXISTS)
    }

    const equipmentTypeExist = await EquipmentTypeModel.findById(type).lean()
    if (!equipmentTypeExist) {
      throw new Error(EQUIPMENT_MESSAGES.EQUIPMENT_TYPE_NOT_FOUND)
    }

    const newEquipment = await EquipmentModel.create({
      name,
      type: equipmentTypeExist._id,
      serial_number,
      model,
      manufacturer,
      installation_date,
      description,
      inventory: inventory ? new Types.ObjectId(inventory) : undefined

      // warehouse: warehouse ? new mongoose.Types.ObjectId(warehouse._id) : undefined,
      // instrument: instrument ? new mongoose.Types.ObjectId(instrument._id) : undefined
    })

    await EquipmentControlModel.create({
      equipment_id: newEquipment._id,
      label: newEquipment.name,
      status: 'active',
      last_updated: new Date()
    })

    return {
      id: newEquipment._id,
      name: newEquipment.name,
      type: equipmentTypeExist.name,
      serial_number: newEquipment.serial_number,
      model: newEquipment.model,
      manufacturer: newEquipment.manufacturer,
      installation_date: newEquipment.installation_date,
      assigned_location: newEquipment.assigned_location,
      inventory: newEquipment.inventory,
      description: newEquipment.description
    }
  }

  async getEquipmentById(id: string) {
    const equipment = await EquipmentModel.findById(id)
      .populate({
        path: 'type',
        select: 'name'
      })
      .lean()
    return equipment
  }

  async getAllEquipments() {
    const equipments = await EquipmentModel.find()
      .populate({
        path: 'type',
        select: 'name'
      })
      .lean()
    return equipments
  }

  async updateEquipment(id: string, payload: any) {
    const existedEquipment = await EquipmentModel.findById(id)
    if (!existedEquipment) {
      throw new Error(EQUIPMENT_MESSAGES.EQUIPMENT_NOT_FOUND)
    }

    // Check if serial_number is being updated and if it already exists
    if (payload.serial_number && payload.serial_number !== existedEquipment.serial_number) {
      const isSerialExist = await EquipmentModel.exists({
        serial_number: payload.serial_number,
        _id: { $ne: new ObjectId(id) }
      })
      if (isSerialExist) {
        throw new Error(EQUIPMENT_MESSAGES.SERIAL_NUMBER_ALREADY_EXISTS)
      }
    }

    if (payload.status && payload.status !== existedEquipment.status) {
      // 1. NGĂN CHẶN CẬP NHẬT THÀNH "MAINTENANCE" BẰNG TAY
      if (payload.status === EquipmentStatus.Maintenance) {
        throw new Error(EQUIPMENT_MESSAGES.CANNOT_MANUALLY_UPDATE_STATUS_TO_MAINTENANCE)
      }

      // 2. NGĂN CHẶN ĐỔI TRẠNG THÁI KHI MÁY ĐANG ĐƯỢC BẢO TRÌ
      // Nếu máy đang nằm trong 1 đơn bảo trì, phải đợi nghiệm thu xong mới được đổi status!
      if (existedEquipment.status === EquipmentStatus.Maintenance) {
        throw new Error(EQUIPMENT_MESSAGES.EQUIPMENT_LOCKED_BY_MAINTENANCE)
      }

      // 3. NGĂN CHẶN NẾU GIÀN KHOAN CHỦ QUẢN ĐANG BẢO TRÌ
      // Nếu máy này đang gắn trên 1 giàn khoan, và giàn khoan đó đang bảo trì, thì không được đổi vào status của máy!
      if (existedEquipment.instrument) {
        const parentInstrument = await InstrumentModel.findById(existedEquipment.instrument).lean()
        if (parentInstrument && parentInstrument.status === InstrumentStatus.Maintenance) {
          throw new Error(EQUIPMENT_MESSAGES.HOST_INSTRUMENT_UNDER_MAINTENANCE)
        }
      }
    }

    //update equipment
    const updatedEquipment = await EquipmentModel.findByIdAndUpdate(id, { $set: payload }, { new: true })
    return {
      id: updatedEquipment!._id,
      name: updatedEquipment!.name,
      type: updatedEquipment!.type,
      model: updatedEquipment!.model,
      manufacturer: updatedEquipment!.manufacturer,
      serial_number: updatedEquipment!.serial_number,
      installation_date: updatedEquipment!.installation_date,
      assigned_location: updatedEquipment!.assigned_location,
      status: updatedEquipment!.status,
      description: updatedEquipment!.description,
      warehouse: updatedEquipment!.warehouse?._id,
      instrument: updatedEquipment!.instrument?._id,
      inventory: updatedEquipment!.inventory?._id
    }
  }

  async deleteEquipment(id: string) {
    const equipment = await EquipmentModel.findById(id)
    if (!equipment) {
      throw new Error(EQUIPMENT_MESSAGES.EQUIPMENT_NOT_FOUND)
    }

    // Check if equipment is Active (status = 0) - cannot delete active equipment
    if (equipment.status === EquipmentStatus.Active) {
      throw new Error(EQUIPMENT_MESSAGES.EQUIPMENT_ACTIVE_CANNOT_DELETE)
    }

    const result = await EquipmentModel.findByIdAndDelete(id)
    return result
  }

  async getListEquipment(payload: any): Promise<EquipmentGetListResponse> {
    const regexFilters = ['name', 'type', 'status', 'assigned_location']
    const ignoreFields = ['page', 'limit']
    const filter = buildFilter(payload, regexFilters, ignoreFields)

    let query = EquipmentModel.find(filter)
      .select('_id name type status serial_number assigned_location last_maintenance_date')
      .populate({
        path: 'type',
        select: 'name'
      })
      .sort({ createdAt: -1 })
      .lean()

    const isPaginated = payload.page !== undefined || payload.limit !== undefined

    const pagination = {
      page: 1,
      limit: 0,
      total_pages: 0
    }

    if (isPaginated) {
      pagination.page = Number(payload.page) || 1
      pagination.limit = Number(payload.limit) || 10
      const skip = (pagination.page - 1) * pagination.limit
      query = query.skip(skip).limit(pagination.limit)
    } else {
      query = query.limit(2000)
    }

    const [equipments, totalItems] = await Promise.all([query, EquipmentModel.countDocuments(filter)])

    if (isPaginated) {
      pagination.total_pages = Math.ceil(totalItems / pagination.limit) || 1
    }

    return {
      equipments: equipments.map((equipment: any) => ({
        id: equipment._id.toString(),
        name: equipment.name,
        type: equipment.type?.name || null,
        status: equipment.status,
        serial_number: equipment.serial_number,
        assigned_location: equipment.assigned_location,
        last_maintenance_date: equipment.last_maintenance_date ?? null
      })),
      total: totalItems,
      pagination: pagination
    }
  }

  async searchEquipment(payload: SearchEquipmentReqQuery) {
    const regexFields = ['name', 'serial_number', 'model', 'manufacturer']
    const ignoreFields = ['page', 'limit']

    const filter = buildFilter(payload, regexFields, ignoreFields)

    let query = EquipmentModel.find(filter)
      .populate('type', 'name') // Lấy name của Type
      .populate('warehouse', 'name') // Lấy name của Warehouse
      .sort({ createdAt: -1 }) // Mới nhất lên đầu
      .lean()

    const isPaginated = payload.page !== undefined || payload.limit !== undefined
    let page = 1
    let limit = 0

    if (isPaginated) {
      page = Number(payload.page) || 1
      limit = Number(payload.limit) || 10
      const skip = (page - 1) * limit
      query = query.skip(skip).limit(limit)
    } else {
      query = query.limit(2000)
    }

    const [equipments, totalItems] = await Promise.all([query, EquipmentModel.countDocuments(filter)])

    const response: any = {
      items: equipments,
      total_items: totalItems
    }

    if (isPaginated) {
      response.pagination = {
        page,
        limit,
        total_pages: Math.ceil(totalItems / limit) || 1
      }
    }

    return response
  }

  async getEquipmentsByWarehouseService(warehouseId: string, page: number, limit: number) {
    const skip = (page - 1) * limit

    const [equipments, total] = await Promise.all([
      EquipmentModel.find({
        warehouse: new Types.ObjectId(warehouseId)
      })
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 }),

      EquipmentModel.countDocuments({
        warehouse: new Types.ObjectId(warehouseId)
      })
    ])

    return {
      equipments,
      pagination: {
        page,
        limit,
        total,
        total_pages: Math.ceil(total / limit)
      }
    }
  }

  async transferEquipment(equipment_id: string, location_type: LocationType, location_id: string) {
    const equipment = await EquipmentModel.findById(equipment_id)

    if (!equipment) {
      throw new Error(EQUIPMENT_MESSAGES.EQUIPMENT_NOT_FOUND)
    }

    if (equipment.instrument) {
      const currentInstrument = await InstrumentModel.findById(equipment.instrument).lean()

      if (currentInstrument && currentInstrument.status === InstrumentStatus.Maintenance) {
        throw new Error(EQUIPMENT_MESSAGES.EQUIPMENT_IN_INS_WITH_STATUS_MAINTENANCE_NOT_TRANSFER_OUT)
      }
      await InstrumentModel.findByIdAndUpdate(
        equipment.instrument,
        { $pull: { equipment_ids: equipment_id } },
        { new: true }
      )
    }

    if (location_type === LocationType.WAREHOUSE) {
      const warehouse = await WareHouseModel.findById(location_id)

      if (!warehouse) {
        throw new Error(EQUIPMENT_MESSAGES.WAREHOUSE_NOT_FOUND)
      }

      equipment.set({
        warehouse: location_id,
        instrument: null,
        inventory: null,
        assigned_location: LocationType.WAREHOUSE,
        status: EquipmentStatus.Active
      })
    }

    if (location_type === LocationType.INSTRUMENT) {
      const targetInstrument = await InstrumentModel.findById(location_id).lean()

      if (!targetInstrument) {
        throw new Error(EQUIPMENT_MESSAGES.INSTRUMENT_NOT_FOUND)
      }

      if (targetInstrument.status === InstrumentStatus.Maintenance) {
        throw new Error(EQUIPMENT_MESSAGES.EQUIPMENT_IN_INS_WITH_STATUS_MAINTENANCE_NOT_TRANSFER_IN)
      }

      equipment.set({
        instrument: location_id,
        warehouse: null,
        inventory: null,
        assigned_location: LocationType.INSTRUMENT,
        status: EquipmentStatus.Active
      })

      await InstrumentModel.findByIdAndUpdate(
        location_id,
        { $addToSet: { equipment_ids: equipment_id } },
        { new: true }
      )
    }

    if (location_type === LocationType.INVENTORY) {
      equipment.set({
        inventory: location_id,
        warehouse: null,
        instrument: null,
        assigned_location: LocationType.INVENTORY,
        status: EquipmentStatus.InActive
      })
    }

    await equipment.save()

    return equipment
  }

  async getEquipmentsByInstrumentId(instrumentId: string): Promise<IEquipmentGetByInstrumentResponse> {
    const equipments = await EquipmentModel.find({ instrument: new Types.ObjectId(instrumentId) })
      .select('_id name type status assigned_location serial_number')
      .lean()
    if (equipments.length === 0) {
      throw new Error(EQUIPMENT_MESSAGES.NO_EQUIPMENT_FOUND_FOR_INSTRUMENT)
    }
    return {
      equipments: equipments.map((equipment) => ({
        _id: equipment._id.toString(),
        name: equipment.name,
        type: equipment.type.toString(),
        serial_number: equipment.serial_number,
        assigned_location: equipment.assigned_location,
        status: equipment.status
      })),
      count: equipments.length
    }
  }

  async getEquipmentMaintenanceHistory(equipmentId: string, query: GetEquipmentMaintenanceHistoryReqQuery) {
    if (!Types.ObjectId.isValid(equipmentId)) {
      throw new ErrorWithStatus({
        message: EQUIPMENT_MESSAGES.EQUIPMENT_ID_INVALID,
        status: HTTP_STATUS.BAD_REQUEST
      })
    }

    const equipment = await EquipmentModel.findById(equipmentId).select('_id').lean()

    if (!equipment) {
      throw new ErrorWithStatus({
        message: EQUIPMENT_MESSAGES.EQUIPMENT_NOT_FOUND,
        status: HTTP_STATUS.NOT_FOUND
      })
    }

    const equipmentObjectId = new Types.ObjectId(equipmentId)
    const filter: any = {
      'equipments.equipment_id': equipmentObjectId,
      is_deleted: false
    }

    if (query.startDate || query.endDate) {
      filter.scheduled_date = {}

      if (query.startDate) {
        const startDate = new Date(query.startDate)
        filter.scheduled_date.$gte = startDate
      }

      if (query.endDate) {
        const endDate = new Date(query.endDate)
        endDate.setHours(23, 59, 59, 999)
        filter.scheduled_date.$lte = endDate
      }
    }

    const maintenanceRecords = await MaintenanceScheduleModel.find(filter)
      .populate({
        path: 'assigned_to',
        select: 'name',
        model: 'User'
      })
      .populate({
        path: 'created_by',
        select: 'name',
        model: 'User'
      })
      .sort({ scheduled_date: 1 })
      .lean()

    return maintenanceRecords.map((record) => {
      const performedBy = (record.assigned_to as any)?.name || (record.created_by as any)?.name || null
      const equipmentMaintenance = (record.equipments || []).find(
        (item: any) => item?.equipment_id?.toString() === equipmentObjectId.toString()
      )

      return {
        maintenanceDate: record.scheduled_date,
        maintenanceType: record.maintenance_type,
        status: record.status,
        priority: record.priority,
        reason: equipmentMaintenance?.reason || '',
        repairActions: equipmentMaintenance?.repair_actions || [],
        rejectionReasons: equipmentMaintenance?.rejection_reasons || [],
        description: record.description || '',
        performedBy
      }
    })
  }
}

const equipmentService = new EquipmentService()
export default equipmentService
