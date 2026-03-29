import { Router } from 'express'
import { RoleController } from '../controllers/roles.controller'
import {
  createRoleValidator,
  updateRoleValidator,
  getRoleByNameValidator,
  deleteRoleValidator
} from '../middlewares/roles.middleware'
import { wrapRequestHandler } from '../utils/handlers'
import { requireAdmin } from '../middlewares/rbac.middleware'
import { accessTokenValidator } from '../middlewares/users.middlewares'

const router = Router()
const roleController = new RoleController()

router.post(
  '/',
  accessTokenValidator,
  requireAdmin,
  createRoleValidator,
  wrapRequestHandler(roleController.createRole.bind(roleController))
)
router.get('/', accessTokenValidator, requireAdmin, wrapRequestHandler(roleController.getAllRoles.bind(roleController)))
router.get(
  '/:name',
  accessTokenValidator,
  requireAdmin,
  getRoleByNameValidator,
  wrapRequestHandler(roleController.getRoleByName.bind(roleController))
)
router.put(
  '/:role',
  accessTokenValidator,
  requireAdmin,
  updateRoleValidator,
  wrapRequestHandler(roleController.updateRole.bind(roleController))
)
router.delete(
  '/:id',
  accessTokenValidator,
  requireAdmin,
  deleteRoleValidator,
  wrapRequestHandler(roleController.deleteRole.bind(roleController))
)

export default router
