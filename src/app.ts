import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'

import usersRouter from './routes/users.routes'
import roleRouter from './routes/roles.routes'
import equipmentRouter from './routes/equipment.routes'
import instrumentRouter from './routes/instrument.routes'
import warehousesRouter from './routes/warehouses.route'
import permissionRouter from './routes/permissions.routes'
import inventoryRouter from './routes/inventory.routes'
import equipmentControlRouter from './routes/equipment-control.routes'
import hotspotRouter from './routes/hotspot.routes'
import { defaultErrorHandler } from './middlewares/error.middlewares'
import swaggerUi from 'swagger-ui-express'
import fs from 'fs'
import yaml from 'js-yaml'
import path from 'path'
import masterDataRouter from './routes/master-data.route'
import maintenanceRouter from './routes/maintenance.routes'

const app = express()
app.set('trust proxy', 1)

const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:3001',
  'http://127.0.0.1:3000',
  'https://hoppscotch.io',
  process.env.FRONTEND_URL
].filter(Boolean)

const corsOptions = {
  origin: function (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true)
    } else {
      console.warn(`CORS blocked: ${origin}`)

      callback(null, false)
    }
  },
  credentials: true,
  optionsSuccessStatus: 200,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin'],
  preflightContinue: false,
  maxAge: 3600
}

app.use(cors(corsOptions))

if (process.env.NODE_ENV !== 'production') {
  try {
    const swaggerPath = path.resolve(process.cwd(), 'swagger.yaml')

    if (!fs.existsSync(swaggerPath)) {
      console.error(` Không tìm thấy file Swagger tại: ${swaggerPath}`)
    } else {
      const swaggerDocument = yaml.load(fs.readFileSync(swaggerPath, 'utf8'))
      app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument as any))
      console.log(' Swagger loaded successfully')
    }
  } catch (error) {
    console.error(' Swagger init error:', error)
  }
}

// Middleware
app.use(express.json())
app.use(cookieParser())

// Routes
app.use('/users', usersRouter)
app.use('/roles', roleRouter)
app.use('/permissions', permissionRouter)
app.use('/instruments', instrumentRouter)
app.use('/equipments', equipmentRouter)
app.use('/equipment-controls', equipmentControlRouter)
app.use('/hotspots', hotspotRouter)
app.use('/warehouses', warehousesRouter)
app.use('/inventory', inventoryRouter)
app.use('/master-data', masterDataRouter)
app.use('/maintenances', maintenanceRouter)

// Error handler
app.use(defaultErrorHandler)

export default app
