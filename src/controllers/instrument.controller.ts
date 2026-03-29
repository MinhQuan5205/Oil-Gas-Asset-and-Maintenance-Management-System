import { Request, Response } from 'express'
import { ParamsDictionary } from 'express-serve-static-core'
import HTTP_STATUS from '../constants/httpStatus'
import {
  CreateInstrumentReqBody,
  UpdateInstrumentReqBody,
  GetListInstrumentReqQuery,
  ScheduleMaintenanceReqBody,
  ScheduleMaintenanceParams,
  ViewMaintenanceHistoryReqQuery,
  UpdateMaintenanceStatusParams,
  UpdateMaintenanceStatusReqBody,
  GetInstrumentParams,
  GetEngineerParams,
  GetAllInstrumentsReqQuery,
  GetDeletedInstrumentsReqQuery
} from '../models/requests/Instrument.request'
import instrumentService from '../services/instrument.service'
import { INSTRUMENT_MESSAGES, MAINTENANCE_MESSAGES } from '../constants/messages'
import {
  ApproveReportReqBody,
  ApproveScheduleReqBody,
  CreateMaintenanceScheduleReqBody,
  GetMaintenanceListReqQuery,
  GetMaintenancesByInstrumentParams,
  GetMaintenancesByInstrumentReqQuery,
  GetMyTasksReqQuery,
  GetPendingApprovalsReqQuery,
  SubmitMaintenanceReportReqBody,
  UpdateMaintenanceScheduleReqBody
} from '../models/requests/Maintenance.request'
import { ErrorWithStatus } from '../models/Errors'

export const createInstrumentController = async (req: Request<any, any, CreateInstrumentReqBody>, res: Response) => {
  const { user_id } = (req as any).decode_authorization
  if (!user_id) {
    throw new ErrorWithStatus({
      message: INSTRUMENT_MESSAGES.NOT_FOUND_USER_IN_TOKEN,
      status: HTTP_STATUS.NOT_FOUND
    })
  }

  const result = await instrumentService.createInstrument(req.body, user_id)
  return res.status(HTTP_STATUS.CREATED).json({
    message: INSTRUMENT_MESSAGES.CREATE_INSTRUMENT_SUCCESS,
    result
  })
}

export const updateInstrumentController = async (
  req: Request<{ id: string }, any, UpdateInstrumentReqBody>,
  res: Response
) => {
  const { user_id } = (req as any).decode_authorization
  const { id } = req.params
  const result = await instrumentService.updateInstrument(id, req.body, user_id)
  return res.status(HTTP_STATUS.OK).json({
    message: INSTRUMENT_MESSAGES.UPDATE_INSTRUMENT_SUCCESS,
    result
  })
}

export const getInstrumentByIdController = async (req: Request<{ id: string }>, res: Response) => {
  const { id } = req.params
  const result = await instrumentService.getInstrumentById(id)
  return res.status(HTTP_STATUS.OK).json({
    message: INSTRUMENT_MESSAGES.GET_INSTRUMENT_SUCCESS,
    result
  })
}

export const getListInstrumentsController = async (
  req: Request<any, any, any, GetListInstrumentReqQuery>,
  res: Response
) => {
  const { user_id } = (req as any).decode_authorization
  const result = await instrumentService.getListInstruments(req.query, user_id)

  const message =
    result.instruments.length === 0 ? INSTRUMENT_MESSAGES.NO_DATA : INSTRUMENT_MESSAGES.GET_INSTRUMENT_SUCCESS

  return res.status(HTTP_STATUS.OK).json({
    message,
    result
  })
}

// export const getAllInstrumentsController = async (
//   req: Request<any, any, any, GetAllInstrumentsReqQuery>,
//   res: Response
// ) => {
//   const page = Number(req.query.page) || 1
//   const limit = Number(req.query.limit) || 10
//   const memberId = req.query.member_id

//   //Lấy thông tin user từ token
//   const { user_id } = (req as any).decode_authorization
//   console.log(user_id)
//   console.log(memberId)
//   const result = await instrumentService.getAllIntruments(memberId, page, limit, user_id)
//   return res.status(HTTP_STATUS.OK).json({
//     message: INSTRUMENT_MESSAGES.GET_INSTRUMENT_SUCCESS,
//     result
//   })
// }

export const deleteInstrumentController = async (req: Request<{ id: string }>, res: Response) => {
  const { id } = req.params
  const result = await instrumentService.deleteInstrument(id)
  return res.status(HTTP_STATUS.OK).json({
    message: INSTRUMENT_MESSAGES.DELETE_INSTRUMENT_SUCCESS,
    result
  })
}

export const restoreInstrumentController = async (
  req: Request<{ id: string }, any, { new_supervisor_id: string }>,
  res: Response
) => {
  const admin_id = (req as any).decode_authorization.user_id
  const { id } = req.params
  const { new_supervisor_id } = req.body

  const result = await instrumentService.restoreInstrument(id, {
    new_supervisor_id,
    admin_id
  })

  return res.status(HTTP_STATUS.OK).json({
    message: INSTRUMENT_MESSAGES.INSTRUMENT_RESTORED_SUCCESSFULLY,
    result
  })
}

export const getDeletedInstrumentsController = async (
  req: Request<any, any, any, GetDeletedInstrumentsReqQuery>,
  res: Response
) => {
  const page = Number(req.query.page) || 1
  const limit = Number(req.query.limit) || 10
  const search = req.query.search
  const sortBy = req.query.sort_by || 'deletedAt'
  const sortOrder = req.query.sort_order === 'asc' ? 1 : -1

  const result = await instrumentService.getDeletedInstruments({
    page,
    limit,
    search,
    sortBy,
    sortOrder
  })

  return res.status(HTTP_STATUS.OK).json({
    message: INSTRUMENT_MESSAGES.GET_DELETED_INSTRUMENTS_SUCCESS,
    result
  })
}

export const viewMaintenanceHistoryController = async (
  req: Request<any, any, any, ViewMaintenanceHistoryReqQuery>,
  res: Response
) => {
  const result = await instrumentService.viewMaintenanceHistory(req.query)

  const message =
    result.length === 0
      ? MAINTENANCE_MESSAGES.NO_MAINTENANCE_RECORDS_FOUND
      : MAINTENANCE_MESSAGES.GET_MAINTENANCE_HISTORY_SUCCESS

  return res.status(HTTP_STATUS.OK).json({
    message,
    result
  })
}

export const getInstrumentDetailController = async (req: Request<GetInstrumentParams>, res: Response) => {
  const { id } = req.params
  const result = await instrumentService.getInstrumentDetails(id)

  return res.status(HTTP_STATUS.OK).json({
    success: true,
    message: INSTRUMENT_MESSAGES.GET_INSTRUMENT_SUCCESS,
    data: result
  })
}

// export const getInstrumentsByEngineerController = async (req: Request<GetEngineerParams>, res: Response) => {
//   const { engineerId } = req.params
//   const result = await instrumentService.getInstrumentsByEngineer(engineerId)

//   return res.status(HTTP_STATUS.OK).json({
//     success: true,
//     message: INSTRUMENT_MESSAGES.GET_INSTRUMENT_ENGINEER_SUCCESS,
//     data: result
//   })
// }

// export const approveMaintenanceScheduleController = async (
//   req: Request<ParamsDictionary, any, ApproveScheduleReqBody>,
//   res: Response
// ) => {
//   const supervisorId = (req as any).decode_authorization.user_id
//   const result = await instrumentService.approveMaintenanceSchedule(
//     req.body.maintenanceId,
//     supervisorId,
//     req.body.action
//   )
//   return res
//     .status(HTTP_STATUS.OK)
//     .json({ message: `Maintenance schedule ${req.body.action}ed successfully`, data: result })
// }

// export const updateMaintenanceScheduleController = async (
//   req: Request<ParamsDictionary, any, UpdateMaintenanceScheduleReqBody>,
//   res: Response
// ) => {
//   const engineerId = (req as any).decode_authorization.user_id
//   let completionDate: Date | undefined = undefined
//   if (req.body.completion_date) {
//     completionDate =
//       typeof req.body.completion_date === 'string' ? new Date(req.body.completion_date) : req.body.completion_date
//   }
//   const result = await instrumentService.updateMaintenanceScheduleByEngineer(
//     req.body.maintenanceId,
//     engineerId,
//     req.body.action,
//     completionDate
//   )
//   return res.status(HTTP_STATUS.OK).json({ message: `Maintenance ${req.body.action}d successfully`, data: result })
// }

// export const getScheduledMaintenanceController = async (
//   req: Request<ParamsDictionary, any, any, GetMaintenanceListReqQuery>,
//   res: Response
// ) => {
//   const page = Number(req.query.page) || 1
//   const limit = Number(req.query.limit) || 10
//   const result = await instrumentService.getScheduledMaintenanceForApproval(page, limit)
//   return res
//     .status(HTTP_STATUS.OK)
//     .json({ message: MAINTENANCE_MESSAGES.GET_MANTAINENACE_HISTORTY_SUCCESSFULL, data: result })
// }

// export const getMaintenanceInProgressController = async (
//   req: Request<ParamsDictionary, any, any, GetMaintenanceListReqQuery>,
//   res: Response
// ) => {
//   const engineerId = (req as any).decode_authorization.user_id
//   const page = Number(req.query.page) || 1
//   const limit = Number(req.query.limit) || 10
//   const result = await instrumentService.getMaintenanceInProgressForEngineer(engineerId, page, limit)
//   return res
//     .status(HTTP_STATUS.OK)
//     .json({ message: MAINTENANCE_MESSAGES.GET_MANTAINENACE_HISTORTY_SUCCESSFULL, data: result })
// }

// export const createMaintenanceScheduleController = async (
//   req: Request<ParamsDictionary, any, ScheduleMaintenanceReqBody>,
//   res: Response
// ) => {
//   const engineerId = (req as any).decode_authorization.user_id
//   const result = await instrumentService.createScheduleMaintenance(req.body, engineerId)
//   return res.status(HTTP_STATUS.CREATED).json({
//     success: true,
//     message: MAINTENANCE_MESSAGES.SCHEDULED_SUCCESS,
//     data: result
//   })
// }

// export const updateMaintenanceStatusController = async (
//   req: Request<UpdateMaintenanceStatusParams, any, UpdateMaintenanceStatusReqBody>,
//   res: Response
// ) => {
//   const { id } = req.params
//   const updatedBy = (req as any).decode_authorization?.user_id
//   const { status, actualCompletionDate, notes } = req.body

//   const result = await instrumentService.updateMaintenanceStatus(id, updatedBy, {
//     status,
//     actualCompletionDate,
//     notes
//   })

//   return res.status(HTTP_STATUS.OK).json({
//     success: true,
//     message: MAINTENANCE_MESSAGES.STATUS_UPDATED_SUCCESS,
//     data: result
//   })
// }

export const createMaintenanceScheduleController = async (
  req: Request<ParamsDictionary, any, CreateMaintenanceScheduleReqBody>,
  res: Response
) => {
  const engineerId = (req as any).decode_authorization.user_id
  const result = await instrumentService.createMaintenanceSchedule(req.body, engineerId)
  return res.status(HTTP_STATUS.CREATED).json({ message: MAINTENANCE_MESSAGES.SCHEDULED_SUCCESS, data: result })
}

export const getMaintenancesByInstrumentController = async (
  req: Request<GetMaintenancesByInstrumentParams, any, any, GetMaintenancesByInstrumentReqQuery>,
  res: Response
) => {
  const { user_id } = (req as any).decode_authorization
  const { instrument_id } = req.params

  const result = await instrumentService.getMaintenancesByInstrument(instrument_id, req.query, user_id)

  const message =
    result.maintenances.length === 0
      ? 'No maintenance records found'
      : MAINTENANCE_MESSAGES.GET_MANTAINENACE_HISTORTY_SUCCESSFULL

  return res.status(HTTP_STATUS.OK).json({
    message,
    result
  })
}

export const getExecutionFormController = async (req: Request<{ id: string }>, res: Response) => {
  const engineerId = (req as any).decode_authorization.user_id
  const result = await instrumentService.getExecutionForm(req.params.id, engineerId)
  return res.status(HTTP_STATUS.OK).json({ message: MAINTENANCE_MESSAGES.GET_FORM_SUBMIT_SUCESSFULL, data: result })
}

export const submitMaintenanceReportController = async (
  req: Request<{ id: string }, any, SubmitMaintenanceReportReqBody>,
  res: Response
) => {
  const engineerId = (req as any).decode_authorization.user_id
  const result = await instrumentService.submitMaintenanceReport(req.params.id, engineerId, req.body)
  return res.status(HTTP_STATUS.OK).json({ message: MAINTENANCE_MESSAGES.SEND_SUBMIT_FORM_SUCESSFULL, data: result })
}

export const approveMaintenanceScheduleController = async (
  req: Request<{ id: string }, any, ApproveScheduleReqBody>,
  res: Response
) => {
  const supervisorId = (req as any).decode_authorization.user_id
  const result = await instrumentService.approveMaintenanceSchedule(
    req.params.id,
    supervisorId,
    req.body.action,
    req.body.rejection_reason
  )
  return res.status(HTTP_STATUS.OK).json({ message: `The ${req.body.action} plan was successful`, data: result })
}

export const approveMaintenanceReportController = async (
  req: Request<{ id: string }, any, ApproveReportReqBody>,
  res: Response
) => {
  const supervisorId = (req as any).decode_authorization.user_id
  const result = await instrumentService.approveMaintenanceReport(
    req.params.id,
    supervisorId,
    req.body.action,
    req.body.rejection_details as any
  )
  return res.status(HTTP_STATUS.OK).json({ message: `${req.body.action} reported successfully`, data: result })
}

export const restartInstrumentController = async (req: Request<{ id: string }>, res: Response) => {
  const supervisorId = (req as any).decode_authorization.user_id
  const result = await instrumentService.restartInstrument(req.params.id, supervisorId)
  return res.status(HTTP_STATUS.OK).json({ message: MAINTENANCE_MESSAGES.RESTART_INSTRUMENT_SUCESSFULL, data: result })
}

export const getMyTasksController = async (req: Request<any, any, any, GetMyTasksReqQuery>, res: Response) => {
  const engineerId = (req as any).decode_authorization.user_id
  const result = await instrumentService.getMyTasks(
    engineerId,
    Number(req.query.page) || 1,
    Number(req.query.limit) || 10
  )
  return res.status(HTTP_STATUS.OK).json({ message: MAINTENANCE_MESSAGES.GET_LIST_SUCESSFULL, data: result })
}

export const getPendingApprovalsController = async (
  req: Request<any, any, any, GetPendingApprovalsReqQuery>,
  res: Response
) => {
  const supervisorId = (req as any).decode_authorization.user_id
  const userRole = (req as any).decode_authorization.role_name

  const result = await instrumentService.getPendingApprovals(
    supervisorId,
    userRole,
    Number(req.query.page) || 1,
    Number(req.query.limit) || 10
  )
  return res
    .status(HTTP_STATUS.OK)
    .json({ message: MAINTENANCE_MESSAGES.GET_LIST_APPLICATION_WATTING_SUCESSFULL, data: result })
}

//Danh sách thông báo: Role: All (Shared)
export const getNotificationsController = async (req: Request, res: Response) => {
  const userId = (req as any).decode_authorization.user_id
  const page = Number(req.query.page) || 1
  const limit = Number(req.query.limit) || 10

  const result = await instrumentService.getNotifications(userId, page, limit)

  return res.status(HTTP_STATUS.OK).json({
    message: 'Notifications retrieved successfully',
    data: result
  })
}

//Đánh dấu thông báo đã đọc: Role: All (Shared)
export const markNotificationAsReadController = async (req: Request<{ id: string }>, res: Response) => {
  const userId = (req as any).decode_authorization.user_id
  const notificationId = req.params.id

  const result = await instrumentService.markNotificationAsRead(notificationId, userId)

  return res.status(HTTP_STATUS.OK).json({
    message: 'Notification marked as read',
    data: result
  })
}
//Đánh dấu tất cả thông báo của user đã đọc
export const markAllNotificationsAsReadController = async (req: Request, res: Response) => {
  const userId = (req as any).decode_authorization.user_id

  const result = await instrumentService.markAllNotificationsAsRead(userId)

  return res.status(HTTP_STATUS.OK).json({
    message: 'All notifications marked as read',
    data: result
  })
}
