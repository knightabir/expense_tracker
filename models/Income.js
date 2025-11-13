import mongoose from "mongoose";

const incomeSchema = new mongoose.Schema(
    {
        userId: {
            type: String,
            required: [true, 'Please enter user id']
        },
        source: {
            type: String,
            required: [true, 'Please enter source of income']
        },
        amount: {
            type: Number,
            required: [true, 'Please enter amount']
        },
        date: {
            type: Date,
            default: Date.now
        },
        note: {
            type: String
        }
    },
    {
        timestamps: true
    }
)

export default mongoose.models.Income || mongoose.model("Income", incomeSchema)