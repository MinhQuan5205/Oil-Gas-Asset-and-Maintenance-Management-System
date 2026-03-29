import { model, Schema, Types } from 'mongoose'
import { NotificationType } from '../../constants/enum'

export interface INotification {
  recipient_id: Types.ObjectId //chỉ người nhận =
  maintenance_id: Types.ObjectId //đơn bảo trì
  type: NotificationType
  title: string
  message: string
  is_read: boolean
  read_at?: Date
  data?: Record<string, any>
  is_deleted: boolean
  createdAt?: Date
  updatedAt?: Date
}

const NotificationSchema = new Schema<INotification>(
  {
    recipient_id: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    maintenance_id: { type: Schema.Types.ObjectId, ref: 'MaintenanceSchedule', required: true },

    type: {
      type: String,
      enum: Object.values(NotificationType),
      required: true
    },

    title: { type: String, required: true },
    message: { type: String, required: true },
    is_read: { type: Boolean, default: false },
    read_at: { type: Date, default: null },
    data: { type: Schema.Types.Mixed, default: {} },
    is_deleted: { type: Boolean, default: false }
  },
  {
    timestamps: true
  }
)

// Index để tối ưu query
NotificationSchema.index({ recipient_id: 1, is_deleted: 1, is_read: 1 })

export const NotificationModel = model('Notification', NotificationSchema)
