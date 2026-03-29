import { model, Schema, Types } from 'mongoose'

export interface IInventory {
  name: string
  quantity_range: number
  is_active?: boolean
}

const inventorySchema = new Schema<IInventory>(
  {
    name: { type: String, required: true },
    quantity_range: { type: Number, required: true },
    is_active: { type: Boolean, default: true }
  },
  {
    timestamps: true
  }
)

export const InventoryModel = model<IInventory>('Inventory', inventorySchema)
