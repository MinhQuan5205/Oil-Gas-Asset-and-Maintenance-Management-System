import { Request, Response } from 'express'
import HTTP_STATUS from '../constants/httpStatus'
import { HOTSPOT_MESSAGES } from '../constants/messages'
import { CreateHotspotReqBody, HotspotReqParams, UpdateHotspotReqBody } from '../models/requests/Hotspot.request'
import hotspotService from '../services/hotspot.service'

export const createHotspotController = async (
  req: Request<any, any, CreateHotspotReqBody>,
  res: Response
): Promise<Response> => {
  const result = await hotspotService.createHotspot(req.body)

  return res.status(HTTP_STATUS.CREATED).json({
    message: HOTSPOT_MESSAGES.CREATE_HOTSPOT_SUCCESS,
    result
  })
}

export const updateHotspotController = async (
  req: Request<HotspotReqParams, any, UpdateHotspotReqBody>,
  res: Response
): Promise<Response> => {
  const { id } = req.params
  const result = await hotspotService.updateHotspotById(id, req.body)

  return res.status(HTTP_STATUS.OK).json({
    message: HOTSPOT_MESSAGES.UPDATE_HOTSPOT_SUCCESS,
    result
  })
}

export const deleteHotspotController = async (req: Request<HotspotReqParams>, res: Response): Promise<Response> => {
  const { id } = req.params
  await hotspotService.deleteHotspotById(id)

  return res.status(HTTP_STATUS.OK).json({
    message: HOTSPOT_MESSAGES.DELETE_HOTSPOT_SUCCESS
  })
}

export const getHotspotsByInstrumentIdController = async (
  req: Request<{ instrumentId: string }>,
  res: Response
): Promise<Response> => {
  const { instrumentId } = req.params
  const result = await hotspotService.getHotspotsByInstrumentId(instrumentId)

  return res.status(HTTP_STATUS.OK).json({
    message:
      result.count === 0
        ? HOTSPOT_MESSAGES.NO_HOTSPOT_FOUND_FOR_INSTRUMENT
        : HOTSPOT_MESSAGES.GET_HOTSPOTS_BY_INSTRUMENT_SUCCESS,
    result
  })
}
