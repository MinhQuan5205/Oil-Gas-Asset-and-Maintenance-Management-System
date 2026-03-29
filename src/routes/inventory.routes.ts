import { Router } from 'express'
import {
  createInventoryController,
  deleteInventoryController,
  getInventoryReportController,
  updateInventoryController,
  getAllInventoryController
} from '../controllers/inventory.controller'
import {
  createInventoryValidator,
  deleteInventoryValidator,
  getInventoryReportValidator,
  updateInventoryValidator
} from '../middlewares/inventory.middleware'
import { accessTokenValidator } from '../middlewares/users.middlewares'
import { wrapRequestHandler } from '../utils/handlers'

const inventoryRouter = Router()

inventoryRouter.post('/', accessTokenValidator, createInventoryValidator, wrapRequestHandler(createInventoryController))
inventoryRouter.get('/', accessTokenValidator, wrapRequestHandler(getAllInventoryController))
inventoryRouter.get(
  '/report',
  accessTokenValidator,
  getInventoryReportValidator,
  wrapRequestHandler(getInventoryReportController)
)

inventoryRouter.put(
  '/:id',
  accessTokenValidator,
  updateInventoryValidator,
  wrapRequestHandler(updateInventoryController)
)
inventoryRouter.delete(
  '/:id',
  accessTokenValidator,
  deleteInventoryValidator,
  wrapRequestHandler(deleteInventoryController)
)

export default inventoryRouter
