// src/permissions/permission.service.ts
// import { PermissionModel, IPermission } from '../models/schemas/Permission.schema'

import { IPermission, PermissionModel } from '../models/schemas/Permission.schema'

export interface CreatePermissionDto {
  name: string
  description?: string
}

export interface UpdatePermissionDto {
  name?: string
  description?: string
}

export interface PermissionResponseDto {
  id: string
  name: string
  description?: string
  created_at: Date
  updated_at: Date
}

export class PermissionService {
  /**
   * Create a new permission
   */
  async createPermission(data: CreatePermissionDto): Promise<PermissionResponseDto> {
    const existingPermission = await PermissionModel.findOne({ name: data.name })

    if (existingPermission) {
      throw new Error(`Permission with name '${data.name}' already exists`)
    }

    const permission = new PermissionModel({
      name: data.name.toLowerCase(),
      description: data.description || ''
    })

    await permission.save()
    return this.toResponseDto(permission)
  }

  /**
   * Get all permissions
   */
  async getAllPermissions(filters?: {
    name?: string
    page?: number
    limit?: number
  }): Promise<{ permissions: PermissionResponseDto[]; total: number; page: number; limit: number }> {
    const query: any = {}

    if (filters?.name) {
      query.name = { $regex: filters.name, $options: 'i' }
    }

    const page = filters?.page || 1
    const limit = filters?.limit || 100
    const skip = (page - 1) * limit

    const [permissions, total] = await Promise.all([
      PermissionModel.find(query).sort({ name: 1 }).skip(skip).limit(limit),
      PermissionModel.countDocuments(query)
    ])

    return {
      permissions: permissions.map((p) => this.toResponseDto(p)),
      total,
      page,
      limit
    }
  }

  /**
   * Get permission by name
   */
  async getPermissionByName(name: string): Promise<PermissionResponseDto | null> {
    const permission = await PermissionModel.findOne({ name: name.toLowerCase() })
    if (!permission) return null
    return this.toResponseDto(permission)
  }

  /**
   * Update permission
   */
  async updatePermission(name: string, data: UpdatePermissionDto): Promise<PermissionResponseDto | null> {
    const permission = await PermissionModel.findOne({ name: name.toLowerCase() })

    if (!permission) return null

    if (data.name !== undefined) permission.name = data.name.toLowerCase()
    if (data.description !== undefined) permission.description = data.description

    await permission.save()
    return this.toResponseDto(permission)
  }

  /**
   * Delete permission
   */
  async deletePermission(name: string): Promise<boolean> {
    const result = await PermissionModel.findOneAndDelete({ name: name.toLowerCase() })
    return result !== null
  }

  /**
   * Validate permissions array against database
   */
  async validatePermissions(permissionNames: string[]): Promise<void> {
    if (!Array.isArray(permissionNames) || permissionNames.length === 0) {
      throw new Error('Permissions must be a non-empty array')
    }

    const normalizedNames = permissionNames.map((name) => name.toLowerCase())
    const validPermissions = await PermissionModel.find({
      name: { $in: normalizedNames }
    })

    if (validPermissions.length !== normalizedNames.length) {
      const validNames = validPermissions.map((p) => p.name)
      const invalidPerms = normalizedNames.filter((p) => !validNames.includes(p))
      throw new Error(`Invalid permissions: ${invalidPerms.join(', ')}`)
    }
  }

  /**
   * Get all valid permission names
   */
  async getValidPermissionNames(): Promise<string[]> {
    const permissions = await PermissionModel.find({}, 'name')
    return permissions.map((p) => p.name)
  }

  /**
   * Bulk create permissions (useful for seeding)
   */
  async bulkCreatePermissions(permissions: CreatePermissionDto[]): Promise<PermissionResponseDto[]> {
    const created: PermissionResponseDto[] = []

    for (const permData of permissions) {
      try {
        const existing = await PermissionModel.findOne({ name: permData.name.toLowerCase() })
        if (!existing) {
          const permission = new PermissionModel({
            name: permData.name.toLowerCase(),
            description: permData.description || ''
          })
          await permission.save()
          created.push(this.toResponseDto(permission))
        }
      } catch (error) {
        console.error(`Error creating permission ${permData.name}:`, error)
      }
    }

    return created
  }

  /**
   * Convert model to response DTO
   */
  private toResponseDto(permission: IPermission): PermissionResponseDto {
    return {
      id: permission._id.toString(),
      name: permission.name,
      description: permission.description,
      created_at: permission.created_at,
      updated_at: permission.updated_at
    }
  }
}
