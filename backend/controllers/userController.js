import validator from "validator";
import bcrypt from 'bcrypt';
import userModel from "../models/userModel.js";
import doctorModel from "../models/doctorModel.js";
import appointmentModel from "../models/appointmentModel.js";
import jwt from 'jsonwebtoken';
import { v2 as cloudinary } from 'cloudinary';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import { appendFile, mkdir } from 'fs/promises';
import path from 'path';

// Initialize Razorpay instance
const razorpayInstance = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
});

// ================= USER AUTH =================

// Register user
const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password) {
            return res.json({ success: false, message: "Missing details" });
        }
        if (!validator.isEmail(email)) {
            return res.json({ success: false, message: "Invalid email" });
        }
        if (password.length < 8) {
            return res.json({ success: false, message: "Password too short" });
        }

        // check existing user
        const existing = await userModel.findOne({ email });
        if (existing) return res.json({ success: false, message: 'Email already registered' });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = new userModel({ name, email, password: hashedPassword });
        const user = await newUser.save();

        const expiresIn = process.env.USER_TOKEN_EXPIRES_IN || '7d';
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn });

        res.json({ success: true, token, expiresIn });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};

// Login user
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await userModel.findOne({ email });
        if (!user) return res.json({ success: false, message: "User not found" });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.json({ success: false, message: "Invalid credentials" });

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);
        res.json({ success: true, token });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};

// ================= USER PROFILE =================

// Get profile
const getProfile = async (req, res) => {
    try {
        const userData = await userModel.findById(req.userId).select('-password');
        res.json({ success: true, userData });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};

// Update profile
const updateProfile = async (req, res) => {
    try {
        const { name, phone, address, dob, gender } = req.body;
        const imageFile = req.file;

        if (!name || !phone || !dob || !gender) {
            return res.json({ success: false, message: "Missing data" });
        }

        const updatedUser = await userModel.findByIdAndUpdate(
            req.userId,
            { name, phone, address: JSON.parse(address), dob, gender },
            { new: true }
        );

        if (imageFile) {
            const uploaded = await cloudinary.uploader.upload(imageFile.path, { resource_type: "image" });
            updatedUser.image = uploaded.secure_url;
            await updatedUser.save();
        }

        res.json({ success: true, message: "Profile updated", userData: updatedUser });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};

// ================= APPOINTMENTS =================

// Book appointment (concurrency-safe)
const bookAppointment = async (req, res) => {
    try {
        const { docId, slotDate, slotTime } = req.body;
        const userId = req.userId;

        // basic doctor existence & availability check
        const docData = await doctorModel.findById(docId).select('-password').lean();
        if (!docData) return res.json({ success: false, message: "Doctor not found" });
        if (!docData.available) return res.json({ success: false, message: "Doctor unavailable" });

        // Atomic reservation: push slotTime into slots_booked[slotDate] only if not already present
        const query = {
            _id: docId,
            $or: [
                { [`slots_booked.${slotDate}`]: { $exists: false } },
                { [`slots_booked.${slotDate}`]: { $nin: [slotTime] } }
            ]
        };
        const update = { $push: { [`slots_booked.${slotDate}`]: slotTime } };

        const updatedDoctor = await doctorModel.findOneAndUpdate(query, update, { new: true });

        // If updatedDoctor is null, the slot was already taken concurrently
        if (!updatedDoctor) {
            return res.json({ success: false, message: "Slot not available" });
        }

        // create appointment snapshot and save. If save fails, rollback the reserved slot.
        try {
            const userData = await userModel.findById(userId).select('-password').lean();
            // take doctor snapshot without slots_booked
            const docSnapshot = { ...updatedDoctor.toObject ? updatedDoctor.toObject() : updatedDoctor };
            delete docSnapshot.slots_booked;

            const appointment = new appointmentModel({
                userId,
                docId,
                userData,
                docData: docSnapshot,
                amount: updatedDoctor.fees,
                slotTime,
                slotDate,
                date: Date.now()
            });

            await appointment.save();
            return res.json({ success: true, message: "Appointment booked" });
        } catch (saveErr) {
            // rollback: pull the slot we pushed earlier
            try {
                await doctorModel.findByIdAndUpdate(docId, { $pull: { [`slots_booked.${slotDate}`]: slotTime } });
            } catch (pullErr) {
                console.error('Rollback failed:', pullErr);
            }
            console.error('Failed to save appointment, rolled back slot:', saveErr);
            return res.json({ success: false, message: 'Could not complete booking, slot released' });
        }

    } catch (error) {
        console.log(error);
        return res.json({ success: false, message: error.message });
    }
};

// List appointments
const listAppointment = async (req, res) => {
    try {
        const appointments = await appointmentModel.find({ userId: req.userId }).sort({ date: -1 });
        res.json({ success: true, appointments });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};

// Cancel appointment
const cancelAppointment = async (req, res) => {
    try {
        const { appointmentId } = req.body;
        const appointment = await appointmentModel.findById(appointmentId);

        if (!appointment) return res.json({ success: false, message: "Appointment not found" });
        if (appointment.userId.toString() !== req.userId) {
            return res.json({ success: false, message: "Unauthorized" });
        }

        await appointmentModel.findByIdAndUpdate(appointmentId, { cancelled: true });

        const doctor = await doctorModel.findById(appointment.docId);
        if (doctor) {
            const slots_booked = doctor.slots_booked || {};
            slots_booked[appointment.slotDate] = slots_booked[appointment.slotDate].filter(t => t !== appointment.slotTime);
            await doctorModel.findByIdAndUpdate(appointment.docId, { slots_booked });
        }

        res.json({ success: true, message: "Appointment cancelled" });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};

// ================= RAZORPAY =================

// Create Razorpay order
const paymentRazorpay = async (req, res) => {
    try {
        const { appointmentId } = req.body;
        if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
            return res.json({ success: false, message: "Razorpay keys not configured" });
        }

        const appointment = await appointmentModel.findById(appointmentId).lean();
        if (!appointment || appointment.cancelled) {
            return res.json({ success: false, message: "Invalid appointment" });
        }

        const amountPaise = Math.round((appointment.amount || 0) * 100);
        if (amountPaise <= 0) return res.json({ success: false, message: 'Invalid appointment amount' });

        const options = {
            amount: amountPaise, // in paise
            currency: 'INR',
            receipt: String(appointmentId),
            payment_capture: 1
        };

        const order = await razorpayInstance.orders.create(options);
        res.json({ success: true, order, key: process.env.RAZORPAY_KEY_ID });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};

// Verify Razorpay payment
const verifyRazorpayPayment = async (req, res) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature, appointmentId } = req.body;

        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !appointmentId) {
            return res.json({ success: false, message: 'Missing payment verification fields' });
        }

        const hmac = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || '');
        hmac.update(`${razorpay_order_id}|${razorpay_payment_id}`);
        const digest = hmac.digest('hex');

        // use timing-safe comparison
        const digestBuf = Buffer.from(digest, 'utf8');
        const sigBuf = Buffer.from(razorpay_signature, 'utf8');
        let valid = false;
        try {
            if (digestBuf.length === sigBuf.length && crypto.timingSafeEqual(digestBuf, sigBuf)) valid = true;
        } catch (e) {
            valid = false;
        }

        // prepare masked logging info
        const mask = (s) => {
            if (!s || typeof s !== 'string') return '';
            if (s.length <= 10) return s.replace(/.(?=.{4})/g, '*');
            return `${s.slice(0, 6)}...${s.slice(-4)}`;
        };

        const clientIp = req.headers['x-forwarded-for'] || req.connection?.remoteAddress || req.ip || '';
        const logEntry = {
            time: new Date().toISOString(),
            ip: clientIp,
            appointmentId,
            razorpay_order_id: mask(razorpay_order_id),
            razorpay_payment_id: mask(razorpay_payment_id),
            razorpay_signature: mask(razorpay_signature),
            valid
        };

        // write masked log asynchronously (non-blocking)
        try {
            const logsDir = path.resolve('logs');
            await mkdir(logsDir, { recursive: true });
            await appendFile(path.join(logsDir, 'payment_verification.log'), JSON.stringify(logEntry) + '\n');
        } catch (logErr) {
            console.error('Failed to write payment verification log:', logErr);
        }

        if (!valid) {
            return res.json({ success: false, message: "Invalid signature" });
        }

        const paymentInfo = { razorpay_order_id, razorpay_payment_id, razorpay_signature, paidAt: Date.now() };
        await appointmentModel.findByIdAndUpdate(appointmentId, { payment: true, paymentInfo });

        res.json({ success: true, message: "Payment verified and appointment updated" });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};

export {
    registerUser,
    loginUser,
    getProfile,
    updateProfile,
    bookAppointment,
    listAppointment,
    cancelAppointment,
    paymentRazorpay,
    verifyRazorpayPayment
};
