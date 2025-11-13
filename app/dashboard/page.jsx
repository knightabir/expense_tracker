"use client";
import { useEffect, useState, useCallback } from "react";
import DashboardLayout from "@/components/dashboard-layout";
import QuickAddWidget from "@/components/quick-add-widget";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { IndianRupee, TrendingUp, TrendingDown } from "lucide-react"; // Use INR icon
import StatsOverview from "@/components/stats-overview";
import RecentTransactions from "@/components/recent-transactions";

export default function DashboardPage() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [stats, setStats] = useState({});
  const [investmentStats, setInvestmentStats] = useState({
    totalCurrentValue: 0,
    totalInvestments: 0,
    totalProfitLoss: 0,
    profitLossPercent: 0,
    totalInvested: 0,
  });
  const [loading, setLoading] = useState(true);

  const currencySymbol = "₹"; // Statistically use INR everywhere

  const router = useRouter();

  // Secure - check authentication and fetch all necessary data
  useEffect(() => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("token");
      if (!token) {
        router.replace("/login");
        return;
      }
      setFirstName(localStorage.getItem("firstName") || "");
      setLastName(localStorage.getItem("lastName") || "");
      // Always override currency in storage to INR
      localStorage.setItem("currency", "INR");
      fetchAllStats(token);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fetch both stats and investment summary
  const fetchAllStats = useCallback(async (token) => {
    setLoading(true);
    try {
      // Fetch financial overview
      const statsRes = await fetch("/api/stats?period=1-month", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const statsJson = await statsRes.json();
      if (statsJson.success) {
        setStats(statsJson.data || {});
      } else {
        setStats({});
      }

      // Fetch investment summary
      const investRes = await fetch("/api/investment/summary", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const investJson = await investRes.json();
      if (investJson.success) {
        setInvestmentStats({
          totalCurrentValue: investJson.data?.totalCurrentValue ?? 0,
          totalInvestments: investJson.data?.totalInvestments ?? 0,
          totalProfitLoss: investJson.data?.totalProfitLoss ?? 0,
          profitLossPercent: investJson.data?.profitLossPercent ?? 0,
          totalInvested: investJson.data?.totalInvested ?? 0,
        });
      } else {
        setInvestmentStats({
          totalCurrentValue: 0,
          totalInvestments: 0,
          totalProfitLoss: 0,
          profitLossPercent: 0,
          totalInvested: 0,
        });
      }
    } catch (error) {
      setStats({});
      setInvestmentStats({
        totalCurrentValue: 0,
        totalInvestments: 0,
        totalProfitLoss: 0,
        profitLossPercent: 0,
        totalInvested: 0,
      });
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  const userName = `${firstName} ${lastName}`.trim();

  // Called after quickAdd to refresh
  const handleTransactionAdded = () => {
    const token = localStorage.getItem("token");
    if (token) {
      fetchAllStats(token);
    }
  };

  return (
    <DashboardLayout userName={userName}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            Welcome back, {userName || "User"}
          </h1>
          <p className="text-muted-foreground mt-1">
            Here's your financial overview
          </p>
        </div>

        <QuickAddWidget onTransactionAdded={handleTransactionAdded} />

        {/* Net Worth Card */}
        <Card className="bg-linear-to-br from-purple-50 to-blue-50 dark:from-purple-950/30 dark:to-blue-950/30 border-purple-200 dark:border-purple-800">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Net Worth</p>
                <h2 className="text-4xl font-bold text-purple-600 dark:text-purple-400 mt-2">
                  {loading
                    ? <span className="opacity-50">...</span>
                    : `${currencySymbol}${stats.netWorth?.toFixed(2) || '0.00'}`}
                </h2>
                <p className="text-xs text-muted-foreground mt-1">
                  Savings + Investments
                </p>
              </div>
              <div className="h-16 w-16 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                <IndianRupee className="h-8 w-8 text-purple-600 dark:text-purple-400" /> {/* Changed icon */}
              </div>
            </div>
          </CardContent>
        </Card>

        <StatsOverview stats={stats} loading={loading} />

        {/* Investment Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Portfolio Value */}
          <Card className="bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Portfolio Value</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                {loading
                  ? <span className="opacity-50">...</span>
                  : `${currencySymbol}${investmentStats.totalCurrentValue?.toFixed(2) || '0.00'}`}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {investmentStats.totalInvestments || 0} investments
              </p>
            </CardContent>
          </Card>

          {/* Investment Returns */}
          <Card className={`${investmentStats.totalProfitLoss >= 0 ? 'bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-800' : 'bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800'}`}>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Investment Returns</CardTitle>
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold flex items-center gap-2 ${investmentStats.totalProfitLoss >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                {investmentStats.totalProfitLoss >= 0
                  ? <TrendingUp className="h-5 w-5" />
                  : <TrendingDown className="h-5 w-5" />
                }
                {loading ? (
                  <span className="opacity-50">...</span>
                ) : (
                  <>
                    {investmentStats.totalProfitLoss >= 0 ? '+' : ''}
                    {currencySymbol}{investmentStats.totalProfitLoss?.toFixed(2) || '0.00'}
                  </>
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {loading
                  ? <span className="opacity-50">...</span>
                  : (
                    <>
                      {investmentStats.profitLossPercent >= 0 ? '+' : ''}
                      {investmentStats.profitLossPercent?.toFixed(2) || '0.00'}% return
                    </>
                  )
                }
              </p>
            </CardContent>
          </Card>

          {/* Total Invested */}
          <Card className="bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Invested</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-amber-600 dark:text-amber-400">
                {loading
                  ? <span className="opacity-50">...</span>
                  : `${currencySymbol}${investmentStats.totalInvested?.toFixed(2) || '0.00'}`}
              </div>
              <Link href="/investments">
                <Button variant="link" className="text-xs p-0 h-auto mt-1">
                  View Portfolio →
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
        <RecentTransactions />
      </div>
    </DashboardLayout>
  );
}