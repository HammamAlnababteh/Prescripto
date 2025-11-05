/*
  booking_atomic_test.js
  A small integration-style script to test concurrency-safety of the slot reservation logic.

  Usage:
    - Ensure backend MongoDB is running and environment variable MONGODB_URI is set (or .env file).
    - Run from backend folder: node tests/booking_atomic_test.js

  What it does:
    - Connects to the same MongoDB used by the app (calls connectDB)
    - Creates a temporary doctor document
    - Fires two parallel atomic reservation attempts (using the same query used in the controller)
    - Prints results and exits with code 0 if one reservation succeeded and the other failed (expected), otherwise exits 1.
*/

import connectDB from '../config/mongodb.js';
import mongoose from 'mongoose';
import doctorModel from '../models/doctorModel.js';

const run = async () => {
    try {
        await connectDB();

        // create a temporary doctor
        const doctor = new doctorModel({
            name: 'Test Doctor',
            email: `testdoc_${Date.now()}@example.com`,
            password: 'irrelevant',
            image: 'https://example.com/img.png',
            speciality: 'Test',
            degree: 'MBBS',
            experience: '5 years',
            about: 'Temporary doctor for tests',
            available: true,
            fees: 100,
            address: { line1: 'Test' },
            date: Date.now()
        });

        await doctor.save();
        console.log('Created test doctor:', doctor._id.toString());

        const docId = doctor._id.toString();
        const slotDate = '2099-01-01';
        const slotTime = '10:00';

        const reserve = async () => {
            const query = {
                _id: docId,
                $or: [
                    { [`slots_booked.${slotDate}`]: { $exists: false } },
                    { [`slots_booked.${slotDate}`]: { $nin: [slotTime] } }
                ]
            };
            const update = { $push: { [`slots_booked.${slotDate}`]: slotTime } };
            // do not return full doc to keep test fast
            const res = await doctorModel.findOneAndUpdate(query, update, { new: true }).lean();
            return !!res; // true if reserved
        };

        // fire two concurrent reservations
        const [r1, r2] = await Promise.all([reserve(), reserve()]);

        console.log('Reservation results:', r1, r2);

        // Expect exactly one true and one false
        const successCount = [r1, r2].filter(Boolean).length;

        if (successCount === 1) {
            console.log('TEST PASSED: concurrency-safe reservation worked (one succeeded, one failed)');
            // clean up: remove doctor
            await doctorModel.findByIdAndDelete(docId);
            await mongoose.connection.close();
            process.exit(0);
        } else {
            console.error('TEST FAILED: expected exactly one success, got', successCount);
            // print current doctor document for debugging
            const current = await doctorModel.findById(docId).lean();
            console.error('Doctor doc after attempts:', current);
            await doctorModel.findByIdAndDelete(docId);
            await mongoose.connection.close();
            process.exit(1);
        }

    } catch (err) {
        console.error('Test error:', err);
        try { await mongoose.connection.close(); } catch (e) { }
        process.exit(1);
    }
};

run();
