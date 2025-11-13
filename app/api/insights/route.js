import { verifyToken, getTokenFromRequest } from "@/lib/auth"

export async function GET(req) {
  try {
    // No DB connection or Insight schema needed here!
    const token = getTokenFromRequest(req)
    const decoded = verifyToken(token || "")

    if (!decoded) {
      return Response.json({ success: false, message: "Unauthorized" }, { status: 401 })
    }

    const url = new URL(req.url)
    const period = url.searchParams.get("period") || "1-month"

    // Dummy insight - static or template-based for now
    const insightContent = `Financial Insights for ${period}:

1. Your spending patterns show consistent behavior across categories.
2. Consider setting up automatic savings transfers to reach your financial goals.
3. Review your largest expense categories monthly to identify areas for potential savings.

Overall Assessment: Keep tracking your expenses and income to maintain financial awareness.`

    // Always "generate" new dummy insight for now
    return Response.json(
      {
        success: true,
        message: "Insights generated (dummy)",
        data: { content: insightContent, cached: false },
      },
      { status: 200 },
    )
  } catch (error) {
    return Response.json({ success: false, message: "Internal server error" }, { status: 500 })
  }
}
