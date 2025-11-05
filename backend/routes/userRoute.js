import express from 'express'
import { registerUser, loginUser, getProfile, updateProfile, bookAppointment, listAppointment, cancelAppointment, paymentRazorpay, verifyRazorpayPayment } from '../controllers/userController.js'
import authUser from '../middlewares/authUser.js'
import upload from '../middlewares/multer.js'

const useRouter = express.Router()

useRouter.post('/register', registerUser)
useRouter.post('/login', loginUser)
useRouter.get('/get-profile', authUser, getProfile);
useRouter.post('/update-profile', upload.single('image'), authUser, updateProfile)
useRouter.post('/book-appointment', authUser, bookAppointment)
useRouter.get('/appointments', authUser, listAppointment)
useRouter.post('/cancel-appointment', authUser, cancelAppointment)
useRouter.post('/payment-razorpay', authUser, paymentRazorpay)
useRouter.post('/payment-verify', authUser, verifyRazorpayPayment)

export default useRouter