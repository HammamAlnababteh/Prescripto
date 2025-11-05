import React, { useContext, useEffect, useState, useCallback } from 'react'
import { AppContext } from '../context/AppContecxt'
import axios from 'axios'
import { toast } from 'react-toastify'

const MyAppointments = () => {

    const { backendUrl, token, getDoctorsData } = useContext(AppContext)
    const [appointments, setAppointments] = useState([])
    const [cancelingId, setCancelingId] = useState(null)

    const months = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];

    const slotDateFormat = (slotDate) => {
        if (!slotDate || typeof slotDate !== 'string') return 'N/A'
        const dateArray = slotDate.split('_')
        if (dateArray.length < 3) return slotDate
        // month index starts from 0, so subtract 1
        return `${dateArray[0]} ${months[Number(dateArray[1]) - 1] ?? dateArray[1]} ${dateArray[2]}`
    }

    const getUserAppointments = useCallback(async () => {
        try {
            const { data } = await axios.get(backendUrl + '/api/user/appointments', { headers: { token } })
            if (data.success) {
                // reverse without mutating original array
                setAppointments(Array.isArray(data.appointments) ? [...data.appointments].reverse() : [])
                console.log(data.appointments)
            }
        } catch (error) {
            console.log(error)
            toast.error(error.message)
        }
    }, [backendUrl, token])

    const cancelAppointment = async (appointmentId) => {
        try {
            setCancelingId(appointmentId)
            const { data } = await axios.post(backendUrl + '/api/user/cancel-appointment', { appointmentId }, { headers: { token } })
            if (data.success) {
                toast.success(data.message)
                // refresh list
                getUserAppointments()
                getDoctorsData()
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            console.log(error)
            toast.error(error.message)
        } finally {
            setCancelingId(null)
        }
    }

    const appointmentRazorpay = async (appointmentId) => {

        try {
            const { data } = await axios.post(backendUrl + '/api/user/payment-razorpay', { appointmentId }, { headers: { token } })
            if (!data.success) {
                return toast.error(data.message || 'Unable to initialize payment')
            }

            const { order, key } = data

            // load Razorpay script if not present
            if (!window.Razorpay) {
                await new Promise((resolve, reject) => {
                    const script = document.createElement('script')
                    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
                    script.onload = resolve
                    script.onerror = reject
                    document.body.appendChild(script)
                })
            }

            const options = {
                key: key,
                amount: order.amount,
                currency: order.currency,
                name: (appointments.find(a => a._id === appointmentId)?.docData?.name) || 'Appointment Payment',
                description: `Payment for appointment ${appointmentId}`,
                order_id: order.id,
                handler: async function (response) {
                    // client-side validation before hitting server
                    if (!token) return toast.error('You must be logged in to verify payment')
                    if (!response || !response.razorpay_order_id || !response.razorpay_payment_id || !response.razorpay_signature) {
                        console.error('Incomplete payment response from Razorpay:', response)
                        return toast.error('Payment response incomplete. Please try again.')
                    }

                    // verify payment on server
                    try {
                        const verifyRes = await axios.post(backendUrl + '/api/user/payment-verify', {
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_signature: response.razorpay_signature,
                            appointmentId
                        }, { headers: { token } })

                        if (verifyRes.data.success) {
                            toast.success(verifyRes.data.message)
                            await getUserAppointments()
                            getDoctorsData && getDoctorsData()
                        } else {
                            toast.error(verifyRes.data.message || 'Payment verification failed')
                        }
                    } catch (err) {
                        console.log(err)
                        toast.error('Payment verification error')
                    }
                },
                prefill: {
                    name: '',
                    email: ''
                },
                theme: { color: '#2563eb' }
            }

            const rzp = new window.Razorpay(options)
            rzp.open()

        } catch (error) {
            console.log(error)
            toast.error(error?.message || 'Payment initialization failed')
        }

    }



    useEffect(() => {
        if (token) {
            getUserAppointments()
        }
    }, [getUserAppointments, token])

    return (
        <div>
            <p className='pb-3 mt-12 font-medium text-zinc-700 border-b'>My appointments</p>
            <div>
                {appointments.map((item, index) => (
                    <div className='grid grid-cols-[1fr_2fr] gap-4 sm:flex sm:gap-6 py-2 border-b' key={index}>
                        <div>
                            <img className='w-32 bg-indigo-50' src={item?.docData?.image ?? null} alt={item?.docData?.name || 'doctor'} />
                        </div>
                        <div className='flex-1 text-sm text-zinc-600'>
                            <p className='text-neutral-800 font-semibold'>{item?.docData?.name || '—'}</p>
                            <p>{item?.docData?.speciality || '—'}</p>
                            {item?.docData?.address && (
                                <>
                                    <p className='text-zinc-700 font-medium mt-1'>Address:</p>
                                    <p className='text-x5'>{item.docData.address.line1}</p>
                                    <p className='text-x5'>{item.docData.address.line2}</p>
                                </>
                            )}

                            <p className='text-sm mt-1'>
                                <span className='text-sm text-neutral-700 font-medium'>Date & Time: </span>
                                {slotDateFormat(item?.slotDate)}{item?.slotTime ? ` | ${item.slotTime}` : ''}
                            </p>
                        </div>
                        <div></div>
                        <div className='flex flex-col gap-2 justify-end'>
                            {!item.cancelled && (
                                item.payment ? (
                                    <button disabled className='text-sm text-stone-500 text-center sm:min-w-48 py-2 border opacity-50 cursor-not-allowed transition-all duration-300'>
                                        Paid
                                    </button>
                                ) : (
                                    <button
                                        onClick={() => appointmentRazorpay(item._id)}
                                        className='text-sm text-stone-500 text-center sm:min-w-48 py-2 border hover:bg-primary hover:text-white transition-all duration-300'
                                    >
                                        Pay Online
                                    </button>
                                )
                            )}
                            {!item.cancelled && (
                                <button
                                    onClick={() => cancelAppointment(item._id)}
                                    disabled={cancelingId === item._id}
                                    className={`text-sm text-stone-500 text-center sm:min-w-48 py-2 border transition-all duration-300 ${cancelingId === item._id ? 'opacity-50 cursor-not-allowed' : 'hover:bg-red-600 hover:text-white'}`}
                                >
                                    {cancelingId === item._id ? 'Cancelling...' : 'Cancel appointment'}
                                </button>
                            )}
                            {item.cancelled && <button className='sm:min-w-48 py-2 border border-red-500 rounded text-red-500' >Appointment Cancelled</button>}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

export default MyAppointments
