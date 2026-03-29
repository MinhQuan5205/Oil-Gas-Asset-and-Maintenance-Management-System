import { config } from 'dotenv'
import type { VercelRequest, VercelResponse } from '@vercel/node'
import app from '../src/app'
import databaseService from '../src/services/database.services'

if (process.env.NODE_ENV !== 'production') {
  config()
}

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  try {
    // 1️⃣ Ensure MongoDB connection (cached on subsequent requests)
    await databaseService.connect()

    console.log(`✅ [${new Date().toISOString()}] Database connected - Ready for request`)
    console.log(`📍 Request: ${req.method} ${req.url}`)

    // 2️⃣ Pass request to Express app
    // Wrap in Promise to ensure response is sent before returning
    return new Promise((resolve) => {
      res.on('finish', () => {
        resolve()
      })
      app(req, res)
    })
  } catch (error) {
    console.error('❌ Handler error:', error)

    // Ensure we're not overwriting already-sent responses
    if (!res.headersSent) {
      res.status(500).json({
        success: false,
        message: 'Internal Server Error',
        error: process.env.NODE_ENV === 'development' ? error : undefined
      })
    }
  }
}
