import { getTokenFromRequest, verifyToken } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Expense from "@/models/Expense";

/**
 * GET    : /api/expenses         -> Fetch expenses (supports optional filters: category, date range)
 * POST   : /api/expenses         -> Create new expense (requires verification)
 * PUT    : /api/expenses/{id}    -> Update expense by id (requires verification)
 * DELETE : /api/expenses/{id}    -> Delete expense by id (requires verification)
 */

// Helper to do auth & get userId; throws on failure.
async function requireAuth(req) {
    const token = getTokenFromRequest(req);
    const decoded = verifyToken(token || "");
    if (!decoded || !decoded.userId) {
        throw new Error("Unauthorized");
    }
    return decoded.userId;
}

export async function GET(req) {
    try {
        await connectDB();
        const userId = await requireAuth(req);

        const url = new URL(req.url, process.env.NEXT_PUBLIC_BASE_URL || "http://localhost"); // ensure absolute URL
        const category = url.searchParams.get("category");
        const startDate = url.searchParams.get("startDate");
        const endDate = url.searchParams.get("endDate");

        const filter = { userId };
        if (category) {
            filter.category = category;
        }
        if (startDate && endDate) {
            // Validate dates
            const start = new Date(startDate);
            const end = new Date(endDate);
            if (isNaN(start) || isNaN(end)) {
                return Response.json({
                    status: false,
                    message: "Invalid date range"
                }, { status: 400 });
            }
            filter.date = {
                $gte: start,
                $lte: end
            };
        }
        const expenses = await Expense.find(filter).sort({ date: -1 });
        return Response.json({
            status: true,
            message: "Expenses fetched successfully.",
            data: expenses
        });
    } catch (error) {
        const isAuthError = error.message === "Unauthorized";
        return Response.json({
            status: false,
            message: isAuthError ? "Unauthorized" : error.message
        }, {
            status: isAuthError ? 401 : 500
        });
    }
}

export async function POST(req) {
    try {
        await connectDB();
        const userId = await requireAuth(req);

        const body = await req.json();
        const { amount, date, category, note, customName } = body;

        // Only require customName for "Other" category; otherwise it is optional
        if (
            amount === undefined || amount === null ||
            amount === "" ||
            date === undefined || date === null || date === "" ||
            !category ||
            typeof amount !== "number" ||
            Number.isNaN(amount) ||
            (category === "Other" && (!customName || customName === ""))
        ) {
            return Response.json({
                status: false,
                message:
                  category === "Other"
                    ? "Missing or invalid required fields: custom name is required for category 'Other'"
                    : "Missing or invalid required fields"
            }, { status: 400 });
        }

        // Ensure date is valid
        const parsedDate = new Date(date);
        if (isNaN(parsedDate.getTime())) {
            return Response.json({
                status: false,
                message: "Invalid date"
            }, { status: 400 });
        }

        // Only allow known categories
        const allowedCategories = [
            "Rent",
            "Groceries",
            "Utilities",
            "Transport",
            "Cigarette",
            "Entertainment",
            "Healthcare",
            "Education",
            "Other"
        ];
        if (!allowedCategories.includes(category)) {
            return Response.json({
                status: false,
                message: "Invalid category"
            }, { status: 400 });
        }

        // If not category "Other", allow customName to be empty or omitted
        let finalCustomName = customName;
        if (category !== "Other") {
            // If customName is null or undefined or empty, default to category name
            finalCustomName = (customName === undefined || customName === null || customName === "")
                ? category
                : customName;
        }

        const expense = new Expense({ customName: finalCustomName, amount, date: parsedDate, category, userId, note });
        await expense.save();
        return Response.json({
            status: true,
            message: "Expense added",
            data: expense
        });
    } catch (error) {
        const isAuthError = error.message === "Unauthorized";
        return Response.json({
            status: false,
            message: isAuthError ? "Unauthorized" : error.message
        }, {
            status: isAuthError ? 401 : 500
        });
    }
}

// Update expense by id 
export async function PUT(req) {
    try {
        await connectDB();
        const userId = await requireAuth(req);

        const url = new URL(req.url);
        const id = url.searchParams.get("id");

        const body = await req.json();
        const { customName, amount, date, category, note } = body;

        if (!id) {
            return Response.json({
                status: false,
                message: "Expense id required"
            }, { status: 400 });
        }

        const updateObj = {};
        // customName is allowed to be null or empty for non-"Other" categories,
        // but must be present for category "Other" if user tries to update it
        if (customName !== undefined) updateObj.customName = customName;
        if (amount !== undefined) updateObj.amount = amount;
        if (date !== undefined) {
            const parsedDate = new Date(date);
            if (isNaN(parsedDate.getTime())) {
                return Response.json({
                    status: false,
                    message: "Invalid date"
                }, { status: 400 });
            }
            updateObj.date = parsedDate;
        }
        if (category !== undefined) updateObj.category = category;
        if (note !== undefined) updateObj.note = note;

        // Only update doc owned by current user
        const expense = await Expense.findOneAndUpdate(
            { _id: id, userId },
            updateObj,
            { new: true }
        );

        if (!expense) {
            return Response.json({
                status: false,
                message: "Expense not found or unauthorized"
            }, { status: 404 });
        }
        return Response.json({
            status: true,
            message: "Expense updated",
            data: expense
        });
    } catch (error) {
        const isAuthError = error.message === "Unauthorized";
        return Response.json({
            status: false,
            message: isAuthError ? "Unauthorized" : error.message
        }, {
            status: isAuthError ? 401 : 500
        });
    }
}

// Delete expense by id 
export async function DELETE(req) {
    try {
        await connectDB();
        const userId = await requireAuth(req);

        let id;
        try {
            const body = await req.json();
            id = body.id;
        } catch (_err) {
            return Response.json({
                status: false,
                message: "Invalid request. Expense id required"
            }, { status: 400 });
        }

        if (!id) {
            return Response.json({
                status: false,
                message: "Expense id required"
            }, { status: 400 });
        }

        // Only delete doc owned by current user
        const expense = await Expense.findOneAndDelete({ _id: id, userId });
        if (!expense) {
            return Response.json({
                status: false,
                message: "Expense not found or unauthorized"
            }, { status: 404 });
        }
        return Response.json({
            status: true,
            message: "Expense deleted",
            data: expense
        });
    } catch (error) {
        const isAuthError = error.message === "Unauthorized";
        return Response.json({
            status: false,
            message: isAuthError ? "Unauthorized" : error.message
        }, {
            status: isAuthError ? 401 : 500
        });
    }
}