import React, { useContext, useEffect, useState, useCallback } from 'react'
import { AdminContext } from '../../context/AdminContexte'
import axios from 'axios'
import { toast } from 'react-toastify'

const AllApointments = () => {
    const { backendUrl, aToken } = useContext(AdminContext)
    const [appointments, setAppointments] = useState([])

    const fetchAppointments = useCallback(async () => {
        try {
            const { data } = await axios.get(backendUrl + '/api/admin/appointments', { headers: { aToken } })
            if (data.success) setAppointments(data.appointments)
            else toast.error(data.message)
        } catch (err) {
            toast.error(err.message)
        }
    }, [backendUrl, aToken])

    useEffect(() => {
        fetchAppointments()
    }, [fetchAppointments])

    const cancel = async (id) => {
        try {
            const { data } = await axios.post(backendUrl + '/api/admin/cancel-appointment', { appointmentId: id }, { headers: { aToken } })
            if (data.success) {
                toast.success(data.message)
                fetchAppointments()
            } else toast.error(data.message)
        } catch (err) { toast.error(err.message) }
    }

    const markComplete = async (id) => {
        try {
            const { data } = await axios.post(backendUrl + '/api/admin/complete-appointment', { appointmentId: id }, { headers: { aToken } })
            if (data.success) {
                toast.success(data.message)
                fetchAppointments()
            } else toast.error(data.message)
        } catch (err) { toast.error(err.message) }
    }

    return (
        <div>
            <p className='pb-3 mt-12 font-medium text-zinc-700 border-b'>All Appointments</p>
            <div className='mt-4'>
                {appointments.length === 0 && <p>No appointments found</p>}
                {appointments.map((a) => (
                    <div key={a._id} className='p-4 border rounded mb-3'>
                        <div className='flex justify-between'>
                            <div>
                                <p className='font-semibold'>{a.docData?.name || 'Doctor'}</p>
                                <p className='text-sm text-zinc-600'>{a.userData?.name || 'User'}</p>
                                <p className='text-sm'>{a.slotDate} | {a.slotTime}</p>
                            </div>
                            <div className='flex gap-2'>
                                {!a.cancelled && <button onClick={() => cancel(a._id)} className='px-3 py-1 bg-red-600 text-white rounded'>Cancel</button>}
                                {!a.isCompleted && !a.cancelled && <button onClick={() => markComplete(a._id)} className='px-3 py-1 bg-blue-600 text-white rounded'>Mark Complete</button>}
                                {a.isCompleted && <span className='px-3 py-1 bg-blue-100 text-blue-800 rounded'>Completed</span>}
                                {a.payment ? <span className='px-3 py-1 bg-green-100 text-green-800 rounded'>Paid</span> : <span className='px-3 py-1 bg-yellow-100 text-yellow-800 rounded'>Unpaid</span>}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

export default AllApointments
