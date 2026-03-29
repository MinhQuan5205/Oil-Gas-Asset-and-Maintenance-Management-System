import { Router } from 'express'
import * as equipmentControlController from '../controllers/equipment-control.controller'
import {
  controlEquipmentByEquipmentIdValidator,
  updateEquipmentControlSensorsValidator,
  updateEquipmentControlThresholdsValidator
} from '../middlewares/equipment-control.middleware'
import { wrapRequestHandler } from '../utils/handlers'
import { accessTokenValidator } from '../middlewares/users.middlewares'
import { requireAdminOrSupervisor, requireAdmin, requireRoles } from '../middlewares/rbac.middleware'
import { Role } from '../constants/enum'
const router = Router()

router.post(
  '/',
  accessTokenValidator,
  requireAdminOrSupervisor,
  wrapRequestHandler(equipmentControlController.createEquipmentControlController)
)

/**
 * @route   GET /api/equipment-controls
 * @desc    Get all equipment controls (with optional status filter)
 * @access  Admin, Supervisor, Engineer
 * @query   status - Filter by status (active, inactive, error, warning)
 */
router.get(
  '/',
  accessTokenValidator,
  requireRoles([Role.Admin, Role.Supervisor, Role.Engineer]),
  wrapRequestHandler(equipmentControlController.viewAllEquipmentControlsController)
)

/**
 * @route   GET /api/equipment-controls/critical
 * @desc    Get equipment controls with critical status (error or warning)
 * @access  Admin, Supervisor, Engineer
 */
router.get(
  '/critical',
  accessTokenValidator,
  requireAdminOrSupervisor,
  wrapRequestHandler(equipmentControlController.viewCriticalEquipmentControlsController)
)

router.get(
  '/instrument/null',
  accessTokenValidator,
  requireAdminOrSupervisor,
  wrapRequestHandler(equipmentControlController.viewEquipmentsByInstrument_NULLController)
)

/**
 * @route   GET /api/equipment-controls/key/:key
 * @desc    View equipment control information by key (e.g., 'bop', 'crane')
 * @access  Admin, Supervisor, Engineer, Field Operator
 * @param   key - Equipment key identifier
 */
router.get(
  '/key/:key',
  accessTokenValidator,
  requireRoles([Role.Admin, Role.Supervisor, Role.Engineer]),
  wrapRequestHandler(equipmentControlController.viewEquipmentControlByKeyController)
)

/**
 * @route   GET /api/equipment-controls/equipment/:equipmentId
 * @desc    View equipment control information by equipment ID
 * @access  Admin, Supervisor, Engineer, Field Operator
 * @param   equipmentId - Equipment ObjectId
 */
router.get(
  '/equipment/:equipmentId',
  accessTokenValidator,
  requireRoles([Role.Admin, Role.Supervisor, Role.Engineer]),
  wrapRequestHandler(equipmentControlController.viewEquipmentControlController)
)

/**
 * @route   GET /api/equipment-controls/instrument/:instrumentId
 * @desc    View equipment control information by instrument ID
 * @access  Admin, Supervisor, Engineer, Field Operator
 * @param   instrumentId - Instrument ObjectId
 */
router.get(
  '/instrument/:instrumentId',
  accessTokenValidator,
  requireRoles([Role.Admin, Role.Supervisor, Role.Engineer]),
  wrapRequestHandler(equipmentControlController.viewEquipmentControlController)
)

/**
 * @route   GET /api/equipment-controls/instrument/:instrumentId/equipments
 * @desc    View equipments with populated equipment control data by instrument ID
 * @access  Admin, Supervisor, Engineer, Field Operator
 * @param   instrumentId - Instrument ObjectId
 */
router.get(
  '/instrument/equipments/:instrumentId',
  accessTokenValidator,
  requireRoles([Role.Admin, Role.Supervisor, Role.Engineer]),
  wrapRequestHandler(equipmentControlController.viewEquipmentsWithControlByInstrumentController)
)

/**
 * @route   PATCH /api/equipment-controls/equipment/:equipmentId/thresholds
 * @desc    Update thresholds for an equipment control profile
 * @access  Admin, Supervisor, Engineer
 */
router.patch(
  '/equipment/thresholds/:equipmentId',
  accessTokenValidator,
  requireAdmin,
  updateEquipmentControlThresholdsValidator,
  wrapRequestHandler(equipmentControlController.updateEquipmentControlThresholdsController)
)

/**
 * @route   PATCH /api/equipment-controls/equipment/:equipmentId/sensors
 * @desc    Update sensors and auto-evaluate equipment status
 * @access  Admin, Supervisor, Engineer, Field Operator
 */
router.patch(
  '/equipment/sensors/:equipmentId',
  accessTokenValidator,
  requireAdmin,
  updateEquipmentControlSensorsValidator,
  wrapRequestHandler(equipmentControlController.updateEquipmentControlSensorsController)
)

/**
 * @route   PATCH /api/equipment-controls/force-warning
 * @desc    Force sensor values to exceed warning threshold and set status to warning
 * @access  Admin, Supervisor, Engineer
 * @param   id - Equipment ObjectId
 */
router.patch(
  '/force-warning/:id',
  controlEquipmentByEquipmentIdValidator,
  wrapRequestHandler(equipmentControlController.forceEquipmentControlWarningController)
)

/**
 * @route   PATCH /api/equipment-controls/force-normal
 * @desc    Force sensor values into safe threshold range
 * @access  Admin, Supervisor, Engineer
 * @param   id - Equipment ObjectId
 */
router.patch(
  '/force-normal/:id',
  controlEquipmentByEquipmentIdValidator,
  wrapRequestHandler(equipmentControlController.forceEquipmentControlNormalController)
)

/**
 * @route   PATCH /api/equipment-controls/equipment/:equipmentId
 * @desc    Update an equipment control by ID
 * @access  Admin, Supervisor
 */
router.patch(
  '/equipment/:equipmentId',
  accessTokenValidator,
  requireAdminOrSupervisor,
  wrapRequestHandler(equipmentControlController.updateEquipmentControlByEquipmentIdController)
)

// /**
//  * @route   DELETE /api/equipment-controls/:id
//  * @desc    Delete an equipment control by ID
//  * @access  Admin
//  */
// router.delete(
//   '/:id',
//   accessTokenValidator,
//   requireAdmin,
//   wrapRequestHandler(equipmentControlController.deleteEquipmentControlController)
// )
export default router
