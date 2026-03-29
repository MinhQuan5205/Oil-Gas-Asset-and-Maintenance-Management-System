interface IHotspotBase {
  _id: string
  deviceKey: string
  position: number[]
  instrument: string
  equipment: string | null
  description?: string
}

export type IHotspotCreateResponse = IHotspotBase

export type IHotspotUpdateResponse = IHotspotBase

export type IHotspotDeleteResponse = IHotspotBase

export interface IHotspotWithEquipment {
  _id: string
  deviceKey: string
  position: number[]
  instrument: string
  equipment: {
    _id: string
    name: string
    serial_number: string
  } | null
  description?: string
}

export interface IHotspotGetByInstrumentResponse {
  hotspots: IHotspotWithEquipment[]
  count: number
}
