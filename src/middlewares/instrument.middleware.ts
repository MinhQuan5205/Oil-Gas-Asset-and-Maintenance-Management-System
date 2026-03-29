import { checkSchema, ParamSchema } from 'express-validator'
import { INSTRUMENT_MESSAGES, USER_MESSAGES } from '../constants/messages'
import { Request, Response, NextFunction } from 'express'
import { validate } from '../utils/validation'
import { InstrumentLocationType, InstrumentStatus } from '../constants/enum'
import { EquipmentModel } from '../models/schemas/Equipment.schema'
import { UserModel } from '../models/schemas/User.schema'

//Dùng isMongoId để checkID chuẩn xác nhất
//chặn ngay những ID không chuẩn trước khi nó chạm vào Database.
const instrumentIdSchema: ParamSchema = {
  trim: true,
  isMongoId: {
    errorMessage: INSTRUMENT_MESSAGES.INSTRUMENT_ID_IS_INVALID
  }
}

// Custom middleware để kiểm tra ít nhất 1 trong 2 params phải có
const requireAtLeastOneParam = (req: Request, res: Response, next: NextFunction): void => {
  const { instrument_id, equipment_id } = req.query
  if (!instrument_id && !equipment_id) {
    res.status(400).json({
      message: 'Must provide at least one of two: Instrument_id or Equipment_id'
    })
    return
  }
  next()
}

export const viewMaintenanceHistoryValidator = [
  validate(
    checkSchema(
      {
        instrument_id: {
          in: ['query'],
          optional: true,
          trim: true,
          isMongoId: {
            errorMessage: 'Instrument_id must be a valid MongoDB ObjectId'
          }
        },
        equipment_id: {
          in: ['query'],
          optional: true,
          trim: true,
          isMongoId: {
            errorMessage: 'Equipment_id must be a valid MongoDB ObjectId'
          }
        }
      },
      ['query']
    )
  ),
  requireAtLeastOneParam
]

const nameSchema: ParamSchema = {
  notEmpty: { errorMessage: INSTRUMENT_MESSAGES.NAME_IS_REQUIRED },
  isString: { errorMessage: INSTRUMENT_MESSAGES.NAME_MUST_BE_A_STRING },
  trim: true,
  isLength: {
    options: { min: 3, max: 100 },
    errorMessage: INSTRUMENT_MESSAGES.NAME_LENGTH_MUST_BE_FROM_3_TO_100
  }
}

const codeSchema: ParamSchema = {
  notEmpty: { errorMessage: INSTRUMENT_MESSAGES.CODE_IS_REQUIRED },
  isString: { errorMessage: INSTRUMENT_MESSAGES.CODE_MUST_BE_A_STRING },
  trim: true,
  isLength: {
    options: { min: 1, max: 50 },
    errorMessage: INSTRUMENT_MESSAGES.CODE_LENGTH_MUST_BE_FROM_1_TO_50
  },
  matches: {
    options: /^INS-\d{4}$/, // Định dạng INS-XXXX
    errorMessage: INSTRUMENT_MESSAGES.CODE_INVALID_FORMAT
  }
}

const typeSchema: ParamSchema = {
  notEmpty: { errorMessage: INSTRUMENT_MESSAGES.TYPE_IS_REQUIRED },
  isString: { errorMessage: INSTRUMENT_MESSAGES.TYPE_MUST_BE_A_STRING },
  trim: true
}

const manufacturerSchema: ParamSchema = {
  notEmpty: { errorMessage: INSTRUMENT_MESSAGES.MANUFACTURER_IS_REQUIRED },
  isString: { errorMessage: INSTRUMENT_MESSAGES.MANUFACTURER_MUST_BE_A_STRING },
  trim: true,
  isLength: {
    options: { min: 2, max: 50 },
    errorMessage: INSTRUMENT_MESSAGES.MANUFACTURER_LENGTH_MUST_BE_FROM_2_TO_50
  }
}

const equipmentIdsSchema: ParamSchema = {
  optional: true,
  isArray: { errorMessage: INSTRUMENT_MESSAGES.EQUIPMENT_IDS_MUST_BE_ARRAY },
  custom: {
    options: async (value: string[]) => {
      //Nếu mảng rỗng thì cho qua luôn
      if (value.length === 0) return true

      //Kiểm tra bị Trùng lập ID
      const uniqueIds = new Set(value)
      if (uniqueIds.size !== value.length) {
        throw new Error(INSTRUMENT_MESSAGES.EQUIPMENT_IDS_MUST_BE_UNIQUE)
      }

      //Đếm số lượng ID thực sự tồn tại trong bảng Equipment
      const count = await EquipmentModel.countDocuments({
        _id: { $in: value }
      })

      // Nếu số lượng DB tìm thấy không bằng số lượng ID FE gửi lên
      // -> Chắc chắn có ít nhất 1 cái ID là "ảo" hoặc đã bị xóa
      if (count !== value.length) {
        throw new Error(INSTRUMENT_MESSAGES.INVALID_EQUIPMENT_ID)
      }

      return true
    }
  }
}

const engineerIdsSchema: ParamSchema = {
  optional: true,
  isArray: { errorMessage: INSTRUMENT_MESSAGES.ENGINEER_IDS_MUST_BE_ARRAY },
  custom: {
    options: async (value: string[]) => {
      if (value.length === 0) return true

      const uniqueIds = new Set(value)
      if (uniqueIds.size !== value.length) {
        throw new Error(INSTRUMENT_MESSAGES.ENGINEER_IDS_MUST_BE_UNIQUE)
      }

      const count = await UserModel.countDocuments({
        _id: { $in: value },
        role_name: 'engineer'
      })

      if (count !== value.length) {
        throw new Error(INSTRUMENT_MESSAGES.ENGINEER_IDS_ELEMENT_IS_INVALID)
      }
      return true
    }
  }
}

const modelSchema: ParamSchema = {
  notEmpty: { errorMessage: INSTRUMENT_MESSAGES.MODEL_IS_REQUIRED },
  isString: { errorMessage: INSTRUMENT_MESSAGES.MODEL_MUST_BE_A_STRING },
  trim: true,
  isLength: {
    options: { min: 1, max: 50 },
    errorMessage: INSTRUMENT_MESSAGES.MODEL_LENGTH_MUST_BE_FROM_1_TO_50
  }
}

const installationDateSchema: ParamSchema = {
  optional: true,
  isISO8601: {
    errorMessage: INSTRUMENT_MESSAGES.INSTALLATION_DATE_MUST_BE_ISO8601
  },
  custom: {
    options: (value) => {
      if (new Date(value) > new Date()) {
        throw new Error(INSTRUMENT_MESSAGES.INSTALLATION_DATE_CANNOT_BE_IN_FUTURE)
      }
      return true
    }
  }
}

const statusShema: ParamSchema = {
  optional: true,
  isIn: {
    options: [Object.values(InstrumentStatus)],
    errorMessage: INSTRUMENT_MESSAGES.STATUS_IS_INVALID
  }
}

const isActiveSchema: ParamSchema = {
  optional: true,
  isBoolean: { errorMessage: INSTRUMENT_MESSAGES.IS_ACTIVE_MUST_BE_BOOLEAN }
}

const locationSchema: ParamSchema = {
  optional: true,
  isString: true,
  trim: true,
  isIn: {
    options: [Object.values(InstrumentLocationType)],
    errorMessage: INSTRUMENT_MESSAGES.LOCATION_INVALID
  }
}

const descriptionSchema: ParamSchema = {
  optional: true,
  isString: true,
  trim: true,
  isLength: {
    options: { max: 500 },
    errorMessage: INSTRUMENT_MESSAGES.DESCRIPTION_MAX_LENGTH_500
  }
}

export const createInstrumentValidator = validate(
  checkSchema(
    {
      name: nameSchema,
      code: codeSchema,
      type: typeSchema,
      manufacturer: manufacturerSchema,
      model: modelSchema,
      equipment_ids: equipmentIdsSchema,
      'equipment_ids.*': {
        isMongoId: { errorMessage: INSTRUMENT_MESSAGES.EQUIPMENT_ID_ELEMENT_IS_INVALID }
      },
      engineerResponsible_ids: engineerIdsSchema,
      'engineerResponsible_ids.*': {
        isMongoId: { errorMessage: INSTRUMENT_MESSAGES.ENGINEER_IDS_ELEMENT_IS_INVALID_MONGOID }
      },
      primarySupervisor_id: {
        isMongoId: { errorMessage: INSTRUMENT_MESSAGES.SUPERVISOR_ID__IS_INVALID_MONGOID }
      },
      location: locationSchema,
      installation_date: installationDateSchema,
      description: descriptionSchema,
      status: statusShema,
      is_active: isActiveSchema
    },
    ['body']
  )
)

export const updateInstrumentValidator = validate(
  checkSchema(
    {
      id: {
        ...instrumentIdSchema,
        in: ['params'] // Chỉ định rõ ID nằm ở params
      },
      name: {
        ...nameSchema, // Lấy toàn bộ rules của nameSchema
        optional: true, // Ghi đè thêm thuộc tính optional
        notEmpty: undefined // Update thì không bắt buộc phải có, nhưng nếu có thì không được rỗng
      },
      code: {
        ...codeSchema,
        optional: true,
        notEmpty: undefined
      },
      type: {
        ...typeSchema,
        optional: true,
        notEmpty: undefined
      },
      equipmentIds: equipmentIdsSchema,
      engineerIds: engineerIdsSchema,
      location: locationSchema,
      installation_date: installationDateSchema,
      description: descriptionSchema,
      status: statusShema,
      is_active: isActiveSchema
    },
    ['params', 'body']
  )
)

export const getInstrumentByIdValidator = validate(
  checkSchema(
    {
      id: instrumentIdSchema
    },
    ['params']
  )
)

export const deleteInstrumentValidator = validate(
  checkSchema(
    {
      id: instrumentIdSchema
    },
    ['params']
  )
)

export const restoreInstrumentValidator = validate(
  checkSchema(
    {
      id: {
        ...instrumentIdSchema,
        in: ['params']
      },
      new_supervisor_id: {
        notEmpty: { errorMessage: INSTRUMENT_MESSAGES.ENGINEER_ID_IS_REQUIRED },
        isMongoId: { errorMessage: INSTRUMENT_MESSAGES.ENGINEER_ID_IS_INVALID },
        trim: true
      }
    },
    ['body']
  )
)

export const assignInstrumentEngineerValidator = validate(
  checkSchema(
    {
      id: {
        ...instrumentIdSchema,
        in: ['params']
      },
      engineer_id: {
        notEmpty: { errorMessage: INSTRUMENT_MESSAGES.ENGINEER_ID_IS_REQUIRED },
        isMongoId: { errorMessage: INSTRUMENT_MESSAGES.ENGINEER_ID_IS_INVALID },
        trim: true
      },
      assignment_role: {
        notEmpty: { errorMessage: INSTRUMENT_MESSAGES.ASSIGNMENT_ROLE_IS_REQUIRED },
        isString: { errorMessage: INSTRUMENT_MESSAGES.ASSIGNMENT_ROLE_MUST_BE_A_STRING },
        trim: true
      },
      assigner_id: {
        notEmpty: { errorMessage: INSTRUMENT_MESSAGES.ASSIGNER_ID_IS_REQUIRED },
        isMongoId: { errorMessage: INSTRUMENT_MESSAGES.ASSIGNER_ID_IS_INVALID },
        trim: true
      }
    },
    ['body']
  )
)

export const getInstrumentDetailValidator = validate(
  checkSchema(
    {
      id: {
        in: ['params'],
        isMongoId: {
          errorMessage: INSTRUMENT_MESSAGES.INSTRUMENT_ID_IS_INVALID
        }
      }
    },
    ['params']
  )
)

export const getInstrumentsByEngineerValidator = validate(
  checkSchema(
    {
      engineerId: {
        in: ['params'],
        isMongoId: {
          errorMessage: INSTRUMENT_MESSAGES.ENGINEER_ID_IS_INVALID
        }
      }
    },
    ['params']
  )
)

export const getAllInstrumentsValidator = validate(
  checkSchema(
    {
      page: {
        optional: true,
        isNumeric: { errorMessage: 'Page must be a number' },
        trim: true
      },
      limit: {
        optional: true,
        isNumeric: { errorMessage: 'Limit must be a number.' },
        trim: true
      },
      member_id: {
        optional: true,
        isMongoId: { errorMessage: USER_MESSAGES.USER_ID_INVALID },
        trim: true
      }
    },
    ['query']
  )
)
