import { checkSchema, ParamSchema } from 'express-validator'
import HTTP_STATUS from '../constants/httpStatus'
import { INSTRUMENT_MESSAGES, USER_MESSAGES } from '../constants/messages'
import { ErrorWithStatus } from '../models/Errors'
import databaseService from '../services/database.services'
import usersServices from '../services/users.services'
import { hashPassword } from '../utils/crypto'
import { verifyAccessToken, verifyRefreshToken, verifyToken } from '../utils/jwt'
import { validate } from '../utils/validation'
import { config } from 'dotenv'
import { JsonWebTokenError } from 'jsonwebtoken'
import { ObjectId } from 'mongodb'
import { NextFunction, Response } from 'express'
import { Role, UserStatus } from '../constants/enum'
import { UserModel } from '../models/schemas/User.schema'
config()

const nameSchema: ParamSchema = {
  notEmpty: { errorMessage: USER_MESSAGES.NAME_IS_REQUIRED },
  isString: { errorMessage: USER_MESSAGES.NAME_MUST_BE_A_STRING },
  trim: true,
  isLength: {
    options: { min: 1, max: 100 },
    errorMessage: USER_MESSAGES.NAME_LENGTH_MUST_BE_FROM_1_TO_100
  }
}

const passwordSchema: ParamSchema = {
  notEmpty: { errorMessage: USER_MESSAGES.PASSWORD_IS_REQUIRED },
  isLength: {
    options: { min: 6, max: 50 },
    errorMessage: USER_MESSAGES.PASSWORD_LENGTH_MUST_BE_FROM_6_TO_50
  },
  isStrongPassword: {
    options: { minLength: 6, minLowercase: 1, minUppercase: 1, minNumbers: 1, minSymbols: 1 },
    errorMessage: USER_MESSAGES.PASSWORD_MUST_BE_STRONG
  }
}

export const createUserValidator = validate(
  checkSchema(
    {
      full_name: {
        optional: true,
        isString: true,
        trim: true
      },

      email: {
        notEmpty: { errorMessage: USER_MESSAGES.EMAIL_IS_REQUIRED },
        isEmail: { errorMessage: USER_MESSAGES.EMAIL_IS_INVALID },
        trim: true,
        toLowerCase: true
      },

      password: passwordSchema,

      phone: {
        optional: true,
        isMobilePhone: {
          options: ['vi-VN'],
          errorMessage: USER_MESSAGES.PHONE_NUMBER_IS_INVALID
        }
      },

      date_of_birth: {
        optional: true,
        isISO8601: {
          options: { strict: true },
          errorMessage: USER_MESSAGES.DATE_OF_BIRTH_BE_ISO8601
        },
        toDate: true
      },

      sex: { optional: true, isString: true },
      department: { optional: true, isString: true },
      image_url: { optional: true, isString: true }
    },
    ['body']
  )
)

export const loginUserValidator = validate(
  checkSchema(
    {
      email: {
        notEmpty: { errorMessage: USER_MESSAGES.EMAIL_IS_REQUIRED },
        isEmail: { errorMessage: USER_MESSAGES.EMAIL_IS_INVALID },
        trim: true,
        custom: {
          options: async (value, { req }) => {
            const user = await databaseService.users.findOne({
              email: value
            })
            if (user === null) {
              return Promise.reject(USER_MESSAGES.EMAIL_NOT_FOUND)
            }
            if (user.status?.toLocaleLowerCase() === UserStatus.Deleted.toString().toLocaleLowerCase()) {
              return Promise.reject(USER_MESSAGES.USER_IS_DELETED)
            }
            if (user.status?.toLocaleLowerCase() === UserStatus.Banned.toString().toLocaleLowerCase()) {
              return Promise.reject(USER_MESSAGES.USER_IS_BANNED)
            }
            req.user = user
            return true
          }
        }
      },
      password: {
        notEmpty: { errorMessage: USER_MESSAGES.PASSWORD_IS_REQUIRED },
        isString: true
      }
    },
    ['body']
  )
)

export const accessTokenValidator = validate(
  checkSchema(
    {
      authorization: {
        notEmpty: {
          errorMessage: USER_MESSAGES.ACCESS_TOKEN_IS_REQUIRED
        },
        custom: {
          options: async (value: string, { req }) => {
            const accessToken = value.split(' ')[1]
            if (!accessToken) {
              throw new ErrorWithStatus({
                message: USER_MESSAGES.ACCESS_TOKEN_IS_REQUIRED,
                status: HTTP_STATUS.UNAUTHORIZED
              })
            }
            try {
              const decode_authorization = await verifyAccessToken({ token: accessToken })
              console.log('DECODED:', decode_authorization)
              ;(req as any).decode_authorization = decode_authorization
            } catch (error) {
              console.log('VERIFY ERROR:', error)
              throw new ErrorWithStatus({
                message: USER_MESSAGES.ACCESS_TOKEN_INVALID,
                status: HTTP_STATUS.UNAUTHORIZED
              })
            }
            return true
          }
        }
      }
    },
    ['headers']
  )
)

export const refreshTokenValidator = validate(
  checkSchema({
    refreshToken: {
      in: ['cookies'],
      notEmpty: {
        errorMessage: USER_MESSAGES.REFRESH_TOKEN_IS_REQUIRED
      },
      isString: true,
      custom: {
        options: async (value: string, { req }) => {
          try {
            const decoded = await verifyRefreshToken({ token: value })

            const user = await UserModel.findOne({
              _id: decoded.user_id,
              refresh_token: value
            })
            if (!user) {
              throw new ErrorWithStatus({
                message: USER_MESSAGES.REFRESH_TOKEN_NOT_FOUND,
                status: HTTP_STATUS.UNAUTHORIZED
              })
            }

            ;(req as any).decodedRefreshToken = decoded

            return true
          } catch (error) {
            if (error instanceof JsonWebTokenError) {
              throw new ErrorWithStatus({
                message: USER_MESSAGES.REFRESH_TOKEN_INVALID,
                status: HTTP_STATUS.UNAUTHORIZED
              })
            }
            throw error
          }
        }
      }
    }
  })
)

export const forgotPasswordValidator = validate(
  checkSchema(
    {
      email: {
        notEmpty: { errorMessage: USER_MESSAGES.EMAIL_IS_REQUIRED },
        isEmail: { errorMessage: USER_MESSAGES.EMAIL_IS_INVALID },
        trim: true,
        custom: {
          options: async (value, { req }) => {
            const user = await databaseService.users.findOne({
              email: value
            })
            if (user === null) {
              return Promise.reject(USER_MESSAGES.EMAIL_NOT_FOUND)
            }
            req.user = user
            return true
          }
        }
      }
    },
    ['body']
  )
)

export const verifyForgotPasswordTokenValidator = validate(
  checkSchema(
    {
      forgot_password_token: {
        notEmpty: { errorMessage: USER_MESSAGES.FORGOT_PASSWORD_TOKEN_IS_REQUIRED },
        isString: true,
        custom: {
          options: async (value: string, { req }) => {
            try {
              const normalizedToken = value.includes('%') ? decodeURIComponent(value) : value
              req.body.forgot_password_token = normalizedToken
              const decode_authorization = await verifyToken({ token: normalizedToken })

              ;(req as any).decode_authorization = decode_authorization
              const user = await databaseService.users.findOne({ forgot_password_token: normalizedToken })
              if (user === null) {
                throw new ErrorWithStatus({
                  message: USER_MESSAGES.FORGOT_PASSWORD_TOKEN_INVALID,
                  status: HTTP_STATUS.UNAUTHORIZED
                })
              }

              const { email } = decode_authorization
              if (email && user.email !== email) {
                throw new ErrorWithStatus({
                  message: USER_MESSAGES.FORGOT_PASSWORD_TOKEN_INVALID,
                  status: HTTP_STATUS.UNAUTHORIZED
                })
              }
            } catch (error) {
              if (error instanceof JsonWebTokenError) {
                throw new ErrorWithStatus({
                  message: error.message,
                  status: HTTP_STATUS.UNAUTHORIZED
                })
              }
              throw error
            }
            return true
          }
        }
      },
      new_password: passwordSchema,
      confirnm_New_password: {
        notEmpty: { errorMessage: USER_MESSAGES.CONFIRM_NEW_PASSWORD_IS_REQUIRED },
        isString: true,
        custom: {
          options: async (value: string, { req }) => {
            if (value !== req.body.new_password) {
              return Promise.reject(USER_MESSAGES.CONFIRM_PASSWORD_MUST_BE_THE_SAME_AS_PASSWORD)
            }
            return true
          }
        }
      }
    },
    ['body']
  )
)

export const getListUserValidator = validate(
  checkSchema(
    {
      page: {
        optional: true,
        isNumeric: { errorMessage: USER_MESSAGES.PAGE_MUST_BE_A_NUMBER },
        trim: true
      },
      limit: {
        optional: true,
        isNumeric: { errorMessage: USER_MESSAGES.LIMIT_MUST_BE_A_NUMBER },
        trim: true
      },
      role: {
        optional: true,
        isString: { errorMessage: USER_MESSAGES.ROLE_MUST_BE_A_STRING },
        trim: true
      },
      status: {
        optional: true,
        isString: { errorMessage: USER_MESSAGES.STATUS_MUST_BE_A_STRING },
        trim: true
      }
    },
    ['query'] // Validate các tham số trong query string (?page=1&limit=10)
  )
)

export const updateUserValidator = validate(
  checkSchema(
    {
      id: {
        in: ['params'],
        isMongoId: {
          errorMessage: USER_MESSAGES.USER_ID_INVALID
        }
      },

      email: {
        optional: true,
        isEmail: { errorMessage: USER_MESSAGES.EMAIL_IS_INVALID },
        trim: true,
        toLowerCase: true
      },

      phone: {
        optional: true,
        isMobilePhone: {
          options: ['vi-VN'],
          errorMessage: USER_MESSAGES.PHONE_NUMBER_IS_INVALID
        }
      },

      date_of_birth: {
        optional: true,
        isISO8601: {
          options: { strict: true },
          errorMessage: USER_MESSAGES.DATE_OF_BIRTH_BE_ISO8601
        },
        toDate: true
      },

      password: {
        optional: true,
        isLength: {
          options: { min: 6 },
          errorMessage: USER_MESSAGES.PASSWORD_LENGTH_MUST_BE_FROM_6_TO_50
        }
      },

      full_name: {
        optional: true,
        isString: { errorMessage: USER_MESSAGES.FULL_NAME_MUST_BE_A_STRING },
        trim: true
      },

      sex: {
        optional: true,
        isString: { errorMessage: USER_MESSAGES.SEX_MUST_BE_A_STRING },
        trim: true
      },

      department: {
        optional: true,
        isString: { errorMessage: USER_MESSAGES.DEPARTMENT_MUST_BE_A_STRING },
        trim: true
      },

      image_url: {
        optional: true,
        isString: { errorMessage: USER_MESSAGES.IMAGE_URL_MUST_BE_A_STRING },
        trim: true
      },

      role_name: {
        optional: true,
        isString: { errorMessage: USER_MESSAGES.ROLE_NAME_MUST_BE_A_STRING },
        trim: true
      }
    },
    ['body', 'params']
  )
)

export const getMeValidator = validate(
  checkSchema(
    {
      authorization: {
        in: ['headers'],
        notEmpty: { errorMessage: USER_MESSAGES.AUTHORIZATION_HEADER_IS_REQUIRED },
        isString: { errorMessage: USER_MESSAGES.AUTHORIZATION_HEADER_MUST_BE_A_STRING },
        trim: true
      }
    },
    ['headers']
  )
)

export const changePasswordValidator = validate(
  checkSchema(
    {
      old_password: {
        notEmpty: { errorMessage: USER_MESSAGES.OLD_PASSWORD_IS_REQUIRED },
        isString: { errorMessage: USER_MESSAGES.OLD_PASSWORD_MUST_BE_A_STRING }
      },
      new_password: passwordSchema
    },
    ['body']
  )
)

export const deleteUserValidator = validate(
  checkSchema(
    {
      authorization: {
        in: ['headers'],
        notEmpty: { errorMessage: USER_MESSAGES.AUTHORIZATION_HEADER_IS_REQUIRED },
        isString: { errorMessage: USER_MESSAGES.AUTHORIZATION_HEADER_MUST_BE_A_STRING },
        trim: true
      },
      id: {
        in: ['params'],
        isMongoId: {
          errorMessage: USER_MESSAGES.USER_ID_INVALID
        }
      }
    },
    ['headers', 'params']
  )
)

export const assignOrTranferEngineerValidator = validate(
  checkSchema({
    id: {
      in: ['params'],
      isMongoId: {
        errorMessage: INSTRUMENT_MESSAGES.INSTRUMENT_ID_IS_INVALID
      },
      notEmpty: {
        errorMessage: INSTRUMENT_MESSAGES.INSTRUMENT_ID_IS_REQUIRED
      }
    },
    engineer_id: {
      in: ['body'],
      isMongoId: {
        errorMessage: INSTRUMENT_MESSAGES.ENGINEER_ID_IS_INVALID
      },
      notEmpty: {
        errorMessage: INSTRUMENT_MESSAGES.ENGINEER_ID_IS_REQUIRED
      }
    }
  })
)

export const unassignEngineerValidator = validate(
  checkSchema({
    id: {
      in: ['params'],
      isMongoId: {
        errorMessage: USER_MESSAGES.USER_ID_INVALID
      },
      notEmpty: {
        errorMessage: USER_MESSAGES.USER_NOT_FOUND
      }
    }
  })
)

// Middleware kiểm tra Role (Admin, Supervisor)
export const authorizeAdminOrSupervisor = (req: Request, res: Response, next: NextFunction): any => {
  const decode_authorization = (req as any).decode_authorization
  if (!decode_authorization || !decode_authorization.role_name) {
    return res.status(401).json({ message: USER_MESSAGES.UNAUTHORIZED })
  }
  const role = decode_authorization.role_name
  if (role !== 'Admin' && role !== 'Supervisor') {
    return res.status(403).json({ message: USER_MESSAGES.ONLY_AUTHORIZED_ROLES_CAN_ASSIGN_ENGINEERS })
  }
  next()
}

export const checkRole = (allowedRoles: Role[]) =>
  validate(
    checkSchema(
      {
        authorization: {
          custom: {
            options: async (_, { req }) => {
              const decoded = (req as any).decode_authorization

              if (!decoded) {
                throw new ErrorWithStatus({
                  message: USER_MESSAGES.UNAUTHORIZED,
                  status: HTTP_STATUS.UNAUTHORIZED
                })
              }

              const userRole = decoded.role_name as Role

              if (!allowedRoles.includes(userRole)) {
                throw new ErrorWithStatus({
                  message: USER_MESSAGES.ONLY_AUTHORIZED_ROLES_CAN_ASSIGN_ENGINEERS,
                  status: HTTP_STATUS.FORBIDDEN
                })
              }

              return true
            }
          }
        }
      },
      ['headers']
    )
  )

export const getUserOfInstrumentValidator = validate(
  checkSchema({
    id: {
      in: ['params'],
      isMongoId: {
        errorMessage: INSTRUMENT_MESSAGES.INVALID_INSTRUMENT_ID
      },
      notEmpty: {
        errorMessage: INSTRUMENT_MESSAGES.INSTRUMENT_NOT_FOUND
      }
    }
  })
)
