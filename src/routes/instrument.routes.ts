import { Router } from 'express'
import {
  createInstrumentController,
  updateInstrumentController,
  getInstrumentByIdController,
  getListInstrumentsController,
  deleteInstrumentController,
  getInstrumentDetailController,
  viewMaintenanceHistoryController,
  restartInstrumentController,
  restoreInstrumentController,
  getDeletedInstrumentsController
} from '../controllers/instrument.controller'
import {
  createInstrumentValidator,
  updateInstrumentValidator,
  getInstrumentByIdValidator,
  deleteInstrumentValidator,
  getInstrumentDetailValidator,
  getInstrumentsByEngineerValidator,
  getAllInstrumentsValidator,
  restoreInstrumentValidator,
  viewMaintenanceHistoryValidator
} from '../middlewares/instrument.middleware'
import { wrapRequestHandler } from '../utils/handlers'
import { restartInstrumentValidator } from '../middlewares/maintanceSchedule.middleware'
import { requireRoles } from '../middlewares/rbac.middleware'
import { Role } from '../constants/enum'
import { accessTokenValidator } from '../middlewares/users.middlewares'

const instrumentRouter = Router()

instrumentRouter.post(
  '/',
  accessTokenValidator,
  requireRoles([Role.Admin]),
  createInstrumentValidator,
  wrapRequestHandler(createInstrumentController.bind(createInstrumentController))
)

// Route cụ thể phải đặt TRƯỚC route có dynamic param /:id
// Route mới: /instruments/maintenance-history?instrument_id=xxx&equipment_id=yyy
// Ít nhất 1 trong 2 params phải có
instrumentRouter.get(
  '/maintenance-history',
  accessTokenValidator, // BẮT BUỘC: Phải có cái này thì (req as any).decode_authorization mới có data
  viewMaintenanceHistoryValidator,
  wrapRequestHandler(viewMaintenanceHistoryController.bind(viewMaintenanceHistoryController))
)

instrumentRouter.get('/', accessTokenValidator, wrapRequestHandler(getListInstrumentsController))

instrumentRouter.get('/:id', getInstrumentByIdValidator, wrapRequestHandler(getInstrumentByIdController))

instrumentRouter.patch(
  '/:id',
  accessTokenValidator,
  requireRoles([Role.Admin]),
  updateInstrumentValidator,
  wrapRequestHandler(updateInstrumentController.bind(updateInstrumentController))
)

instrumentRouter.delete(
  '/:id',
  accessTokenValidator,
  requireRoles([Role.Admin]),
  deleteInstrumentValidator,
  wrapRequestHandler(deleteInstrumentController)
)

// RESTORE: Khôi phục Instrument đã xóa
instrumentRouter.patch(
  '/:id/restore',
  accessTokenValidator,
  requireRoles([Role.Admin]),
  restoreInstrumentValidator,
  wrapRequestHandler(restoreInstrumentController)
)

//Lấy danh sách Instrument bị xóa mềm
instrumentRouter.get(
  '/deleted/list',
  accessTokenValidator,
  requireRoles([Role.Admin]),
  wrapRequestHandler(getDeletedInstrumentsController)
)

instrumentRouter.get(
  '/:id/details',
  accessTokenValidator,
  getInstrumentDetailValidator,
  wrapRequestHandler(getInstrumentDetailController.bind(getInstrumentDetailController))
)

// instrumentRouter.get(
//   '/engineer/:engineerId/assignments',
//   accessTokenValidator,
//   getInstrumentsByEngineerValidator,
//   wrapRequestHandler(getInstrumentsByEngineerController)
// )

//Restart Instrument
instrumentRouter.patch(
  '/:id/restart',
  accessTokenValidator,
  requireRoles([Role.Admin, Role.Supervisor]),
  restartInstrumentValidator,
  wrapRequestHandler(restartInstrumentController)
)

export default instrumentRouter
