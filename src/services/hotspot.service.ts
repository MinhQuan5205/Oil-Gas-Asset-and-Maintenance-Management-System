import { Types } from 'mongoose'
import HTTP_STATUS from '../constants/httpStatus'
import { HOTSPOT_MESSAGES } from '../constants/messages'
import { CreateHotspotReqBody, UpdateHotspotReqBody } from '../models/requests/Hotspot.request'
import {
  IHotspotCreateResponse,
  IHotspotDeleteResponse,
  IHotspotGetByInstrumentResponse,
  IHotspotUpdateResponse
} from '../models/response/Hotspot.response'
import { ErrorWithStatus } from '../models/Errors'
import { HotspotModel } from '../models/schemas/Hotspot.schema'

class HotspotService {
  private validateObjectId(id: string, message: string) {
    if (!Types.ObjectId.isValid(id)) {
      throw new ErrorWithStatus({
        message,
        status: HTTP_STATUS.BAD_REQUEST
      })
    }
  }

  async createHotspot(payload: CreateHotspotReqBody): Promise<IHotspotCreateResponse> {
    this.validateObjectId(payload.instrument, HOTSPOT_MESSAGES.INVALID_INSTRUMENT_ID)

    if (payload.equipment) {
      this.validateObjectId(payload.equipment, HOTSPOT_MESSAGES.INVALID_EQUIPMENT_ID)
    }

    const existingHotspot = await HotspotModel.findOne({
      deviceKey: payload.deviceKey,
      instrument: new Types.ObjectId(payload.instrument)
    }).lean()

    if (existingHotspot) {
      throw new ErrorWithStatus({
        message: HOTSPOT_MESSAGES.HOTSPOT_ALREADY_EXISTS,
        status: HTTP_STATUS.BAD_REQUEST
      })
    }

    const createData: any = {
      deviceKey: payload.deviceKey,
      position: payload.position,
      instrument: new Types.ObjectId(payload.instrument),
      description: payload.description
    }

    if (payload.equipment) {
      createData.equipment = new Types.ObjectId(payload.equipment)
    }

    const hotspot = await HotspotModel.create(createData)

    return {
      _id: hotspot._id.toString(),
      deviceKey: hotspot.deviceKey,
      position: hotspot.position,
      instrument: hotspot.instrument.toString(),
      equipment: hotspot.equipment ? hotspot.equipment.toString() : null,
      description: hotspot.description
    }
  }

  async updateHotspotById(id: string, payload: UpdateHotspotReqBody): Promise<IHotspotUpdateResponse> {
    this.validateObjectId(id, HOTSPOT_MESSAGES.INVALID_HOTSPOT_ID)

    if (payload.instrument) {
      this.validateObjectId(payload.instrument, HOTSPOT_MESSAGES.INVALID_INSTRUMENT_ID)
    }

    if (payload.equipment) {
      this.validateObjectId(payload.equipment, HOTSPOT_MESSAGES.INVALID_EQUIPMENT_ID)
    }

    const updateData: any = {
      ...payload
    }

    if (payload.instrument) {
      updateData.instrument = new Types.ObjectId(payload.instrument)
    }

    if (payload.equipment !== undefined) {
      updateData.equipment = payload.equipment ? new Types.ObjectId(payload.equipment) : null
    }

    const hotspot = await HotspotModel.findByIdAndUpdate(id, { $set: updateData }, { new: true }).lean()

    if (!hotspot) {
      throw new ErrorWithStatus({
        message: HOTSPOT_MESSAGES.HOTSPOT_NOT_FOUND,
        status: HTTP_STATUS.NOT_FOUND
      })
    }

    return {
      _id: (hotspot._id as Types.ObjectId).toString(),
      deviceKey: hotspot.deviceKey,
      position: hotspot.position,
      instrument: hotspot.instrument.toString(),
      equipment: hotspot.equipment ? hotspot.equipment.toString() : null,
      description: hotspot.description
    }
  }

  async deleteHotspotById(id: string): Promise<IHotspotDeleteResponse> {
    this.validateObjectId(id, HOTSPOT_MESSAGES.INVALID_HOTSPOT_ID)

    const hotspot = await HotspotModel.findByIdAndDelete(id).lean()

    if (!hotspot) {
      throw new ErrorWithStatus({
        message: HOTSPOT_MESSAGES.HOTSPOT_NOT_FOUND,
        status: HTTP_STATUS.NOT_FOUND
      })
    }

    return {
      _id: (hotspot._id as Types.ObjectId).toString(),
      deviceKey: hotspot.deviceKey,
      position: hotspot.position,
      instrument: hotspot.instrument.toString(),
      equipment: hotspot.equipment ? hotspot.equipment.toString() : null,
      description: hotspot.description
    }
  }

  async getHotspotsByInstrumentId(instrumentId: string): Promise<IHotspotGetByInstrumentResponse> {
    this.validateObjectId(instrumentId, HOTSPOT_MESSAGES.INVALID_INSTRUMENT_ID)

    const hotspots = await HotspotModel.find({ instrument: new Types.ObjectId(instrumentId) })
      .populate({
        path: 'equipment',
        select: 'name serial_number'
      })
      .lean()

    return {
      hotspots: hotspots.map((h) => {
        const eq = h.equipment as any
        return {
          _id: (h._id as Types.ObjectId).toString(),
          deviceKey: h.deviceKey,
          position: h.position,
          instrument: h.instrument.toString(),
          equipment: eq ? { _id: eq._id.toString(), name: eq.name, serial_number: eq.serial_number } : null,
          description: h.description
        }
      }),
      count: hotspots.length
    }
  }
}

const hotspotService = new HotspotService()
export default hotspotService
