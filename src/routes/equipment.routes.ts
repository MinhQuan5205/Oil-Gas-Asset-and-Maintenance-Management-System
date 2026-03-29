import { Router } from 'express'
import { accessTokenValidator } from '../middlewares/users.middlewares'
import { requireAdmin, requireRoles, requireAdminOrSupervisor } from '../middlewares/rbac.middleware'
import {
  createEquipmentController,
  updateEquipmentController,
  deleteEquipmentController,
  getEquipmentDetailController,
  getListEquipmentController,
  getEquipmentsByWarehouseController,
  transferEquipmentController,
  getEquipmentsByInstrumentIdController,
  getEquipmentMaintenanceHistoryController,
  searchEquipmentController
} from '../controllers/equipment.controller'
import {
  createEquipmentValidator,
  updateEquipmentValidator,
  deleteEquipmentValidator,
  getEquipmentDetailValidator,
  getListEquipmentValidator,
  getEquipmentsByWarehouseValidator,
  transferEquipmentValidator,
  getEquipmentMaintenanceHistoryValidator,
  searchEquipmentValidator
} from '../middlewares/equipment.middleware'
import { wrapRequestHandler } from '../utils/handlers'
import { Role } from '../constants/enum'

const equipmentRouter = Router()

// Specific routes first (phải đặt trước /:id để tránh conflict)
equipmentRouter.get(
  '/',
  accessTokenValidator,
  requireAdmin,
  getListEquipmentValidator,
  wrapRequestHandler(getListEquipmentController)
)
equipmentRouter.get(
  '/search',
  accessTokenValidator,
  searchEquipmentValidator,
  wrapRequestHandler(searchEquipmentController)
)
// equipmentRouter.get('/no-pagination', wrapRequestHandler(searchEquipmentController))

equipmentRouter.post(
  '/',
  accessTokenValidator,
  requireAdminOrSupervisor,
  createEquipmentValidator,
  wrapRequestHandler(createEquipmentController)
)
equipmentRouter.get(
  '/warehouse/:warehouseId',
  accessTokenValidator,
  getEquipmentsByWarehouseValidator,
  wrapRequestHandler(getEquipmentsByWarehouseController)
)
equipmentRouter.get('/instrument/:instrumentId', wrapRequestHandler(getEquipmentsByInstrumentIdController))
equipmentRouter.get(
  '/maintenance-history/:id',
  accessTokenValidator,
  requireRoles([Role.Admin, Role.Supervisor, Role.Engineer]),
  getEquipmentMaintenanceHistoryValidator,
  wrapRequestHandler(getEquipmentMaintenanceHistoryController)
)
equipmentRouter.patch(
  '/:id/transfer',
  accessTokenValidator,
  requireAdminOrSupervisor,
  transferEquipmentValidator,
  wrapRequestHandler(transferEquipmentController)
)

// Generic /:id routes last
equipmentRouter.get(
  '/:id',
  accessTokenValidator,
  requireRoles([Role.Admin, Role.Supervisor, Role.Engineer]),
  getEquipmentDetailValidator,
  wrapRequestHandler(getEquipmentDetailController)
)
equipmentRouter.put(
  '/:id',
  accessTokenValidator,
  requireAdminOrSupervisor,
  updateEquipmentValidator,
  wrapRequestHandler(updateEquipmentController)
)
equipmentRouter.delete(
  '/:id',
  accessTokenValidator,
  requireAdmin,
  deleteEquipmentValidator,
  wrapRequestHandler(deleteEquipmentController)
)

export default equipmentRouter
