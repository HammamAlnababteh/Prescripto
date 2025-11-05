import React, { useContext } from 'react';
import { assets } from '../assets/assets';
import { AdminContext } from '../context/AdminContexte';
import { useNavigate } from 'react-router-dom';

const Navbar = () => {
    const { aToken, setAToken } = useContext(AdminContext);
    const navigate = useNavigate();

    const logout = () => {
        navigate('/')
        aToken && setAToken('')
        aToken && localStorage.removeItem('aToken')
    }

    return (
        <header className="w-full bg-gradient-to-r from-white to-gray-50 border-b border-gray-200 shadow-sm">
            <div className="flex items-center justify-between px-6 sm:px-10 py-3 w-full">
                {/* الطرف الأول: الشعار والاسم */}
                <div className="flex items-center gap-3">
                    <img
                        src={assets.admin_logo}
                        alt="Logo"
                        className="w-36 sm:w-40 cursor-pointer"
                    />
                    <p className="border px-2.5 py-0.5 rounded-full border-gray-500 text-gray-600">
                        {aToken ? 'Admin ' : 'Doctor '}
                    </p>
                </div>

                {/* الطرف الثاني: Logout */}
                <button
                    onClick={logout}
                    className="bg-red-500 hover:bg-red-600 text-white font-medium px-5 py-2.5 rounded-full transition-all duration-200 shadow-md hover:shadow-lg"
                >
                    Logout
                </button>
            </div>
        </header>

    );
};

export default Navbar;
