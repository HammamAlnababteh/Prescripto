import React, { useContext, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { AppContext } from '../context/AppContecxt'
import { assets } from '../assets/assets_frontend/assets'
import RelatedDoctors from '../components/RelatedDoctors'
import { toast } from 'react-toastify'
import axios from 'axios'

const Appointments = () => {
    const { docId } = useParams()
    const { doctors, currencySymbol, backendUrl, token, getDoctorsData } = useContext(AppContext)

    const navigate = useNavigate()

    const [docInfo, setDocInfo] = useState(null)
    const [docSlots, setDocSlots] = useState([])
    const [slotIndex, setSlotIndex] = useState(0)
    const [slotTime, setSlotTime] = useState('')

    const dayOfWeek = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']

    // ✅ book appointment function
    const bookAppointment = async () => {
        if (!token) {
            toast.warn('Please login to book an appointment')
            return navigate('/login')
        }

        if (!docSlots.length || !docSlots[slotIndex]?.length) {
            return toast.error('Please select a valid day')
        }

        if (!slotTime) {
            return toast.error('Please select a time slot')
        }

        try {
            const date = docSlots[slotIndex][0].datetime
            const day = date.getDate()
            const month = date.getMonth() + 1
            const year = date.getFullYear()
            const slotDate = `${day}_${month}_${year}`

            const { data } = await axios.post(
                `${backendUrl}/api/user/book-appointment`,
                { docId, slotDate, slotTime },
                { headers: { token } }
            )

            if (data.success) {
                toast.success(data.message)
                getDoctorsData()
                navigate('/my-appointments')
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            console.error(error)
            toast.error('Failed to book appointment')
        }
    }

    // ✅ Get doctor info
    useEffect(() => {
        const info = doctors.find((doc) => doc._id === docId)
        setDocInfo(info)
    }, [doctors, docId])

    // ✅ Generate time slots for next 7 days
    useEffect(() => {
        if (!docInfo) return

        const generateSlots = () => {
            let today = new Date()
            let allDays = []
            const bookedSlots = docInfo.slots_booked || {} // ✅ prevent crash

            for (let i = 0; i < 7; i++) {
                let currentDate = new Date()
                currentDate.setDate(today.getDate() + i)

                let startTime = new Date(currentDate)
                startTime.setHours(10, 0, 0, 0)

                let endTime = new Date(currentDate)
                endTime.setHours(21, 0, 0, 0)

                let slots = []
                while (startTime < endTime) {
                    let formatted = startTime.toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: true,
                    })

                    const day = currentDate.getDate()
                    const month = currentDate.getMonth() + 1
                    const year = currentDate.getFullYear()
                    const slotDate = `${day}_${month}_${year}`

                    const isBooked =
                        bookedSlots[slotDate] && bookedSlots[slotDate].includes(formatted)

                    if (!isBooked) {
                        slots.push({
                            datetime: new Date(startTime),
                            time: formatted,
                        })
                    }

                    startTime.setMinutes(startTime.getMinutes() + 30)
                }

                allDays.push(slots)
            }

            setDocSlots(allDays)
        }

        generateSlots()
    }, [docInfo])

    const handleDayChange = (index) => {
        setSlotIndex(index)
        setSlotTime('')
    }

    return (
        docInfo && (
            <div className='mt-5'>
                {/* -------- Doctor Info -------- */}
                <div className='flex flex-col sm:flex-row gap-4'>
                    <div>
                        <img
                            className='bg-primary w-full sm:max-w-72 rounded-lg'
                            src={docInfo.image}
                            alt={docInfo.name}
                        />
                    </div>

                    <div className='flex-1 border border-gray-300 rounded-lg p-6 bg-white shadow-sm'>
                        <p className='flex items-center gap-2 text-2xl font-medium text-gray-900'>
                            {docInfo.name}
                            <img className='w-5' src={assets.verified_icon} alt='verified' />
                        </p>

                        <div className='flex items-center gap-2 text-sm mt-1 text-gray-600'>
                            <p>
                                {docInfo.degree} - {docInfo.speciality}
                            </p>
                            <button className='py-0.5 px-2 border text-xs rounded-full'>
                                {docInfo.experience}
                            </button>
                        </div>

                        <div>
                            <p className='flex items-center gap-1 text-sm font-medium text-gray-900 mt-3'>
                                About <img src={assets.info_icon} alt='info' />
                            </p>
                            <p className='text-sm text-gray-500 max-w-[700px] mt-1'>
                                {docInfo.about}
                            </p>
                        </div>

                        <p className='text-gray-500 font-medium mt-4'>
                            Appointment fee:
                            <span className='text-gray-600'>
                                {' '}
                                {currencySymbol}
                                {docInfo.fees}
                            </span>
                        </p>
                    </div>
                </div>

                {/* -------- Booking Slots -------- */}
                <div className='sm:ml-72 sm:pl-4 mt-4 font-medium text-gray-600'>
                    <p>Booking slots</p>

                    {/* Days */}
                    <div className='flex gap-3 items-center w-full overflow-x-auto mt-4 pb-2'>
                        {docSlots.length > 0 &&
                            docSlots.map((daySlots, index) => {
                                const date = daySlots[0]?.datetime
                                if (!date) return null
                                const dayName = dayOfWeek[date.getDay()]
                                const dayNum = date.getDate()

                                return (
                                    <div
                                        key={index}
                                        onClick={() => handleDayChange(index)}
                                        className={`text-center py-4 min-w-16 rounded-full cursor-pointer transition-all duration-300 ${slotIndex === index
                                                ? 'bg-primary text-white'
                                                : 'border border-gray-200 text-gray-600'
                                            }`}
                                    >
                                        <p>{dayName}</p>
                                        <p>{dayNum}</p>
                                    </div>
                                )
                            })}
                    </div>

                    {/* Times */}
                    <div className='flex items-center gap-3 w-full overflow-x-auto mt-4 pb-2'>
                        {docSlots[slotIndex]?.length > 0 ? (
                            docSlots[slotIndex].map((item, index) => (
                                <p
                                    key={index}
                                    onClick={() => setSlotTime(item.time)}
                                    className={`text-sm font-light flex-shrink-0 px-5 py-2 rounded-full cursor-pointer transition-all duration-200 ${item.time === slotTime
                                            ? 'bg-primary text-white'
                                            : 'text-gray-400 border border-gray-300'
                                        }`}
                                >
                                    {item.time.toLowerCase()}
                                </p>
                            ))
                        ) : (
                            <p className='text-gray-400 italic'>No slots available</p>
                        )}
                    </div>

                    <button
                        onClick={bookAppointment}
                        className='bg-primary text-white text-sm font-light px-14 py-3 rounded-full my-6 hover:opacity-90 transition-all'
                    >
                        Book an appointment
                    </button>
                </div>

                {/* -------- Related Doctors -------- */}
                <RelatedDoctors docId={docId} speciality={docInfo.speciality} />
            </div>
        )
    )
}

export default Appointments
