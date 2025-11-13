"use client"

import { Card, CardContent } from "@/components/ui/card"

function InrIcon({ className }) {
  // A simple Rupee (₹) SVG icon for INR currency
  return (
    <svg
      className={className}
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
    >
      <text x="2" y="16" fontSize="16" fontFamily="Arial" fill="currentColor">₹</text>
    </svg>
  )
}

export default function StatsOverview({ stats, loading }) {
  const statCards = [
    {
      label: "Total Income",
      value: stats.totalIncome,
      color: "text-green-600 dark:text-green-400",
      bgColor: "bg-green-50 dark:bg-green-950/30",
      borderColor: "border-green-200 dark:border-green-800",
      currency: true,
    },
    {
      label: "Total Expense",
      value: stats.totalExpense,
      color: "text-red-600 dark:text-red-400",
      bgColor: "bg-red-50 dark:bg-red-950/30",
      borderColor: "border-red-200 dark:border-red-800",
      currency: true,
    },
    {
      label: "Savings",
      value: stats.totalSavings,
      color: "text-blue-600 dark:text-blue-400",
      bgColor: "bg-blue-50 dark:bg-blue-950/30",
      borderColor: "border-blue-200 dark:border-blue-800",
      currency: true,
    },
    {
      label: "Savings Rate",
      value: `${stats.savingsRate}%`,
      color: "text-amber-600 dark:text-amber-400",
      bgColor: "bg-amber-50 dark:bg-amber-950/30",
      borderColor: "border-amber-200 dark:border-amber-800",
      currency: false,
    },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {statCards.map((stat) => (
        <Card key={stat.label} className={`${stat.bgColor} border ${stat.borderColor}`}>
          <CardContent className="pt-6">
            <div className="text-sm font-medium text-muted-foreground">{stat.label}</div>
            <div className={`text-2xl font-bold mt-2 flex items-center gap-1 ${stat.color}`}>
              {typeof stat.value === "number" && stat.currency ? (
                <>
                  <InrIcon className="inline w-6 h-6" />
                  {stat.value.toFixed(2)}
                </>
              ) : (
                stat.value
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
