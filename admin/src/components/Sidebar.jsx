import React, { useContext } from 'react'
import { AdminContext } from '../context/AdminContexte'
import { NavLink } from 'react-router-dom'
import { assets } from '../../../frontend/src/assets/assets_admin/assets'

const Sidebar = () => {

    const { aToken } = useContext(AdminContext)



    return (
        <div className='min-h-screen bg-white border-r'>

            {
                aToken && <ul className="text-[#515151] mt-5">
                    {/* Dashboard */}
                    <NavLink
                        to="/admin-dashboard"
                        className={({ isActive }) =>
                            `relative flex items-center gap-3 py-3.5 px-3 md:px-9 md:min-w-72 cursor-pointer transition-all duration-300
      ${isActive ? 'bg-[#F2F3FF] border-r-4 border-primary text-primary' : 'hover:text-primary'}`
                        }
                    >
                        <img src={assets.home_icon} alt="" />
                        <p className="relative group">
                            Dashboard
                            <span className="absolute left-0 bottom-0 w-0 h-[2px] bg-primary transition-all duration-300 group-hover:w-full"></span>
                        </p>
                    </NavLink>

                    {/* All Appointments */}
                    <NavLink
                        to="/all-appointments"
                        className={({ isActive }) =>
                            `relative flex items-center gap-3 py-3.5 px-3 md:px-9 md:min-w-72 cursor-pointer transition-all duration-300
      ${isActive ? 'bg-[#F2F3FF] border-r-4 border-primary text-primary' : 'hover:text-primary'}`
                        }
                    >
                        <img src={assets.appointment_icon} alt="" />
                        <p className="relative group">
                            Appointments
                            <span className="absolute left-0 bottom-0 w-0 h-[2px] bg-primary transition-all duration-300 group-hover:w-full"></span>
                        </p>
                    </NavLink>

                    {/* Add Doctor */}
                    <NavLink
                        to="/add-doctor"
                        className={({ isActive }) =>
                            `relative flex items-center gap-3 py-3.5 px-3 md:px-9 md:min-w-72 cursor-pointer transition-all duration-300
      ${isActive ? 'bg-[#F2F3FF] border-r-4 border-primary text-primary' : 'hover:text-primary'}`
                        }
                    >
                        <img src={assets.add_icon} alt="" />
                        <p className="relative group">
                            Add Doctor
                            <span className="absolute left-0 bottom-0 w-0 h-[2px] bg-primary transition-all duration-300 group-hover:w-full"></span>
                        </p>
                    </NavLink>

                    {/* Doctor List */}
                    <NavLink
                        to="/doctor-list"
                        className={({ isActive }) =>
                            `relative flex items-center gap-3 py-3.5 px-3 md:px-9 md:min-w-72 cursor-pointer transition-all duration-300
      ${isActive ? 'bg-[#F2F3FF] border-r-4 border-primary text-primary' : 'hover:text-primary'}`
                        }
                    >
                        <img src={assets.people_icon} alt="" />
                        <p className="relative group">
                            Doctor List
                            <span className="absolute left-0 bottom-0 w-0 h-[2px] bg-primary transition-all duration-300 group-hover:w-full"></span>
                        </p>
                    </NavLink>
                </ul>

            }
        </div >
    )
}

export default Sidebar