import { connectDB } from "@/lib/db";
import User from "@/models/User";

export async function POST(req){
    try {
        await connectDB()

        const {firstName, lastName, email, password, confirmPassword} = await req.json()

        if(!firstName || !lastName || !email || !password || !confirmPassword){
            return Response.json({
                status: false,
                message: "All fields are required"
            }, {
                status: 400
            })
        }

        if (password !== confirmPassword){
            return Response.json({
                status: false,
                message: "Passwords do not match"
            }, {
                status: 400
            })
        }

        const existingUser = await User.findOne({email})
        if (existingUser){
            return Response.json({
                status: false,
                message: "Email already registered"
            }, {
                status: 400
            })
        }

        const user = await User.create({
            name: {
                firstName,
                lastName
            },
            email,
            password
        })

        return Response.json({
            status: true,
            message: "User created successfully",
            data: user._id
        }, {
            status: 201
        })
    } catch (error) {
        return Response.json({
            status: false,
            message: error.message
        }, {
            status: 500
        })
    }
}