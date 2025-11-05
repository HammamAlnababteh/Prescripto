import React, { useContext, useState } from 'react'
import { assets } from '../../../../frontend/src/assets/assets_admin/assets'
import { AdminContext } from '../../context/AdminContexte'
import { toast } from 'react-toastify'
import axios from 'axios'

const AddDoctor = () => {

    const [docImg, setDocImg] = useState(false)
    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [experience, setExperience] = useState('1 Year')
    const [fees, setFees] = useState('')
    const [about, setAbout] = useState('')
    const [speciality, setSpeciality] = useState('General physician')
    const [degree, setDegree] = useState('')
    const [address1, setAddress1] = useState('')
    const [address2, setAddress2] = useState('')


    const { backendUrl, aToken } = useContext(AdminContext)


    const onSubmitHandler = async (event) => {
        event.preventDefault()

        try {
            if (!docImg) {
                return toast.error('Image Not selected')
            }

            const formData = new FormData()
            formData.append('image', docImg)
            formData.append('name', name)
            formData.append('email', email)
            formData.append('password', password)
            formData.append('experience', experience)
            formData.append('fees', Number(fees))
            formData.append('about', about)
            formData.append('speciality', speciality)
            formData.append('degree', degree)
            formData.append('address', JSON.stringify({ line1: address1, line2: address2 }))

            // console log formdata
            formData.forEach((value, key) => {
                console.log(`${key} : ${value}`);

            })

            const { data } = await axios.post(backendUrl + '/api/admin/add-doctor', formData, { headers: { aToken } })

            if (data.success) {
                toast.success(data.message)
                setDocImg(false)
                setName('')
                setPassword('')
                setEmail('')
                setAddress1('')
                setAddress2('')
                setDegree('')
                setAbout('')
                setFees('')
            } else {
                toast.error(data.message)
            }

        } catch (error) {
            toast.error(error.message)
            console.log(error);


        }
    }


    return (
        <form onSubmit={onSubmitHandler} className="max-w-5xl mx-auto bg-white shadow-md rounded-xl p-8 mt-10 space-y-8">
            <p className="text-2xl font-semibold text-gray-800 mb-6">Add Doctor</p>

            {/* صورة الدكتور */}
            <div className="flex flex-col items-center gap-3">
                <label htmlFor="doc-img" className="cursor-pointer hover:opacity-80 transition">
                    <img
                        src={docImg ? URL.createObjectURL(docImg) : assets.upload_area}
                        alt="Upload"
                        className="w-32 h-32 object-cover rounded-full border border-gray-300 p-2"
                    />
                </label>
                <input onChange={(e) => setDocImg(e.target.files[0])} type="file" id="doc-img" hidden />
                <p className="text-gray-600 text-sm">Upload doctor <br /> picture</p>
            </div>

            {/* حقول الإدخال */}
            <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-5">
                    <div>
                        <p className="text-gray-700 font-medium mb-1">Doctor Name</p>
                        <input
                            onChange={(e) => setName(e.target.value)} value={name}
                            type="text"
                            placeholder="Name"
                            required
                            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                    </div>

                    <div>
                        <p className="text-gray-700 font-medium mb-1">Doctor Email</p>
                        <input
                            onChange={(e) => setEmail(e.target.value)} value={email}
                            type="email"
                            placeholder="Email"
                            required
                            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                    </div>

                    <div>
                        <p className="text-gray-700 font-medium mb-1">Doctor Password</p>
                        <input
                            onChange={(e) => setPassword(e.target.value)} value={password}
                            type="password"
                            placeholder="Password"
                            required
                            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                    </div>

                    <div>
                        <p className="text-gray-700 font-medium mb-1">Experience</p>
                        <select
                            onChange={(e) => setExperience(e.target.value)} value={experience}
                            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
                        >
                            {[...Array(10)].map((_, i) => (
                                <option key={i} value={`${i + 1} Year`}>
                                    {i + 1} Years
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <p className="text-gray-700 font-medium mb-1">Fees</p>
                        <input
                            onChange={(e) => setFees(e.target.value)} value={fees}
                            type="number"
                            placeholder="Fees"
                            required
                            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                    </div>
                </div>

                <div className="space-y-5">
                    <div>
                        <p className="text-gray-700 font-medium mb-1">Speciality</p>
                        <select
                            onChange={(e) => setSpeciality(e.target.value)} value={speciality}
                            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
                        >
                            <option>General physician</option>
                            <option>Gynecologist</option>
                            <option>Dermatologist</option>
                            <option>Pediatricians</option>
                            <option>Neurologist</option>
                            <option>Gastroenterologist</option>
                        </select>
                    </div>

                    <div>
                        <p className="text-gray-700 font-medium mb-1">Education</p>
                        <input
                            onChange={(e) => setDegree(e.target.value)} value={degree}
                            type="text"
                            placeholder="Education"
                            required
                            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                    </div>

                    <div>
                        <p className="text-gray-700 font-medium mb-1">Address</p>
                        <input
                            onChange={(e) => setAddress1(e.target.value)} value={address1}
                            type="text"
                            placeholder="Address 1"
                            required
                            className="w-full mb-2 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                        <input

                            onChange={(e) => setAddress2(e.target.value)} value={address2}
                            type="text"
                            placeholder="Address 2"
                            required
                            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                    </div>
                </div>
            </div>

            {/* About Doctor */}
            <div>
                <p className="text-gray-700 font-medium mb-1">About Doctor</p>
                <textarea
                    onChange={(e) => setAbout(e.target.value)} value={about}
                    placeholder="Write About Doctor"
                    rows={5}
                    required
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary"
                ></textarea>
            </div>

            {/* button */}
            <button
                type="submit"
                className="bg-primary text-white font-semibold px-6 py-3 rounded-lg shadow hover:shadow-md hover:bg-primary/90 transition duration-200"
            >
                Add Doctor
            </button>
        </form>

    )
}

export default AddDoctor