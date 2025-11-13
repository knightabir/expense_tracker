import { getTokenFromRequest, verifyToken } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Expense from "@/models/Expense";
import Income from "@/models/Income";


export async function GET(req) {
  try {
    await connectDB();
    const token = getTokenFromRequest(req);
    const decoded = verifyToken(token || "");

    if (!decoded) {
      return Response.json({ status: false, message: "Unauthorized" }, { status: 401 });
    }

    const url = new URL(req.url);
    const period = url.searchParams.get("period") || "1-month";

    const monthsMap = {
      "1-month": 1,
      "3-months": 3,
      "6-months": 6,
    };

    const months = monthsMap[period] || 1;
    const now = new Date();
    const startDate = new Date(
      now.getFullYear(),
      now.getMonth() - (months - 1),
      1
    );
    const endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    const [incomes, expenses] = await Promise.all([
      Income.find({
        userId: decoded.userId,
        date: { $gte: startDate, $lte: endDate },
      }),
      Expense.find({
        userId: decoded.userId,
        date: { $gte: startDate, $lte: endDate },
      }),
    ]);

    const totalIncome = incomes.reduce((sum, i) => sum + i.amount, 0);
    const totalExpense = expenses.reduce((sum, e) => sum + e.amount, 0);

    const categoryBreakdown = {};
    expenses.forEach((exp) => {
      const key = exp.customName || exp.category;
      categoryBreakdown[key] = (categoryBreakdown[key] || 0) + exp.amount;
    });

    const monthlyData = {};
    for (let i = 0; i < months; i++) {
      const month = new Date(now.getFullYear(), now.getMonth() - (months - 1 - i), 1);
      const monthKey = month.toLocaleString("default", {
        month: "short",
        year: "numeric",
      });
      const monthStart = new Date(month.getFullYear(), month.getMonth(), 1);
      const monthEnd = new Date(month.getFullYear(), month.getMonth() + 1, 0);

      const monthIncome = incomes
        .filter((i) => i.date >= monthStart && i.date <= monthEnd)
        .reduce((sum, i) => sum + i.amount, 0);
      const monthExpense = expenses
        .filter((e) => e.date >= monthStart && e.date <= monthEnd)
        .reduce((sum, e) => sum + e.amount, 0);

      monthlyData[monthKey] = {
        income: monthIncome,
        expense: monthExpense,
        savings: monthIncome - monthExpense,
      };
    }

    const savingsRate =
      totalIncome > 0
        ? (((totalIncome - totalExpense) / totalIncome) * 100).toFixed(2)
        : "0";

    return Response.json(
      {
        success: true,
        message: "Stats fetched",
        data: {
          totalIncome,
          totalExpense,
          totalSavings: totalIncome - totalExpense,
          savingsRate: Number.parseFloat(savingsRate),
          categoryBreakdown,
          monthlyData,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    return Response.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
