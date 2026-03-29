import { model, Schema, Types } from 'mongoose'

export interface IHotspot {
  deviceKey: string
  //type: Types.ObjectId
  position: number[]
  instrument: Types.ObjectId
  equipment?: Types.ObjectId
  description?: string
}

const hotspotSchema = new Schema<IHotspot>({
  deviceKey: { type: String, required: true },

  position: { type: [Number], required: true },

  instrument: { type: Schema.Types.ObjectId, ref: 'Instrument', required: true },
  equipment: { type: Schema.Types.ObjectId, ref: 'Equipment', required: false, default: null },

  description: { type: String }
})

hotspotSchema.index({ deviceKey: 1, instrument: 1 }, { unique: true })

export const HotspotModel = model<IHotspot>('Hotspot3D', hotspotSchema)
