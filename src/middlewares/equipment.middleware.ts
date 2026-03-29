import { checkSchema, ParamSchema } from 'express-validator'
import { EQUIPMENT_MESSAGES } from '../constants/messages'
import { validate } from '../utils/validation'
import { EquipmentType, EquipmentStatus, AssignedLocation, LocationType } from '../constants/enum'
import equipmentService from '../services/equipment.service'
import { assign } from 'lodash'

const equipmentNameSchema: ParamSchema = {
  notEmpty: { errorMessage: EQUIPMENT_MESSAGES.NAME_IS_REQUIRED },
  isString: { errorMessage: EQUIPMENT_MESSAGES.NAME_MUST_BE_A_STRING },
  trim: true
}

const equipmentTypeSchema: ParamSchema = {
  notEmpty: { errorMessage: EQUIPMENT_MESSAGES.TYPE_IS_REQUIRED },
  isString: { errorMessage: EQUIPMENT_MESSAGES.TYPE_MUST_BE_A_STRING },
  trim: true
}

const serialNumberSchema: ParamSchema = {
  notEmpty: { errorMessage: EQUIPMENT_MESSAGES.SERIAL_NUMBER_IS_REQUIRED },
  isString: { errorMessage: EQUIPMENT_MESSAGES.SERIAL_NUMBER_MUST_BE_A_STRING },
  trim: true,
  custom: {
    options: async (value) => {
      const isExisted = await equipmentService.isSerialNumberExisted(value)
      if (isExisted) {
        throw new Error(EQUIPMENT_MESSAGES.SERIAL_NUMBER_ALREADY_EXISTS)
      }
      return true
    }
  }
}

const modelSchema: ParamSchema = {
  optional: true,
  isString: { errorMessage: EQUIPMENT_MESSAGES.MODEL_MUST_BE_A_STRING },
  trim: true
}

const manufacturerSchema: ParamSchema = {
  optional: true,
  isString: { errorMessage: EQUIPMENT_MESSAGES.MANUFACTURER_MUST_BE_A_STRING },
  trim: true
}

const assignedLocationSchema: ParamSchema = {
  notEmpty: { errorMessage: EQUIPMENT_MESSAGES.ASSIGNED_LOCATION_IS_REQUIRED },
  isString: { errorMessage: EQUIPMENT_MESSAGES.NAME_MUST_BE_A_STRING },
  trim: true,
  custom: {
    options: (value) => {
      const validLocations = Object.values(LocationType)
      if (!validLocations.includes(value)) {
        throw new Error(EQUIPMENT_MESSAGES.ASSIGNED_LOCATION_MUST_BE_VALID)
      }
      return true
    }
  }
}

const statusSchema: ParamSchema = {
  optional: true,
  isString: { errorMessage: EQUIPMENT_MESSAGES.NAME_MUST_BE_A_STRING },
  trim: true,
  custom: {
    options: (value) => {
      const validStatuses = Object.values(EquipmentStatus)
      if (!validStatuses.includes(value)) {
        throw new Error(EQUIPMENT_MESSAGES.STATUS_MUST_BE_VALID)
      }
      return true
    }
  }
}

const descriptionSchema: ParamSchema = {
  optional: true,
  isString: { errorMessage: EQUIPMENT_MESSAGES.DESCRIPTION_MUST_BE_A_STRING },
  trim: true
}

const inventorySchema: ParamSchema = {
  notEmpty: { errorMessage: EQUIPMENT_MESSAGES.INVENTORY_IS_REQUIRED },
  isMongoId: { errorMessage: EQUIPMENT_MESSAGES.INVENTORY_ID_INVALID }
}

export const createEquipmentValidator = validate(
  checkSchema(
    {
      name: equipmentNameSchema,
      type: equipmentTypeSchema,
      serial_number: serialNumberSchema,
      model: modelSchema,
      manufacturer: manufacturerSchema,
      description: descriptionSchema,
      inventory: inventorySchema
    },
    ['body']
  )
)

export const updateEquipmentValidator = validate(
  checkSchema(
    {
      id: {
        in: ['params'],
        isMongoId: {
          errorMessage: EQUIPMENT_MESSAGES.EQUIPMENT_ID_INVALID
        }
      },
      name: {
        optional: true,
        isString: { errorMessage: EQUIPMENT_MESSAGES.NAME_MUST_BE_A_STRING },
        trim: true
      },
      type: {
        optional: true,
        isMongoId: {
          errorMessage: EQUIPMENT_MESSAGES.TYPE_ID_INVALID
        },
        trim: true
      },
      serial_number: {
        optional: true,
        isString: { errorMessage: EQUIPMENT_MESSAGES.SERIAL_NUMBER_MUST_BE_A_STRING },
        trim: true
      },
      model: {
        optional: true,
        isString: { errorMessage: EQUIPMENT_MESSAGES.MODEL_MUST_BE_A_STRING },
        trim: true
      },
      manufacturer: {
        optional: true,
        isString: { errorMessage: EQUIPMENT_MESSAGES.MANUFACTURER_MUST_BE_A_STRING },
        trim: true
      },
      last_maintenance_date: {
        optional: true,
        isISO8601: {
          options: { strict: true },
          errorMessage: EQUIPMENT_MESSAGES.LAST_MAINTENANCE_DATE_MUST_BE_VALID
        }
      },
      assigned_location: {
        optional: true,
        isString: { errorMessage: EQUIPMENT_MESSAGES.NAME_MUST_BE_A_STRING },
        trim: true
      },
      status: statusSchema,
      description: descriptionSchema
    },
    ['body', 'params']
  )
)

export const deleteEquipmentValidator = validate(
  checkSchema(
    {
      id: {
        in: ['params'],
        isMongoId: {
          errorMessage: 'Equipment ID không đúng định dạng MongoDB'
        }
      }
    },
    ['params']
  )
)

export const getEquipmentDetailValidator = validate(
  checkSchema(
    {
      id: {
        in: ['params'],
        isMongoId: {
          errorMessage: EQUIPMENT_MESSAGES.EQUIPMENT_ID_INVALID
        }
      }
    },
    ['params']
  )
)

export const getListEquipmentValidator = validate(
  checkSchema(
    {
      page: {
        optional: true,
        in: ['query'],
        isInt: {
          options: { min: 1 },
          errorMessage: EQUIPMENT_MESSAGES.PAGE_MUST_BE_A_NUMBER
        }
      },
      limit: {
        optional: true,
        in: ['query'],
        isInt: {
          options: { min: 1, max: 100 },
          errorMessage: EQUIPMENT_MESSAGES.LIMIT_MUST_BE_A_NUMBER
        }
      },
      name: {
        optional: true,
        in: ['query'],
        isString: {
          errorMessage: EQUIPMENT_MESSAGES.NAME_MUST_BE_A_STRING_FOR_FILTER
        },
        trim: true
      },
      type: {
        optional: true,
        in: ['query'],
        isString: {
          errorMessage: EQUIPMENT_MESSAGES.TYPE_MUST_BE_A_STRING_FOR_FILTER
        },
        trim: true
      },
      status: {
        optional: true,
        in: ['query'],
        isString: {
          errorMessage: EQUIPMENT_MESSAGES.STATUS_MUST_BE_A_STRING_FOR_FILTER
        },
        trim: true,
        custom: {
          options: (value) => {
            if (value) {
              const validStatuses = Object.values(EquipmentStatus)
              if (!validStatuses.includes(value)) {
                throw new Error(EQUIPMENT_MESSAGES.STATUS_MUST_BE_VALID)
              }
            }
            return true
          }
        }
      },
      assigned_location: {
        optional: true,
        in: ['query'],
        isString: {
          errorMessage: EQUIPMENT_MESSAGES.ASSIGNED_LOCATION_MUST_BE_A_STRING_FOR_FILTER
        },
        trim: true
      }
    },
    ['query']
  )
)

export const searchEquipmentValidator = validate(
  checkSchema(
    {
      name: { optional: true, isString: true, trim: true },
      serial_number: { optional: true, isString: true, trim: true },
      model: { optional: true, isString: true, trim: true },
      manufacturer: { optional: true, isString: true, trim: true },

      type: {
        optional: true,
        isMongoId: { errorMessage: 'Type must be a valid MongoDB ID' }
      },
      warehouse: {
        optional: true,
        isMongoId: { errorMessage: 'Warehouse must be a valid MongoDB ID' }
      },
      instrument: {
        optional: true,
        isMongoId: { errorMessage: 'Instrument must be a valid MongoDB ID' }
      },

      status: {
        optional: true,
        isIn: {
          options: [Object.values(EquipmentStatus)],
          errorMessage: EQUIPMENT_MESSAGES.STATUS_MUST_BE_VALID
        }
      },
      assigned_location: {
        optional: true,
        isIn: {
          options: [Object.values(LocationType)],
          errorMessage: 'Assigned location must be valid'
        }
      },

      page: { optional: true, isInt: { options: { min: 1 } } },
      limit: { optional: true, isInt: { options: { min: 1, max: 100 } } }
    },
    ['query'] // Chỉ validate trong req.query
  )
)

export const getEquipmentsByWarehouseValidator = validate(
  checkSchema({
    warehouseId: {
      in: ['params'],
      isMongoId: {
        errorMessage: EQUIPMENT_MESSAGES.WAREHOUSE_ID_INVALID
      }
    },

    page: {
      in: ['query'],
      optional: true,
      isInt: {
        options: { min: 1 },
        errorMessage: EQUIPMENT_MESSAGES.PAGE_MUST_BE_A_NUMBER
      },
      toInt: true
    },

    limit: {
      in: ['query'],
      optional: true,
      isInt: {
        options: { min: 1, max: 100 },
        errorMessage: EQUIPMENT_MESSAGES.LIMIT_MUST_BE_A_NUMBER
      },
      toInt: true
    }
  })
)

export const transferEquipmentValidator = validate(
  checkSchema({
    id: {
      in: ['params'],
      isMongoId: {
        errorMessage: EQUIPMENT_MESSAGES.EQUIPMENT_ID_INVALID
      }
    },

    location_type: {
      in: ['body'],

      isString: {
        errorMessage: EQUIPMENT_MESSAGES.TARGET_TYPE_MUST_BE_A_STRING
      },

      trim: true,
      toLowerCase: true,

      notEmpty: {
        errorMessage: EQUIPMENT_MESSAGES.TARGET_TYPE_MUST_BE_A_STRING
      },

      isIn: {
        options: [Object.values(LocationType)],
        errorMessage: EQUIPMENT_MESSAGES.TARGET_TYPE_MUST_BE_VALID
      }
    },

    location_id: {
      in: ['body'],

      trim: true,

      notEmpty: {
        errorMessage: EQUIPMENT_MESSAGES.LOCATION_ID_MUST_BE_A_STRING
      },

      isMongoId: {
        errorMessage: EQUIPMENT_MESSAGES.LOCATION_ID_INVALID
      }
    }
  })
)

export const getEquipmentMaintenanceHistoryValidator = validate(
  checkSchema(
    {
      id: {
        in: ['params'],
        isMongoId: {
          errorMessage: EQUIPMENT_MESSAGES.EQUIPMENT_ID_INVALID
        }
      },
      startDate: {
        optional: true,
        in: ['query'],
        isISO8601: {
          options: { strict: true },
          errorMessage: EQUIPMENT_MESSAGES.START_DATE_MUST_BE_VALID
        }
      },
      endDate: {
        optional: true,
        in: ['query'],
        isISO8601: {
          options: { strict: true },
          errorMessage: EQUIPMENT_MESSAGES.END_DATE_MUST_BE_VALID
        },
        custom: {
          options: (value, { req }) => {
            const startDate = req.query?.startDate
            if (typeof startDate === 'string' && new Date(startDate).getTime() > new Date(value).getTime()) {
              throw new Error(EQUIPMENT_MESSAGES.START_DATE_MUST_BE_BEFORE_END_DATE)
            }
            return true
          }
        }
      }
    },
    ['params', 'query']
  )
)
