/*
  razorpay_check.js
  A small non-destructive script to verify Razorpay configuration and simulate signature verification locally.

  Usage:
    - Set environment variables RAZORPAY_KEY_SECRET (required). Optionally set BACKEND_URL and APPOINTMENT_ID to POST the verification to your backend.
    - Run from backend folder: node scripts/razorpay_check.js

  What it does:
    1. Verifies RAZORPAY_KEY_SECRET is present.
    2. Generates a fake order id and payment id and computes the signature using HMAC-SHA256.
    3. Prints the sample payload and a curl command you can use to POST to your backend verify endpoint.
    4. If BACKEND_URL and APPOINTMENT_ID are provided, it will attempt to POST the payload to the backend (non-destructive).
*/

import crypto from 'crypto';
import fetch from 'node-fetch';

const secret = process.env.RAZORPAY_KEY_SECRET;
const backendUrl = process.env.BACKEND_URL; // e.g. http://localhost:4000
const appointmentId = process.env.APPOINTMENT_ID; // optional

if (!secret) {
    console.error('RAZORPAY_KEY_SECRET is not set. Export it and re-run.');
    process.exit(1);
}

const now = Date.now();
const orderId = `order_test_${now}`;
const paymentId = `pay_test_${now}`;

const hmac = crypto.createHmac('sha256', secret);
hmac.update(`${orderId}|${paymentId}`);
const signature = hmac.digest('hex');

console.log('Generated sample payload:');
console.log({ razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature, appointmentId: appointmentId || '<provide APPOINTMENT_ID to POST>' });

console.log('\nSample curl command to POST to your backend (replace TOKEN and BACKEND_URL as needed):');
console.log(`curl -X POST ${backendUrl || 'http://localhost:4000'}/api/user/payment-verify -H "Content-Type: application/json" -H "token: <USER_TOKEN>" -d '${JSON.stringify({ razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature, appointmentId: appointmentId || 'test_appointment' })}'`);

// Optional: if backendUrl and appointmentId are provided, attempt to POST
const doPost = async () => {
    if (!backendUrl || !appointmentId) return;
    try {
        console.log('\nPosting to backend for an end-to-end check...');
        const resp = await fetch(backendUrl + '/api/user/payment-verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', token: process.env.USER_TOKEN || '' },
            body: JSON.stringify({ razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature, appointmentId })
        });
        const data = await resp.json();
        console.log('Backend response:', data);
    } catch (err) {
        console.error('Failed to POST to backend:', err.message || err);
    }
}

if (backendUrl && appointmentId) doPost();
