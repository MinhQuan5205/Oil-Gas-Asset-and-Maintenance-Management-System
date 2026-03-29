import { model, Schema, Types } from 'mongoose'
import { InstrumentLocationType, InstrumentStatus } from '../../constants/enum'
export interface IInstrument {
  name: string
  code: string
  type: Types.ObjectId
  location?: string
  manufacturer: string
  equipment_ids: Types.ObjectId[]
  engineerResponsible_ids: Types.ObjectId[]
  primarySupervisor_id: Types.ObjectId
  model: string
  installation_date?: Date
  status: InstrumentStatus
  description?: string
  is_active: boolean
  is_deleted: boolean
  deletedAt?: Date | null
  last_maintenance_date?: Date | null
}

const instrumentSchema = new Schema<IInstrument>(
  {
    name: { type: String, required: true },
    code: { type: String, required: true, unique: true },
    type: {
      type: Schema.Types.ObjectId,
      ref: 'InstrumentType',
      required: true
    },
    location: { type: String, enum: Object.values(InstrumentLocationType) },
    manufacturer: { type: String, required: true },
    equipment_ids: [{ type: Schema.Types.ObjectId, ref: 'Equipment' }],
    engineerResponsible_ids: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    primarySupervisor_id: { type: Schema.Types.ObjectId, ref: 'User' },
    model: { type: String, required: true },
    installation_date: { type: Date },
    status: { type: String, enum: Object.values(InstrumentStatus), default: InstrumentStatus.Active },
    description: { type: String },
    is_active: { type: Boolean, default: true },
    is_deleted: { type: Boolean, default: false },
    deletedAt: { type: Date, default: null },
    last_maintenance_date: { type: Date, default: null }
  },
  {
    timestamps: true
  }
)

export const InstrumentModel = model<IInstrument>('Instrument', instrumentSchema)
//đối với việc null hay undefined thì
// null chính là một cái tủ rỗng vẫn còn cái trường dữ liệu đó
// undefined chính là dập luôn cái trường dữ liệu đó luôn
