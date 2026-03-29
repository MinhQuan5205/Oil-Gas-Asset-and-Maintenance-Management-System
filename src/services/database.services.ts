import mongoose, { Connection } from 'mongoose'
import { UserModel } from '../models/schemas/User.schema'

/**
 * 🎯 Global Cache cho Mongoose Connection (Vercel Serverless)
 * - Vercel giữ lại function instance giữa requests
 * - Global state của Node.js không bị reset
 * - Reuse connection thay vì reconnect mỗi request
 * - Điều này tránh lỗi 422 (Many Requests)
 */
declare global {
  var mongooseCache: {
    conn: Connection | null
    promise: Promise<Connection> | null
  }
}

let cached = global.mongooseCache

if (!cached) {
  cached = global.mongooseCache = {
    conn: null,
    promise: null
  }
}

class DatabaseService {
  /**
   * ✅ Connect hoặc reuse existing connection
   * - Cold start: Tạo connection mới
   * - Warm start: Reuse connection cũ
   */
  async connect(): Promise<Connection> {
    // 🚀 Nếu có connection hợp lệ, dùng ngay
    if (cached.conn) {
      console.log('♻️ [MongoDB] Reusing existing connection (warm start)')
      return cached.conn
    }

    // ✋ Nếu đang connecting, chờ promise cũ
    if (cached.promise) {
      console.log('⏳ [MongoDB] Waiting for pending connection...')
      cached.conn = await cached.promise
      return cached.conn
    }

    // 🔌 Validate MONGODB_URI
    if (!process.env.MONGODB_URI) {
      throw new Error('❌ MONGODB_URI is not defined. Please set it in Vercel Environment Variables')
    }

    console.log(`🔌 [MongoDB] Initiating new connection to: ${process.env.MONGODB_URI.substring(0, 30)}...`)

    // 🆕 Tạo connection promise
    cached.promise = mongoose
      .connect(process.env.MONGODB_URI, {
        autoIndex: true,
        maxPoolSize: 10,
        minPoolSize: 2,
        // ⚠️ IMPORTANT: socketTimeoutMS < Vercel maxDuration (30s)
        socketTimeoutMS: 25000,
        serverSelectionTimeoutMS: 5000,
        // Prevent multiple reconnect attempts in serverless
        retryWrites: true,
        w: 'majority'
      })
      .then((mongooseInstance) => {
        console.log('✅ [MongoDB] Successfully connected')
        return mongooseInstance.connection
      })
      .catch((err) => {
        console.error('❌ [MongoDB] Connection failed:', err.message)
        // Reset promise để retry lần tiếp theo
        cached.promise = null
        throw err
      })

    // ⏳ Chờ connection tạo xong
    cached.conn = await cached.promise
    return cached.conn
  }

  /**
   * 🏗️ Tạo indexes khi cần
   */
  async runIndexing(): Promise<void> {
    try {
      console.log('🔨 [MongoDB] Creating indexes...')
      await Promise.all([UserModel.createIndexes()])
      console.log('✅ [MongoDB] Indexes ensured')
    } catch (error) {
      console.error('❌ [MongoDB] Indexing error:', error)
      throw error
    }
  }

  /**
   * 📊 Lấy trạng thái connection
   * - 0: disconnected
   * - 1: connected
   * - 2: connecting
   * - 3: disconnecting
   */
  get connectionState(): number {
    return mongoose.connection.readyState
  }

  /**
   * 🔄 Disconnect (chỉ dùng khi cần)
   */
  async disconnect(): Promise<void> {
    if (cached.conn) {
      await mongoose.disconnect()
      cached.conn = null
      cached.promise = null
      console.log('👋 [MongoDB] Disconnected')
    }
  }

  // ✅ Model getters
  get users() {
    return UserModel
  }
}

const databaseService = new DatabaseService()
export default databaseService
