import { Router } from 'express'
import { accessTokenValidator } from '../middlewares/users.middlewares'
import { requireRoles } from '../middlewares/rbac.middleware'
import { Role } from '../constants/enum'
import { wrapRequestHandler } from '../utils/handlers'
import {
  approveReportValidator,
  approveScheduleValidator,
  createMaintenanceScheduleValidator,
  getExecutionFormValidator,
  getMaintenancesByInstrumentValidator,
  getMyTasksValidator,
  getNotificationsValidator,
  getPendingApprovalsValidator,
  submitMaintenanceReportValidator
} from '../middlewares/maintanceSchedule.middleware'
import {
  approveMaintenanceReportController,
  approveMaintenanceScheduleController,
  createMaintenanceScheduleController,
  getExecutionFormController,
  getMaintenancesByInstrumentController,
  getMyTasksController,
  getNotificationsController,
  getPendingApprovalsController,
  markAllNotificationsAsReadController,
  markNotificationAsReadController,
  submitMaintenanceReportController
} from '../controllers/instrument.controller'

const maintenanceRouter = Router()

//Tạo đơn bảo trì
maintenanceRouter.post(
  '/',
  accessTokenValidator,
  requireRoles([Role.Engineer]),
  createMaintenanceScheduleValidator,
  wrapRequestHandler(createMaintenanceScheduleController)
)

//Lấy form thực thi
maintenanceRouter.get(
  '/:id/execution-form',
  accessTokenValidator,
  requireRoles([Role.Engineer]),
  getExecutionFormValidator,
  wrapRequestHandler(getExecutionFormController)
)

//Gửi báo cáo
maintenanceRouter.patch(
  '/:id/submit-report',
  accessTokenValidator,
  requireRoles([Role.Engineer]),
  (req: any, res, next) => {
    console.log('=== ĐÂY LÀ BODY BACKEND NHẬN ĐƯỢC ===')
    console.log(req.body)
    next()
  },
  submitMaintenanceReportValidator,
  wrapRequestHandler(submitMaintenanceReportController)
)

//Duyệt Kế hoạch
maintenanceRouter.patch(
  '/:id/approve-schedule',
  accessTokenValidator,
  requireRoles([Role.Admin, Role.Supervisor]),
  approveScheduleValidator,
  wrapRequestHandler(approveMaintenanceScheduleController)
)

//Duyệt Báo cáo
maintenanceRouter.patch(
  '/:id/approve-report',
  accessTokenValidator,
  requireRoles([Role.Admin, Role.Supervisor]),
  approveReportValidator,
  wrapRequestHandler(approveMaintenanceReportController)
)

// My Tasks
maintenanceRouter.get(
  '/my-tasks',
  accessTokenValidator,
  requireRoles([Role.Engineer]),
  getMyTasksValidator,
  wrapRequestHandler(getMyTasksController)
)

//Pending Approvals
maintenanceRouter.get(
  '/pending-approvals',
  accessTokenValidator,
  requireRoles([Role.Admin, Role.Supervisor]),
  getPendingApprovalsValidator,
  wrapRequestHandler(getPendingApprovalsController)
)

//Notifications
maintenanceRouter.get(
  '/notifications',
  accessTokenValidator,
  getNotificationsValidator,
  wrapRequestHandler(getNotificationsController)
)
maintenanceRouter.patch(
  '/notifications/:id/read',
  accessTokenValidator,
  wrapRequestHandler(markNotificationAsReadController)
)

maintenanceRouter.patch(
  '/notifications/read-all',
  accessTokenValidator,
  wrapRequestHandler(markAllNotificationsAsReadController)
)

//lấy danh sách các đơn bảo trì của 1 giàn khoang
maintenanceRouter.get(
  '/:instrument_id',
  accessTokenValidator,
  getMaintenancesByInstrumentValidator,
  wrapRequestHandler(getMaintenancesByInstrumentController)
)
export default maintenanceRouter
