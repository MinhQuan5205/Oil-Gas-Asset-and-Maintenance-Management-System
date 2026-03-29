import { Router } from 'express'
import {
  createHotspotController,
  deleteHotspotController,
  getHotspotsByInstrumentIdController,
  updateHotspotController
} from '../controllers/hotspot.controller'
import { wrapRequestHandler } from '../utils/handlers'

const hotspotRouter = Router()

hotspotRouter.post('/', wrapRequestHandler(createHotspotController))
hotspotRouter.get('/instrument/:instrumentId', wrapRequestHandler(getHotspotsByInstrumentIdController))
hotspotRouter.put('/:id', wrapRequestHandler(updateHotspotController))
hotspotRouter.delete('/:id', wrapRequestHandler(deleteHotspotController))

export default hotspotRouter
