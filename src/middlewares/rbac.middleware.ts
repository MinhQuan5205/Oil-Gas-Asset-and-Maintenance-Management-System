import { Request, Response, NextFunction } from 'express'
import { Role } from '../constants/enum'
import { ErrorWithStatus } from '../models/Errors'
import HTTP_STATUS from '../constants/httpStatus'

/**
 * Middleware phân quyền dựa trên Role (RBAC - Role-Based Access Control)
 * @param allowedRoles - Mảng các role được phép truy cập
 * @returns Middleware function
 *
 * @example
 * // Chỉ cho phép Admin và Supervisor
 * router.post('/users', accessTokenValidator, requireRoles([Role.Admin, Role.Supervisor]), createUserController)
 *
 * // Chỉ cho phép Admin
 * router.delete('/users/:id', accessTokenValidator, requireRoles([Role.Admin]), deleteUserController)
 */
export const requireRoles = (allowedRoles: Role[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      // Lấy thông tin đã decode từ accessTokenValidator
      const decode_authorization = (req as any).decode_authorization

      // Kiểm tra xem có thông tin xác thực không
      if (!decode_authorization) {
        throw new ErrorWithStatus({
          message: 'Unauthorized: Token không hợp lệ hoặc chưa được xác thực',
          status: HTTP_STATUS.UNAUTHORIZED
        })
      }

      // Lấy role_name từ token đã decode
      const userRole = decode_authorization.role_name as string

      // Kiểm tra xem user có role không
      if (!userRole) {
        throw new ErrorWithStatus({
          message: 'Forbidden: Người dùng chưa được gán vai trò',
          status: HTTP_STATUS.FORBIDDEN
        })
      }

      console.log('User role:', userRole)

      // Kiểm tra xem role của user có nằm trong danh sách cho phép không
      if (!allowedRoles.includes(userRole as Role)) {
        throw new ErrorWithStatus({
          message: `Forbidden: Chỉ các vai trò ${allowedRoles.join(', ')} mới có quyền truy cập`,
          status: HTTP_STATUS.FORBIDDEN
        })
      }

      // Nếu pass hết validation, cho phép tiếp tục
      next()
    } catch (error) {
      next(error)
    }
  }
}

/**
 * Middleware kiểm tra xem user có phải Admin không
 * @example
 * router.delete('/users/:id', accessTokenValidator, requireAdmin, deleteUserController)
 */
export const requireAdmin = requireRoles([Role.Admin])

/**
 * Middleware kiểm tra xem user có phải Admin hoặc Supervisor không
 * @example
 * router.post('/equipment', accessTokenValidator, requireAdminOrSupervisor, createEquipmentController)
 */
export const requireAdminOrSupervisor = requireRoles([Role.Admin, Role.Supervisor])

/**
 * Middleware kiểm tra xem user có phải Engineer không
 * @example
 * router.get('/my-tasks', accessTokenValidator, requireEngineer, getMyTasksController)
 */
export const requireEngineer = requireRoles([Role.Engineer])
