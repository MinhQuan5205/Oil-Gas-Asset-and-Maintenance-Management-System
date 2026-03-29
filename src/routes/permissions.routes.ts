import { Router } from 'express'
import { PermissionController } from '../controllers/permissions.controller'
import { accessTokenValidator } from '../middlewares/users.middlewares'
import { requireAdmin } from '../middlewares/rbac.middleware'

const permissionRouter = Router()
const permissionController = new PermissionController()

permissionRouter.post(
  '/',
  accessTokenValidator,
  requireAdmin,
  permissionController.createPermission.bind(permissionController)
)
permissionRouter.get(
  '/',
  accessTokenValidator,
  requireAdmin,
  permissionController.getAllPermissions.bind(permissionController)
)
permissionRouter.get(
  '/:name',
  accessTokenValidator,
  requireAdmin,
  permissionController.getPermissionByName.bind(permissionController)
)
permissionRouter.put(
  '/:name',
  accessTokenValidator,
  requireAdmin,
  permissionController.updatePermission.bind(permissionController)
)
permissionRouter.delete(
  '/:name',
  accessTokenValidator,
  requireAdmin,
  permissionController.deletePermission.bind(permissionController)
)
permissionRouter.post(
  '/bulk',
  accessTokenValidator,
  requireAdmin,
  permissionController.bulkCreatePermissions.bind(permissionController)
)

export default permissionRouter
