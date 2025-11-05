import React, { useContext, useState } from 'react'
import { AdminContext } from '../context/AdminContexte'
// import { assets } from '../assets/assets/'
import axios from 'axios'
import { toast } from 'react-toastify'


const Login = () => {
    const [state, setState] = useState('Admin')

    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')

    const { setAToken, backendUrl } = useContext(AdminContext)

    const onSubmitHandler = async (event) => {

        event.preventDefault()

        try {
            if (state === 'Admin') {

                const { data } = await axios.post(backendUrl + '/api/admin/login', { email, password })
                if (data.success) {
                    localStorage.setItem('aToken', data.token)
                    setAToken(data.token);

                } else {
                    toast.error(data.message)
                }

            } else {
                // Doctor login (falls back to same flow but different endpoint)
                const { data } = await axios.post(backendUrl + '/api/doctor/login', { email, password })
                if (data.success) {
                    // store token in same aToken slot so the admin app can render after login
                    localStorage.setItem('aToken', data.token)
                    setAToken(data.token)
                } else {
                    toast.error(data.message)
                }
            }
        } catch (error) {
            console.error(error)
            toast.error(error?.response?.data?.message || error?.message || 'Login failed')
        }
    }


    return (
        <form onSubmit={onSubmitHandler} className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="flex flex-col gap-4 w-[90%] max-w-md bg-white border border-gray-200 rounded-2xl shadow-lg p-8">
                {/* العنوان */}
                <p className="text-2xl font-bold text-center text-gray-700">
                    <p className="text-2xl font-bold text-center text-gray-700">{state} Login</p>
                </p>

                {/* البريد */}
                <div className="w-full">
                    <label className="block text-sm font-medium text-gray-600 mb-1">Email</label>
                    <input
                        onChange={(e) => setEmail(e.target.value)}
                        value={email}
                        type="email"
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary"
                        placeholder="Enter your email"
                    />
                </div>

                {/* كلمة السر */}
                <div className="w-full">
                    <label className="block text-sm font-medium text-gray-600 mb-1">Password</label>
                    <input
                        onChange={(e) => setPassword(e.target.value)}
                        value={password}
                        type="password"
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary"
                        placeholder="Enter your password"
                    />
                </div>

                {/* زر تسجيل الدخول */}
                <button
                    type="submit"
                    className="w-full bg-primary text-white py-2 rounded-lg font-semibold hover:bg-blue-600 transition-colors"
                >
                    Login
                </button>
                {
                    state === 'Admin'
                        ? <p>Doctor Login? <span className='text-primary underline cursor-pointer' onClick={() => setState('Doctor')}>Click here</span></p>
                        : <p>Admin Login? <span className='text-primary underline cursor-pointer' onClick={() => setState('Admin')}>Click here</span></p>
                }
            </div>
        </form>
    )
}

export default Login
