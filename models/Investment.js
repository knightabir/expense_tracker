import mongoose from "mongoose";

const investmentSchema = new mongoose.Schema(
    {
        userId: {
            type: String,
            required: [true, 'Please enter user id']
        },
        name: {
            type: String,
            required: [true, 'Please enter investment name']
        },
        amount: {
            type: Number,
            required: [true, 'Please enter investment amount']
        },
        date: {
            type: Date,
            required: [true, 'Please enter investment date']
        },
        note: {
            type: String
        }
    },
    {
        timestamps: true
    }
)

export default mongoose.models.Investment || mongoose.model("Investment", investmentSchema)