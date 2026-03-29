import { Schema, model, ObjectId } from 'mongoose'
import { AssignmentRoleType } from '../../constants/enum'
import { Types } from 'mongoose'

export interface IInstrumentAssignment {
  instrument_id: Types.ObjectId
  engineer_id: Types.ObjectId
  assignment_role: AssignmentRoleType
  assigned_by: Types.ObjectId
  created_at: Date
}

const InstrumentAssignmentSchema = new Schema<IInstrumentAssignment>({
  instrument_id: { type: Schema.Types.ObjectId, ref: 'Instruments', required: true },
  engineer_id: { type: Schema.Types.ObjectId, ref: 'Users', required: true },
  assignment_role: { type: String, enum: AssignmentRoleType, default: AssignmentRoleType.Support },
  assigned_by: { type: Schema.Types.ObjectId, ref: 'Users', required: true },
  created_at: { type: Date, default: Date.now }
})

export const InstrumentAssignmentModel = model('InstrumentAssignments', InstrumentAssignmentSchema)
