import {
  getUserByIdController,
  updateUserRoleController,
  getUserOfInstrumentController,
  assignOrTranferEngineerController,
  unassignEngineerController
} from './../controllers/users.controllers'
import { Router } from 'express'
import {
  changePasswordController,
  createUserController,
  deleteUserController,
  getListUserController,
  loginUserController,
  updateUserController,
  logoutUserController,
  forgotPasswordController,
  getMeController,
  verifyForgotPasswordTokenController,
  resignTokensController
} from '../controllers/users.controllers'

import {
  changePasswordValidator,
  createUserValidator,
  deleteUserValidator,
  accessTokenValidator,
  refreshTokenValidator,
  getListUserValidator,
  getMeValidator,
  loginUserValidator,
  updateUserValidator,
  forgotPasswordValidator,
  verifyForgotPasswordTokenValidator,
  getUserOfInstrumentValidator,
  unassignEngineerValidator,
  assignOrTranferEngineerValidator
} from '../middlewares/users.middlewares'
import { wrapRequestHandler } from '../utils/handlers'
import { Role } from '../constants/enum'
import { requireRoles } from '../middlewares/rbac.middleware'

const usersRouter = Router()

usersRouter.post('/create', createUserValidator, wrapRequestHandler(createUserController))
usersRouter.post('/login', loginUserValidator, wrapRequestHandler(loginUserController))
usersRouter.post('/change-password', changePasswordValidator, wrapRequestHandler(changePasswordController))
usersRouter.get('/', accessTokenValidator, getListUserValidator, wrapRequestHandler(getListUserController))
usersRouter.get('/me', accessTokenValidator, getMeValidator, wrapRequestHandler(getMeController))
usersRouter.get('/:id', wrapRequestHandler(getUserByIdController))
usersRouter.put('/:id', accessTokenValidator, updateUserValidator, wrapRequestHandler(updateUserController))
// usersRouter.delete('/delete', accessTokenValidator, deleteUserValidator, wrapRequestHandler(deleteUserController))
usersRouter.delete('/:id', accessTokenValidator, wrapRequestHandler(deleteUserController))
usersRouter.post('/logout', wrapRequestHandler(logoutUserController))
usersRouter.post('/forgot-password', forgotPasswordValidator, wrapRequestHandler(forgotPasswordController))
usersRouter.post(
  '/verify-forgot-password-token',
  verifyForgotPasswordTokenValidator,
  wrapRequestHandler(verifyForgotPasswordTokenController)
)
usersRouter.post('/resign-tokens', refreshTokenValidator, wrapRequestHandler(resignTokensController))

usersRouter.patch(
  '/instruments/:id/assign-engineer',
  accessTokenValidator,
  requireRoles([Role.Admin]),
  assignOrTranferEngineerValidator,
  wrapRequestHandler(assignOrTranferEngineerController)
)

usersRouter.patch(
  '/:id/unassign-engineer',
  accessTokenValidator,
  requireRoles([Role.Admin]),
  unassignEngineerValidator,
  wrapRequestHandler(unassignEngineerController)
)
//usersRouter.put('/:user_email/assignRole', updateUserRoleValidator, wrapRequestHandler(updateUserRoleController))

usersRouter.get('/:id/instrument', getUserOfInstrumentValidator, wrapRequestHandler(getUserOfInstrumentController))
export default usersRouter
