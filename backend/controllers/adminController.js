import validator from "validator"
import bcrypt from 'bcrypt'
import { v2 as cloudinary } from 'cloudinary'
import doctorModel from "../models/doctorModel.js"
import appointmentModel from "../models/appointmentModel.js"
import userModel from "../models/userModel.js"
import jwt from 'jsonwebtoken'

// API for adding doctor
const addDoctor = async (req, res) => {
    try {
        const { name, email, password, speciality, degree, experience, about, fees, address } = req.body
        const imageFile = req.file

        if (!name || !email || !password || !speciality || !degree || !experience || !about || !fees || !address) {
            return res.json({ success: false, message: "Missing Details" })
        }

        if (!validator.isEmail(email)) {
            return res.json({ success: false, message: "Please enter a valid email" })
        }

        if (password.length < 8) {
            return res.json({ success: false, message: "Please enter a strong password" })
        }

        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(password, salt)

        const imageUpload = await cloudinary.uploader.upload(imageFile.path, { resource_type: "image" })
        const imageUrl = imageUpload.secure_url

        const doctorData = {
            name,
            email,
            image: imageUrl,
            password: hashedPassword,
            speciality,
            degree,
            experience,
            about,
            fees,
            address: JSON.parse(address),
            date: Date.now()
        }

        const newDoctor = new doctorModel(doctorData)
        await newDoctor.save()

        return res.json({ success: true, message: "Doctor Added" })
    } catch (error) {
        console.log(error)
        return res.json({ success: false, message: error.message })
    }
}

// Admin login
const loginAdmin = async (req, res) => {
    try {
        const { email, password } = req.body
        if (email === process.env.ADMIN_EMAIL && password === process.env.ADMIN_PASSWORD) {
            // create a short-lived token with role and email (avoid embedding raw password)
            const payload = { role: 'admin', email: process.env.ADMIN_EMAIL }
            const expiresIn = process.env.ADMIN_TOKEN_EXPIRES_IN || '8h'
            const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn })
            return res.json({ success: true, token, expiresIn })
        } else {
            return res.json({ success: false, message: "Invalid credentials" })
        }
    } catch (error) {
        console.log(error)
        return res.json({ success: false, message: error.message })
    }
}

// Get all doctors
const allDoctors = async (req, res) => {
    try {
        const doctors = await doctorModel.find({}).select('-password')
        return res.json({ success: true, doctors })
    } catch (error) {
        console.log(error)
        return res.json({ success: false, message: error.message })
    }
}

// Get all appointments
const allAppointments = async (req, res) => {
    try {
        const appointments = await appointmentModel.find({}).sort({ date: -1 })
        return res.json({ success: true, appointments })
    } catch (error) {
        console.log(error)
        return res.json({ success: false, message: error.message })
    }
}

// Cancel appointment (admin)
const adminCancelAppointment = async (req, res) => {
    try {
        const { appointmentId } = req.body
        if (!appointmentId) return res.json({ success: false, message: 'Missing appointmentId' })

        const appointmentData = await appointmentModel.findById(appointmentId).lean()
        if (!appointmentData) return res.json({ success: false, message: 'Appointment not found' })

        await appointmentModel.findByIdAndUpdate(appointmentId, { cancelled: true })

        // release slot
        const { docId, slotDate, slotTime } = appointmentData
        const doctorData = await doctorModel.findById(docId).lean()
        if (doctorData) {
            let slots_booked = doctorData.slots_booked || {}
            if (slots_booked[slotDate]) {
                slots_booked[slotDate] = slots_booked[slotDate].filter(t => t !== slotTime)
                if (slots_booked[slotDate].length === 0) delete slots_booked[slotDate]
            }
            await doctorModel.findByIdAndUpdate(docId, { slots_booked })
        }

        return res.json({ success: true, message: 'Appointment cancelled' })
    } catch (error) {
        console.log(error)
        return res.json({ success: false, message: error.message })
    }
}

// Admin stats
const adminStats = async (req, res) => {
    try {
        const doctorsCount = await doctorModel.countDocuments()
        const usersCount = await userModel.countDocuments()
        const appointmentsCount = await appointmentModel.countDocuments()
        const revenueAggregate = await appointmentModel.aggregate([
            { $match: { payment: true } },
            { $group: { _id: null, total: { $sum: '$amount' } } }
        ])
        const revenue = (revenueAggregate[0] && revenueAggregate[0].total) || 0
        return res.json({ success: true, doctorsCount, usersCount, appointmentsCount, revenue })
    } catch (error) {
        console.log(error)
        return res.json({ success: false, message: error.message })
    }
}

// Mark appointment as completed (admin)
const adminCompleteAppointment = async (req, res) => {
    try {
        const { appointmentId } = req.body
        if (!appointmentId) return res.json({ success: false, message: 'Missing appointmentId' })

        const appointmentData = await appointmentModel.findById(appointmentId).lean()
        if (!appointmentData) return res.json({ success: false, message: 'Appointment not found' })

        await appointmentModel.findByIdAndUpdate(appointmentId, { isCompleted: true })

        return res.json({ success: true, message: 'Appointment marked as completed' })
    } catch (error) {
        console.log(error)
        return res.json({ success: false, message: error.message })
    }
}

export {
    addDoctor,
    loginAdmin,
    allDoctors,
    allAppointments,
    adminCancelAppointment,
    adminStats,
    adminCompleteAppointment
}
