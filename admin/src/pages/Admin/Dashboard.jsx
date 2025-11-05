import React, { useContext, useEffect, useState } from 'react'
import { AdminContext } from '../../context/AdminContexte'
import axios from 'axios'
import { toast } from 'react-toastify'

const Dashboard = () => {
    const { backendUrl, aToken } = useContext(AdminContext)
    const [stats, setStats] = useState(null)

    const fetchStats = async () => {
        try {
            const { data } = await axios.get(backendUrl + '/api/admin/stats', { headers: { aToken } })
            if (data.success) setStats(data)
            else toast.error(data.message)
        } catch (err) { toast.error(err.message) }
    }

    useEffect(() => { fetchStats() }, [])

    if (!stats) return <div>Loading dashboard...</div>

    return (
        <div>
            <p className='pb-3 mt-12 font-medium text-zinc-700 border-b'>Admin Dashboard</p>
            <div className='grid grid-cols-1 sm:grid-cols-4 gap-4 mt-4'>
                <div className='p-4 border rounded'>
                    <p className='text-sm text-zinc-600'>Doctors</p>
                    <p className='text-2xl font-bold'>{stats.doctorsCount}</p>
                </div>
                <div className='p-4 border rounded'>
                    <p className='text-sm text-zinc-600'>Users</p>
                    <p className='text-2xl font-bold'>{stats.usersCount}</p>
                </div>
                <div className='p-4 border rounded'>
                    <p className='text-sm text-zinc-600'>Appointments</p>
                    <p className='text-2xl font-bold'>{stats.appointmentsCount}</p>
                </div>
                <div className='p-4 border rounded'>
                    <p className='text-sm text-zinc-600'>Revenue</p>
                    <p className='text-2xl font-bold'>${stats.revenue}</p>
                </div>
            </div>
        </div>
    )
}

export default Dashboard