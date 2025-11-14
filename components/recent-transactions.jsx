"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { IndianRupee } from "lucide-react"

export default function RecentTransactions() {
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchTransactions()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const fetchTransactions = async () => {
    try {
      const token = localStorage.getItem("token")
      const now = new Date()
      const startDate = new Date(now.getFullYear(), now.getMonth(), 1).toISOString()
      const endDate = now.toISOString()

      const [incomeRes, expenseRes] = await Promise.all([
        fetch(`/api/incomes?startDate=${startDate}&endDate=${endDate}`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`/api/expenses?startDate=${startDate}&endDate=${endDate}`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ])

      const [incomeData, expenseData] = await Promise.all([incomeRes.json(), expenseRes.json()])

      const combined = [
        ...(incomeData.data?.map((i) => ({ ...i, type: "income" })) || []),
        ...(expenseData.data?.map((e) => ({ ...e, type: "expense" })) || []),
      ]
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, 5)

      setTransactions(combined)
    } catch (error) {
      console.error("Error fetching transactions:", error)
    } finally {
      setLoading(false)
    }
  }

  // Helper for formatting as INR with icon
  function formatINR(amount) {
    if (typeof amount !== "number" || isNaN(amount)) amount = 0
    return (
      <span className="inline-flex items-center gap-1">
        <IndianRupee className="inline-block h-4 w-4 -mt-0.5" aria-label="INR" />
        {Number(amount).toLocaleString("en-IN", {
          style: "decimal",
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}
      </span>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Transactions</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {loading ? (
            <p className="text-muted-foreground">Loading...</p>
          ) : transactions.length === 0 ? (
            <p className="text-muted-foreground">No transactions yet</p>
          ) : (
            transactions.map((t) => (
              <div
                key={t._id}
                className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
              >
                <div className="flex-1">
                  <p className="text-foreground font-medium">{t.source || t.category}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(t.date).toLocaleDateString()}
                  </p>
                  {t.note && (
                    <div>
                      <span className="text-muted-foreground">{t.note}</span>
                    </div>
                  )}
                </div>
                <span
                  className={`font-semibold ${
                    t.source ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"
                  } flex items-center gap-1`}
                >
                  {t.source ? "+" : "-"}
                  {formatINR(Number(t.amount))}
                </span>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  )
}
