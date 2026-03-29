import { checkSchema, ParamSchema } from 'express-validator'
import { INVENTORY_MESSAGES } from '../constants/messages'
import { validate } from '../utils/validation'

const itemTypeSchema: ParamSchema = {
  optional: true,
  isString: { errorMessage: INVENTORY_MESSAGES.ITEM_TYPE_MUST_BE_A_STRING },
  trim: true
}

const minQuantitySchema: ParamSchema = {
  optional: true,
  isNumeric: { errorMessage: INVENTORY_MESSAGES.MIN_QUANTITY_MUST_BE_A_NUMBER }
}

const maxQuantitySchema: ParamSchema = {
  optional: true,
  isNumeric: { errorMessage: INVENTORY_MESSAGES.MAX_QUANTITY_MUST_BE_A_NUMBER }
}

const typeSchema: ParamSchema = {
  notEmpty: { errorMessage: INVENTORY_MESSAGES.TYPE_IS_REQUIRED },
  isString: { errorMessage: INVENTORY_MESSAGES.ITEM_TYPE_MUST_BE_A_STRING },
  trim: true
}

const inventoryIdSchema: ParamSchema = {
  notEmpty: { errorMessage: INVENTORY_MESSAGES.INVENTORY_ID_IS_REQUIRED },
  isString: { errorMessage: INVENTORY_MESSAGES.INVENTORY_ID_MUST_BE_VALID },
  trim: true
}

const typeOptionalSchema: ParamSchema = {
  optional: true,
  isString: { errorMessage: INVENTORY_MESSAGES.ITEM_TYPE_MUST_BE_A_STRING },
  trim: true
}

const quantityRangeSchema: ParamSchema = {
  optional: true,
  isNumeric: { errorMessage: INVENTORY_MESSAGES.QUANTITY_RANGE_MUST_BE_A_NUMBER },
  toInt: true
}

const nameSchema: ParamSchema = {
  notEmpty: { errorMessage: INVENTORY_MESSAGES.NAME_IS_REQUIRED },
  isString: { errorMessage: INVENTORY_MESSAGES.NAME_MUST_BE_A_STRING },
  trim: true
}

export const createInventoryValidator = validate(
  checkSchema(
    {
      name: nameSchema,
      quantity_range: {
        notEmpty: { errorMessage: INVENTORY_MESSAGES.QUANTITY_RANGE_IS_REQUIRED },
        isNumeric: { errorMessage: INVENTORY_MESSAGES.QUANTITY_RANGE_MUST_BE_A_NUMBER },
        toInt: true
      }
    },
    ['body']
  )
)

export const updateInventoryValidator = validate(
  checkSchema(
    {
      id: inventoryIdSchema,
      name: nameSchema,
      quantity_range: quantityRangeSchema
    },
    ['params', 'body']
  )
)

export const deleteInventoryValidator = validate(
  checkSchema(
    {
      id: inventoryIdSchema
    },
    ['params']
  )
)

export const getInventoryReportValidator = validate(
  checkSchema(
    {
      item_type: itemTypeSchema,
      min_quantity: minQuantitySchema,
      max_quantity: maxQuantitySchema
    },
    ['query']
  )
)
