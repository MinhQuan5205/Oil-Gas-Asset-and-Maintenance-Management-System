import { checkSchema } from 'express-validator'
import { validate } from '../utils/validation'
import { ActionOfSupervisorAndAdmin, MaintenanceStatus, MaintenanceType, PriorityLevel } from '../constants/enum'
import { INSTRUMENT_MESSAGES, MAINTENANCE_MESSAGES } from '../constants/messages'
import { Types } from 'mongoose'

//Tạo đơn
export const createMaintenanceScheduleValidator = validate(
  checkSchema(
    {
      instrument_id: {
        notEmpty: { errorMessage: MAINTENANCE_MESSAGES.INSTRUMENT_NOT_FOUND },
        isMongoId: { errorMessage: MAINTENANCE_MESSAGES.INVALID_INSTRUMENT_ID },
        trim: true
      },
      maintenance_type: {
        notEmpty: { errorMessage: 'Maintenance type is required' },
        isIn: {
          options: [Object.values(MaintenanceType)],
          errorMessage: 'Maintenance type must be "urgent" or "periodic"'
        }
      },
      equipments: {
        notEmpty: { errorMessage: 'Equipment list is required' },
        isArray: { errorMessage: 'Equipment must be an array' },
        custom: {
          options: (value) => {
            if (!Array.isArray(value) || value.length === 0) {
              throw new Error('At least one equipment is required')
            }
            for (const eq of value) {
              if (!eq.equipment_id || !eq.reason) {
                throw new Error('Each equipment must have equipment_id and reason')
              }
              if (!Types.ObjectId.isValid(eq.equipment_id)) {
                throw new Error('Invalid equipment_id format')
              }
              if (typeof eq.reason !== 'string' || eq.reason.trim().length === 0) {
                throw new Error('Reason must be a non-empty string')
              }
            }
            return true
          }
        }
      },
      priority: {
        optional: true,
        isIn: {
          options: [Object.values(PriorityLevel)],
          errorMessage: MAINTENANCE_MESSAGES.PRIORITY_INVALID
        }
      }
    },
    ['body']
  )
)

//Lấy form thực thi
export const getExecutionFormValidator = validate(
  checkSchema(
    {
      id: {
        in: ['params'],
        isMongoId: { errorMessage: MAINTENANCE_MESSAGES.INVALID_MAINTENANCE_ID }
      }
    },
    ['params']
  )
)

//Gửi Báo Cáo
export const submitMaintenanceReportValidator = validate(
  checkSchema({
    id: {
      in: ['params'],
      notEmpty: { errorMessage: MAINTENANCE_MESSAGES.INVALID_MAINTENANCE_ID },
      isMongoId: { errorMessage: MAINTENANCE_MESSAGES.INVALID_MAINTENANCE_ID }
    },
    repair_details: {
      in: ['body'],
      notEmpty: { errorMessage: 'Repair details is required' },
      isArray: { errorMessage: 'Repair details must be an array' },
      custom: {
        options: (value) => {
          if (!Array.isArray(value) || value.length === 0) {
            throw new Error('At least one repair detail is required')
          }
          for (const detail of value) {
            if (!detail.equipment_id || !detail.repair_actions) {
              throw new Error('Each detail must have equipment_id and repair_actions')
            }
            if (!Array.isArray(detail.repair_actions) || detail.repair_actions.length === 0) {
              throw new Error('repair_actions must be a non-empty array of strings')
            }
            const allStrings = detail.repair_actions.every(
              (action: string) => typeof action === 'string' && action.trim().length > 0
            )
            if (!allStrings) {
              throw new Error('All repair actions must be non-empty strings')
            }
          }
          return true
        }
      }
    }
  })
)

//Restart Instrument
export const restartInstrumentValidator = validate(
  checkSchema(
    {
      id: {
        in: ['params'],
        isMongoId: { errorMessage: 'Invalid instrument ID' }
      }
    },
    ['params']
  )
)

// Duyệt Kế Hoạch
export const approveScheduleValidator = validate(
  checkSchema(
    {
      id: {
        notEmpty: { errorMessage: MAINTENANCE_MESSAGES.MAINTENANCE_ID_MUST_NOT_EMPTY },
        isMongoId: { errorMessage: MAINTENANCE_MESSAGES.INVALID_MAINTENANCE_ID },
        in: ['params']
      },
      action: {
        notEmpty: { errorMessage: 'Action is required' },
        isIn: {
          options: [Object.values(ActionOfSupervisorAndAdmin)],
          errorMessage: 'Action must be either approve or reject'
        },
        in: ['body']
      },
      rejection_reason: {
        custom: {
          options: (value, { req }) => {
            if (req.body.action === ActionOfSupervisorAndAdmin.REJECT && !value) {
              throw new Error(MAINTENANCE_MESSAGES.REJECTION_REASON_REQUIRED)
            }
            return true
          }
        },
        in: ['body']
      }
    },
    ['params', 'body']
  )
)

//Duyệt báo cáo
export const approveReportValidator = validate(
  checkSchema(
    {
      id: {
        notEmpty: { errorMessage: MAINTENANCE_MESSAGES.MAINTENANCE_ID_MUST_NOT_EMPTY },
        isMongoId: { errorMessage: MAINTENANCE_MESSAGES.INVALID_MAINTENANCE_ID },
        in: ['params']
      },
      action: {
        notEmpty: { errorMessage: 'Action is required' },
        isIn: {
          options: [Object.values(ActionOfSupervisorAndAdmin)],
          errorMessage: 'Action must be either approve or reject'
        },
        in: ['body']
      },
      rejection_details: {
        custom: {
          options: (value, { req }) => {
            if (req.body.action === 'reject') {
              if (!Array.isArray(value) || value.length === 0) {
                throw new Error('Rejection details required when rejecting')
              }
              for (const detail of value) {
                if (!detail.equipment_id || !detail.reason) {
                  throw new Error('Each rejection detail must have equipment_id and reason')
                }
              }
            }
            return true
          }
        },
        in: ['body']
      }
    },
    ['params', 'body']
  )
)

// lấy danh sách
export const getMyTasksValidator = validate(
  checkSchema(
    {
      page: {
        optional: true,
        isNumeric: { errorMessage: 'Page must be a number' },
        trim: true
      },
      limit: {
        optional: true,
        isNumeric: { errorMessage: 'Limit must be a number' },
        trim: true
      }
    },
    ['query']
  )
)

export const getPendingApprovalsValidator = validate(
  checkSchema(
    {
      page: {
        optional: true,
        isNumeric: { errorMessage: 'Page must be a number' },
        trim: true
      },
      limit: {
        optional: true,
        isNumeric: { errorMessage: 'Limit must be a number' },
        trim: true
      }
    },
    ['query']
  )
)

export const getNotificationsValidator = validate(
  checkSchema(
    {
      page: {
        optional: true,
        isNumeric: { errorMessage: 'Page must be a number' },
        trim: true
      },
      limit: {
        optional: true,
        isNumeric: { errorMessage: 'Limit must be a number' },
        trim: true
      }
    },
    ['query']
  )
)

export const getMaintenancesByInstrumentValidator = validate(
  checkSchema(
    {
      instrument_id: {
        notEmpty: { errorMessage: MAINTENANCE_MESSAGES.INSTRUMENT_NOT_FOUND },
        isMongoId: { errorMessage: MAINTENANCE_MESSAGES.INVALID_INSTRUMENT_ID },
        trim: true,
        in: ['params']
      },
      page: {
        optional: true,
        isNumeric: { errorMessage: 'Page must be a number' },
        trim: true
      },
      limit: {
        optional: true,
        isNumeric: { errorMessage: 'Limit must be a number' },
        trim: true
      },
      status: {
        optional: true,
        isIn: {
          options: [Object.values(MaintenanceStatus)],
          errorMessage: 'Invalid status'
        }
      },
      priority: {
        optional: true,
        isIn: {
          options: [Object.values(PriorityLevel)],
          errorMessage: 'Invalid priority'
        }
      }
    },
    ['params', 'query']
  )
)
