import { connectDB } from "@/lib/db";
import User from "@/models/User";
import jwt from "jsonwebtoken"

export async function POST(req){
    try {
        await connectDB()

        const {email, password} = await req.json()
        if(!email || !password){
            return Response.json({
                status: false,
                message: "Email and password are required"
            }, {
                status: 400
            })
        }

        const user = await User.findOne({email}).select('+password')
    if (!user || !(await user.comparePassword(password))) {
      return Response.json({ success: false, message: "Invalid email or password" }, { status: 401 })
    }

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET || "secret", {
      expiresIn: "7d",
    })

    return Response.json(
        {
            status: true,
            message: "Login successful",
            data: {
                token,
                userId: user._id,
                name: user.name,
                email: user.email,
                currency: user.currency
            },
        },
        {
            status: 200,
        }
    )
    } catch (error) {
        return Response.json({
            status: false,
            message: error.message
        }, {
            status: 500
        })
    }
}