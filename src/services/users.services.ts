import { ObjectId } from 'mongodb'
import jwt from 'jsonwebtoken'
import { UserModel } from '../models/schemas/User.schema'
import { hashPassword } from '../utils/crypto'
import signToken, { decodeToken, verifyRefreshToken } from '../utils/jwt'
import { AssignmentRoleType, InstrumentStatus, MaintenanceStatus, Role, TokenType, UserStatus } from '../constants/enum'
import { INSTRUMENT_MESSAGES, USER_MESSAGES } from '../constants/messages'
import {
  CreateUserReqBody,
  ForgotPasswordReqBody,
  GetListUserReqParams,
  UpdateUserReqBody
} from '../models/requests/Users.requests'

import { filter, pick } from 'lodash'
import { ErrorWithStatus } from '../models/Errors'
import HTTP_STATUS from '../constants/httpStatus'
import { sendForgotPasswordEmail } from './email.service'
import { RoleModel } from '../models/schemas/Role.schema'
import { InstrumentModel } from '../models/schemas/Instrument.schema'
import { InstrumentAssignmentModel } from '../models/schemas/InstrumentAssignment.schema'
import { buildFilter } from '../utils/buildFilter'
import mongoose, { Types } from 'mongoose'
import { MaintenanceScheduleModel } from '../models/schemas/MaintenanceSchedule.schema'

class UsersServices {
  private signAccessToken(id: string, role_name?: string) {
    return signToken({
      payload: {
        user_id: id,
        role_name,
        token_type: TokenType.AccessToken
      },
      options: {
        expiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN as jwt.SignOptions['expiresIn']
      }
    })
  }
  private signRefreshToken(id: string, role_name?: string) {
    return signToken({
      payload: {
        user_id: id,
        role_name,
        token_type: TokenType.RefreshToken
      },
      options: {
        expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN as jwt.SignOptions['expiresIn']
      }
    })
  }
  private signAccessRefreshTokens(id: string, role_name?: string) {
    return Promise.all([this.signAccessToken(id, role_name), this.signRefreshToken(id, role_name)])
  }
  private signForgotPasswordToken(email: string) {
    return signToken({
      payload: {
        email,
        token_type: TokenType.ForgotPasswordToken
      },
      options: {
        expiresIn: process.env.FORGOT_PASSWORD_TOKEN_EXPIRES_IN as jwt.SignOptions['expiresIn']
      }
    })
  }

  async resignToken(refreshToken: string) {
    const decoded = await verifyRefreshToken({ token: refreshToken })
    console.log('Decoded refresh token in resignToken service:', decoded)
    if (!decoded) {
      throw new ErrorWithStatus({
        message: USER_MESSAGES.REFRESH_TOKEN_INVALID,
        status: HTTP_STATUS.UNAUTHORIZED
      })
    }

    const user = await UserModel.findOne({ refresh_token: refreshToken })

    if (!user) {
      throw new ErrorWithStatus({
        message: USER_MESSAGES.REFRESH_TOKEN_INVALID,
        status: HTTP_STATUS.UNAUTHORIZED
      })
    }

    const newRefreshToken = await this.signRefreshToken(user._id.toString(), user.role_name)

    await UserModel.updateOne({ refreshToken }, { $set: { refresh_token: newRefreshToken } })

    const newAccessToken = await this.signAccessToken(user._id.toString(), user.role_name)

    return {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken
    }
  }

  async findByEmail(email: string) {
    return UserModel.findOne({ email })
  }
  async isEmailExisted(email: string): Promise<boolean> {
    const user = await UserModel.findOne({ email }).lean()
    return Boolean(user)
  }

  async create(payload: CreateUserReqBody) {
    const allowedFields = ['full_name', 'email', 'password', 'phone', 'date_of_birth', 'sex', 'department', 'image_url']

    const filteredPayload = Object.fromEntries(Object.entries(payload).filter(([key]) => allowedFields.includes(key)))

    try {
      const user = await UserModel.create({
        ...filteredPayload,

        password: hashPassword(payload.password),

        username: `user_${new ObjectId().toString()}`,
        role_name: 'engineer',
        status: 'active',
        fail_login_attempts: 0
      })

      return {
        user: user.toObject()
      }
    } catch (error: any) {
      if (error.code === 11000) {
        if (error.keyPattern?.email) {
          throw new Error(USER_MESSAGES.EMAIL_ALREADY_EXISTS)
        }
        if (error.keyPattern?.username) {
          throw new Error('Username already exists')
        }
      }

      throw error
    }
  }

  async login(email: string, password: string) {
    const normalizedEmail = email.toLowerCase().trim()
    const user = await UserModel.findOne({ email: normalizedEmail }).select('+password')

    if (!user) {
      throw new Error(USER_MESSAGES.EMAIL_OR_PASSWORD_INCORRECT)
    }

    // Nếu đã bị banned
    if (user.status === UserStatus.Banned) {
      throw new Error(USER_MESSAGES.USER_IS_BANNED)
    }

    const isMatch = user.password === hashPassword(password)

    if (!isMatch) {
      user.fail_login_attempts = (user.fail_login_attempts || 0) + 1

      // Nếu đủ 5 lần → banned
      if (user.fail_login_attempts >= 5) {
        user.status = UserStatus.Banned
        await user.save()

        throw new Error('Tài khoản đã bị khóa do nhập sai quá 5 lần')
      }

      await user.save()

      throw new Error(USER_MESSAGES.EMAIL_OR_PASSWORD_INCORRECT)
    }

    // Nếu login thành công → reset số lần sai
    user.fail_login_attempts = 0

    const [access_token, refresh_token] = await this.signAccessRefreshTokens(user._id.toString(), user.role_name)

    user.refresh_token = refresh_token

    await user.save()

    return {
      access_token,
      refresh_token,
      user
    }
  }

  async logout(refresh_token: string) {
    await UserModel.updateOne({ refresh_token }, { $set: { refresh_token: null } })
    return {
      message: USER_MESSAGES.LOGOUT_SUCCESS
    }
  }

  async getListUser(payload: GetListUserReqParams) {
    const regexFilters = ['email', 'status', 'role']
    const ignoreFileds = ['page', 'limit']

    const filter = buildFilter(payload, regexFilters, ignoreFileds)

    let query = UserModel.find(filter)
      .populate('role_name')
      .select('email full_name role_name status instrumentResponsible')
      .sort({ createdAt: -1 })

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

    const [user, totalItems] = await Promise.all([query, UserModel.countDocuments(filter)])

    const response: any = {
      users: user,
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

    // Thực hiện truy vấn song song: Lấy data và Đếm tổng số lượng
    // const [users, total] = await Promise.all([
    //   UserModel.find(filter)
    //     .select('status _id email full_name role_name ') // Chỉ lấy metadata cần thiết
    //     .sort({ createdAt: -1 }) // Sắp xếp theo tên (A-Z) theo Acceptance Criteria
    //     .skip(skip)
    //     .limit(limit)
    //     .lean(), // Tăng hiệu suất bằng cách trả về plain object
    //   UserModel.countDocuments(filter)
    // ])
  }

  async findUserById(id: string) {
    return await UserModel.findById(id).select('-password -refresh_token').lean()
  }

  async updateUser(userId: string, adminId: string, payload: UpdateUserReqBody) {
    const allowedFields = [
      'phone',
      'email',
      'password',
      'date_of_birth',
      'sex',
      'department',
      'image_url',
      'username',
      'full_name',
      'role_name'
    ]

    const filteredPayload = Object.fromEntries(Object.entries(payload).filter(([key]) => allowedFields.includes(key)))

    if (filteredPayload.password) {
      filteredPayload.password = hashPassword(filteredPayload.password)
    }

    const oldUser = await UserModel.findById(userId).lean()

    if (!oldUser) {
      throw new Error(USER_MESSAGES.USER_NOT_FOUND)
    }

    // So sánh field thay đổi
    const fieldsChanged = Object.keys(filteredPayload).filter((key) => {
      const newValue = (filteredPayload as any)[key]
      const oldValue = (oldUser as any)[key]

      if (oldValue instanceof Date) {
        return new Date(newValue).getTime() !== new Date(oldValue).getTime()
      }

      return String(newValue) !== String(oldValue)
    })

    if (fieldsChanged.length === 0) {
      throw new Error(USER_MESSAGES.NO_FIELDS_CHANGED)
    }

    // Check duplicate email
    if (filteredPayload.email && filteredPayload.email !== oldUser.email) {
      const isEmailExisted = await UserModel.exists({
        email: filteredPayload.email
      })

      if (isEmailExisted) {
        throw new Error(USER_MESSAGES.EMAIL_ALREADY_EXISTS)
      }
    }

    // Check duplicate username
    if (filteredPayload.username && filteredPayload.username !== oldUser.username) {
      const isUsernameExisted = await UserModel.exists({
        username: filteredPayload.username
      })

      if (isUsernameExisted) {
        throw new Error('Username đã tồn tại')
      }
    }

    const updatedUser = await UserModel.findByIdAndUpdate(
      userId,
      {
        $set: filteredPayload,
        $push: {
          logs: {
            admin_id: new ObjectId(adminId),
            updated_at: new Date(),
            fields_changed: fieldsChanged
          }
        }
      },
      {
        new: true,
        runValidators: true
      }
    )
      .select('-password -refresh_token')
      .lean()

    return updatedUser
  }

  async deleteUser(userId: string, adminId: string) {
    // Không cho admin tự xoá chính mình
    if (userId === adminId) {
      throw new ErrorWithStatus({
        message: 'Admin không thể tự xoá chính mình',
        status: HTTP_STATUS.BAD_REQUEST
      })
    }

    const user = await UserModel.findById(userId)

    if (!user || user.status === 'deleted') {
      throw new ErrorWithStatus({
        message: USER_MESSAGES.USER_NOT_FOUND,
        status: HTTP_STATUS.NOT_FOUND
      })
    }

    // Không cho xoá admin khác
    if (user.role_name === Role.Admin) {
      throw new ErrorWithStatus({
        message: 'Không thể xoá tài khoản Admin',
        status: HTTP_STATUS.FORBIDDEN
      })
    }

    user.status = UserStatus.Deleted

    await user.save()

    return {
      _id: user._id,
      email: user.email,
      status: user.status
    }
  }

  async changePassword(userId: string, oldPassword: string, newPassword: string) {
    const user = await UserModel.findById(userId).select('+password')
    if (!user) {
      throw new ErrorWithStatus({ message: USER_MESSAGES.USER_NOT_FOUND, status: HTTP_STATUS.NOT_FOUND })
    }
    const hashedOldPassword = hashPassword(oldPassword)
    if (user.password !== hashedOldPassword) {
      throw new Error(USER_MESSAGES.PASSWORD_INCORRECT)
    }
    user.password = hashPassword(newPassword)
    await user.save()
  }

  async forgotPassword(email: string) {
    const forgot_password_token = await this.signForgotPasswordToken(email)
    const { exp, expiresAt } = decodeToken(forgot_password_token)
    const frontendBaseUrl = (process.env.FRONTEND_URL || process.env.CLIENT_URL || 'http://localhost:3000').replace(
      /\/+$/,
      ''
    )
    //cap nhat len db
    await UserModel.updateOne({ email }, { $set: { forgot_password_token } })
    // Gửi email chứa token đến user (bỏ qua bước này trong ví dụ)
    await sendForgotPasswordEmail(email, forgot_password_token)
    console.log(`${frontendBaseUrl}/forgot-password?token=${encodeURIComponent(forgot_password_token)}`)
    return {
      message: USER_MESSAGES.CHECK_EMAIL_FOR_RESET_PASSWORD,
      expiresAt: expiresAt
    }
  }
  async changePasswordBecauseForgotPassword(payload: ForgotPasswordReqBody) {
    const { new_password, forgot_password_token } = payload
    await UserModel.findOneAndUpdate(
      {
        forgot_password_token
      },
      {
        $set: {
          password: hashPassword(new_password),
          forgot_password_token: ''
        }
      }
    )
    return {
      message: USER_MESSAGES.UPDATE_PASSWORD_SUCCESS
    }
  }

  async updateUserRole(userEmail: string, newRoleName: string): Promise<any> {
    // Chạy song song 2 query để tìm Role theo tên và User theo email
    const [role, user] = await Promise.all([
      RoleModel.findOne({ name: newRoleName }),
      UserModel.findOne({ email: userEmail })
    ])
    if (!role) throw new ErrorWithStatus({ message: USER_MESSAGES.ROLE_NOT_FOUND, status: HTTP_STATUS.NOT_FOUND })
    if (user?.role_name?.match(newRoleName))
      throw new ErrorWithStatus({ message: USER_MESSAGES.ROLE_EQUAL_NEW_ROLE, status: HTTP_STATUS.CONFLICT })
    if (!user) throw new ErrorWithStatus({ message: USER_MESSAGES.USER_NOT_FOUND, status: HTTP_STATUS.NOT_FOUND })

    const updatedUser = await UserModel.findOneAndUpdate(
      { email: userEmail },
      { role_name: newRoleName },
      { new: true }
    )
      .select('-password -refresh_token -email_verify_token -forgot_password_token -__v')
      .populate('role_name', 'name permissions description')
      .lean()
    //lệnh select giúp loại bỏ các trường dữ liệu nhạy cảm.
    //lệnh populate giúp nối 2 bảng với nhau giống lệnh JOIN, nối role_id với name, permissions, description.

    // Đảm bảo không bị lỗi typescript nếu updatedUser null
    if (!updatedUser)
      throw new ErrorWithStatus({
        message: USER_MESSAGES.UPDATE_ROLE_FAILED,
        status: HTTP_STATUS.INTERNAL_SERVER_ERROR
      })

    return updatedUser
  }

  async assignOrTransferEngineer(
    instrument_id: string,
    payload: {
      engineer_id: string
      assigner_id: string
    }
  ) {
    const { engineer_id, assigner_id } = payload

    let responseData: any = null
    // Khởi tạo Transaction để bảo vệ dữ liệu khi cập nhật nhiều bảng cùng lúc
    const session = await mongoose.startSession()

    try {
      await session.withTransaction(async () => {
        // Lấy thông tin Giàn khoan mới và User cần gán
        const instrument = await InstrumentModel.findById(instrument_id).session(session).lean()
        const engineer = await UserModel.findById(engineer_id).session(session).lean()

        if (!instrument) {
          throw new ErrorWithStatus({
            message: INSTRUMENT_MESSAGES.INSTRUMENT_NOT_FOUND,
            status: HTTP_STATUS.NOT_FOUND
          })
        }
        if (!engineer) {
          throw new ErrorWithStatus({
            message: INSTRUMENT_MESSAGES.ENGINEER_NOT_FOUND,
            status: HTTP_STATUS.NOT_FOUND
          })
        }

        if (instrument.status === InstrumentStatus.Maintenance) {
          throw new ErrorWithStatus({
            message: INSTRUMENT_MESSAGES.NOT_UPDATE_INSTRUMENT_WITH_STATUS_MAINTENANCE,
            status: HTTP_STATUS.BAD_REQUEST
          })
        }

        const oldInstrumentId = engineer.instrumentResponsible

        // Kiểm tra xem có đang bị gán trùng vào chính giàn khoan này không
        if (oldInstrumentId?.toString() === instrument_id) {
          throw new ErrorWithStatus({
            message:
              INSTRUMENT_MESSAGES.ENGINEER_ALREADY_ASSIGNED || 'This personnel has been in charge of this Instrument!',
            status: HTTP_STATUS.CONFLICT
          })
        }

        // Xác định Vai trò
        const isSupervisor = engineer.role_name === Role.Supervisor
        const assignmentRole = isSupervisor ? AssignmentRoleType.Primary : AssignmentRoleType.Support

        // Tìm xem Giàn khoan đích (IA) có Supervisor cũ (SA) không
        let existingPrimaryId: any = null
        if (isSupervisor) {
          const existingPrimary = await InstrumentAssignmentModel.findOne({
            instrument_id: new Types.ObjectId(instrument_id),
            assignment_role: AssignmentRoleType.Primary
          })
            .session(session)
            .lean()

          if (existingPrimary && existingPrimary.engineer_id.toString() !== engineer_id) {
            existingPrimaryId = existingPrimary.engineer_id
          }
        }
        const isSwap = isSupervisor && existingPrimaryId && oldInstrumentId
        //Cả 2 đều là Supervisor và đều đang quản lý 2 giàn khoan khác nhau
        if (isSwap) {
          //SWAP CHÉO NHAU
          const IA_id = instrument_id // Giàn đích
          const IB_id = oldInstrumentId // Giàn cũ của người đang được gán
          const SA_id = existingPrimaryId // Sếp cũ của IA
          const SB_id = engineer_id // Sếp đang được gán (Từ IB sang)

          // 1. Xóa lịch sử phân công cũ
          await InstrumentAssignmentModel.deleteMany({ engineer_id: SA_id, instrument_id: IA_id }, { session })
          await InstrumentAssignmentModel.deleteMany({ engineer_id: SB_id, instrument_id: IB_id }, { session })

          // 2. Tạo lịch sử phân công chéo (SA sang IB, SB sang IA)
          await InstrumentAssignmentModel.create(
            [
              {
                instrument_id: IB_id,
                engineer_id: SA_id,
                assignment_role: AssignmentRoleType.Primary,
                assigned_by: assigner_id
              },
              {
                instrument_id: IA_id,
                engineer_id: SB_id,
                assignment_role: AssignmentRoleType.Primary,
                assigned_by: assigner_id
              }
            ],
            { session, ordered: true }
          )

          // 3. Cập nhật nơi làm việc của 2 Sếp
          await UserModel.findByIdAndUpdate(SA_id, { $set: { instrumentResponsible: IB_id } }, { session })
          await UserModel.findByIdAndUpdate(SB_id, { $set: { instrumentResponsible: IA_id } }, { session })

          // 4. Cập nhật Sếp mới cho 2 Giàn khoan
          await InstrumentModel.findByIdAndUpdate(IB_id, { $set: { primarySupervisor_id: SA_id } }, { session })
          await InstrumentModel.findByIdAndUpdate(IA_id, { $set: { primarySupervisor_id: SB_id } }, { session })

          responseData = { message: 'Successfully swapped supervisors between the two instruments' }
        } else {
          //CHUYỂN CÔNG TÁC BÌNH THƯỜNG / GÁN MỚI ---

          // 1. THAY THẾ SUPERVISOR CŨ
          if (existingPrimaryId) {
            await InstrumentAssignmentModel.deleteMany(
              { engineer_id: existingPrimaryId, instrument_id: instrument_id },
              { session }
            )
            await UserModel.findByIdAndUpdate(existingPrimaryId, { $set: { instrumentResponsible: null } }, { session })
            await InstrumentModel.findByIdAndUpdate(instrument_id, { $unset: { primarySupervisor_id: 1 } }, { session })
          }

          // 2. RÚT SB KHỎI GIÀN KHOAN CŨ
          if (oldInstrumentId) {
            if (!isSupervisor) {
              const pendingTasksCount = await MaintenanceScheduleModel.countDocuments({
                created_by: new Types.ObjectId(engineer_id),
                instrument_id: oldInstrumentId,
                status: { $nin: [MaintenanceStatus.COMPLETED, MaintenanceStatus.CANCELLED] },
                is_deleted: false
              }).session(session)

              if (pendingTasksCount > 0) {
                throw new ErrorWithStatus({
                  message: `Cannot be transferred! This engineer is still available ${pendingTasksCount} Maintenance order has not been completed on the old Instrument.`,
                  status: HTTP_STATUS.BAD_REQUEST
                })
              }
            }

            const updateQuery = isSupervisor
              ? { $unset: { primarySupervisor_id: 1 } }
              : { $pull: { engineerResponsible_ids: new Types.ObjectId(engineer_id) } }

            await InstrumentModel.findByIdAndUpdate(oldInstrumentId, updateQuery, { session })
            await InstrumentAssignmentModel.deleteMany(
              {
                engineer_id: new Types.ObjectId(engineer_id),
                instrument_id: oldInstrumentId
              },
              { session }
            )
          }

          // 3. THÊM SB VÀO GIÀN MỚI
          const newAssignment = await InstrumentAssignmentModel.create(
            [
              {
                instrument_id: new Types.ObjectId(instrument_id),
                engineer_id: new Types.ObjectId(engineer_id),
                assignment_role: assignmentRole,
                assigned_by: new Types.ObjectId(assigner_id)
              }
            ],
            { session }
          )

          const newInstrumentUpdateQuery = isSupervisor
            ? { $set: { primarySupervisor_id: new Types.ObjectId(engineer_id) } }
            : { $addToSet: { engineerResponsible_ids: new Types.ObjectId(engineer_id) } }

          await InstrumentModel.findByIdAndUpdate(instrument_id, newInstrumentUpdateQuery, { session })
          await UserModel.findByIdAndUpdate(
            engineer_id,
            { $set: { instrumentResponsible: new Types.ObjectId(instrument_id) } },
            { session }
          )

          responseData = {
            message: oldInstrumentId
              ? 'Successfully transferred personnel to the new Instrument'
              : INSTRUMENT_MESSAGES.ENGINEER_ASSIGNED_SUCCESSFULLY,
            assignment_id: newAssignment[0]._id
          }
        }
      })
      return responseData
    } finally {
      session.endSession()
    }
  }

  async getUserOfInstrument(instrumentId: string) {
    // Kiểm tra Instrument tồn tại
    const instrument = await InstrumentModel.findById(instrumentId).lean()

    if (!instrument) {
      throw new ErrorWithStatus({
        message: INSTRUMENT_MESSAGES.INSTRUMENT_NOT_FOUND,
        status: HTTP_STATUS.NOT_FOUND
      })
    }

    //Lấy tất cả assignment của instrument này
    const assignments = await InstrumentAssignmentModel.find({
      instrument_id: instrumentId
    }).lean()

    // Nếu không có assignment → trả về mảng rỗng
    if (assignments.length === 0) {
      return []
    }

    //Lấy danh sách engineer_ids từ assignments
    const engineerIds = assignments.map((a: any) => new ObjectId(a.engineer_id))

    // Query User với tất cả engineer_ids
    const users = await UserModel.find({
      _id: { $in: engineerIds }
    })
      .select('_id email username full_name role_name status')
      .lean()

    // Gộp dữ liệu user với assignment_role
    const assignmentMap = new Map<string, string>()

    assignments.forEach((assignment: any) => {
      assignmentMap.set(assignment.engineer_id.toString(), assignment.assignment_role)
    })

    // Tạo danh sách user với assignment_role
    const usersWithRoles = users.map((user: any) => ({
      _id: user._id,
      email: user.email,
      username: user.username,
      full_name: user.full_name,
      role_name: user.role_name,
      status: user.status,
      assignment_role: assignmentMap.get(user._id.toString())
    }))

    return usersWithRoles
  }

  async unassignEngineer(engineerId: string) {
    let responseData: any = null
    const session = await mongoose.startSession()

    try {
      await session.withTransaction(async () => {
        const engineer = await UserModel.findById(engineerId).session(session).lean()
        if (!engineer)
          throw new ErrorWithStatus({ message: USER_MESSAGES.USER_NOT_FOUND, status: HTTP_STATUS.NOT_FOUND })

        const currentInstrumentId = engineer.instrumentResponsible
        if (!currentInstrumentId)
          throw new ErrorWithStatus({
            message: INSTRUMENT_MESSAGES.ENGINEER_IS_NOT_RESPONSIBLE_ANY_INS,
            status: HTTP_STATUS.BAD_REQUEST
          })

        const instrument = await InstrumentModel.findById(currentInstrumentId).session(session).lean()
        if (!instrument) {
          throw new ErrorWithStatus({
            message: INSTRUMENT_MESSAGES.INSTRUMENT_NOT_FOUND,
            status: HTTP_STATUS.NOT_FOUND
          })
        }

        // Nếu giàn khoan đang bảo trì -> Cấm rút người!
        if (instrument.status === InstrumentStatus.Maintenance) {
          throw new ErrorWithStatus({
            message: 'Cannot unassign personnel while the instrument is under maintenance.', // Bạn có thể move câu này vào USER_MESSAGES
            status: HTTP_STATUS.FORBIDDEN
          })
        }

        // Cấm gỡ supervisor làm giàn khoang bị trống người phụ trách primary
        const isSupervisor = engineer.role_name === Role.Supervisor
        if (isSupervisor) {
          throw new ErrorWithStatus({
            message: USER_MESSAGES.INSTRUMENT_MUST_HAVE_SUPERVISOR,
            status: HTTP_STATUS.FORBIDDEN
          })
        }

        // Có đơn bảo trì tồn đọng không? (Áp dụng cho Engineer)
        const pendingTasksCount = await MaintenanceScheduleModel.countDocuments({
          created_by: new Types.ObjectId(engineerId),
          instrument_id: currentInstrumentId,
          status: { $nin: [MaintenanceStatus.COMPLETED, MaintenanceStatus.CANCELLED] },
          is_deleted: false
        }).session(session)

        if (pendingTasksCount > 0) {
          throw new ErrorWithStatus({
            message: `Cannot remove charge! This personnel is still available ${pendingTasksCount} maintenance order is not complete.`,
            status: HTTP_STATUS.BAD_REQUEST
          })
        }

        await InstrumentModel.findByIdAndUpdate(
          currentInstrumentId,
          {
            $pull: { engineerResponsible_ids: new Types.ObjectId(engineerId) }
          },
          { session }
        )

        const deleteResult = await InstrumentAssignmentModel.deleteMany(
          { engineer_id: new Types.ObjectId(engineerId) },
          { session }
        )

        await UserModel.findByIdAndUpdate(engineerId, { $set: { instrumentResponsible: null } }, { session })

        responseData = { message: USER_MESSAGES.UNASSIGN_ENGINEER_SUCCESSFULL }
      })

      return responseData
    } finally {
      session.endSession()
    }
  }
}

const usersServices = new UsersServices()
export default usersServices
