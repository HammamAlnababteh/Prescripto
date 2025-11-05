/* eslint-disable react-refresh/only-export-components */
import { createContext, useState, useEffect, useRef } from "react";
import axios from 'axios'
import { toast } from 'react-toastify'
import { useNavigate } from 'react-router-dom'

export const AdminContext = createContext()

const AdminContextProvider = (props) => {


    const [aToken, setAToken] = useState(localStorage.getItem('aToken') ? (localStorage.getItem('aToken')) : '')
    const [doctors, setDoctors] = useState([])
    const navigate = useNavigate()
    const logoutTimerRef = useRef(null)

    const backendUrl = import.meta.env.VITE_BACKEND_URL

    const getAllDoctors = async () => {
        try {

            const { data } = await axios.post(backendUrl + '/api/admin/all-doctors', {}, { headers: { aToken } })
            if (data.success) {
                setDoctors(data.doctors)
                console.log(data.doctors);

            } else {
                toast.error(data.message)
            }

        } catch (error) {
            toast.error(error.message)

        }
    }

    const changeAvailability = async (docId) => {
        try {

            const { data } = await axios.post(backendUrl + '/api/admin/change-availability', { docId }, { headers: { aToken } })
            if (data.success) {
                toast.success(data.message)
                getAllDoctors()
            } else {
                toast.error(data.message)
            }

        } catch (error) {
            toast.error(error.message)
        }
    }

    const value = {
        aToken, setAToken,
        backendUrl, doctors,
        getAllDoctors, changeAvailability

    }

    // helper: decode JWT payload (no dependency)
    const parseJwt = (token) => {
        try {
            const base64Url = token.split('.')[1]
            if (!base64Url) return null
            const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
            const jsonPayload = decodeURIComponent(atob(base64).split('').map(function (c) {
                return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)
            }).join(''))
            return JSON.parse(jsonPayload)
        } catch (e) {
            return null
        }
    }

    const performLogout = (reason) => {
        setAToken('')
        localStorage.removeItem('aToken')
        if (reason) toast.info(reason)
        // navigate to root so App shows login screen
        try { navigate('/') } catch (e) { /* ignore if navigate not available */ }
    }

    // Sync localStorage whenever token changes
    useEffect(() => {
        if (aToken) {
            localStorage.setItem('aToken', aToken)
        } else {
            localStorage.removeItem('aToken')
        }
    }, [aToken])

    // Setup auto-logout based on token expiry
    useEffect(() => {
        // clear previous timer
        if (logoutTimerRef.current) {
            clearTimeout(logoutTimerRef.current)
            logoutTimerRef.current = null
        }

        if (!aToken) return

        const decoded = parseJwt(aToken)
        if (!decoded || !decoded.exp) {
            // malformed token: remove it
            performLogout('Session invalid, please login again')
            return
        }

        const expiryMs = decoded.exp * 1000
        const now = Date.now()
        if (expiryMs <= now) {
            performLogout('Session expired, please login again')
            return
        }

        const timeout = expiryMs - now
        // set timer to auto-logout a few seconds after expiry to account for clock skew
        logoutTimerRef.current = setTimeout(() => {
            performLogout('Session expired, please login again')
        }, timeout + 2000)

        return () => {
            if (logoutTimerRef.current) {
                clearTimeout(logoutTimerRef.current)
                logoutTimerRef.current = null
            }
        }
    }, [aToken])

    return (
        <AdminContext.Provider value={value}>
            {props.children}
        </AdminContext.Provider>
    )
}

export default AdminContextProvider