import mongoose from "mongoose";


let isConnected = false

export async function connectDB(){
    if(isConnected) return
    try {
        await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/expense_tracker")
        isConnected = true
    } catch (error) {
        console.log(error)
        throw error
    }
}