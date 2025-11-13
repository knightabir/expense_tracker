"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"

// REMOVE getCurrencySymbol and always use INR ("₹")

export default function AnalyticsPage() {
  const router = useRouter()
  const [userName, setUserName] = useState("")
  const [period, setPeriod] = useState("1-month")
  const [stats, setStats] = useState(null)
  const [insights, setInsights] = useState("")
  const [investmentStats, setInvestmentStats] = useState(null)
  const [loading, setLoading] = useState(true)
  // Currency and symbol are fixed to INR and ₹
  const [currency, setCurrency] = useState("INR")

  useEffect(() => {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null
    const name = typeof window !== "undefined" ? localStorage.getItem("userName") : null
    // Always set localCurrency to INR
    let localCurrency = "INR"
    if (typeof window !== "undefined") {
      localStorage.setItem("currency", "INR")
    }
    setCurrency("INR")
    if (!token) {
      router.push("/login")
      return
    }

    setUserName(name || "User")
    fetchData()
  }, [period, router])

  const fetchData = async () => {
    setLoading(true)
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null

      // Fetch stats
      let statsRes
      try {
        statsRes = await fetch(`/api/stats?period=${period}`, {
          headers: { Authorization: `Bearer ${token}` },
        })
      } catch (err) {
        statsRes = null
      }
      
      if (statsRes && statsRes.ok) {
        const statsData = await statsRes.json()
        if (statsData && statsData.success && statsData.data) {
          setStats(statsData.data)
          // Set currency in localStorage and update state to INR always
          if (typeof window !== "undefined") {
            localStorage.setItem('currency', "INR")
            setCurrency("INR")
          }
        } else {
          setStats(null)
        }
      } else {
        setStats(null)
        if (statsRes) {
          console.error("Stats API error:", statsRes.status)
        }
      }

      // Fetch insights (optional - don't fail if not available)
      try {
        const insightsRes = await fetch(`/api/insights?period=${period}`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        if (insightsRes.ok) {
          const insightsData = await insightsRes.json()
          if (insightsData && insightsData.success && insightsData.data && insightsData.data.content) {
            setInsights(insightsData.data.content)
          } else {
            setInsights("")
          }
        } else {
          setInsights("")
        }
      } catch (err) {
        setInsights("")
        console.log("Insights not available")
      }

      // Fetch investment stats (optional - don't fail if not available)
      try {
        const investmentRes = await fetch(`/api/investment/stats`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        if (investmentRes.ok) {
          const investmentData = await investmentRes.json()
          if (investmentData && investmentData.success && investmentData.data) {
            setInvestmentStats(investmentData.data)
          } else {
            setInvestmentStats(null)
          }
        } else {
          setInvestmentStats(null)
        }
      } catch (err) {
        setInvestmentStats(null)
        console.log("Investment stats not available")
      }
    } catch (error) {
      setStats(null)
      setInsights("")
      setInvestmentStats(null)
      console.error("Error fetching analytics data:", error)
    } finally {
      setLoading(false)
    }
  }

  // Don't access stats if null/undefined
  if (!stats) {
    return (
      <DashboardLayout userName={userName}>
        <div className="text-center text-muted-foreground">Loading analytics...</div>
      </DashboardLayout>
    )
  }

  // Always INR
  const currencySymbol = "₹"

  const monthlyDataObj = stats && stats.monthlyData ? stats.monthlyData : {}
  const monthlyDataArray = Object.entries(monthlyDataObj).map(([month, data]) => ({
    month: month,
    income: (data && typeof data.income === "number") ? data.income : 0,
    expense: (data && typeof data.expense === "number") ? data.expense : 0,
    savings: (data && typeof data.savings === "number") ? data.savings : 0,
  }))

  const categoryObj = stats && stats.categoryBreakdown ? stats.categoryBreakdown : {}
  const categoryDataArray = Object.entries(categoryObj).map(([category, amount]) => ({
    name: category,
    value: typeof amount === "number" ? amount : 0,
  }))

  const colors = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4", "#f97316", "#ec4899"]

  const safeStatsValue = (val) => {
    return typeof val === "number" && !isNaN(val) ? val : 0
  }

  const safeToFixed = (val, digits = 2) => {
    if (typeof val === "number" && !isNaN(val)) {
      return val.toFixed(digits)
    }
    return "0.00"
  }

  // Helper for safely reading and presenting investmentStats values
  const safeInvestmentStatsValue = (key, digits = 2) => {
    if (investmentStats && typeof investmentStats[key] === "number" && !isNaN(investmentStats[key])) {
      return investmentStats[key].toFixed(digits)
    }
    return "0.00"
  }
  const safeProfitLossPercent = () => {
    if (investmentStats && typeof investmentStats.profitLossPercent === "number" && !isNaN(investmentStats.profitLossPercent)) {
      return investmentStats.profitLossPercent >= 0 ? `+${investmentStats.profitLossPercent.toFixed(2)}` : investmentStats.profitLossPercent.toFixed(2)
    }
    return "0.00"
  }
  const getProfitLossSign = () => {
    if (investmentStats && typeof investmentStats.totalProfitLoss === "number" && !isNaN(investmentStats.totalProfitLoss)) {
      return investmentStats.totalProfitLoss >= 0 ? "+" : ""
    }
    return ""
  }

  return (
    <DashboardLayout userName={userName}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Financial Analytics</h1>
            <p className="text-muted-foreground mt-1">Comprehensive financial insights and trends</p>
          </div>
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="px-4 py-2 bg-card border border-border rounded text-foreground"
          >
            <option value="1-month">This Month</option>
            <option value="3-months">Last 3 Months</option>
            <option value="6-months">Last 6 Months</option>
          </select>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-800">
            <CardContent className="pt-6">
              <div className="text-sm font-medium text-muted-foreground">Total Income</div>
              <div className="text-2xl font-bold text-green-600 dark:text-green-400 mt-2">
                {currencySymbol}{safeToFixed(stats.totalIncome, 2)}
              </div>
            </CardContent>
          </Card>
          <Card className="bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800">
            <CardContent className="pt-6">
              <div className="text-sm font-medium text-muted-foreground">Total Expenses</div>
              <div className="text-2xl font-bold text-red-600 dark:text-red-400 mt-2">
                {currencySymbol}{safeToFixed(stats.totalExpense, 2)}
              </div>
            </CardContent>
          </Card>
          <Card className="bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800">
            <CardContent className="pt-6">
              <div className="text-sm font-medium text-muted-foreground">Total Savings</div>
              <div className="text-2xl font-bold text-blue-600 dark:text-blue-400 mt-2">
                {currencySymbol}{safeToFixed(stats.totalSavings, 2)}
              </div>
            </CardContent>
          </Card>
          <Card className="bg-purple-50 dark:bg-purple-950/30 border-purple-200 dark:border-purple-800">
            <CardContent className="pt-6">
              <div className="text-sm font-medium text-muted-foreground">Net Worth</div>
              <div className="text-2xl font-bold text-purple-600 dark:text-purple-400 mt-2">
                {currencySymbol}{safeToFixed(stats.netWorth, 2)}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Income vs Expense Trend</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={monthlyDataArray}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="month" className="text-muted-foreground" />
                  <YAxis className="text-muted-foreground" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                    formatter={(value, name, props) => {
                      if (typeof value === "number" && !isNaN(value)) {
                        return [`${currencySymbol}${value.toFixed(2)}`, name]
                      }
                      return [`${currencySymbol}0.00`, name]
                    }}
                  />
                  <Legend />
                  <Line type="monotone" dataKey="income" stroke="#10b981" strokeWidth={2} />
                  <Line type="monotone" dataKey="expense" stroke="#ef4444" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Expense Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={categoryDataArray}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={(entry) => {
                      if (!entry || typeof entry.value !== "number") return `${entry && entry.name ? entry.name : "?"}: ${currencySymbol}0`
                      return `${entry.name}: ${currencySymbol}${Math.round(entry.value)}`
                    }}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {categoryDataArray.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                    formatter={(value) => {
                      if (typeof value === "number" && !isNaN(value)) {
                        return `${currencySymbol}${value.toFixed(2)}`
                      }
                      return `${currencySymbol}0.00`
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Monthly Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={monthlyDataArray}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="month" className="text-muted-foreground" />
                <YAxis className="text-muted-foreground" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                  formatter={(value, name, props) => {
                    if (typeof value === "number" && !isNaN(value)) {
                      return [`${currencySymbol}${value.toFixed(2)}`, name]
                    }
                    return [`${currencySymbol}0.00`, name]
                  }}
                />
                <Legend />
                <Bar dataKey="income" fill="#10b981" />
                <Bar dataKey="expense" fill="#ef4444" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {investmentStats && typeof investmentStats.totalInvestments === "number" && investmentStats.totalInvestments > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Investment Performance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
                  <p className="text-sm text-muted-foreground">Portfolio Value</p>
                  <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                    {currencySymbol}{safeInvestmentStatsValue('totalCurrentValue', 2)}
                  </p>
                </div>
                <div className="text-center p-4 bg-amber-50 dark:bg-amber-950/20 rounded-lg">
                  <p className="text-sm text-muted-foreground">Total Invested</p>
                  <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">
                    {currencySymbol}{safeInvestmentStatsValue('totalInvested', 2)}
                  </p>
                </div>
                <div className={`text-center p-4 rounded-lg ${
                  (investmentStats && typeof investmentStats.totalProfitLoss === "number" && investmentStats.totalProfitLoss >= 0)
                    ? 'bg-green-50 dark:bg-green-950/20'
                    : 'bg-red-50 dark:bg-red-950/20'
                }`}>
                  <p className="text-sm text-muted-foreground">Returns</p>
                  <p className={`text-2xl font-bold ${
                    (investmentStats && typeof investmentStats.totalProfitLoss === "number" && investmentStats.totalProfitLoss >= 0)
                      ? 'text-green-600 dark:text-green-400'
                      : 'text-red-600 dark:text-red-400'
                  }`}>
                    {getProfitLossSign()}{currencySymbol}{safeInvestmentStatsValue('totalProfitLoss', 2)}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {safeProfitLossPercent()}%
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>AI Financial Insights</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-muted-foreground whitespace-pre-wrap">
              {typeof insights === "string" && insights.length > 0
                ? insights
                : "No AI insights available. Configure your Replicate API key in Settings to enable AI-powered financial analysis."}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
