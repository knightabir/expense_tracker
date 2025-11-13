import { getTokenFromRequest, verifyToken } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Income from "@/models/Income";

/**
 * GET    : /api/income         -> Fetch income (supports optional filters: source, date range, currency)  (requires verification)
 * POST   : /api/income         -> Create new income (requires verification)
 * PUT    : /api/income/{id}    -> Update income by id (requires verification)
 * DELETE : /api/income/{id}    -> Delete income by id (requires verification)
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

export async function GET(req) {
    try {
        await connectDB();
        const userId = await requireAuth(req);

        const url = new URL(req.url);

        const source = url.searchParams.get("source");
        const currency = url.searchParams.get("currency");
        const startDate = url.searchParams.get("startDate");
        const endDate = url.searchParams.get("endDate");

        const filter = { userId };
        if (source) {
            filter.source = source;
        }
        if (currency) {
            filter.currency = currency;
        }
        if (startDate && endDate) {
            filter.date = {
                $gte: new Date(startDate),
                $lte: new Date(endDate),
            };
        }

        const incomes = await Income.find(filter).sort({ date: -1 });

        return Response.json({
            status: true,
            message: "Incomes fetched successfully.",
            data: incomes,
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

export async function POST(req) {
    try {
        await connectDB();
        const userId = await requireAuth(req);

        const body = await req.json();
        const { source, amount, currency, date, note } = body;

        if (!source || !amount || !currency || !date) {
            return Response.json(
                { status: false, message: "Missing required fields. Required: source, amount, currency, date." },
                { status: 400 }
            );
        }

        const newIncome = await Income.create({
            userId,
            source,
            amount,
            currency,
            date,
            note: note || "",
        });

        return Response.json({
            status: true,
            message: "Income created successfully.",
            data: newIncome,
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

export async function PUT(req) {
    try {
        await connectDB();
        const userId = await requireAuth(req);

        const url = new URL(req.url);
        const id = url.searchParams.get("id");

        if (!id) {
            return Response.json(
                { status: false, message: "Income id is required." },
                { status: 400 }
            );
        }
        const body = await req.json();
        const { source, amount, currency, date, note } = body;

        if (!source || !amount || !currency || !date) {
            return Response.json(
                { status: false, message: "Missing required fields. Required: source, amount, currency, date." },
                { status: 400 }
            );
        }

        const updated = await Income.findOneAndUpdate(
            { _id: id, userId },
            { $set: { source, amount, currency, date, note } },
            { new: true }
        );

        if (!updated) {
            return Response.json(
                { status: false, message: "Income not found." },
                { status: 404 }
            );
        }

        return Response.json({
            status: true,
            message: "Income updated successfully.",
            data: updated,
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

export async function DELETE(req) {
    try {
        await connectDB();
        const userId = await requireAuth(req);

        const url = new URL(req.url);
        const id = url.searchParams.get("id");

        if (!id) {
            return Response.json(
                { status: false, message: "Income id is required." },
                { status: 400 }
            );
        }

        const deleted = await Income.findOneAndDelete({ _id: id, userId });

        if (!deleted) {
            return Response.json(
                { status: false, message: "Income not found." },
                { status: 404 }
            );
        }

        return Response.json({
            status: true,
            message: "Income deleted successfully.",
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
