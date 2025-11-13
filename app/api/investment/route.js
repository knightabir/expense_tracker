import { getTokenFromRequest, verifyToken } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Investment from "@/models/Investment";

/**
 * GET    : /api/investment         -> Fetch investments (supports optional filters: category, date range)
 * POST   : /api/investment         -> Create new investment (requires verification)
 * PUT    : /api/investment/{id}    -> Update investment by id (requires verification)
 * DELETE : /api/investment/{id}    -> Delete investment by id (requires verification)
 */

// Helper to do auth & get userId; throws on failure.
async function requireAuth(req) {
    const token = getTokenFromRequest(req);
    const decoded = verifyToken(token || "");
    if (!decoded) {
        throw new Error("Unauthorized");
    }
    return decoded.userId;
}

// GET: fetch investments, support filters: category, startDate, endDate
export async function GET(req) {
    try {
        await connectDB();
        const userId = await requireAuth(req);

        const url = new URL(req.url);
        const category = url.searchParams.get("category");
        const startDate = url.searchParams.get("startDate");
        const endDate = url.searchParams.get("endDate");

        const filter = { userId };
        if (category) {
            filter.category = category;
        }
        if (startDate && endDate) {
            filter.date = {
                $gte: new Date(startDate),
                $lte: new Date(endDate),
            };
        }

        const investments = await Investment.find(filter).sort({ date: -1 });
        return Response.json({
            status: true,
            message: "Investments fetched successfully.",
            data: investments,
        });
    } catch (error) {
        const isAuthError = error.message === "Unauthorized";
        return Response.json(
            {
                status: false,
                message: isAuthError ? "Unauthorized" : error.message,
            },
            {
                status: isAuthError ? 401 : 500,
            }
        );
    }
}

// POST: create a new investment
export async function POST(req) {
    try {
        await connectDB();
        const userId = await requireAuth(req);

        const body = await req.json();
        const { name, amount, date, category, type, note, currentValue } = body;

        if (!name || !amount || !date || !category) {
            return Response.json({
                status: false,
                message: "Name, amount, date, and category are required.",
            }, { status: 400 });
        }

        const newInvestment = new Investment({
            userId,
            name,
            amount,
            date,
            category,
            type: type || "",
            note: note || "",
            currentValue: currentValue !== undefined ? currentValue : amount,
        });

        await newInvestment.save();

        return Response.json({
            status: true,
            message: "Investment created successfully.",
            data: newInvestment,
        });
    } catch (error) {
        const isAuthError = error.message === "Unauthorized";
        return Response.json(
            {
                status: false,
                message: isAuthError ? "Unauthorized" : error.message,
            },
            {
                status: isAuthError ? 401 : 500,
            }
        );
    }
}

// PUT: update investment by id
export async function PUT(req) {
    try {
        await connectDB();
        const userId = await requireAuth(req);

        const url = new URL(req.url);
        const id = url.searchParams.get("id"); // investment id must be passed as query param

        if (!id) {
            return Response.json({
                status: false,
                message: "Investment id is required.",
            }, { status: 400 });
        }

        const body = await req.json();
        const { name, amount, date, category, type, note, currentValue } = body;

        const investment = await Investment.findOne({ _id: id, userId });
        if (!investment) {
            return Response.json({
                status: false,
                message: "Investment not found.",
            }, { status: 404 });
        }

        if (name !== undefined) investment.name = name;
        if (amount !== undefined) investment.amount = amount;
        if (date !== undefined) investment.date = date;
        if (category !== undefined) investment.category = category;
        if (type !== undefined) investment.type = type;
        if (note !== undefined) investment.note = note;
        if (currentValue !== undefined) investment.currentValue = currentValue;

        await investment.save();

        return Response.json({
            status: true,
            message: "Investment updated successfully.",
            data: investment,
        });
    } catch (error) {
        const isAuthError = error.message === "Unauthorized";
        return Response.json(
            {
                status: false,
                message: isAuthError ? "Unauthorized" : error.message,
            },
            {
                status: isAuthError ? 401 : 500,
            }
        );
    }
}

// DELETE: delete investment by id
export async function DELETE(req) {
    try {
        await connectDB();
        const userId = await requireAuth(req);

        const url = new URL(req.url);
        const id = url.searchParams.get("id"); // investment id must be passed as query param

        if (!id) {
            return Response.json({
                status: false,
                message: "Investment id is required.",
            }, { status: 400 });
        }

        const investment = await Investment.findOneAndDelete({ _id: id, userId });
        if (!investment) {
            return Response.json({
                status: false,
                message: "Investment not found.",
            }, { status: 404 });
        }

        return Response.json({
            status: true,
            message: "Investment deleted successfully.",
            data: investment,
        });
    } catch (error) {
        const isAuthError = error.message === "Unauthorized";
        return Response.json(
            {
                status: false,
                message: isAuthError ? "Unauthorized" : error.message,
            },
            {
                status: isAuthError ? 401 : 500,
            }
        );
    }
}