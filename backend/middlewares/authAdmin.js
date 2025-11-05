import jwt from "jsonwebtoken";

// admin authentication middleware
const authAdmin = async (req, res, next) => {
    try {

        const { atoken } = req.headers
        if (!atoken) {
            return res.json({ success: false, message: "Not Authorized Login Again" })
        }
        // verify token and check payload
        let decoded
        try {
            decoded = jwt.verify(atoken, process.env.JWT_SECRET)
        } catch (err) {
            return res.json({ success: false, message: "Invalid or expired token" })
        }

        if (!decoded || decoded.role !== 'admin' || decoded.email !== process.env.ADMIN_EMAIL) {
            return res.json({ success: false, message: "Not Authorized Login Again" })
        }

        // attach admin info to request if needed
        req.admin = { email: decoded.email }

        next()

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message })

    }
}

export default authAdmin