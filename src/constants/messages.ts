export const USER_MESSAGES = {
  VALIDATION_ERROR: 'Data validation error',
  NAME_IS_REQUIRED: 'Full name is required',
  NAME_MUST_BE_A_STRING: 'Full name must be a string',
  NAME_LENGTH_MUST_BE_FROM_1_TO_100: 'Full name must be between 1 and 100 characters',
  EMAIL_IS_REQUIRED: 'Email is required',
  EMAIL_IS_INVALID: 'Invalid email format',
  EMAIL_ALREADY_EXISTS: 'Email already exists, please use another email',
  PASSWORD_IS_REQUIRED: 'Password is required',
  PASSWORD_LENGTH_MUST_BE_FROM_6_TO_50: 'Password must be between 6 and 50 characters',
  PASSWORD_MUST_BE_STRONG:
    'Password must include at least 1 uppercase letter, 1 lowercase letter, 1 number, ' + 'and 1 special character',
  PHONE_NUMBER_IS_INVALID: 'Invalid Vietnamese phone number format',
  CONFIRM_PASSWORD_MUST_BE_THE_SAME_AS_PASSWORD: 'Password confirmation does not match',
  USER_NOT_FOUND: 'User not found',
  PASSWORD_INCORRECT: 'Incorrect password',
  LOGIN_SUCCESS: 'Login successful',
  EMAIL_INCORRECT: 'Incorrect email',
  EMAIL_NOT_FOUND: 'Email not found',
  USER_IS_BLOCKED: 'User is blocked',
  PASSWORD_IS_INCORRECT: 'Incorrect password',
  ACCESS_TOKEN_IS_REQUIRED: 'Access token is required',
  REFRESH_TOKEN_IS_REQUIRED: 'Refresh token is required',
  REFRESH_TOKEN_INVALID: 'Refresh token is invalid',
  REFRESH_TOKEN_NOT_FOUND: 'Refresh token not found',
  LOGOUT_SUCCESS: 'Logout successful',
  ACCESS_TOKEN_INVALID: 'Access token is invalid',
  USERNAME_ALREADY_EXISTS: 'Username already exists, please use another username',
  EMAIL_OR_PASSWORD_INCORRECT: 'Incorrect email or password',

  CREATE_USER_SUCCESS: 'User created successfully',
  UPDATE_USER_SUCCESS: 'User information updated successfully',
  GET_LIST_USER_SUCCESS: 'User list retrieved successfully',
  DELETE_USER_SUCCESS: 'User deleted successfully',
  DELETE_USER_FAILED: 'Failed to delete user',
  AUTHORIZATION_HEADER_IS_REQUIRED: 'Authorization header is required',
  AUTHORIZATION_HEADER_MUST_BE_A_STRING: 'Authorization header must be a string',

  OLD_PASSWORD_IS_REQUIRED: 'Old password is required',
  OLD_PASSWORD_MUST_BE_A_STRING: 'Old password must be a string',
  NEW_PASSWORD_IS_REQUIRED: 'New password is required',
  NEW_PASSWORD_MUST_BE_STRONG:
    'New password must include at least 1 uppercase letter, 1 lowercase letter, 1 number, ' + 'and 1 special character',
  ID_IS_REQUIRED: 'User ID is required',
  ID_MUST_BE_VALID_MONGODB_OBJECT_ID: 'User ID must be a valid MongoDB ObjectId',

  PAGE_MUST_BE_A_NUMBER: 'Page must be a number',
  LIMIT_MUST_BE_A_NUMBER: 'Limit must be a number',
  ROLE_MUST_BE_A_STRING: 'Role must be a string',
  STATUS_MUST_BE_A_STRING: 'Status must be a string',
  DATE_OF_BIRTH_BE_ISO8601: 'Date of birth format must be MM/DD/YYYY (ISO8601)',
  NO_FIELDS_CHANGED: 'No fields were changed',
  NO_DATA: 'No data',
  FORGOT_PASSWORD_SEND_SUCCESS: 'Password reset request has been sent if the email exists',
  CHECK_EMAIL_FOR_RESET_PASSWORD: 'Please check your email to reset your password',
  FORGOT_PASSWORD_TOKEN_IS_REQUIRED: 'Reset password token is required',
  FORGOT_PASSWORD_TOKEN_INVALID: 'Reset password token is invalid',
  FORGOT_PASSWORD_TOKEN_EXPIRED: 'Reset password token has expired',
  FORGOT_PASSWORD_SUCCESS: 'Reset password token verified successfully',
  CONFIRM_NEW_PASSWORD_IS_REQUIRED: 'Confirm new password is required',
  CONFIRM_NEW_PASSWORD_MUST_BE_THE_SAME_AS_NEW_PASSWORD: 'Confirm new password does not match the new password',
  UPDATE_PASSWORD_SUCCESS: 'Password updated successfully',
  USER_IS_DELETED: 'User has been deleted',
  USER_IS_BANNED: 'User has been banned',
  RESIGN_TOKEN_SUCCESS: 'Token regenerated successfully',

  UPDATE_ROLE_FAILED: 'Failed to update role. Please try again later',
  ROLE_EQUAL_NEW_ROLE: 'Cannot assign the same role as the current role',
  ROLE_NOT_FOUND: 'Role not found',
  UPDATE_ROLE_SUCCESS: 'User role updated successfully',
  ROLE_NAME_IS_REQUIRE: 'User role is required',
  ROLE_NAME_IS_INVALID: 'Role name must be a string',
  USER_ID_INVALID: 'User ID must be a valid MongoDB ObjectId',
  FULL_NAME_MUST_BE_A_STRING: 'Full name must be a string',
  DEPARTMENT_MUST_BE_A_STRING: 'Department must be a string',
  IMAGE_URL_MUST_BE_A_STRING: 'Image URL must be a string',
  UNAUTHORIZED: 'Unauthorized',
  ONLY_AUTHORIZED_ROLES_CAN_ASSIGN_ENGINEERS: 'Only authorized roles can assign engineers',
  SEX_MUST_BE_A_STRING: 'Sex must be a string',

  GET_LIST_USER_SUCCESSFULLY: 'Get list user of Instrument is successfully',
  ROLE_NAME_MUST_BE_A_STRING: 'Role Name must be a string',
  INSTRUMENT_MUST_HAVE_SUPERVISOR: 'The drilling Instrument must always have a responsible Supervisor',
  UNASSIGN_ENGINEER_SUCCESSFULL: 'Take charge of Success Engineer'
} as const

export const PERMISSION_MESSAGES = {
  VALIDATION_ERROR: 'Data validation error',
  KEY_IS_REQUIRED: 'Permission key is required',
  NAME_IS_REQUIRED: 'Permission name is required',
  NAME_MUST_BE_A_STRING: 'Permission name must be a string',
  PERMISSION_NOT_FOUND: 'Permission not found',
  PERMISSION_ALREADY_EXISTS: 'Permission already exists',
  AT_LEAST_ONE_FIELD_REQUIRED: 'At least one field is required',
  PERMISSIONS_MUST_BE_NON_EMPTY_ARRAY: 'Permissions must be a non-empty array',
  CREATE_PERMISSION_SUCCESS: 'Permission created successfully',
  UPDATE_PERMISSION_SUCCESS: 'Permission updated successfully',
  DELETE_PERMISSION_SUCCESS: 'Permission deleted successfully',
  GET_PERMISSION_SUCCESS: 'Permission retrieved successfully',
  GET_ALL_PERMISSIONS_SUCCESS: 'Permissions list retrieved successfully',
  CREATE_PERMISSION_FAILED: 'Failed to create permission',
  UPDATE_PERMISSION_FAILED: 'Failed to update permission',
  DELETE_PERMISSION_FAILED: 'Failed to delete permission',
  GET_ALL_PERMISSIONS_FAILED: 'Failed to retrieve permissions list',
  GET_PERMISSION_FAILED: 'Failed to retrieve permission',
  BULK_CREATE_PERMISSION_SUCCESS: 'Bulk permissions created successfully',
  BULK_CREATE_PERMISSION_FAILED: 'Failed to create permissions in bulk'
} as const

export const ROLE_MESSAGES = {
  VALIDATION_ERROR: 'Data validation error',
  NAME_IS_REQUIRED: 'Role name is required',
  NAME_MUST_BE_A_STRING: 'Role name must be a string',
  NAME_LENGTH_MUST_BE_FROM_1_TO_100: 'Role name must be between 1 and 100 characters',
  DESCRIPTION_IS_REQUIRED: 'Description is required',
  DESCRIPTION_MUST_BE_A_STRING: 'Description must be a string',
  PERMISSIONS_IS_REQUIRED: 'Permissions are required',
  PERMISSIONS_MUST_BE_AN_ARRAY: 'Permissions must be an array',
  PERMISSIONS_MUST_NOT_BE_EMPTY: 'Permissions must not be empty',
  PERMISSIONS_MUST_BE_ARRAY_OF_STRINGS: 'Permissions must be an array of valid ObjectId strings',
  ROLE_ID_IS_INVALID: 'Invalid role ID',
  ROLE_NAME_IS_INVALID: 'Invalid role name',
  ROLE_NOT_FOUND: 'Role not found',
  ROLE_ALREADY_EXISTS: 'Role name already exists',
  AT_LEAST_ONE_FIELD_REQUIRED: 'At least one field is required for update (name, description, or permissions)',
  CREATE_ROLE_SUCCESS: 'Role created successfully',
  UPDATE_ROLE_SUCCESS: 'Role updated successfully',
  DELETE_ROLE_SUCCESS: 'Role deleted successfully',
  GET_ROLE_SUCCESS: 'Role retrieved successfully',
  GET_ALL_ROLES_SUCCESS: 'Roles list retrieved successfully'
} as const

export const WAREHOUSE_MESSAGES = {
  CREATE_WAREHOUSE_SUCCESS: 'Warehouse created successfully',
  UPDATE_WAREHOUSE_SUCCESS: 'Warehouse updated successfully',
  DELETE_WAREHOUSE_SUCCESS: 'Warehouse deleted successfully',
  GET_WAREHOUSE_SUCCESS: 'Warehouse retrieved successfully',
  GET_ALL_WAREHOUSES_SUCCESS: 'Warehouses list retrieved successfully',
  VALIDATION_ERROR: 'Data validation error',
  NAME_IS_REQUIRED: 'Warehouse name is required',
  NO_DATA: 'No data',
  GET_LIST_WAREHOUSE_SUCCESS: 'Warehouse list retrieved successfully',
  NAME_MUST_BE_A_STRING: 'Warehouse name must be a string',
  NAME_LENGTH_MUST_BE_FROM_1_TO_100: 'Warehouse name must be between 1 and 100 characters',
  LOCATION_IS_REQUIRED: 'Warehouse location is required',
  LOCATION_MUST_BE_A_STRING: 'Warehouse location must be a string',
  CAPACITY_IS_REQUIRED: 'Warehouse capacity is required',
  CAPACITY_MUST_BE_A_NUMBER: 'Warehouse capacity must be a number',
  PAGE_MUST_BE_A_NUMBER: 'Page must be a number',
  LIMIT_MUST_BE_A_NUMBER: 'Limit must be a number',
  ID_IS_REQUIRED: 'Warehouse ID is required',
  ID_MUST_BE_VALID_MONGODB_OBJECT_ID: 'Warehouse ID must be a valid MongoDB ObjectId',
  WAREHOUSE_NOT_FOUND: 'Warehouse not found',
  ROLE_MUST_BE_A_STRING: 'Role must be a string',
  STATUS_MUST_BE_A_STRING: 'Status must be a string',
  WAREHOUSE_NAME_ALREADY_EXISTS: 'Warehouse name already exists'
}

export const EQUIPMENT_MESSAGES = {
  CREATE_EQUIPMENT_SUCCESS: 'Equipment created successfully',
  UPDATE_EQUIPMENT_SUCCESS: 'Equipment updated successfully',
  DELETE_EQUIPMENT_SUCCESS: 'Equipment deleted successfully',
  GET_EQUIPMENT_SUCCESS: 'Equipment retrieved successfully',
  GET_ALL_EQUIPMENTS_SUCCESS: 'Equipments list retrieved successfully',
  VALIDATION_ERROR: 'Data validation error',
  NAME_IS_REQUIRED: 'Equipment name is required',
  NAME_MUST_BE_A_STRING: 'Equipment name must be a string',
  TYPE_IS_REQUIRED: 'Equipment type is required',
  TYPE_MUST_BE_A_STRING: 'Equipment type must be a string',
  TYPE_MUST_BE_VALID: 'Invalid equipment type (Pump, Valve, Compressor, Sensor)',
  SERIAL_NUMBER_IS_REQUIRED: 'Serial number is required',
  SERIAL_NUMBER_MUST_BE_A_STRING: 'Serial number must be a string',
  SERIAL_NUMBER_ALREADY_EXISTS: 'Serial number already exists',
  MODEL_IS_REQUIRED: 'Model is required',
  MODEL_MUST_BE_A_STRING: 'Model must be a string',
  MANUFACTURER_IS_REQUIRED: 'Manufacturer is required',
  MANUFACTURER_MUST_BE_A_STRING: 'Manufacturer must be a string',
  INSTALLATION_DATE_IS_REQUIRED: 'Installation date is required',
  INSTALLATION_DATE_MUST_BE_VALID: 'Installation date must be a valid date (ISO8601)',
  ASSIGNED_LOCATION_IS_REQUIRED: 'Assigned location is required',
  ASSIGNED_LOCATION_MUST_BE_VALID: 'Invalid location (Well, Pipeline, Warehouse, Platform)',
  STATUS_MUST_BE_VALID: 'Invalid status (Active, Inactive, UnderMaintenance, Deleted)',
  DESCRIPTION_MUST_BE_A_STRING: 'Description must be a string',
  EQUIPMENT_NOT_FOUND: 'Equipment not found',
  NO_DATA: 'No data',
  NO_EQUIPMENT_FOUND: 'No equipment found',
  PAGE_MUST_BE_A_NUMBER: 'Page must be a number',
  LIMIT_MUST_BE_A_NUMBER: 'Limit must be a number',
  NAME_MUST_BE_A_STRING_FOR_FILTER: 'Equipment name must be a string',
  TYPE_MUST_BE_A_STRING_FOR_FILTER: 'Equipment type must be a string',
  TYPE_ID_INVALID: 'Equipment type ID must be a valid MongoDB ObjectId',
  STATUS_MUST_BE_A_STRING_FOR_FILTER: 'Status must be a string',
  WAREHOUSE_ID_MUST_BE_A_STRING: 'Warehouse ID must be a string',
  ADMIN_ROLE_REQUIRED: 'Only Administrator can delete equipment',
  EQUIPMENT_ALREADY_DELETED: 'Equipment has already been deleted',
  LAST_MAINTENANCE_DATE_MUST_BE_VALID: 'Last maintenance date must be a valid date (ISO8601)',
  LAST_MAINTENANCE_DATE_IS_REQUIRED: 'Last maintenance date is required',
  GET_EQUIPMENTS_BY_WAREHOUSE_SUCCESS: 'Equipments by warehouse retrieved successfully',
  TRANSFER_EQUIPMENT_SUCCESS: 'Equipment transferred successfully',
  WAREHOUSE_NOT_FOUND: 'Warehouse not found',
  INVALID_TARGET_TYPE: 'Invalid target type (must be "warehouse")',
  INVALID_TARGET_ID: 'Invalid target ID',
  EQUIPMENT_TYPE_NOT_FOUND: 'Equipment type not found',
  EQUIPMENT_ACTIVE_CANNOT_DELETE: 'Active equipment cannot be deleted',
  EQUIPMENT_ID_INVALID: 'Invalid equipment ID',
  TARGET_TYPE_MUST_BE_A_STRING: 'Target type must be a string',
  TARGET_ID_MUST_BE_A_STRING: 'Target ID must be a string',
  TARGET_TYPE_MUST_BE_VALID: 'Target type must be either "warehouse" or "instrument"',
  TARGET_ID_INVALID: 'Target ID must be a valid MongoDB ObjectId',
  WAREHOUSE_ID_INVALID: 'Warehouse ID must be a valid MongoDB ObjectId',
  LOCATION_TYPE_MUST_BE_A_STRING: 'Location type must be a string',
  LOCATION_ID_MUST_BE_A_STRING: 'Location ID must be a string',
  LOCATION_TYPE_MUST_BE_VALID: 'Location type must be either "Well", "Pipeline", "Warehouse", or "Platform"',
  LOCATION_ID_INVALID: 'Location ID must be a valid MongoDB ObjectId',
  INSTRUMENT_NOT_FOUND: 'Instrument not found',
  INVENTORY_IS_REQUIRED: 'Inventory is required',
  GET_EQUIPMENTS_BY_INSTRUMENT_SUCCESS: 'Equipments by instrument retrieved successfully',
  NO_EQUIPMENT_FOUND_FOR_INSTRUMENT: 'No equipment found for the specified instrument',
  GET_EQUIPMENT_MAINTENANCE_HISTORY_SUCCESS: 'Equipment maintenance history retrieved successfully',
  NO_EQUIPMENT_MAINTENANCE_HISTORY_FOUND: 'No maintenance history found for this equipment',
  START_DATE_MUST_BE_VALID: 'Start date must be a valid date (ISO8601)',
  END_DATE_MUST_BE_VALID: 'End date must be a valid date (ISO8601)',
  START_DATE_MUST_BE_BEFORE_END_DATE: 'Start date must be earlier than or equal to end date',
  INVENTORY_ID_IS_REQUIRED: 'Inventory ID is required',
  INVENTORY_ID_INVALID: 'Inventory ID must be a valid MongoDB ObjectId',
  INVENTORY_ID_INVALID_FOR_FILTER: 'Inventory ID must be a valid MongoDB ObjectId for filtering',
  INSTRUMENT_ID_INVALID_FOR_FILTER: 'Instrument ID must be a valid MongoDB ObjectId for filtering',
  NAME_IS_REQUIRED_FOR_SEARCH: 'Equipment name is required for search',
  NAME_MUST_BE_A_STRING_FOR_SEARCH: 'Equipment name must be a string for search',
  STATUS_MUST_BE_A_STRING_FOR_SEARCH: 'Equipment status must be a string for search',
  TYPE_MUST_BE_A_STRING_FOR_SEARCH: 'Equipment type must be a string for search',
  ASSIGNED_LOCATION_MUST_BE_A_STRING_FOR_FILTER: 'Assigned location must be a string for filter',
  ASSIGNED_LOCATION_MUST_BE_A_STRING_FOR_SEARCH: 'Assigned location must be a string for search',
  EQUIPMENT_IN_INS_WITH_STATUS_MAINTENANCE_NOT_TRANSFER_OUT:
    'Cannot transfer equipment OUT. The current instrument is under maintenance.',
  EQUIPMENT_IN_INS_WITH_STATUS_MAINTENANCE_NOT_TRANSFER_IN:
    'Cannot transfer equipment IN. The target instrument is under maintenance.',
  CANNOT_MANUALLY_UPDATE_STATUS_TO_MAINTENANCE:
    'Cannot manually update status to Maintenance. Please create a Maintenance Schedule instead.',
  EQUIPMENT_LOCKED_BY_MAINTENANCE:
    'Cannot change status. This equipment is currently under maintenance and locked by a schedule.',
  HOST_INSTRUMENT_UNDER_MAINTENANCE:
    'Cannot change status. The instrument hosting this equipment is currently under maintenance.'
}

export const INSTRUMENT_MESSAGES = {
  // Validation
  VALIDATION_ERROR: 'Data validation error',
  NAME_IS_REQUIRED: 'Instrument name is required',
  NAME_MUST_BE_A_STRING: 'Instrument name must be a string',
  NAME_LENGTH_MUST_BE_FROM_3_TO_100: 'Instrument name must be between 3 and 100 characters',

  CODE_IS_REQUIRED: 'Instrument code is required',
  CODE_MUST_BE_A_STRING: 'Instrument code must be a string',
  CODE_ALREADY_EXISTS: 'Instrument code already exists',
  CODE_LENGTH_MUST_BE_FROM_1_TO_50: 'Instrument code must be between 1 and 50 characters',
  CODE_INVALID_FORMAT: 'Instrument code must be match with regex "INS-XXXX"',

  ENGINEER_ID_IS_REQUIRED: 'Engineer ID is required',
  ENGINEER_ID_MUST_BE_A_STRING: 'Engineer ID must be a string',
  ENGINEER_ID_IS_INVALID: 'Invalid engineer ID',

  ASSIGNMENT_ROLE_IS_REQUIRED: 'Assignment role is required',
  ASSIGNMENT_ROLE_MUST_BE_A_STRING: 'Assignment role must be a string',
  ASSIGNER_ID_IS_REQUIRED: 'Assigner ID is required',
  ASSIGNER_ID_IS_INVALID: 'Invalid assigner ID',

  TYPE_IS_REQUIRED: 'Instrument type is required',
  TYPE_MUST_BE_A_STRING: 'Instrument type must be a string',

  MANUFACTURER_IS_REQUIRED: 'Manufacturer is required',
  MANUFACTURER_MUST_BE_A_STRING: 'Manufacturer must be a string',
  MANUFACTURER_LENGTH_MUST_BE_FROM_2_TO_50: 'Manufacturer must be between 2 and 50 characters',

  EQUIPMENT_IDS_MUST_BE_ARRAY: 'Equiment Ids must be array',
  EQUIPMENT_IDS_MUST_BE_UNIQUE: 'Equipment Id must be contain equipmentID unique',
  EQUIPMENT_ID_ELEMENT_IS_INVALID: 'Invalid Equipment ID (Must be MongoId)',

  ENGINEER_IDS_MUST_BE_ARRAY: 'Engineer Ids must be array',
  ENGINEER_IDS_MUST_BE_UNIQUE: 'Engineer Ids must be contain engineerID unique',
  ENGINEER_IDS_ELEMENT_IS_INVALID: 'One or more Engineer IDs do not exist, or the user is not an Engineer',
  ENGINEER_IDS_ELEMENT_IS_INVALID_MONGOID: 'Invalid Engineer ID (Must be MongoId)',

  MODEL_IS_REQUIRED: 'Model is required',
  MODEL_MUST_BE_A_STRING: 'Model must be a string',
  MODEL_LENGTH_MUST_BE_FROM_1_TO_50: 'Model must be between 1  and 50 characters',

  INSTALLATION_DATE_MUST_BE_ISO8601: 'Installation date must be in ISO8601 format',
  INSTALLATION_DATE_CANNOT_BE_IN_FUTURE: 'Installation date is note a date of future',

  STATUS_MUST_BE_A_STRING: 'Status must be a string',
  STATUS_IS_INVALID: 'Status is invalid',

  LOCATION_INVALID: 'Location Type of instrument is invalid',
  INSTRUMENT_ID_IS_INVALID: 'Invalid instrument ID',

  IS_ACTIVE_MUST_BE_BOOLEAN: 'Active status must be boolean',
  DESCRIPTION_MAX_LENGTH_500: 'Description max length 500',
  INVALID_EQUIPMENT_ID: 'Invalid equipment ID',

  INSTRUMENT_ALREADY_DELETED: 'This instrument has already been deleted',

  // Success messages
  CREATE_INSTRUMENT_SUCCESS: 'Instrument created successfully',
  UPDATE_INSTRUMENT_SUCCESS: 'Instrument updated successfully',
  DELETE_INSTRUMENT_SUCCESS: 'Instrument deleted successfully',
  GET_INSTRUMENT_SUCCESS: 'Instrument retrieved successfully',
  GET_LIST_INSTRUMENT_SUCCESS: 'Instrument list retrieved successfully',
  ASSIGN_INSTRUMENT_TO_ENGINEER_SUCCESS: 'Instrument assigned to engineer successfully',
  ENGINEER_ASSIGNED_SUCCESSFULLY: 'Engineer assigned to instrument successfully',
  GET_INSTRUMENT_ENGINEER_SUCCESS: 'Instrument By Enginner successfully',
  GET_DELETED_INSTRUMENTS_SUCCESS: 'Get deleted instruments successfully',
  NO_DELETED_INSTRUMENTS: 'No deleted instruments found',

  // Error messages
  INVALID_ID: 'Invalid instrument ID',
  INSTRUMENT_NOT_FOUND: 'Instrument not found Or Instrument has been deleted',
  NO_INSTRUMENT_AVAILABLE: 'No instruments available',
  ACCESS_DENIED: 'Access denied',
  NO_DATA: 'No data',
  INSTRUMENT_TYPE_NOT_FOUND: 'Instrument type not found',
  INVALID_INSTRUMENT_ID: 'Invalid instrument ID',
  ENGINEER_NOT_FOUND: 'Engineer not found',
  INSTRUMENT_ALREADY_ASSIGNED: 'Engineer already assigned to this instrument',
  ENGINEER_ALREADY_ASSIGNED: 'Engineer already assigned to this instrument',

  NOT_ENGINEER_ASSIGN_INSTRUMENT: 'Not engineer assign this instrument',
  A_SUPERVISOR_IN_INSTRUMENT:
    'This Instrument has a Supervisor. Please remove the old supervisor before assigning a new Supervisor!',
  SUPERVISOR_ID__IS_INVALID_MONGOID: 'Invalid Supervisor ID (Must be MongoId)',
  REQUIRED_SUPERVISOR_IN_INSTRUMENT: 'It is mandatory to choose a Supervisor to take main responsibility.',
  REQUIRED_USER_ASSIGN_IN_INSTRUMENT_IS_SUPERVISOR: 'The user assigned as Primary must have the role of Supervisor.',

  NOT_FOUND_USER_IN_TOKEN: 'Not found user_id in token',
  INSTRUMENT_ID_IS_REQUIRED: 'Instrument Id is required',
  ENGINEER_IS_NOT_RESPONSIBLE_ANY_INS: 'This personnel is not currently in charge of any Instrument',

  // DELETE INSTRUMENT MESSAGES
  DELETE_ONLY_ACTIVE_OR_INACTIVE: 'Instrument can only be deleted when its status is active or inactive.',
  INSTRUMENT_HAS_ATTACHED_EQUIPMENT: 'Instrument still has attached equipment. Please remove them first.',
  INSTRUMENT_HAS_ASSIGNED_ENGINEERS: 'Instrument still has assigned engineers. Please transfer them first.',
  INSTRUMENT_DELETED_SUCCESSFULLY: 'Instrument deleted and supervisor freed successfully.',

  // RESTORE INSTRUMENT MESSAGES
  CANNOT_RESTORE_ACTIVE_INSTRUMENT: 'This instrument is still active and cannot be restored!',
  SUPERVISOR_NOT_FOUND: 'Supervisor information not found.',
  ASSIGNED_PERSON_MUST_BE_SUPERVISOR: 'Assigned personnel must have the Supervisor role.',
  SUPERVISOR_ALREADY_ASSIGNED:
    'This supervisor is already assigned to another instrument. Please select an available supervisor!',
  INSTRUMENT_RESTORED_SUCCESSFULLY: 'Instrument restored and new supervisor assigned successfully!',
  NOT_UPDATE_INSTRUMENT_WITH_STATUS_MAINTENANCE: 'Instrument with status maintenance must not be updated information',
  NOT_UPDATE_INSTRUMENT_WITH_STATUS_INACTIVE: 'Instrument with status inactive must not be updated information',
  NO_SELECT_EQUIPMENT_IN_ORTHER_MAINTENANCE:
    'Some of the equipment you selected is on other pending or ongoing maintenance orders!'
} as const

export const INSTRUMENT_ASSIGNMENT_MESSAGES = {
  INSTRUMENT_ID_DOES_NOT_EXIST: 'Instrument ID does not exist',
  ENGINEER_ID_DOES_NOT_EXIST: 'Engineer ID does not exist',
  ENGINEER_ALREADY_ASSIGNED_TO_INSTRUMENT: 'Engineer already assigned to this instrument'
} as const

export const MAINTENANCE_MESSAGES = {
  SCHEDULED_SUCCESS: 'Maintenance schedule created successfully',
  INSTRUMENT_NOT_FOUND: 'Instrument not found in the system',
  ENGINEER_NOT_FOUND: 'Assigned engineer not found',
  INVALID_INSTRUMENT_ID: 'Invalid instrument ID',
  INVALID_ENGINEER_ID: 'Invalid engineer ID',
  MAINTENANCE_TYPE_REQUIRED: 'Maintenance type is required',
  MAINTENANCE_TYPE_INVALID: 'Invalid maintenance type',
  PRIORITY_INVALID: 'Invalid priority level',
  SCHEDULED_DATE_REQUIRED: 'Scheduled date is required',
  SCHEDULED_DATE_INVALID: 'Invalid date format (must be ISO8601)',
  SCHEDULED_DATE_IN_PAST: 'Scheduled maintenance date cannot be in the past',
  NOTES_MUST_BE_STRING: 'Notes must be a string',

  INVALID_MAINTENANCE_ID: 'Invalid maintenance schedule ID',
  MAINTENANCE_NOT_FOUND: 'Maintenance schedule not found',
  STATUS_UPDATED_SUCCESS: 'Maintenance status updated successfully',
  INVALID_STATUS_TRANSITION: 'Invalid status transition',

  NO_MAINTENANCE_RECORDS_FOUND: 'No maintenance records found for this instrument',
  GET_MAINTENANCE_HISTORY_SUCCESS: 'Maintenance history retrieved successfully',

  ACTION_IS_REQUIRED: 'Action is required',
  ACTION_MUST_BE_COMPLETE_OR_CANCLE: 'Action must be either "complete" or "cancel"',
  COMPLEDATE_DATE_IS_ISO8601_FORMAT: 'Completion date must be in ISO8601 format',
  ONLY_ENGINEER_CREATE_MAINTAINANCE:
    'Only Engineers of this Instrument can create maintenance orders or Instrument not have engineer to be assigned',
  MUST_STATUS_SCHEDULE_OF_MAINTENANCE: 'Application must be in SCHEDULED status to be approved',
  PERMISSION_OF_MAINTENANCE: 'You do not have permission to act on this maintenance application',
  MUST_STATUS_IN_PROGRESS_TO_UPDATE: 'Application must be in process (IN_PROGRESS) to be updated',
  GET_MANTAINENACE_HISTORTY_SUCCESSFULL: 'Get maintenance history successfully',
  ONLY_SUPERVISOR_OF_INTRUMENT_APPROVED:
    'You do not have the right to approve this application because you are not the Supervisor in charge of this Instrument',

  // Form Execution
  GET_EXECUTION_FORM_SUCCESS: 'Get execution form successfully',
  EXECUTION_FORM_NOT_FOUND: 'Execution form not found',
  EQUIPMENT_PARAMETERS_REQUIRED: 'Equipment parameters are required',

  // Submit Report
  SUBMIT_REPORT_SUCCESS: 'Report submitted successfully',
  REPAIR_ACTIONS_REQUIRED: 'Repair actions are required',
  REPAIR_ACTIONS_MUST_BE_ARRAY: 'Repair actions must be an array of strings',
  NEW_PARAMETERS_REQUIRED: 'New parameters are required for all equipment',

  // Approve Schedule
  SCHEDULE_APPROVED_SUCCESS: 'Schedule approved successfully',
  SCHEDULE_REJECTED_SUCCESS: 'Schedule rejected successfully',
  REJECTION_REASON_REQUIRED: 'Rejection reason is required',
  ONLY_SUPERVISOR_CAN_APPROVE: 'Only Supervisor or Admin can approve maintenance',

  // Approve Report
  REPORT_APPROVED_SUCCESS: 'Report approved successfully',
  REPORT_REJECTED_SUCCESS: 'Report rejected successfully',
  REPORT_NOT_FOUND: 'Report not found',

  // My Tasks & Pending
  GET_MY_TASKS_SUCCESS: 'Get my tasks successfully',
  GET_PENDING_APPROVALS_SUCCESS: 'Get pending approvals successfully',
  NO_TASKS_FOUND: 'No tasks found',
  NO_PENDING_APPROVALS: 'No pending approvals',

  // Notifications
  GET_NOTIFICATIONS_SUCCESS: 'Get notifications successfully',
  NO_NOTIFICATIONS: 'No notifications',

  RULE_OF_INSTRUMENT_TO_MAINTENANCE: 'The Instrument must be in operation or undergoing maintenance',
  RULE_CREATE_MAINTANCE_SCHEDULE: 'You must complete an existing maintenance order before creating a new one',
  NO_EQUIPMENT_ASSIGN_INSTRUMENT: 'This Instrument does not have any equipment yet',
  NECESSARY_MAINTENANCE_ALL_EQUIPMENT_WITH_EQUIPMENT_CONTROL_WARNING:
    'It is mandatory to include all warning devices in the maintenance form!',
  APLLICATION_MUS_IN_PROGRESS: 'Application must be in IN_PROGRESS status',
  EQUIPMENT_MUST_CONTAIN_IN_APPLICATION_MAINTENANCE: 'The Equipment submitted does not match the maintenance order',
  INSTRUMENT_NOT_STATUS_MAINTENANCE_OR_INACTIVE:
    'Instrument must be maintenance or inactive status or Instrument has been deleted',
  NOT_PERMISSION_OF_MAINTENANCE: 'You do not have permission',
  NOT_SAFE_TO_CHANGE_STATUS_OF_INSTRUMENT: 'Not safe yet! The Instrument still has an unfinished maintenance order.',

  GET_FORM_SUBMIT_SUCESSFULL: 'The form has been filled in successfully',
  SEND_SUBMIT_FORM_SUCESSFULL: 'Acceptance report sent',
  RESTART_INSTRUMENT_SUCESSFULL: 'Initialize the Instrument successfully',
  GET_LIST_SUCESSFULL: 'Get the list successfully',
  GET_LIST_APPLICATION_WATTING_SUCESSFULL: 'Get approved waiting list successfully',
  MAINTENANCE_ID_MUST_NOT_EMPTY: 'Maintenance Id must not empty',
  MAINTENANCE_LIST_EQU_MUST_CONTAIN_INSTRUMENT:
    'The maintenance list contains equipment that does not belong to this instrument.',
  MAINTENANCE_EQU_INACTIVE_CHOOSE_WITH_STATUS_MATAINANCE:
    'The instrument is in a maintenance session, you are only allowed to select devices that are disconnected (InActive)',
  MAINTENANCE_TYPE_URGENT_REQUIRED: 'Maintenance Type must be urgent',
  MAINTENANCE_TYPE_PERIODIC_REQUIRED: 'Maintenance Type must be periodic',
  CANNOT_RESTART_EQUIPMENT_HAS_WARNING: 'Cannot restart instrument. Some equipment still has warning status.'
} as const

export const INVENTORY_MESSAGES = {
  GET_INVENTORY_REPORT_SUCCESS: 'Inventory report retrieved successfully',
  NO_INVENTORY_AVAILABLE: 'No inventory available',
  WAREHOUSE_ID_IS_REQUIRED: 'Warehouse ID is required',
  WAREHOUSE_ID_MUST_BE_VALID: 'Warehouse ID must be a valid MongoDB ObjectId',
  WAREHOUSE_NOT_FOUND: 'Warehouse not found',
  ITEM_TYPE_MUST_BE_A_STRING: 'Item type must be a string',
  ITEM_TYPE_MUST_BE_VALID: 'Invalid item type',
  MIN_QUANTITY_MUST_BE_A_NUMBER: 'Minimum quantity must be a number',
  MAX_QUANTITY_MUST_BE_A_NUMBER: 'Maximum quantity must be a number',
  EXPIRY_DATE_FROM_MUST_BE_VALID: 'Expiry date from must be a valid date (ISO8601)',
  EXPIRY_DATE_TO_MUST_BE_VALID: 'Expiry date to must be a valid date (ISO8601)',
  VALIDATION_ERROR: 'Data validation error',
  CREATE_INVENTORY_SUCCESS: 'Inventory created successfully',
  TYPE_IS_REQUIRED: 'Type is required',
  INVENTORY_NOT_FOUND: 'Inventory not found',
  UPDATE_INVENTORY_SUCCESS: 'Inventory updated successfully',
  DELETE_INVENTORY_SUCCESS: 'Inventory deleted successfully',
  INVENTORY_ID_IS_REQUIRED: 'Inventory ID is required',
  INVENTORY_ID_MUST_BE_VALID: 'Inventory ID must be a valid MongoDB ObjectId',
  QUANTITY_RANGE_MUST_BE_A_NUMBER: 'Quantity range must be a number',
  NAME_IS_REQUIRED: 'Inventory name is required',
  NAME_MUST_BE_A_STRING: 'Inventory name must be a string',
  QUANTITY_RANGE_IS_REQUIRED: 'Quantity range is required',
  GET_ALL_INVENTORY_SUCCESS: 'All inventory retrieved successfully',
  GET_LIST_INVENTORY_SUCCESS: 'Inventory list retrieved successfully'
} as const

export const EQUIPMENT_CONTROL_MESSAGES = {
  GET_EQUIPMENT_CONTROL_SUCCESS: 'Get equipment control information successfully',
  GET_ALL_EQUIPMENT_CONTROLS_SUCCESS: 'Get all equipment controls successfully',
  GET_CRITICAL_EQUIPMENT_CONTROLS_SUCCESS: 'Get critical equipment controls successfully',
  EQUIPMENT_CONTROL_NOT_FOUND: 'Equipment control information not found',
  EQUIPMENT_ID_OR_INSTRUMENT_ID_REQUIRED: 'Equipment ID or Instrument ID is required',
  EQUIPMENT_ID_MUST_BE_VALID: 'Equipment ID must be a valid MongoDB ObjectId',
  INSTRUMENT_ID_MUST_BE_VALID: 'Instrument ID must be a valid MongoDB ObjectId',
  INSTRUMENT_NOT_LINKED_TO_EQUIPMENT: 'Instrument not found or not linked to any equipment',
  NO_LIVE_DATA_AVAILABLE: 'No live data available. Last updated',
  STATUS_MUST_BE_VALID: 'Status must be one of: active, inactive, error, warning',
  VALIDATION_ERROR: 'Data validation error'
} as const

export const HOTSPOT_MESSAGES = {
  HOTSPOT_ALREADY_EXISTS: 'Hotspot with the same device key already exists',
  CREATE_HOTSPOT_SUCCESS: 'Hotspot created successfully',
  UPDATE_HOTSPOT_SUCCESS: 'Hotspot updated successfully',
  DELETE_HOTSPOT_SUCCESS: 'Hotspot deleted successfully',
  GET_HOTSPOTS_BY_INSTRUMENT_SUCCESS: 'Hotspots by instrument retrieved successfully',
  NO_HOTSPOT_FOUND_FOR_INSTRUMENT: 'No hotspot found for the specified instrument',
  INVALID_INSTRUMENT_ID: 'Invalid instrument ID',
  INVALID_EQUIPMENT_ID: 'Invalid equipment ID',
  INVALID_HOTSPOT_ID: 'Invalid hotspot ID',
  HOTSPOT_NOT_FOUND: 'Hotspot not found'
} as const
