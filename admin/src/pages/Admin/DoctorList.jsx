import React from 'react'
import { useContext } from 'react'
import { AdminContext } from '../../context/AdminContexte'
import { useEffect } from 'react'

const DoctorList = () => {

    const { doctors, aToken, getAllDoctors, changeAvailability } = useContext(AdminContext)

    useEffect(() => {
        if (aToken) {
            getAllDoctors()
        }
    }, [aToken])

    return (
        <div className="p-6">
            <h1 className="text-2xl font-semibold text-gray-800 mb-6">All Doctors</h1>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {doctors.map((item, index) => (
                    <div
                        key={index}
                        className="relative bg-white shadow-md rounded-xl p-5 flex items-center gap-4 
                   hover:shadow-blue-400 hover:shadow-lg hover:-translate-y-1 
                   transition-all duration-300 border border-transparent 
                   hover:border-blue-400 group"
                    >
                        <img
                            src={item.image}
                            alt={item.name}
                            className="w-20 h-20 rounded-full object-cover border border-gray-200"
                        />

                        <div className="flex-1">
                            <p className="text-lg font-semibold text-gray-800">{item.name}</p>
                            <p className="text-sm text-gray-500 mb-2">{item.speciality}</p>

                            <div className="flex items-center gap-2">
                                <input
                                    onChange={() => changeAvailability(item._id)}
                                    type="checkbox"
                                    checked={item.available}
                                    className="w-4 h-4 accent-blue-600 cursor-pointer transition duration-200"
                                />
                                <p className="text-sm text-gray-600">Available</p>
                            </div>
                        </div>

                        <span
                            className="absolute bottom-0 left-0 w-0 h-[3px] bg-blue-500 
                     rounded-full transition-all duration-500 group-hover:w-full"
                        ></span>
                    </div>
                ))}
            </div>
        </div>



    )
}

export default DoctorList