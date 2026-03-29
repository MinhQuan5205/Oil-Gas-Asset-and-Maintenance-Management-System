import { config } from 'dotenv'
import app from './app'
import databaseService from './services/database.services'

config()

const PORT = process.env.PORT || 4000
const NODE_ENV = process.env.NODE_ENV || 'development'

async function startServer() {
  try {
    console.log(`🔧 Starting server in ${NODE_ENV} mode...`)

    // Connect to MongoDB
    await databaseService.connect()
    console.log('✅ Database connected')

    // Run indexes
    await databaseService.runIndexing()

    // Start Express server
    const server = app.listen(PORT, () => {
      console.log(`
  Server is running on port ${PORT}    
  Local:  http://localhost:${PORT}     
  Docs:  http://localhost:${PORT}/api-docs
  Mode:   ${NODE_ENV}                     
      `)
    })

    // Graceful shutdown
    process.on('SIGTERM', () => {
      console.log('📛 SIGTERM received, shutting down gracefully...')
      server.close(async () => {
        await databaseService.disconnect()
        process.exit(0)
      })
    })

    process.on('SIGINT', () => {
      console.log('📛 SIGINT received, shutting down gracefully...')
      server.close(async () => {
        await databaseService.disconnect()
        process.exit(0)
      })
    })
  } catch (error) {
    console.error('❌ Failed to start server:', error)
    process.exit(1)
  }
}

startServer()
