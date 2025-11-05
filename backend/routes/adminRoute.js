// routes/adminRoute.js

import express from 'express'
import { addDoctor, allDoctors, loginAdmin, allAppointments, adminCancelAppointment, adminStats, adminCompleteAppointment } from '../controllers/adminController.js'
import upload from '../middlewares/multer.js'
import authAdmin from '../middlewares/authAdmin.js'
import { changeAvailablity } from '../controllers/doctorController.js'


const adminRouter = express.Router()

adminRouter.post('/add-doctor', authAdmin, upload.single('image'), addDoctor)
adminRouter.post('/login', loginAdmin)
adminRouter.post('/all-doctors', authAdmin, allDoctors)
adminRouter.post('/change-availability', authAdmin, changeAvailablity)
adminRouter.get('/appointments', authAdmin, allAppointments)
adminRouter.post('/cancel-appointment', authAdmin, adminCancelAppointment)
adminRouter.get('/stats', authAdmin, adminStats)
// mark appointment completed
adminRouter.post('/complete-appointment', authAdmin, adminCompleteAppointment)

export default adminRouter