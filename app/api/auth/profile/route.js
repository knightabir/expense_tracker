import { getTokenFromRequest, verifyToken } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import User from "@/models/User";

// Next.js (App Router) API routes do not provide an Express-style res object, 
// so we should always use Response.json for both GET and PUT

export async function GET(req) {
    try {
        await connectDB();
        const token = getTokenFromRequest(req);
        const decoded = verifyToken(token || "");

        if (!decoded) {
            return Response.json({
                status: false,
                message: "Unauthorized",
            }, { status: 401 });
        }

        const user = await User.findById(decoded.userId);
        if (!user) {
            return Response.json({
                status: false,
                message: "User not found",
            }, { status: 404 });
        }
        return Response.json({
            status: true,
            message: "User profile",
            data: user,
        }, { status: 200 });
    } catch (error) {
        return Response.json({
            status: false,
            message: error.message,
        }, { status: 500 });
    }
}

export async function PUT(req) {
    try {
        await connectDB();
        const token = getTokenFromRequest(req);
        const decoded = verifyToken(token || "");

        if (!decoded) {
            return Response.json({
                status: false,
                message: "Unauthorized",
            }, { status: 401 });
        }

        const { firstName, lastName, password, currency, replicateApiKey, monthlyBudget, riskTolerance } = await req.json();
        const name = {
            firstName,
            lastName,
        };
        const user = await User.findByIdAndUpdate(
            decoded.userId,
            { name, password, currency, replicateApiKey, monthlyBudget, riskTolerance },
            { new: true, runValidators: true }
        );
        if (!user) {
            return Response.json({
                status: false,
                message: "User not found",
            }, { status: 404 });
        }
        return Response.json({
            status: true,
            message: "User profile updated",
            data: user,
        }, { status: 200 });
    } catch (error) {
        return Response.json({
            status: false,
            message: error.message,
        }, { status: 500 });
    }
}
