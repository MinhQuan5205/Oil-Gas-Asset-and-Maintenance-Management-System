import { InstrumentTypeModel } from '../models/schemas/InstrumentTypeSchema'
import { EquipmentTypeModel } from '../models/schemas/EquipmentType.schema'
import { CreateEquipmentTypeRequest, CreateInstrumentTypeRequest } from '../models/requests/Master-data.request'
import { InventoryModel } from '../models/schemas/Inventory.schema'
import { UserModel } from '../models/schemas/User.schema'
import { Role, UserStatus } from '../constants/enum'

class MasterDataService {
  async ExitNameTypeEquipmentService(name: string) {
    const type = await EquipmentTypeModel.findOne({ name })
    return Boolean(type)
  }

  async ExitNameTypeInstrumentService(name: string) {
    const type = await InstrumentTypeModel.findOne({ name })
    return Boolean(type)
  }

  async createEqipmentTypesService(payload: CreateEquipmentTypeRequest) {
    const isExisted = await this.ExitNameTypeEquipmentService(payload.name)
    if (isExisted) {
      throw new Error('Equipment type already exists')
    }
    const newType = await EquipmentTypeModel.create({ ...payload })
    return newType
  }

  async createInstrumentTypesService(payload: CreateInstrumentTypeRequest) {
    const isExisted = await this.ExitNameTypeInstrumentService(payload.name)
    if (isExisted) {
      throw new Error('Instrument type already exists')
    }
    const newType = await InstrumentTypeModel.create({ ...payload })
    return newType
  }

  async getEquipmentTypesService() {
    const types = await EquipmentTypeModel.find({ is_active: true }).sort({ name: 1 })
    return types
  }

  async getInstrumentTypesService() {
    const types = await InstrumentTypeModel.find({ is_active: true }).sort({ name: 1 })
    return types
  }

  async getMasterDataService() {
    const [equipment_types, instrument_types, inventory, supervisors, engineers] = await Promise.all([
      EquipmentTypeModel.find({ is_active: true }, { _id: 1, name: 1, code: 1 }),

      InstrumentTypeModel.find({ is_active: true }, { _id: 1, name: 1, code: 1 }),

      InventoryModel.find({}, { _id: 1, name: 1 }),

      UserModel.find(
        {
          instrumentResponsible: null,
          role_name: Role.Supervisor,
          status: UserStatus.Active
        },
        { _id: 1, full_name: 1 }
      ),

      UserModel.find(
        { instrumentResponsible: null, role_name: Role.Engineer, status: UserStatus.Active },
        { _id: 1, full_name: 1 }
      )
    ])

    return {
      equipment_types,
      instrument_types,
      inventory,
      supervisors,
      engineers
    }
  }
}

const masterDataService = new MasterDataService()
export default masterDataService
