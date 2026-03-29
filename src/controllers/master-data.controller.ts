import { Request, Response } from 'express'
import masterDataService from '../services/master-data.service'

export const getEquipmentTypesController = async (req: Request, res: Response) => {
  const result = await masterDataService.getEquipmentTypesService()

  res.json({
    message: 'Get equipment types successfully',
    result
  })
}

export const getInstrumentTypesController = async (req: Request, res: Response) => {
  const result = await masterDataService.getInstrumentTypesService()

  res.json({
    message: 'Get instrument types successfully',
    result
  })
}

export const getMasterDataController = async (req: Request, res: Response) => {
  const result = await masterDataService.getMasterDataService()

  res.json({
    message: 'Get master data successfully',
    result
  })
}

export const createEqipmentTypesController = async (req: Request, res: Response) => {
  const result = await masterDataService.createEqipmentTypesService(req.body)

  res.json({
    message: 'Create equipment type successfully',
    result
  })
}

export const createInstrumentTypesController = async (req: Request, res: Response) => {
  const result = await masterDataService.createInstrumentTypesService(req.body)

  res.json({
    message: 'Create equipment type successfully',
    result
  })
}
