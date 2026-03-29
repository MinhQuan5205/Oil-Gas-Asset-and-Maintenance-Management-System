export interface CreateHotspotReqBody {
  deviceKey: string
  position: number[]
  instrument: string
  equipment?: string | null
  description?: string
}

export interface UpdateHotspotReqBody {
  deviceKey?: string
  position?: number[]
  instrument?: string
  equipment?: string | null
  description?: string
}

export interface HotspotReqParams {
  id: string
}
