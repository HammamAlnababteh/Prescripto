import express from 'express'
import cors from "cors"
import 'dotenv/config'
import connectDB from './config/mongodb.js'
import connectCloudinary from './config/cloudinary.js'
import adminRouter from './routes/adminRoute.js'
import doctorRouter from './routes/doctorRoute.js'
import useRouter from './routes/userRoute.js'


// app config
const app = express()
const port = process.env.PORT || 4000
connectDB()
connectCloudinary()

// middlewares
app.use(express.json())
// CORS: allow explicit origins via ALLOWED_ORIGINS (comma-separated), otherwise allow all
if (process.env.ALLOWED_ORIGINS) {
    const allowed = process.env.ALLOWED_ORIGINS.split(',').map(s => s.trim())
    app.use(cors({
        origin: function (origin, callback) {
            // allow non-browser requests like curl/postman with no origin
            if (!origin) return callback(null, true)
            if (allowed.indexOf(origin) !== -1) return callback(null, true)
            return callback(new Error('CORS Not allowed by policy'))
        }
    }))
} else {
    app.use(cors())
}

// simple health endpoint for readiness checks
app.get('/health', (req, res) => res.json({ status: 'ok', uptime: process.uptime() }))

// api endpoints
app.use('/api/admin', adminRouter)
app.use('/api/doctor', doctorRouter)
app.use('/api/user', useRouter)



app.get('/', (req, res) => {
    res.send('API Working ')
})

app.listen(port, () => console.log("Server Started", port))