import { Request, Response, CookieOptions, NextFunction } from 'express'
import HTTP_STATUS from '../constants/httpStatus'
import {
  CreateUserReqBody,
  ForgotPasswordReqBody,
  ChangePasswordReqBody,
  GetListUserReqParams,
  UpdateUserReqBody
} from '../models/requests/Users.requests'
import { ParamsDictionary } from 'express-serve-static-core'
import usersServices from '../services/users.services'
import instrumentService from '../services/instrument.service'
import roleService from '../services/roles.service'
import { ErrorWithStatus } from '../models/Errors'
import { Types } from 'mongoose'
import { USER_MESSAGES } from '../constants/messages'
import { getRefreshTokenCookieOptions } from '../utils/cookie'

export const createUserController = async (req: Request<ParamsDictionary, any, CreateUserReqBody>, res: Response) => {
  const result = await usersServices.create(req.body)

  return res.status(HTTP_STATUS.CREATED).json({
    message: USER_MESSAGES.CREATE_USER_SUCCESS,
    result
  })
}

export const changePasswordController = async (
  req: Request<ParamsDictionary, any, ChangePasswordReqBody>,
  res: Response
) => {
  const { user_id } = (req as any).decode_authorization
  const { old_password, new_password } = req.body
  const result = await usersServices.changePassword(user_id, old_password, new_password)
  return res.status(HTTP_STATUS.OK).json({
    message: USER_MESSAGES.UPDATE_USER_SUCCESS,
    result
  })
}

export const deleteUserController = async (req: Request, res: Response) => {
  const { id } = req.params
  const adminId = (req as any).decode_authorization.user_id

  const result = await usersServices.deleteUser(id as string, adminId)

  return res.status(HTTP_STATUS.OK).json({
    message: USER_MESSAGES.DELETE_USER_SUCCESS,
    result
  })
}

export const updateUserController = async (req: Request<ParamsDictionary, any, UpdateUserReqBody>, res: Response) => {
  const { id } = req.params
  const adminId = (req as any).decode_authorization?.user_id

  const result = await usersServices.updateUser(id as string, adminId, req.body)

  return res.status(HTTP_STATUS.OK).json({
    message: USER_MESSAGES.UPDATE_USER_SUCCESS,
    result
  })
}

export const updateUserRoleController = async (
  req: Request<ParamsDictionary, any, { role_name: string }>,
  res: Response
) => {
  const { user_email } = req.params as { user_email: string }
  const { role_name } = req.body as { role_name: string }

  const result = await usersServices.updateUserRole(user_email, role_name)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: USER_MESSAGES.UPDATE_ROLE_SUCCESS,
    data: result
  })
}

export const getListUserController = async (
  req: Request<ParamsDictionary, any, GetListUserReqParams>,
  res: Response
) => {
  const query = req.query as GetListUserReqParams

  const result = await usersServices.getListUser(query)

  // if (result.users.length === 0) {
  //   return res.status(HTTP_STATUS.OK).json({
  //     message: USER_MESSAGES.NO_DATA,
  //     result: {
  //       users: [],
  //       pagination: {
  //         total: result.total,
  //         page: result.page,
  //         limit: result.limit,
  //         total_pages: result.total_pages
  //       }
  //     }
  //   })
  // }

  // return res.json({
  //   message: USER_MESSAGES.GET_LIST_USER_SUCCESS,
  //   result: {
  //     users: result.users,
  //     pagination: {
  //       total: result.total,
  //       page: result.page,
  //       limit: result.limit,
  //       total_pages: result.total_pages
  //     }
  //   }
  // })
  return res.json({
    message: USER_MESSAGES.GET_LIST_USER_SUCCESS,
    result
  })
}

export const getMeController = async (req: Request, res: Response) => {
  const { user_id } = (req as any).decode_authorization

  const user = await usersServices.findUserById(user_id)

  return res.status(HTTP_STATUS.OK).json({
    result: user
  })
}

export const getUserByIdController = async (req: Request<ParamsDictionary>, res: Response) => {
  const { id } = req.params

  if (!Types.ObjectId.isValid(id as string)) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      message: 'Invalid user id'
    })
  }

  const user = await usersServices.findUserById(id as string)

  if (!user) {
    return res.status(HTTP_STATUS.NOT_FOUND).json({
      message: 'User not found'
    })
  }

  return res.status(HTTP_STATUS.OK).json({
    result: user
  })
}

const isProduction = process.env.NODE_ENV === 'production'

export const cookieConfig = {
  httpOnly: true,
  secure: isProduction, // true khi HTTPS (production)
  sameSite: (isProduction ? 'none' : 'lax') as 'none' | 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  path: '/'
}

export const loginUserController = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body

    const { access_token, refresh_token, user } = await usersServices.login(email, password)

    const { _id, username, full_name, image_url, status, role_name } = user

    const permission = await roleService.getPermissionByRoleName(role_name!)

    const safeUser = {
      _id,
      email,
      username,
      full_name,
      image_url,
      status,
      role_name,
      permission
    }

    res.cookie('refreshToken', refresh_token, cookieConfig)

    return res.status(200).json({
      message: USER_MESSAGES.LOGIN_SUCCESS,
      user: safeUser,
      result: { access_token }
    })
  } catch (error: any) {
    console.error('LOGIN ERROR:', error)

    return res.status(400).json({
      message: error.message
    })
  }
}

export const logoutUserController = async (req: Request, res: Response) => {
  try {
    const refresh_token = req.cookies?.refreshToken

    if (!refresh_token) {
      return res.status(400).json({
        message: 'No refresh token found. Already logged out or invalid session.'
      })
    }

    await usersServices.logout(refresh_token)

    // Clear cookie với cùng config
    res.clearCookie('refreshToken', cookieConfig)

    return res.status(200).json({
      message: USER_MESSAGES.LOGOUT_SUCCESS
    })
  } catch (error: any) {
    console.error('LOGOUT ERROR:', error)
    return res.status(500).json({
      message: 'Internal server error'
    })
  }
}

export const forgotPasswordController = async (
  req: Request<ParamsDictionary, any, ForgotPasswordReqBody>,
  res: Response
) => {
  const { email } = req.body
  const result = await usersServices.forgotPassword(email)
  return res.status(HTTP_STATUS.OK).json({
    result
  })
}

export const verifyForgotPasswordTokenController = async (
  req: Request<ParamsDictionary, any, ForgotPasswordReqBody>,
  res: Response
) => {
  const { new_password } = req.body
  const result = await usersServices.changePasswordBecauseForgotPassword(req.body)

  return res.status(HTTP_STATUS.OK).json({
    message: USER_MESSAGES.FORGOT_PASSWORD_SUCCESS
  })
}

export const resignTokensController = async (req: Request, res: Response) => {
  const refreshToken = req.cookies.refreshToken
  if (!refreshToken) {
    throw new ErrorWithStatus({
      message: USER_MESSAGES.REFRESH_TOKEN_IS_REQUIRED,
      status: HTTP_STATUS.UNAUTHORIZED
    })
  }

  const result = await usersServices.resignToken(refreshToken)

  res.cookie('refreshToken', result.refreshToken, getRefreshTokenCookieOptions())

  return res.status(HTTP_STATUS.OK).json({
    message: USER_MESSAGES.RESIGN_TOKEN_SUCCESS,
    result: {
      accessToken: result.accessToken
    }
  })
}

export const assignOrTranferEngineerController = async (
  req: Request<{ id: string }, any, { engineer_id: string }>,
  res: Response
) => {
  const assigner_id = (req as any).decode_authorization?.user_id
  const { id: instrument_id } = req.params
  const { engineer_id } = req.body
  const result = await usersServices.assignOrTransferEngineer(instrument_id, {
    engineer_id,
    assigner_id: assigner_id
  })

  return res.status(HTTP_STATUS.OK).json({
    message: result.message,
    data: {
      assignment_id: result.assignment_id
    }
  })
}

export const unassignEngineerController = async (req: Request<{ id: string }>, res: Response) => {
  const { id: engineer_id } = req.params

  const result = await usersServices.unassignEngineer(engineer_id)

  return res.status(HTTP_STATUS.OK).json({
    message: result.message
  })
}

export const checkRole = (allowedRoles: string[]) => (req: Request, res: Response) => {
  const decoded = (req as any).decode_authorization

  if (!decoded) {
    return res.status(HTTP_STATUS.UNAUTHORIZED).json({
      message: 'Chưa xác thực'
    })
  }

  const userRole = decoded.role_name

  if (!allowedRoles.includes(userRole)) {
    return res.status(HTTP_STATUS.FORBIDDEN).json({
      message: 'Bạn không có quyền thực hiện hành động này'
    })
  }
  return
}

export const getUserOfInstrumentController = async (req: Request, res: Response) => {
  const { id: instrument_id } = req.params

  const users = await usersServices.getUserOfInstrument(instrument_id as string)

  return res.status(HTTP_STATUS.OK).json({
    message: USER_MESSAGES.GET_LIST_USER_SUCCESSFULLY,
    result: {
      users,
      total: users.length
    }
  })
}
