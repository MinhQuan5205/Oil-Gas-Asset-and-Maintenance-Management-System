import { checkSchema } from 'express-validator'
import { validate } from '../utils/validation'

const isNumber = (value: unknown): boolean => typeof value === 'number' && Number.isFinite(value)

const isThresholdRule = (rule: unknown): boolean => {
  if (!rule || typeof rule !== 'object' || Array.isArray(rule)) {
    return false
  }

  const thresholdRule = rule as Record<string, unknown>
  const numericFields = ['warningAbove', 'warningBelow', 'errorAbove', 'errorBelow']

  for (const key of numericFields) {
    if (thresholdRule[key] !== undefined && !isNumber(thresholdRule[key])) {
      return false
    }
  }

  if (thresholdRule.unit !== undefined && typeof thresholdRule.unit !== 'string') {
    return false
  }

  if (thresholdRule.message !== undefined && typeof thresholdRule.message !== 'string') {
    return false
  }

  return true
}

export const updateEquipmentControlThresholdsValidator = validate(
  checkSchema({
    equipmentId: {
      in: ['params'],
      isMongoId: {
        errorMessage: 'Equipment ID is invalid'
      }
    },
    thresholds: {
      in: ['body'],
      notEmpty: {
        errorMessage: 'thresholds is required'
      },
      custom: {
        options: (value) => {
          if (!value || typeof value !== 'object' || Array.isArray(value)) {
            throw new Error('thresholds must be an object')
          }

          const entries = Object.entries(value as Record<string, unknown>)

          if (entries.length === 0) {
            throw new Error('thresholds must not be empty')
          }

          for (const [sensorKey, rule] of entries) {
            if (!sensorKey.trim()) {
              throw new Error('sensor key must not be empty')
            }

            if (!isThresholdRule(rule)) {
              throw new Error(`invalid threshold rule for sensor: ${sensorKey}`)
            }
          }

          return true
        }
      }
    }
  })
)

export const updateEquipmentControlSensorsValidator = validate(
  checkSchema({
    equipmentId: {
      in: ['params'],
      isMongoId: {
        errorMessage: 'Equipment ID is invalid'
      }
    },
    sensors: {
      in: ['body'],
      notEmpty: {
        errorMessage: 'sensors is required'
      },
      custom: {
        options: (value) => {
          if (!value || typeof value !== 'object' || Array.isArray(value)) {
            throw new Error('sensors must be an object')
          }

          const entries = Object.entries(value as Record<string, unknown>)

          if (entries.length === 0) {
            throw new Error('sensors must not be empty')
          }

          for (const [sensorKey, sensorValue] of entries) {
            if (!sensorKey.trim()) {
              throw new Error('sensor key must not be empty')
            }

            if (typeof sensorValue !== 'number' && typeof sensorValue !== 'string') {
              throw new Error(`sensor value must be string or number: ${sensorKey}`)
            }
          }

          return true
        }
      }
    }
  })
)

export const controlEquipmentByEquipmentIdValidator = validate(
  checkSchema({
    id: {
      in: ['params'],
      notEmpty: {
        errorMessage: 'id is required'
      },
      isMongoId: {
        errorMessage: 'id must be a valid MongoDB ObjectId'
      }
    }
  })
)
