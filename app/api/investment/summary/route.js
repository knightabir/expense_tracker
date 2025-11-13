import { getTokenFromRequest, verifyToken } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Investment from "@/models/Investment";
import Income from "@/models/Income";
import Expense from "@/models/Expense";

// Helper to do auth & get userId; throws on failure.
async function requireAuth(req) {
    const token = getTokenFromRequest(req);
    const decoded = verifyToken(token || "");
    if (!decoded) {
        throw new Error("Unauthorized");
    }
    return decoded.userId;
}

/**
 * Get the summary data for the current authenticated user.
 * - Total Income
 * - Total Expense
 * - Savings
 * - Savings Rate
 * - Investment stats: totalInvested, totalCurrentValue, totalProfitLoss, profitLossPercent, totalInvestments
 */
export async function GET(req) {
    try {
        await connectDB();
        const userId = await requireAuth(req);

        // Fetch total income
        const incomes = await Income.find({ userId });
        const totalIncome = incomes.reduce((sum, inc) => sum + (inc.amount || 0), 0);

        // Fetch total expense
        const expenses = await Expense.find({ userId });
        const totalExpense = expenses.reduce((sum, exp) => sum + (exp.amount || 0), 0);

        // Fetch investments
        const investments = await Investment.find({ userId });

        // Total invested = sum of amount for all investments
        const totalInvested = investments.reduce((sum, inv) => sum + (inv.amount || 0), 0);

        // Total current value = sum of currentValue (if present, else fall back to amount)
        const totalCurrentValue = investments.reduce((sum, inv) => sum + (inv.currentValue != null ? inv.currentValue : inv.amount || 0), 0);

        // Profit/Loss = Total current value - Total invested
        const totalProfitLoss = totalCurrentValue - totalInvested;

        // Profit/Loss Percent = (Profit/Loss) / totalInvested * 100, safe for divide by zero
        const profitLossPercent =
            totalInvested > 0 ? (totalProfitLoss / totalInvested) * 100 : 0;

        // Savings = income - expense
        const savings = totalIncome - totalExpense;

        // Savings rate = (savings / totalIncome) * 100
        const savingsRate = totalIncome > 0 ? (savings / totalIncome) * 100 : 0;

        return Response.json({
            success: true,
            data: {
                totalIncome,
                totalExpense,
                savings,
                savingsRate,
                totalInvested,
                totalCurrentValue,
                totalProfitLoss,
                profitLossPercent,
                totalInvestments: investments.length,
            }
        });
    } catch (error) {
        const isAuthError = error.message === "Unauthorized";
        return Response.json({
            success: false,
            message: isAuthError ? "Unauthorized" : error.message,
        }, {
            status: isAuthError ? 401 : 500
        });
    }
}