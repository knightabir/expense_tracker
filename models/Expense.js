import mongoose from "mongoose";

const expenseSchema = new mongoose.Schema(
    {
        userId: {
            type: String,
            required: [true, 'Please enter user id']
        },
        customName: {
            type: String,
        },
        amount: {
            type: Number,
            required: [true, 'Please enter expense amount']
        },
        category: {
            type: String,
            enum: [
                'Rent',
                'Groceries',
                'Utilities',
                'Transport',
                'Cigarette',
                'Entertainment',
                'Healthcare',
                'Education',
                'Other'
            ],
            required: [true, 'Please select a category']
        },
        date: {
            type: Date,
            required: [true, 'Please select a date']
        },
        note: {
            type: String
        }
    },
    {
        timestamps: true
    }
);

export default mongoose.models.Expense || mongoose.model('Expense', expenseSchema);