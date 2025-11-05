import React, { useContext, useState } from 'react'
import { assets } from '../assets/assets_frontend/assets'
import { NavLink, useNavigate } from 'react-router-dom'
import { AppContext } from '../context/AppContecxt';
const Navbar = () => {
    const navigate = useNavigate();

    const { token, setToken, userData } = useContext(AppContext)

    const [showMenu, setShowMenu] = useState(false)
    const logout = () => {
        setToken(false)
        localStorage.removeItem('token')
    }

    return (
        <div className='flex items-center justify-between text-sm py-4 mb-5 border-b border-b-gray-400'>
            <img onClick={() => navigate('/')} className='w-44 cursor-pointer' src={assets.logo} alt="" />
            <ul className="hidden md:flex items-start gap-5 font-medium">
                <li className="py-1 cursor-pointer group">
                    <NavLink
                        to="/"
                        className={({ isActive }) =>
                            `block ${isActive ? 'text-primary' : 'text-black'}`
                        }
                    >
                        HOME
                    </NavLink>
                    <hr
                        className={`border-none outline-none h-0.5 bg-primary w-3/5 m-auto transition-transform duration-300 origin-center rounded-full
        group-hover:scale-x-100 ${location.pathname === '/' ? 'scale-x-100' : 'scale-x-0'}`}
                    />
                </li>

                <li className="py-1 cursor-pointer group">
                    <NavLink
                        to="/doctors"
                        className={({ isActive }) =>
                            `block ${isActive ? 'text-primary' : 'text-black'}`
                        }
                    >
                        ALL DOCTORS
                    </NavLink>
                    <hr
                        className={`border-none outline-none h-0.5 bg-primary w-3/5 m-auto transition-transform duration-300 origin-center rounded-full
        group-hover:scale-x-100 ${location.pathname === '/doctors' ? 'scale-x-100' : 'scale-x-0'}`}
                    />
                </li>

                <li className="py-1 cursor-pointer group">
                    <NavLink
                        to="/about"
                        className={({ isActive }) =>
                            `block ${isActive ? 'text-primary' : 'text-black'}`
                        }
                    >
                        ABOUT
                    </NavLink>
                    <hr
                        className={`border-none outline-none h-0.5 bg-primary w-3/5 m-auto transition-transform duration-300 origin-center rounded-full
        group-hover:scale-x-100 ${location.pathname === '/about' ? 'scale-x-100' : 'scale-x-0'}`}
                    />
                </li>

                <li className="py-1 cursor-pointer group">
                    <NavLink
                        to="/contact"
                        className={({ isActive }) =>
                            `block ${isActive ? 'text-primary' : 'text-black'}`
                        }
                    >
                        CONTACT
                    </NavLink>
                    <hr
                        className={`border-none outline-none h-0.5 bg-primary w-3/5 m-auto transition-transform duration-300 origin-center rounded-full
        group-hover:scale-x-100 ${location.pathname === '/contact' ? 'scale-x-100' : 'scale-x-0'}`}
                    />
                </li>
            </ul>


            <div className='flex items-center gap-4'>
                {
                    token && userData
                        ?
                        <div className='flex items-center gap-2 cursor-pointer group relative'>
                            <img className='w-8 rounded-full' src={userData.image} alt="" />
                            <img className='w-2.5 ' src={assets.dropdown_icon} alt="" />
                            <div className='absolute top-0 right-0 pt-14 text-base font-medium text-gray-600 z-20 hidden group-hover:block'>
                                <div className='min-w-48 bg-stone-100 rounded flex flex-col gap-4 p-4'>
                                    <p onClick={() => navigate('my-profile')} className='hover:text-black cursor-pointer'>My Profile</p>
                                    <p onClick={() => navigate('my-appointments')} className='hover:text-black cursor-pointer'>My Appointments</p>
                                    <p onClick={logout} className='hover:text-black cursor-pointer'>Logout</p>
                                </div>
                            </div>
                        </div>
                        : <button onClick={() => navigate('/login')} className='bg-primary text-white px-8 py-3 rounded-full font-light hidden md:block'>Create account </button>

                }
                {/* Menu Icon (visible only on mobile) */}
                <img
                    onClick={() => setShowMenu(true)}
                    className="w-6 md:hidden cursor-pointer"
                    src={assets.menu_icon}
                    alt="menu"
                />

                {/* -----Mobile Menu----- */}
                {/* خلفية شفافة (overlay) عند فتح القائمة */}
                {showMenu && (
                    <div className="fixed inset-0 z-30 bg-black/40 backdrop-blur-sm md:hidden">
                        <div className="absolute right-0 top-0 h-full w-3/4 bg-white shadow-lg flex flex-col transition-transform duration-300 ease-in-out animate-slide-in">
                            {/* Header */}
                            <div className="flex items-center justify-between px-5 py-6 border-b">
                                <img className="w-36" src={assets.logo} alt="logo" />
                                <img
                                    className="w-7 cursor-pointer"
                                    onClick={() => setShowMenu(false)}
                                    src={assets.cross_icon}
                                    alt="close"
                                />
                            </div>

                            {/* Navigation Links */}
                            <ul className="flex flex-col items-center gap-4 mt-8 text-lg font-medium">
                                <NavLink
                                    onClick={() => setShowMenu(false)}
                                    to="/"
                                    className={({ isActive }) =>
                                        `px-4 py-2 rounded transition ${isActive ? 'text-blue-600 font-semibold' : 'hover:text-blue-500'
                                        }`
                                    }
                                >
                                    HOME
                                </NavLink>
                                <NavLink
                                    onClick={() => setShowMenu(false)}
                                    to="/doctors"
                                    className={({ isActive }) =>
                                        `px-4 py-2 rounded transition ${isActive ? 'text-blue-600 font-semibold' : 'hover:text-blue-500'
                                        }`
                                    }
                                >
                                    ALL DOCTORS
                                </NavLink>
                                <NavLink
                                    onClick={() => setShowMenu(false)}
                                    to="/about"
                                    className={({ isActive }) =>
                                        `px-4 py-2 rounded transition ${isActive ? 'text-blue-600 font-semibold' : 'hover:text-blue-500'
                                        }`
                                    }
                                >
                                    ABOUT
                                </NavLink>
                                <NavLink
                                    onClick={() => setShowMenu(false)}
                                    to="/contact"
                                    className={({ isActive }) =>
                                        `px-4 py-2 rounded transition ${isActive ? 'text-blue-600 font-semibold' : 'hover:text-blue-500'
                                        }`
                                    }
                                >
                                    CONTACT
                                </NavLink>
                            </ul>
                        </div>
                    </div>
                )}


            </div>
        </div>
    )
}

export default Navbar