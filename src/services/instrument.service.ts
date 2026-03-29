import { ObjectId } from 'mongodb'
import mongoose from 'mongoose'
import {
  CreateInstrumentReqBody,
  UpdateInstrumentReqBody,
  GetListInstrumentReqQuery,
  UpdateMaintenanceStatusReqBody
} from '../models/requests/Instrument.request'
import { InstrumentModel } from '../models/schemas/Instrument.schema'

import { INSTRUMENT_MESSAGES, MAINTENANCE_MESSAGES, USER_MESSAGES } from '../constants/messages'
import { Types } from 'mongoose'
import { InstrumentAssignmentModel } from '../models/schemas/InstrumentAssignment.schema'
import { UserModel } from '../models/schemas/User.schema'
import { ErrorWithStatus } from '../models/Errors'
import HTTP_STATUS from '../constants/httpStatus'
import {
  ActionOfSupervisorAndAdmin,
  AssignmentRoleType,
  EquipmentStatus,
  InstrumentStatus,
  MaintenanceStatus,
  MaintenanceType,
  NotificationType,
  PriorityLevel,
  Role
} from '../constants/enum'
import { MaintenanceScheduleModel } from '../models/schemas/MaintenanceSchedule.schema'
import { InstrumentTypeModel } from '../models/schemas/InstrumentTypeSchema'
import { EquipmentModel } from '../models/schemas/Equipment.schema'
import {
  CreateMaintenanceScheduleReqBody,
  GetMaintenancesByInstrumentReqQuery,
  RejectionDetail,
  SubmitMaintenanceReportReqBody
} from '../models/requests/Maintenance.request'
import { NotificationModel } from '../models/schemas/Notification.schema'
import { EquipmentControlModel } from '../models/schemas/EquipmentControl.schema'
import { buildFilter } from '../utils/buildFilter'

class InstrumentService {
  async isCodeExisted(code: string, excludeId?: string): Promise<boolean> {
    const query: any = { code }
    if (excludeId) {
      query._id = { $ne: new ObjectId(excludeId) }
    }

    const instrument = await InstrumentModel.findOne(query).lean()
    return Boolean(instrument)
  }

  async createInstrument(payload: CreateInstrumentReqBody, assignerId: string) {
    let responseData: any = null
    const session = await mongoose.startSession() // Khởi tạo session cho transaction

    try {
      await session.withTransaction(async () => {
        // Kiểm tra tồn tại mã code
        const isExist = await this.isCodeExisted(payload.code)
        if (isExist) throw new Error(INSTRUMENT_MESSAGES.CODE_ALREADY_EXISTS)

        // Kiểm tra Instrument Type
        const instrumentType = await InstrumentTypeModel.findById(payload.type).session(session)
        if (!instrumentType) throw new Error(INSTRUMENT_MESSAGES.INSTRUMENT_TYPE_NOT_FOUND)

        // KIỂM TRA EQUIPMENT CÓ BỊ TRÙNG KHÔNG
        if (Array.isArray(payload.equipment_ids) && payload.equipment_ids.length > 0) {
          const busyEquipments = await EquipmentModel.find({
            _id: { $in: payload.equipment_ids },
            // Nếu trường instrument có tồn tại và khác null -> Nó đang ở giàn khoan khác!
            instrument: { $exists: true, $ne: null }
          })
            .select('code name')
            .session(session)
            .lean()

          if (busyEquipments.length > 0) {
            const busyCodes = busyEquipments.map((e: any) => e.code).join(', ')
            throw new Error(`Cannot create: The following devices are in use in another instrument (${busyCodes})`)
          }
        }

        //KIỂM TRA NHÂN SỰ CÓ BỊ TRÙNG KHÔNG
        if (!payload.primarySupervisor_id) {
          throw new Error(INSTRUMENT_MESSAGES.REQUIRED_SUPERVISOR_IN_INSTRUMENT)
        }

        // Gộp chung Sếp và Lính lại để check 1 lần cho tối ưu tốc độ
        const allEngineerIds = payload.engineerResponsible_ids || []
        const allUserIdsToCheck = [...allEngineerIds, payload.primarySupervisor_id]

        const busyUsers = await UserModel.find({
          _id: { $in: allUserIdsToCheck },
          // Nếu trường instrumentResponsible có tồn tại và khác null -> Họ đang bận!
          instrumentResponsible: { $exists: true, $ne: null }
        })
          .select('full_name role_name')
          .session(session)
          .lean()

        if (busyUsers.length > 0) {
          const busyNames = busyUsers.map((u: any) => `${u.full_name} (${u.role_name})`).join(', ')
          throw new Error(
            `Unable to create: The following personnel have been assigned to another instrument ${busyNames}`
          )
        }

        // Kiểm tra Supervisor (Bắt buộc phải có 1 Primary Supervisor)
        if (!payload.primarySupervisor_id) {
          throw new Error(INSTRUMENT_MESSAGES.REQUIRED_SUPERVISOR_IN_INSTRUMENT)
        }

        const supervisor = await UserModel.findOne({
          _id: payload.primarySupervisor_id,
          role_name: Role.Supervisor
        }).session(session)

        if (!supervisor) throw new Error(INSTRUMENT_MESSAGES.REQUIRED_USER_ASSIGN_IN_INSTRUMENT_IS_SUPERVISOR)

        // Tạo mới Instrument
        const [newInstrument] = await InstrumentModel.create(
          [
            {
              ...payload,
              type: instrumentType._id,
              status: payload.status || 'active',
              is_active: true
            }
          ],
          { session }
        )

        // Chuẩn bị các task cập nhật đồng bộ
        const syncTasks: any[] = []

        // Cập nhật Equipment (Xóa warehouse/inventory, gán instrument, đổi status -> active)
        if (Array.isArray(payload.equipment_ids) && payload.equipment_ids.length > 0) {
          syncTasks.push(
            EquipmentModel.updateMany(
              { _id: { $in: payload.equipment_ids } },
              {
                $set: {
                  instrument: newInstrument._id,
                  status: EquipmentStatus.Active,
                  assigned_location: 'instrument'
                },
                $unset: { warehouse: 1, inventory: 1 }
              },
              { session }
            )
          )
        }

        syncTasks.push(
          UserModel.updateMany(
            { _id: { $in: allUserIdsToCheck } },
            { $set: { instrumentResponsible: newInstrument._id } },
            { session }
          )
        )

        // Tạo bản ghi vào bảng InstrumentAssignment (Lưu History & Role)
        // Cho Supervisor (Primary)
        syncTasks.push(
          InstrumentAssignmentModel.create(
            [
              {
                instrument_id: newInstrument._id,
                engineer_id: supervisor._id,
                assignment_role: AssignmentRoleType.Primary,
                assigned_by: assignerId
              }
            ],
            { session }
          )
        )

        // Cho các Engineers (Support)
        if (allEngineerIds.length > 0) {
          const supportAssignments = allEngineerIds.map((id) => ({
            instrument_id: newInstrument._id,
            engineer_id: id,
            assignment_role: AssignmentRoleType.Support,
            assigned_by: assignerId
          }))
          syncTasks.push(InstrumentAssignmentModel.insertMany(supportAssignments, { session }))
        }

        //Thực thi đồng thời các task
        await Promise.all(syncTasks)

        //Hoàn tất Transaction
        await session.commitTransaction()
        session.endSession()

        //Trả về dữ liệu sạch (Response Clean)
        // Chuyển về Object thuần và dùng destructuring để loại bỏ các biến hệ thống
        const result = (newInstrument as any).toObject()
        const { _id, __v, createdAt, updatedAt, isDeleted, deletedAt, status, is_active, ...cleanData } = result as any

        responseData = {
          id: _id,
          ...cleanData
        }
      })
      return responseData
    } finally {
      session.endSession()
    }
  }

  async updateInstrument(id: string, payload: UpdateInstrumentReqBody, assignerId: string) {
    let responseData: any = null
    // Khởi tạo session để dùng Transaction
    const session = await mongoose.startSession()

    try {
      await session.withTransaction(async () => {
        if (!Types.ObjectId.isValid(id))
          throw new ErrorWithStatus({ message: INSTRUMENT_MESSAGES.INVALID_ID, status: HTTP_STATUS.BAD_REQUEST })

        const oldInstrument = await InstrumentModel.findById(id).session(session).lean()
        if (!oldInstrument) {
          throw new ErrorWithStatus({
            message: INSTRUMENT_MESSAGES.INSTRUMENT_NOT_FOUND,
            status: HTTP_STATUS.NOT_FOUND
          })
        }

        if (oldInstrument.status === InstrumentStatus.Maintenance) {
          throw new ErrorWithStatus({
            message: INSTRUMENT_MESSAGES.NOT_UPDATE_INSTRUMENT_WITH_STATUS_MAINTENANCE,
            status: HTTP_STATUS.BAD_REQUEST
          })
        }

        const updateData: any = { ...payload }

        // BẮT SỰ KIỆN THAY ĐỔI STATUS
        if (payload.status && payload.status !== oldInstrument.status) {
          // INACTIVE -> ACTIVE (RESTART)
          if (payload.status === InstrumentStatus.Active && oldInstrument.status === InstrumentStatus.Inactive) {
            await EquipmentModel.updateMany(
              { instrument: id, status: EquipmentStatus.InActive },
              { $set: { status: EquipmentStatus.Active } },
              { session }
            )

            updateData.is_active = true
            updateData.last_maintenance_date = new Date()

            // ACTIVE -> INACTIVE (SHUTDOWN)
          } else if (payload.status === InstrumentStatus.Inactive && oldInstrument.status === InstrumentStatus.Active) {
            await EquipmentModel.updateMany(
              { instrument: id, status: EquipmentStatus.Active },
              { $set: { status: EquipmentStatus.InActive } },
              { session }
            )

            updateData.is_active = false
          } else {
            throw new ErrorWithStatus({
              message: 'Status update is only allowed between Active and Inactive.',
              status: HTTP_STATUS.BAD_REQUEST
            })
          }
        }

        // LOGIC THÊM THIẾT BỊ VÀO GIÀN KHOAN
        if (payload.equipment_ids !== undefined) {
          const oldEqIds = (oldInstrument.equipment_ids || []).map((eqId: any) => eqId.toString())
          const addedEqIds = payload.equipment_ids.filter((newId) => !oldEqIds.includes(newId))

          if (addedEqIds.length > 0) {
            await EquipmentModel.updateMany(
              { _id: { $in: addedEqIds } },
              {
                $set: {
                  instrument: id,
                  status: EquipmentStatus.Active,
                  assigned_location: 'instrument'
                },
                $unset: { warehouse: 1, inventory: 1 }
              },
              { session }
            )
          }
          updateData.equipment_ids = Array.from(new Set([...oldEqIds, ...payload.equipment_ids]))
        }

        // LOGIC GÁN THÊM KỸ SƯ
        if (payload.engineerResponsible_ids !== undefined) {
          const oldEngIds = (oldInstrument.engineerResponsible_ids || []).map((engId: any) => engId.toString())
          const newEngIds = payload.engineerResponsible_ids
          const addedEngIds = newEngIds.filter((newId) => !oldEngIds.includes(newId))

          if (addedEngIds.length > 0) {
            await UserModel.updateMany(
              { _id: { $in: addedEngIds } },
              { $set: { instrumentResponsible: id } },
              { session }
            )

            const assignmentData = addedEngIds.map((engId) => ({
              instrument_id: id,
              engineer_id: engId,
              assignment_role: AssignmentRoleType.Support,
              assigned_by: assignerId
            }))
            await InstrumentAssignmentModel.insertMany(assignmentData, { session })
          }
          updateData.engineerResponsible_ids = Array.from(new Set([...oldEngIds, ...newEngIds]))
        }

        // CẬP NHẬT CHÍNH INSTRUMENT VÀ HOÀN TẤT
        const updatedInstrument = await InstrumentModel.findByIdAndUpdate(
          id,
          { $set: updateData },
          { new: true, runValidators: true, session }
        ).lean()

        const { _id, ...rest } = updatedInstrument as any
        responseData = { id: _id, ...rest }
      })
      return responseData
    } finally {
      session.endSession()
    }
  }

  async getInstrumentById(id: string) {
    //Kiểm tra định dạng trước khi gọi database
    if (!Types.ObjectId.isValid(id)) {
      throw new Error(INSTRUMENT_MESSAGES.INVALID_ID)
    }

    //Tìm kiếm với lệnh lean()
    const instrument = await InstrumentModel.findById(id).lean()

    //kiểm tra Instrument đó có tồn tại hoặc có đang ở trạng thái xóa hay không
    if (!instrument || instrument.is_deleted) {
      throw new ErrorWithStatus({
        message: INSTRUMENT_MESSAGES.INSTRUMENT_NOT_FOUND,
        status: HTTP_STATUS.NOT_FOUND
      })
    }

    //Trả về kết quả
    const { _id, ...rest } = instrument

    return {
      id: _id,
      ...rest //Tự động lấy tất cả các trường còn lại
    }
  }

  async getListInstruments(payload: GetListInstrumentReqQuery, userId: string) {
    const regexFilters = ['status', 'code'] //những cái này để filter trong database
    const ignoreFileds = ['page', 'limit', 'memberId'] // những biến này để bỏ qua việc query trong

    const filter = buildFilter(payload, regexFilters, ignoreFileds)
    filter.is_deleted = false

    console.log(filter)
    const currentUser = await UserModel.findById(userId).select('role_name').lean()
    if (!currentUser) {
      throw new ErrorWithStatus({
        message: USER_MESSAGES.USER_NOT_FOUND,
        status: HTTP_STATUS.NOT_FOUND
      })
    }

    const userRole = currentUser.role_name
    if (userRole === Role.Engineer) {
      // Engineer: Ép cứng chỉ xem của mình
      filter.engineerResponsible_ids = new Types.ObjectId(userId)
    } else if (userRole === Role.Supervisor || userRole === Role.Admin) {
      if (payload.memberId) {
        if (!Types.ObjectId.isValid(payload.memberId)) {
          throw new ErrorWithStatus({
            message: USER_MESSAGES.USER_ID_INVALID,
            status: HTTP_STATUS.BAD_REQUEST
          })
        }

        const targetMember = await UserModel.findById(payload.memberId).select('role_name').lean()
        if (targetMember) {
          if (targetMember.role_name === Role.Supervisor) {
            filter.primarySupervisor_id = new Types.ObjectId(payload.memberId)
          } else {
            filter.engineerResponsible_ids = new Types.ObjectId(payload.memberId)
          }
        }
      }
    }

    const isPaginated = payload.page !== undefined || payload.limit !== undefined
    let page = 1
    let limit = 0
    let skip = 0

    if (isPaginated) {
      page = Number(payload.page) || 1
      limit = Number(payload.limit) || 10
      skip = (page - 1) * limit
    }

    const [instruments, total] = await Promise.all([
      InstrumentModel.find(filter)
        .select('_id name code status')
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 })
        .lean(),
      InstrumentModel.countDocuments(filter)
    ])

    const response: any = {
      // Chuẩn hóa _id thành id
      instruments: instruments.map((inst: any) => {
        const { _id, ...rest } = inst
        return { id: _id, ...rest }
      }),
      total_items: total
    }

    if (isPaginated) {
      response.pagination = {
        page,
        limit,
        total_pages: Math.ceil(total / limit) || 1
      }
    }

    return response
  }

  async deleteInstrument(id: string) {
    if (!Types.ObjectId.isValid(id))
      throw new ErrorWithStatus({ message: INSTRUMENT_MESSAGES.INVALID_ID, status: HTTP_STATUS.BAD_REQUEST })

    let responseData: any = null
    const session = await mongoose.startSession()

    try {
      await session.withTransaction(async () => {
        const instrument = await InstrumentModel.findById(id).session(session).lean()
        const equipmentCount = await EquipmentModel.countDocuments({ instrument_id: new Types.ObjectId(id) }).session(
          session
        )

        if (!instrument)
          throw new ErrorWithStatus({
            message: INSTRUMENT_MESSAGES.INSTRUMENT_NOT_FOUND,
            status: HTTP_STATUS.NOT_FOUND
          })

        if (instrument.is_deleted)
          throw new ErrorWithStatus({
            message: INSTRUMENT_MESSAGES.INSTRUMENT_ALREADY_DELETED,
            status: HTTP_STATUS.BAD_REQUEST
          })

        // Chốt chặn 1: Trạng thái
        if (instrument.status !== InstrumentStatus.Active && instrument.status !== InstrumentStatus.Inactive) {
          throw new ErrorWithStatus({
            message: INSTRUMENT_MESSAGES.DELETE_ONLY_ACTIVE_OR_INACTIVE,
            status: HTTP_STATUS.BAD_REQUEST
          })
        }

        // Chốt chặn 2: Kiểm tra thiết bị
        if (equipmentCount > 0 || (instrument.equipment_ids && instrument.equipment_ids.length > 0)) {
          throw new ErrorWithStatus({
            message: INSTRUMENT_MESSAGES.INSTRUMENT_HAS_ATTACHED_EQUIPMENT,
            status: HTTP_STATUS.BAD_REQUEST
          })
        }

        // Chốt chặn 3: Kỹ sư phụ trách
        if (instrument.engineerResponsible_ids && instrument.engineerResponsible_ids.length > 0) {
          throw new ErrorWithStatus({
            message: INSTRUMENT_MESSAGES.INSTRUMENT_HAS_ASSIGNED_ENGINEERS,
            status: HTTP_STATUS.BAD_REQUEST
          })
        }

        // Xử lý giải phóng Supervisor cũ
        if (instrument.primarySupervisor_id) {
          const supervisorId = instrument.primarySupervisor_id
          await UserModel.findByIdAndUpdate(supervisorId, { $set: { instrumentResponsible: null } }, { session })
          await InstrumentAssignmentModel.deleteMany(
            {
              engineer_id: new Types.ObjectId(supervisorId),
              instrument_id: new Types.ObjectId(id)
            },
            { session }
          )
        }

        // Soft delete
        const result = await InstrumentModel.findByIdAndUpdate(
          id,
          {
            $set: {
              is_deleted: true,
              status: InstrumentStatus.Inactive,
              is_active: false,
              deletedAt: new Date(),
              primarySupervisor_id: null
            }
          },
          { new: true, session }
        ).lean()

        responseData = { id: result?._id }
      })
      return responseData
    } finally {
      session.endSession()
    }
  }

  async restoreInstrument(instrumentId: string, payload: { new_supervisor_id: string; admin_id: string }) {
    const { new_supervisor_id, admin_id } = payload

    if (!Types.ObjectId.isValid(instrumentId) || !Types.ObjectId.isValid(new_supervisor_id)) {
      throw new ErrorWithStatus({
        message: INSTRUMENT_MESSAGES.INSTRUMENT_ID_IS_INVALID,
        status: HTTP_STATUS.BAD_REQUEST
      })
    }

    let responseData: any = null
    const session = await mongoose.startSession()

    try {
      await session.withTransaction(async () => {
        const instrument = await InstrumentModel.findById(instrumentId).session(session).lean()
        const newSupervisor = await UserModel.findById(new_supervisor_id).session(session).lean()

        // Kiểm tra Instrument
        if (!instrument)
          throw new ErrorWithStatus({
            message: INSTRUMENT_MESSAGES.INSTRUMENT_NOT_FOUND,
            status: HTTP_STATUS.NOT_FOUND
          })
        if (!instrument.is_deleted) {
          throw new ErrorWithStatus({
            message: INSTRUMENT_MESSAGES.CANNOT_RESTORE_ACTIVE_INSTRUMENT,
            status: HTTP_STATUS.BAD_REQUEST
          })
        }

        // Kiểm tra Supervisor
        if (!newSupervisor)
          throw new ErrorWithStatus({
            message: INSTRUMENT_MESSAGES.SUPERVISOR_NOT_FOUND,
            status: HTTP_STATUS.NOT_FOUND
          })
        if (newSupervisor.role_name !== Role.Supervisor) {
          throw new ErrorWithStatus({
            message: INSTRUMENT_MESSAGES.ASSIGNED_PERSON_MUST_BE_SUPERVISOR,
            status: HTTP_STATUS.BAD_REQUEST
          })
        }

        // Supervisor phải đang RẢNH RỖI (Chưa phụ trách giàn nào)
        if (newSupervisor.instrumentResponsible) {
          throw new ErrorWithStatus({
            message: INSTRUMENT_MESSAGES.SUPERVISOR_ALREADY_ASSIGNED,
            status: HTTP_STATUS.CONFLICT
          })
        }

        await Promise.all([
          // Cập nhật Supervisor mới
          UserModel.findByIdAndUpdate(
            new_supervisor_id,
            {
              $set: { instrumentResponsible: new Types.ObjectId(instrumentId) }
            },
            { session }
          ),

          // Ghi log phân công mới
          InstrumentAssignmentModel.create(
            [
              {
                instrument_id: new Types.ObjectId(instrumentId),
                engineer_id: new Types.ObjectId(new_supervisor_id),
                assignment_role: AssignmentRoleType.Primary,
                assigned_by: new Types.ObjectId(admin_id)
              }
            ],
            { session }
          ),

          //  Phục hồi Instrument & Gắn ID Supervisor
          InstrumentModel.findByIdAndUpdate(
            instrumentId,
            {
              $set: {
                is_deleted: false,
                primarySupervisor_id: new Types.ObjectId(new_supervisor_id)
                // Trả về trạng thái an toàn nhất sau khi phục hồi: InActive (Chờ đóng điện)
              },
              $unset: { deletedAt: 1 } // Xóa trường thời gian đã xóa
            },
            { session }
          )
        ])

        responseData = {
          instrument_id: instrumentId,
          message: INSTRUMENT_MESSAGES.INSTRUMENT_RESTORED_SUCCESSFULLY
        }
      })
      return responseData
    } finally {
      session.endSession()
    }
  }

  async getDeletedInstruments(query: {
    page: number
    limit: number
    search?: string
    sortBy?: string
    sortOrder?: number
  }) {
    const { page, limit, search, sortBy = 'deletedAt', sortOrder = -1 } = query
    const skip = (page - 1) * limit

    // Xây dựng filter
    const filter: any = { is_deleted: true }

    if (search) {
      filter.$or = [
        { name: { $regex: escapeRegex(search), $options: 'i' } },
        { code: { $regex: escapeRegex(search), $options: 'i' } }
      ]
    }

    // Xây dựng sort
    const sortObj: any = {}
    sortObj[sortBy] = sortOrder

    // Lấy dữ liệu
    const [deletedInstruments, total] = await Promise.all([
      InstrumentModel.find(filter)
        .select('_id name code status deletedAt createdAt primarySupervisor_id')
        .sort(sortObj)
        .skip(skip)
        .limit(limit)
        .populate({
          path: 'primarySupervisor_id',
          select: 'fullName email role_name'
        })
        .lean(),

      InstrumentModel.countDocuments(filter)
    ])

    const total_pages = Math.ceil(total / limit)

    return {
      deletedInstruments: deletedInstruments.map((inst) => ({
        _id: inst._id,
        name: inst.name,
        code: inst.code,
        status: inst.status,
        deletedAt: inst.deletedAt
      })),
      pagination: {
        total,
        page,
        limit,
        total_pages
      }
    }
  }

  async viewMaintenanceHistory(query: { instrument_id?: string; equipment_id?: string }) {
    // Xây dựng filter - ít nhất 1 trong 2 phải có
    const filter: any = {
      is_deleted: false
    }

    // Validate và thêm filter cho instrument_id nếu có
    if (query.instrument_id) {
      if (!Types.ObjectId.isValid(query.instrument_id)) {
        throw new ErrorWithStatus({
          message: INSTRUMENT_MESSAGES.INVALID_INSTRUMENT_ID,
          status: HTTP_STATUS.BAD_REQUEST
        })
      }

      // Kiểm tra instrument có tồn tại không
      const instrument = await InstrumentModel.findById(query.instrument_id).lean()
      if (!instrument || instrument.is_deleted) {
        throw new ErrorWithStatus({
          message: INSTRUMENT_MESSAGES.INSTRUMENT_NOT_FOUND,
          status: HTTP_STATUS.NOT_FOUND
        })
      }

      filter.instrument = new ObjectId(query.instrument_id)
    }

    // Validate và thêm filter cho equipment_id nếu có
    if (query.equipment_id) {
      if (!Types.ObjectId.isValid(query.equipment_id)) {
        throw new ErrorWithStatus({
          message: INSTRUMENT_MESSAGES.INVALID_EQUIPMENT_ID,
          status: HTTP_STATUS.BAD_REQUEST
        })
      }
      filter.equipment = new ObjectId(query.equipment_id)
    }

    // Lấy danh sách maintenance history
    const maintenanceHistory = await MaintenanceScheduleModel.find(filter).sort({ scheduledDate: -1 }).lean()

    // Transform dữ liệu để trả về theo requirements: Date, Type of maintenance, Description
    const transformedHistory = maintenanceHistory.map((record) => ({
      date: record.scheduled_date,
      maintenanceType: record.maintenance_type,
      description: record.description || ''
    }))

    return transformedHistory
  }

  async getInstrumentDetails(instrumentId: string) {
    if (!Types.ObjectId.isValid(instrumentId)) {
      throw new ErrorWithStatus({
        message: INSTRUMENT_MESSAGES.INSTRUMENT_NOT_FOUND,
        status: HTTP_STATUS.BAD_REQUEST
      })
    }

    const [instrument, maintenanceHistory, responsibleUsers] = await Promise.all([
      //Tìm thông tin Giàn khoan (Bỏ cái populate sai đi)
      InstrumentModel.findById(instrumentId).lean(),

      //Tìm Lịch sử bảo trì (Sửa thành populate 'assigned_to')
      MaintenanceScheduleModel.find({ instrument_id: instrumentId })
        .populate({
          path: 'assigned_to', // Sửa từ instrumentResponsible thành assigned_to
          select: 'full_name email phone role_name',
          model: 'User'
        })
        .sort({ scheduled_date: -1 })
        .limit(10)
        .lean(),

      // Tìm Danh sách Kỹ sư/Supervisor phụ trách giàn khoan này
      UserModel.find({ responsibleInstrument: instrumentId })
        .select('full_name email phone role_name department')
        .lean()
    ])

    if (!instrument || instrument.is_deleted) {
      throw new ErrorWithStatus({
        message: INSTRUMENT_MESSAGES.INSTRUMENT_NOT_FOUND,
        status: HTTP_STATUS.NOT_FOUND
      })
    }

    const { _id, __v, createdAt, updatedAt, isDeleted, deletedAt, status, is_active, ...cleanData } = instrument as any
    return {
      instrument: {
        id: _id,
        ...cleanData
      },
      maintenanceHistory
    }
  }

  // async getInstrumentsByEngineer(engineerId: string) {
  //   if (!Types.ObjectId.isValid(engineerId)) {
  //     throw new ErrorWithStatus({
  //       message: USER_MESSAGES.USER_NOT_FOUND,
  //       status: HTTP_STATUS.BAD_REQUEST
  //     })
  //   }

  //   //Check engineer có tồn tại hay không
  //   const engineer = await UserModel.findById(engineerId)
  //     .select('username full_name email instrumentResponsible ')
  //     .lean()

  //   if (!engineer) {
  //     throw new ErrorWithStatus({
  //       message: USER_MESSAGES.USER_NOT_FOUND,
  //       status: HTTP_STATUS.NOT_FOUND
  //     })
  //   }

  //   //giúp tối ưu ép kiểu string sang objectId cho Aggregate
  //   const engineerObjectId = new Types.ObjectId(engineerId)

  //   const [instruments, maintenanceStats] = await Promise.all([
  //     InstrumentModel.find({ responsibleEngineer: engineerId })
  //       .select('name model serialNumber status last_maintenance_date')
  //       .lean(),

  //     MaintenanceScheduleModel.aggregate([
  //       {
  //         $match: { responsibleEngineer: engineerObjectId }
  //       },
  //       {
  //         $group: {
  //           _id: '$status',
  //           count: { $sum: 1 }
  //         }
  //       }
  //     ])
  //   ])

  //   // Format thống kê cho FE dễ dùng
  //   const statsFormatted = maintenanceStats.reduce(
  //     (acc, stat) => {
  //       acc[stat._id] = stat.count
  //       return acc
  //     },
  //     {} as Record<string, number>
  //   )

  //   return {
  //     engineer,
  //     instrumentsCount: instruments.length,
  //     instruments,
  //     maintenanceStats: {
  //       total: maintenanceStats.reduce((sum, stat) => sum + stat.count, 0),
  //       byStatus: statsFormatted
  //     }
  //   }
  // }

  // CREATE: Engineer tạo đơn bảo trì
  async createMaintenanceSchedule(payload: CreateMaintenanceScheduleReqBody, engineerId: string) {
    const session = await mongoose.startSession()
    session.startTransaction()

    try {
      const { instrument_id, maintenance_type, equipments, priority, description } = payload

      const instrument = await InstrumentModel.findById(instrument_id).session(session).lean()

      if (!instrument || instrument.is_deleted)
        throw new ErrorWithStatus({ message: INSTRUMENT_MESSAGES.INSTRUMENT_NOT_FOUND, status: HTTP_STATUS.NOT_FOUND })

      if (instrument.status !== InstrumentStatus.Active && instrument.status !== InstrumentStatus.Maintenance) {
        throw new ErrorWithStatus({
          message: MAINTENANCE_MESSAGES.RULE_OF_INSTRUMENT_TO_MAINTENANCE,
          status: HTTP_STATUS.BAD_REQUEST
        })
      }

      const assignment = await InstrumentAssignmentModel.exists({ instrument_id, engineer_id: engineerId }).session(
        session
      )
      if (!assignment)
        throw new ErrorWithStatus({
          message: MAINTENANCE_MESSAGES.ONLY_ENGINEER_CREATE_MAINTAINANCE,
          status: HTTP_STATUS.FORBIDDEN
        })

      //Rule "1 Job Limit"
      const activeSchedules = await MaintenanceScheduleModel.countDocuments({
        created_by: engineerId,
        status: {
          $in: [MaintenanceStatus.SCHEDULE, MaintenanceStatus.IN_PROGRESS, MaintenanceStatus.SUBMIT_REPORT]
        },
        is_deleted: false
      }).session(session)

      if (activeSchedules > 0)
        throw new ErrorWithStatus({
          message: MAINTENANCE_MESSAGES.RULE_CREATE_MAINTANCE_SCHEDULE,
          status: HTTP_STATUS.CONFLICT
        })
      //Ngăn Chặn chọn thiết bị đang sửa chữa đã tồn tại trong đơn khác
      const submittedEquipmentIds = equipments.map((e) => e.equipment_id.toString())

      // 1. Tìm TẤT CẢ các đơn đang active trên giàn khoan này (của bất kỳ ai)
      const allActiveSchedulesOnInstrument = await MaintenanceScheduleModel.find({
        instrument_id: instrument_id,
        status: { $in: [MaintenanceStatus.SCHEDULE, MaintenanceStatus.IN_PROGRESS, MaintenanceStatus.SUBMIT_REPORT] },
        is_deleted: false
      })
        .select('equipments')
        .session(session)
        .lean()

      // 2. Gom tất cả ID thiết bị đang bị "khóa" vào 1 mảng
      const lockedEquipmentIds = allActiveSchedulesOnInstrument.flatMap((schedule) =>
        schedule.equipments.map((eq: any) => eq.equipment_id.toString())
      )

      // 3. Kiểm tra xem có thiết bị nào FE gửi lên bị trùng với mảng khóa không
      const overlappingEquipments = submittedEquipmentIds.filter((id) => lockedEquipmentIds.includes(id))

      if (overlappingEquipments.length > 0) {
        throw new ErrorWithStatus({
          message: INSTRUMENT_MESSAGES.NO_SELECT_EQUIPMENT_IN_ORTHER_MAINTENANCE,
          status: HTTP_STATUS.CONFLICT
        })
      }

      // Lấy danh sách toàn bộ thiết bị của giàn khoan này
      const allEquipmentsOnInstrument = await EquipmentModel.find({ instrument: instrument_id })
        .select('_id status')
        .session(session)
        .lean()

      if (allEquipmentsOnInstrument.length === 0) {
        throw new ErrorWithStatus({
          message: MAINTENANCE_MESSAGES.NO_EQUIPMENT_ASSIGN_INSTRUMENT,
          status: HTTP_STATUS.BAD_REQUEST
        })
      }

      const equipmentMap = new Map(allEquipmentsOnInstrument.map((e) => [e._id.toString(), e.status]))

      for (const eqId of submittedEquipmentIds) {
        // Thiết bị phải thuộc về Giàn khoan này
        if (!equipmentMap.has(eqId)) {
          throw new ErrorWithStatus({
            message: MAINTENANCE_MESSAGES.MAINTENANCE_LIST_EQU_MUST_CONTAIN_INSTRUMENT,
            status: HTTP_STATUS.BAD_REQUEST
          })
        }

        // Nếu giàn khoan đang Maintenance, chỉ được chọn máy InActive
        if (instrument.status === InstrumentStatus.Maintenance) {
          const eqStatus = equipmentMap.get(eqId)
          if (eqStatus !== EquipmentStatus.InActive) {
            // Sửa EquipmentStatus.InActive theo đúng enum của bạn
            throw new ErrorWithStatus({
              message: MAINTENANCE_MESSAGES.MAINTENANCE_EQU_INACTIVE_CHOOSE_WITH_STATUS_MATAINANCE,
              status: HTTP_STATUS.BAD_REQUEST
            })
          }
        }
      }

      // "Bắt buộc sửa đồ hỏng (Warning)"
      const allEqIds = allEquipmentsOnInstrument.map((e) => e._id)
      const warningControls = await EquipmentControlModel.find({
        equipment_id: { $in: allEqIds },
        status: 'warning'
      })
        .session(session)
        .lean()

      //const warningEquipmentIds = warningControls.map((e) => e.equipment_id.toString())
      //const missingWarningEquipments = warningEquipmentIds.filter((id) => !submittedEquipmentIds.includes(id))

      // if (missingWarningEquipments.length > 0) {
      //   throw new ErrorWithStatus({
      //     message: MAINTENANCE_MESSAGES.NECESSARY_MAINTENANCE_ALL_EQUIPMENT_WITH_EQUIPMENT_CONTROL_WARNING,
      //     status: HTTP_STATUS.BAD_REQUEST
      //   })
      // }

      if (warningControls.length > 0 && maintenance_type !== MaintenanceType.URGENT) {
        throw new ErrorWithStatus({
          message: MAINTENANCE_MESSAGES.MAINTENANCE_TYPE_URGENT_REQUIRED,
          status: HTTP_STATUS.BAD_REQUEST
        })
      } else if (warningControls.length <= 0 && maintenance_type !== MaintenanceType.PERIODIC) {
        throw new ErrorWithStatus({
          message: MAINTENANCE_MESSAGES.MAINTENANCE_TYPE_PERIODIC_REQUIRED,
          status: HTTP_STATUS.BAD_REQUEST
        })
      }

      // Tạo đơn
      const maintenanceSchedule = await MaintenanceScheduleModel.create(
        [
          {
            instrument_id,
            created_by: engineerId,
            assigned_to: engineerId,
            status: MaintenanceStatus.SCHEDULE,
            priority: priority || PriorityLevel.MEDIUM,
            maintenance_type,
            description,
            equipments: equipments.map((e) => ({ equipment_id: e.equipment_id, reason: e.reason }))
          }
        ],
        { session }
      )

      await session.commitTransaction()

      // Gửi Notification ngầm
      const supervisor = await UserModel.findOne({
        responsibleInstrument: instrument_id,
        role_name: Role.Supervisor
      }).lean()
      if (supervisor) {
        await NotificationModel.create({
          recipient_id: supervisor._id,
          maintenance_id: maintenanceSchedule[0]._id,
          type: NotificationType.SCHEDULE_CREATED,
          title: 'New maintenance form',
          message: `There is a new maintenance order from the Engineer for the instrument: "${instrument.name}"`
        })
      }

      return {
        schedule_id: maintenanceSchedule[0]._id,
        status: maintenanceSchedule[0].status,
        instrument_name: instrument.name
      }
    } catch (error) {
      await session.abortTransaction()
      throw error
    } finally {
      session.endSession()
    }
  }

  //Lấy danh sách các đơn thuộc giàn khoang đó
  async getMaintenancesByInstrument(
    instrumentId: string,
    payload: GetMaintenancesByInstrumentReqQuery,
    userId: string
  ) {
    // 1. Validate ObjectId của InstrumentId
    if (!Types.ObjectId.isValid(instrumentId)) {
      throw new ErrorWithStatus({
        message: INSTRUMENT_MESSAGES.INSTRUMENT_ID_IS_INVALID,
        status: HTTP_STATUS.BAD_REQUEST
      })
    }

    // 2. Truy vấn song song User Role và Instrument Info để giảm Latency
    const [currentUser, instrument] = await Promise.all([
      UserModel.findById(userId).select('role_name').lean(),
      InstrumentModel.findOne({
        _id: new Types.ObjectId(instrumentId),
        is_deleted: false
      })
        .select('engineerResponsible_ids is_deleted')
        .lean()
    ])

    // 3. Kiểm tra tồn tại
    if (!currentUser) {
      throw new ErrorWithStatus({
        message: USER_MESSAGES.USER_NOT_FOUND,
        status: HTTP_STATUS.NOT_FOUND
      })
    }

    if (!instrument) {
      throw new ErrorWithStatus({
        message: INSTRUMENT_MESSAGES.INSTRUMENT_NOT_FOUND,
        status: HTTP_STATUS.NOT_FOUND
      })
    }

    // 4. Xây dựng Filter
    const regexFilters = ['status', 'priority']
    const ignoreFields = ['page', 'limit']
    const filter: any = buildFilter(payload, regexFilters, ignoreFields)

    filter.instrument_id = new Types.ObjectId(instrumentId)
    filter.is_deleted = false

    // 5. Logic Phân quyền (Role-Based Access Control)
    const userRole = currentUser.role_name
    if (userRole === Role.Engineer) {
      // Kiểm tra Engineer có thuộc giàn khoan này không
      const isAssigned = instrument.engineerResponsible_ids?.some((id: any) => id.toString() === userId)

      // Nếu không thuộc giàn khoan, CHỈ thấy đơn do mình tạo
      if (!isAssigned) {
        filter.created_by = new Types.ObjectId(userId)
      }
      // Nếu thuộc giàn khoan, mặc định filter.instrument_id sẽ giúp thấy toàn bộ đơn của giàn đó
    }
    // Admin và Supervisor mặc định thấy toàn bộ đơn của instrumentId này

    // 6. Xử lý Phân trang (Pagination)
    const page = Number(payload.page) || 1
    const limit = Number(payload.limit) || 10
    const skip = (page - 1) * limit

    // 7. Thực thi Query đồng thời
    const [maintenances, total] = await Promise.all([
      MaintenanceScheduleModel.find(filter)
        .select('-__v -is_deleted -deletedAt -updatedAt -createdAt')
        .populate('equipments.equipment_id', 'name code status')
        .populate('created_by', 'full_name email')
        .populate('assigned_to', 'full_name email')
        .populate('approved_by', 'full_name')
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 })
        .lean(),
      MaintenanceScheduleModel.countDocuments(filter)
    ])

    // 8. Format Response trả về cho Frontend
    const result: any = {
      maintenances: maintenances.map((m: any) => {
        const { _id, __v, is_deleted, deletedAt, updatedAt, createdAt, ...cleanData } = m
        return {
          id: _id,
          ...cleanData
        }
      }),
      total_items: total
    }

    // Trả về kèm info phân trang nếu có yêu cầu
    if (payload.page || payload.limit) {
      result.pagination = {
        page,
        limit,
        total_pages: Math.ceil(total / limit) || 1
      }
    }

    return result
  }

  // Lấy form để điền báo cáo giai đoạn đơn bảo trì đang ở trạng thái đang xử lý (Engineer)
  async getExecutionForm(maintenanceId: string, engineerId: string) {
    const maintenance = await MaintenanceScheduleModel.findById(maintenanceId)
      .populate('instrument_id', 'name code')
      .lean()
    if (!maintenance)
      throw new ErrorWithStatus({ message: MAINTENANCE_MESSAGES.MAINTENANCE_NOT_FOUND, status: HTTP_STATUS.NOT_FOUND })
    if (maintenance.assigned_to.toString() !== engineerId)
      throw new ErrorWithStatus({
        message: MAINTENANCE_MESSAGES.PERMISSION_OF_MAINTENANCE,
        status: HTTP_STATUS.FORBIDDEN
      })

    // Lấy danh sách equipment IDs từ đơn maintenance
    const equipmentIds = maintenance.equipments.map((e) => e.equipment_id)
    // Lấy thông tin Equipment và EquipmentControl
    const [equipments, equipmentControls] = await Promise.all([
      EquipmentModel.find({ _id: { $in: equipmentIds } })
        .select('name code')
        .lean(),
      EquipmentControlModel.find({ equipment_id: { $in: equipmentIds } }).lean()
    ])

    // Xây dựng dữ liệu old_parameters từ EquipmentControl
    const equipment_updates = maintenance.equipments.map((eq_maintenance) => {
      const equipment = equipments.find((e: any) => e._id.toString() === eq_maintenance.equipment_id.toString())
      const control = equipmentControls.find(
        (c: any) => c.equipment_id.toString() === eq_maintenance.equipment_id.toString()
      )
      const old_parameters = control
        ? {
            sensors: control.sensors || {},
            thresholds: control.thresholds || {},
            status: control.status,
            last_updated: control.last_updated
          }
        : {}
      return {
        equipment_id: eq_maintenance.equipment_id,
        equipment_name: equipment?.name || '',
        equipment_code: equipment?.serial_number || '',
        equipment_type: equipment?.type || '',
        reason: eq_maintenance.reason,
        rejection_reasons: eq_maintenance.rejection_reasons || [],
        old_parameters
      }
    })

    return {
      maintenance_id: maintenanceId,
      instrument: maintenance.instrument_id,
      maintenance_type: maintenance.maintenance_type,
      status: maintenance.status,
      priority: maintenance.priority,
      description: maintenance.description,
      equipment_updates
    }
  }

  // Gửi đơn báo cáo - report(engineer)
  async submitMaintenanceReport(maintenanceId: string, engineerId: string, payload: SubmitMaintenanceReportReqBody) {
    const maintenance = await MaintenanceScheduleModel.findById(maintenanceId)
    if (!maintenance)
      throw new ErrorWithStatus({ message: MAINTENANCE_MESSAGES.MAINTENANCE_NOT_FOUND, status: HTTP_STATUS.NOT_FOUND })
    if (maintenance.status !== MaintenanceStatus.IN_PROGRESS)
      throw new ErrorWithStatus({
        message: MAINTENANCE_MESSAGES.APLLICATION_MUS_IN_PROGRESS,
        status: HTTP_STATUS.BAD_REQUEST
      })
    if (maintenance.assigned_to.toString() !== engineerId)
      throw new ErrorWithStatus({
        message: MAINTENANCE_MESSAGES.PERMISSION_OF_MAINTENANCE,
        status: HTTP_STATUS.FORBIDDEN
      })

    const equipmentIdsInMaintenance = maintenance.equipments.map((e) => e.equipment_id.toString())
    for (const detail of payload.repair_details) {
      if (!equipmentIdsInMaintenance.includes(detail.equipment_id.toString())) {
        throw new ErrorWithStatus({
          message: MAINTENANCE_MESSAGES.EQUIPMENT_MUST_CONTAIN_IN_APPLICATION_MAINTENANCE,
          status: HTTP_STATUS.BAD_REQUEST
        })
      }
    }

    maintenance.equipments = maintenance.equipments.map((eq: any) => {
      const repairDetail = payload.repair_details.find((r) => r.equipment_id === eq.equipment_id.toString())
      if (repairDetail) eq.repair_actions = repairDetail.repair_actions
      return eq
    })

    maintenance.status = MaintenanceStatus.SUBMIT_REPORT
    await maintenance.save()

    const supervisor = await UserModel.findOne({
      responsibleInstrument: maintenance.instrument_id,
      role_name: Role.Supervisor
    }).lean()
    if (supervisor) {
      await NotificationModel.create({
        recipient_id: supervisor._id,
        maintenance_id: maintenanceId,
        type: NotificationType.REPORT_SUBMITTED,
        title: 'Report awaiting approval',
        message: 'There is a new acceptance report'
      })
    }
    return { maintenance_id: maintenanceId, status: maintenance.status }
  }

  // Duyệt Kế Hoạch (Supervisor/Admin) - Đơn đang ở status: schedule
  async approveMaintenanceSchedule(
    maintenanceId: string,
    supervisorId: string,
    action: ActionOfSupervisorAndAdmin,
    rejectionReason?: string
  ) {
    const session = await mongoose.startSession()
    session.startTransaction()

    try {
      const maintenance = await MaintenanceScheduleModel.findById(maintenanceId).session(session)
      if (!maintenance)
        throw new ErrorWithStatus({
          message: MAINTENANCE_MESSAGES.MAINTENANCE_NOT_FOUND,
          status: HTTP_STATUS.NOT_FOUND
        })
      if (maintenance.status !== MaintenanceStatus.SCHEDULE)
        throw new ErrorWithStatus({
          message: MAINTENANCE_MESSAGES.MUST_STATUS_SCHEDULE_OF_MAINTENANCE,
          status: HTTP_STATUS.BAD_REQUEST
        })

      const currentUser = await UserModel.findById(supervisorId).select('role_name').session(session).lean()
      if (currentUser?.role_name !== Role.Admin) {
        const isSupervisor = await InstrumentAssignmentModel.exists({
          instrument_id: maintenance.instrument_id,
          engineer_id: supervisorId,
          assignment_role: AssignmentRoleType.Primary
        }).session(session)
        if (!isSupervisor)
          throw new ErrorWithStatus({
            message: MAINTENANCE_MESSAGES.ONLY_SUPERVISOR_OF_INTRUMENT_APPROVED,
            status: HTTP_STATUS.FORBIDDEN
          })
      }

      if (action === ActionOfSupervisorAndAdmin.APPROVE) {
        // Khóa Instrument
        await InstrumentModel.findByIdAndUpdate(
          maintenance.instrument_id,
          { status: InstrumentStatus.Maintenance },
          { session }
        )

        maintenance.status = MaintenanceStatus.IN_PROGRESS
        maintenance.approved_by = supervisorId as any
        maintenance.approved_date = new Date()

        const equipmentInMaintenanceIds = maintenance.equipments.map((e) => e.equipment_id)
        // Thiết bị có trong đơn -> Maintenance
        await EquipmentModel.updateMany(
          { _id: { $in: equipmentInMaintenanceIds } },
          { $set: { status: EquipmentStatus.Maintenance } },
          { session }
        )

        // Thiết bị nằm trên giàn khoan nhưng KHÔNG có trong đơn -> InActive
        await EquipmentModel.updateMany(
          {
            instrument: maintenance.instrument_id,
            _id: { $nin: equipmentInMaintenanceIds },
            status: { $nin: [EquipmentStatus.Maintenance, EquipmentStatus.InActive] }
          },
          { $set: { status: EquipmentStatus.InActive } },
          { session }
        )

        await NotificationModel.create(
          [
            {
              recipient_id: maintenance.assigned_to,
              maintenance_id: maintenanceId,
              type: NotificationType.SCHEDULE_APPROVED,
              title: 'Plan approved',
              message: 'Maintenance plan approved. Please get started.'
            }
          ],
          { session }
        )
      } else {
        maintenance.status = MaintenanceStatus.CANCELLED
        maintenance.rejection_reason = rejectionReason
        await NotificationModel.create(
          [
            {
              recipient_id: maintenance.assigned_to,
              maintenance_id: maintenanceId,
              type: NotificationType.SCHEDULE_REJECTED,
              title: 'The plan was rejected',
              message: `Rejected. Reason: ${rejectionReason}`
            }
          ],
          { session }
        )
      }

      await maintenance.save({ session })
      await session.commitTransaction()
      return { maintenance_id: maintenanceId, status: maintenance.status }
    } catch (error) {
      await session.abortTransaction()
      throw error
    } finally {
      session.endSession()
    }
  }

  // Duyệt Báo Cáo (Supervisor/Admin) - Đơn đang ở status: In_progress
  async approveMaintenanceReport(
    maintenanceId: string,
    supervisorId: string,
    action: 'approve' | 'reject',
    rejectionDetails?: RejectionDetail[]
  ) {
    const session = await mongoose.startSession()
    session.startTransaction()

    try {
      const maintenance = await MaintenanceScheduleModel.findById(maintenanceId).session(session)

      if (!maintenance)
        throw new ErrorWithStatus({
          message: MAINTENANCE_MESSAGES.MAINTENANCE_NOT_FOUND,
          status: HTTP_STATUS.NOT_FOUND
        })

      if (maintenance.status !== MaintenanceStatus.SUBMIT_REPORT)
        throw new ErrorWithStatus({
          message: 'Maintenance must be in SUBMIT_REPORT status',
          status: HTTP_STATUS.BAD_REQUEST
        })

      if (action === ActionOfSupervisorAndAdmin.APPROVE) {
        //Update Inactive hàng loạt thiết bị (Sửa xong chờ lệnh Restart tổng)
        const equipmentIds = maintenance.equipments.map((e) => e.equipment_id)
        await EquipmentModel.updateMany(
          { _id: { $in: equipmentIds } },
          { $set: { status: EquipmentStatus.InActive } },
          { session }
        )

        maintenance.status = MaintenanceStatus.COMPLETED
        maintenance.completed_by = supervisorId as any
        maintenance.completed_date = new Date()
        await NotificationModel.create(
          [
            {
              recipient_id: maintenance.assigned_to,
              maintenance_id: maintenanceId,
              type: NotificationType.REPORT_APPROVED,
              title: 'Report approved',
              message: 'Completed maintenance.'
            }
          ],
          { session }
        )
      } else {
        maintenance.equipments = maintenance.equipments.map((eq: any) => {
          const rejection = rejectionDetails?.find((r) => r.equipment_id.toString() === eq.equipment_id.toString())
          if (rejection) {
            eq.rejection_reasons = eq.rejection_reasons || []
            eq.rejection_reasons.push(rejection.reason)
          }
          return eq
        })
        maintenance.status = MaintenanceStatus.IN_PROGRESS
        // Không xóa equipment_updates để FE có thể render lại số liệu cũ(mà họ đã nhập trước đó) cho Kỹ sư sửa tiếp
        await NotificationModel.create(
          [
            {
              recipient_id: maintenance.assigned_to,
              maintenance_id: maintenanceId,
              type: NotificationType.REPORT_REJECTED,
              title: 'Report rejected',
              message: `Rejected. Reason: ${rejectionDetails}. Vui lòng làm lại.`
            }
          ],
          { session }
        )
      }

      await maintenance.save({ session })
      await session.commitTransaction()
      return { maintenance_id: maintenanceId, status: maintenance.status }
    } catch (error) {
      await session.abortTransaction()
      throw error
    } finally {
      session.endSession()
    }
  }

  // Lấy danh sách đơn bảo trì mà engineer đó vừa gửi lên
  async getMyTasks(engineerId: string, page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit

    const [tasks, total] = await Promise.all([
      MaintenanceScheduleModel.find({
        assigned_to: engineerId,
        status: { $in: [MaintenanceStatus.IN_PROGRESS, MaintenanceStatus.SUBMIT_REPORT] },
        is_deleted: false
      })
        .populate('instrument_id', 'name code')
        .populate('equipments.equipment_id', 'name code')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      MaintenanceScheduleModel.countDocuments({
        assigned_to: engineerId,
        status: { $in: [MaintenanceStatus.IN_PROGRESS, MaintenanceStatus.SUBMIT_REPORT] },
        is_deleted: false
      })
    ])

    return {
      tasks: tasks.map((t: any) => ({
        maintenance_id: t._id,
        instrument: t.instrument_id,
        maintenance_type: t.maintenance_type,
        status: t.status,
        scheduled_date: t.scheduled_date,
        rejection_reason: t.rejection_reason,
        equipments:
          t.equipments?.map((eq: any) => ({
            equipment_id: eq.equipment_id?._id || eq.equipment_id,
            equipment_name: eq.equipment_id?.name,
            equipment_code: eq.equipment_id?.code,
            reason: eq.reason,
            repair_actions: eq.repair_actions,
            rejection_reasons: eq.rejection_reasons
          })) || []
      })),
      page,
      limit,
      total,
      total_pages: Math.ceil(total / limit)
    }
  }

  //Danh sách chờ duyệt (Tự nhận diện Admin / Supervisor)
  async getPendingApprovals(supervisorId: string, userRole: string, page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit
    const query: any = {
      status: { $in: [MaintenanceStatus.SCHEDULE, MaintenanceStatus.SUBMIT_REPORT] },
      is_deleted: false
    }

    if (userRole !== Role.Admin) {
      const assignments = await InstrumentAssignmentModel.find({
        engineer_id: supervisorId,
        assignment_role: AssignmentRoleType.Primary
      }).lean()
      query.instrument_id = { $in: assignments.map((a: any) => a.instrument_id) }
    }

    const [maintenances, total] = await Promise.all([
      MaintenanceScheduleModel.find(query)
        .populate('instrument_id', 'name code')
        .populate('created_by', 'full_name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      MaintenanceScheduleModel.countDocuments(query)
    ])

    const cleanMaintenances = maintenances.map((item: any) => {
      const { _id, __v, createdAt, updatedAt, is_deleted, deletedAt, status, is_active, ...cleanData } = item // item là từng đơn bảo trì đơn lẻ

      return {
        id: _id, // Đổi _id thành id cho Frontend dễ xài
        status, // (Tùy chọn: Nếu bạn cần hiển thị status thì cứ giữ lại, nếu muốn xóa hẳn thì bỏ dòng này đi)
        ...cleanData
      }
    })

    return {
      page,
      limit,
      total,
      total_pages: Math.ceil(total / limit),
      cleanMaintenances
    }
  }

  // Danh sách thông báo
  async getNotifications(userId: string, page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit

    const [notifications, total] = await Promise.all([
      NotificationModel.find({ recipient_id: userId, is_deleted: false })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      NotificationModel.countDocuments({ recipient_id: userId, is_deleted: false })
    ])

    return {
      page,
      limit,
      total,
      total_pages: Math.ceil(total / limit),
      notifications
    }
  }

  // Đánh dấu tất cả thông báo đã đọc
  async markAllNotificationsAsRead(userId: string) {
    if (!Types.ObjectId.isValid(userId)) {
      throw new ErrorWithStatus({
        message: USER_MESSAGES.USER_ID_INVALID,
        status: HTTP_STATUS.BAD_REQUEST
      })
    }

    const result = await NotificationModel.updateMany(
      {
        recipient_id: new Types.ObjectId(userId),
        is_read: false,
        is_deleted: false
      },
      {
        $set: {
          is_read: true,
          read_at: new Date()
        }
      }
    )

    return {
      matched_count: result.matchedCount,
      modified_count: result.modifiedCount,
      message: `${result.modifiedCount} notifications marked as read`
    }
  }
  // Đánh dấu thông báo đã đọc
  async markNotificationAsRead(notificationId: string, userId: string) {
    // Validate ID format
    if (!Types.ObjectId.isValid(notificationId)) {
      throw new ErrorWithStatus({
        message: 'Invalid notification ID',
        status: HTTP_STATUS.BAD_REQUEST
      })
    }

    if (!Types.ObjectId.isValid(userId)) {
      throw new ErrorWithStatus({
        message: 'Invalid user ID',
        status: HTTP_STATUS.BAD_REQUEST
      })
    }

    // Tìm notification và kiểm tra quyền
    const notification = await NotificationModel.findById(notificationId).lean()

    if (!notification) {
      throw new ErrorWithStatus({
        message: 'Notification not found',
        status: HTTP_STATUS.NOT_FOUND
      })
    }

    // Kiểm tra xem notification này có thuộc về user không
    if (notification.recipient_id.toString() !== userId) {
      throw new ErrorWithStatus({
        message: 'You do not have permission to update this notification',
        status: HTTP_STATUS.FORBIDDEN
      })
    }

    //Kiểm tra xem notification đã đánh dấu đọc hay chưa
    if (notification.is_read) {
      throw new ErrorWithStatus({
        message: 'This notification has already been marked as read',
        status: HTTP_STATUS.BAD_REQUEST
      })
    }

    //Cập nhật trạng thái
    const updatedNotification = await NotificationModel.findByIdAndUpdate(
      notificationId,
      {
        $set: {
          is_read: true,
          read_at: new Date()
        }
      },
      { new: true }
    ).lean()

    return {
      notification_id: updatedNotification?._id,
      is_read: updatedNotification?.is_read,
      read_at: updatedNotification?.read_at
    }
  }
  //Restar lại giàn khoang đang ở trạng thái active
  async restartInstrument(instrumentId: string, supervisorId: string) {
    const session = await mongoose.startSession()
    session.startTransaction()
    try {
      const instrument = await InstrumentModel.findById(instrumentId).session(session)
      if (!instrument || instrument.status === InstrumentStatus.Active || instrument.is_deleted)
        throw new ErrorWithStatus({
          message: MAINTENANCE_MESSAGES.INSTRUMENT_NOT_STATUS_MAINTENANCE_OR_INACTIVE,
          status: HTTP_STATUS.BAD_REQUEST
        })

      const currentUser = await UserModel.findById(supervisorId).select('role_name').session(session).lean()
      if (currentUser?.role_name !== Role.Admin) {
        const isSupervisor = await InstrumentAssignmentModel.exists({
          instrument_id: instrumentId,
          engineer_id: supervisorId,
          assignment_role: AssignmentRoleType.Primary
        }).session(session)
        if (!isSupervisor)
          throw new ErrorWithStatus({
            message: MAINTENANCE_MESSAGES.NOT_PERMISSION_OF_MAINTENANCE,
            status: HTTP_STATUS.FORBIDDEN
          })
      }

      //Chặn restart nếu còn đơn chưa đóng
      const activeMaintenances = await MaintenanceScheduleModel.exists({
        instrument_id: instrumentId,
        status: {
          $in: [MaintenanceStatus.SCHEDULE, MaintenanceStatus.IN_PROGRESS, MaintenanceStatus.SUBMIT_REPORT]
        },
        is_deleted: false
      }).session(session)

      if (activeMaintenances) {
        throw new ErrorWithStatus({
          message: MAINTENANCE_MESSAGES.NOT_SAFE_TO_CHANGE_STATUS_OF_INSTRUMENT,
          status: HTTP_STATUS.BAD_REQUEST
        })
      }
      const equipmentIds = instrument.equipment_ids || []
      if (equipmentIds.length > 0) {
        const warningControls = await EquipmentControlModel.exists({
          equipment_id: { $in: equipmentIds },
          status: 'warning'
        }).session(session)

        if (warningControls) {
          throw new ErrorWithStatus({
            message: MAINTENANCE_MESSAGES.CANNOT_RESTART_EQUIPMENT_HAS_WARNING,
            status: HTTP_STATUS.BAD_REQUEST
          })
        }
      }

      instrument.status = InstrumentStatus.Active
      instrument.is_active = true
      instrument.last_maintenance_date = new Date()
      await instrument.save({ session })

      // Đánh thức tất cả máy móc
      await EquipmentModel.updateMany(
        { instrument: instrumentId, status: EquipmentStatus.InActive },
        { $set: { status: EquipmentStatus.Active } },
        { session }
      )

      await session.commitTransaction()
      return { instrument_id: instrumentId, status: InstrumentStatus.Active }
    } catch (error) {
      await session.abortTransaction()
      throw error
    } finally {
      session.endSession()
    }
  }
  // //DELETE: XÓA MỀM (SOFT DELETE) ĐƠN BẢO TRÌ
  // async deleteMaintenanceSchedule(maintenanceId: string, userId: string) {
  //   const schedule = await MaintenanceScheduleModel.findById(maintenanceId)

  //   if (!schedule || schedule.is_deleted) {
  //     throw new ErrorWithStatus({
  //       message: MAINTENANCE_MESSAGES.MAINTENANCE_NOT_FOUND,
  //       status: HTTP_STATUS.NOT_FOUND
  //     })
  //   }

  //   const session = await mongoose.startSession()
  //   session.startTransaction()

  //   try {
  //     // 1. Đánh dấu xóa mềm
  //     schedule.is_deleted = true
  //     await schedule.save({ session })

  //     // 2. Logic giải cứu Giàn khoan: Nếu đơn đang IN_PROGRESS mà bị xóa, phải nhả khóa Giàn khoan ra
  //     if (schedule.status === MaintenanceStatus.IN_PROGRESS) {
  //       await InstrumentModel.findByIdAndUpdate(
  //         schedule.instrument_id,
  //         { status: InstrumentStatus.Active },
  //         { session }
  //       )
  //     }

  //     await session.commitTransaction()
  //     return {
  //       schedule_id: schedule._id,
  //       is_deleted: true
  //     }
  //   } catch (error) {
  //     await session.abortTransaction()
  //     throw error
  //   } finally {
  //     session.endSession()
  //   }
  // }
}

// Hàm phụ trợ để xử lý ký tự đặc biệt trong Regex (Tránh crash server)
function escapeRegex(text: string) {
  return text.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&')
}

const instrumentService = new InstrumentService()
export default instrumentService
