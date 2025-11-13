import mongoose from "mongoose";
import bcrypt from "bcrypt";

const userSchema = new mongoose.Schema({
    name: {
        firstName: {
            type: String,
            required: [true, 'Please enter first name']
        },
        lastName: {
            type: String,
            required: [true, 'Please enter last name']
        }
    },
    email: {
        type: String,
        required: [true, 'Please enter email'],
        unique: true,
        lowercase: true
    },
    password: {
        type: String,
        required: [true, 'Please enter password'],
        minLength: [6, 'Password must be at least 6 characters'],
        select: false
    },
    replicateApiKey: {
        type: String
    },
    currency: {
        type: String,
        default: "USD",
        enum: ["USD", "EUR", "GBP", "INR", "JPY", "AUD", "CAD", "CHF", "CNY", "BRL", "MXN"]
    },
    monthlyBudget: {
        type: Number,
        default: 0,
        min: [0, "Monthly budget must be at least 0"],
        max: [999999, "Monthly budget must be less than 999999"]
    },
    riskTolerance: {
        type: String,
        enum: ["conservative", "moderate", "aggressive"],
        default: "moderate"
    },

},{timestamps: true});


userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next()
  try {
    this.password = await bcrypt.hash(this.password, 10)
    next()
  } catch (error) {
    next(error)
  }
})

userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password)
}

export default mongoose.models.User || mongoose.model("User", userSchema);
