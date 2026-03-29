import { Router } from 'express'
import {
  createEqipmentTypesController,
  createInstrumentTypesController,
  getEquipmentTypesController,
  getInstrumentTypesController,
  getMasterDataController
} from '../controllers/master-data.controller'

import { accessTokenValidator } from '../middlewares/users.middlewares'
import { wrapRequestHandler } from '../utils/handlers'

const masterDataRouter = Router()

masterDataRouter.post('/equipment-types', accessTokenValidator, wrapRequestHandler(createEqipmentTypesController))
masterDataRouter.post('/instrument-types', accessTokenValidator, wrapRequestHandler(createInstrumentTypesController))

masterDataRouter.get('/equipment-types', accessTokenValidator, wrapRequestHandler(getEquipmentTypesController))

masterDataRouter.get('/instrument-types', accessTokenValidator, wrapRequestHandler(getInstrumentTypesController))

masterDataRouter.get('/', accessTokenValidator, wrapRequestHandler(getMasterDataController))

export default masterDataRouter
