"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { format } from "date-fns"
import { CalendarIcon, TrendingUp, TrendingDown, IndianRupee } from "lucide-react"
import DashboardLayout from "@/components/dashboard-layout"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog"
import {
  Label
} from "@/components/ui/label"
import {
  Input
} from "@/components/ui/input"
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select"
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table"
import {
  Skeleton
} from "@/components/ui/skeleton"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"
import { CURRENCIES, formatCurrency as originalFormatCurrency } from "@/lib/currencies"
import { Badge } from "@/components/ui/badge"

// Removed typescript interface, replaced all Investment typings with plain JS

const INVESTMENT_TYPES = [
  { value: "stocks", label: "Stocks" },
  { value: "crypto", label: "Cryptocurrency" },
  { value: "bonds", label: "Bonds" },
  { value: "mutual_funds", label: "Mutual Funds" },
  { value: "real_estate", label: "Real Estate" },
  { value: "commodities", label: "Commodities" },
  { value: "other", label: "Other" },
]

// Helper to always format in INR regardless of the currency param passed
function formatCurrency(amount) {
  // Hardcoding INR symbol and locale for India
  try {
    if (typeof amount !== "number" || isNaN(amount)) amount = 0
    // Format with INR symbol, rupee sign, and two decimals.
    return (
      <span className="inline-flex items-center gap-1">
        <IndianRupee className="inline-block h-4 w-4 -mt-0.5" aria-label="INR" />
        {amount.toLocaleString("en-IN", {
          style: "decimal",
          minimumFractionDigits: 2, 
          maximumFractionDigits: 2,
        })}
      </span>
    )
  } catch {
    return (
      <span className="inline-flex items-center gap-1">
        <IndianRupee className="inline-block h-4 w-4 -mt-0.5" aria-label="INR" />
        0.00
      </span>
    )
  }
}

export default function InvestmentsPage() {
  const router = useRouter()
  const [userName, setUserName] = useState("")
  const [investments, setInvestments] = useState([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalInvested: 0,
    totalCurrentValue: 0,
    totalProfitLoss: 0,
    profitLossPercent: 0,
  })

  // For add/edit dialog
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  // Remove currency from formData and default to "INR"
  const [formData, setFormData] = useState({
    type: "stocks",
    name: "",
    symbol: "",
    amount: "",
    quantity: "",
    purchasePrice: "",
    currentValue: "",
    purchaseDate: new Date(),
    note: "",
  })

  // For delete confirmation
  const [deleteId, setDeleteId] = useState(null)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)

  useEffect(() => {
    const token = localStorage.getItem("token")
    const name = localStorage.getItem("userName")

    if (!token) {
      router.push("/login")
      return
    }

    setUserName(name || "User")
    fetchInvestments()
    fetchStats()
    // eslint-disable-next-line
  }, [router])

  const fetchInvestments = async () => {
    setLoading(true)
    try {
      const token = localStorage.getItem("token")
      const response = await fetch("/api/investment", {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await response.json()
      if (data.success) {
        setInvestments(data.data || [])
      }
    } catch (error) {
      console.error("Error fetching investments:", error)
    } finally {
      setLoading(false)
    }
  }

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem("token")
      const response = await fetch("/api/investment/stats", {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await response.json()
      if (data.success) {
        setStats(data.data)
      }
    } catch (error) {
      console.error("Error fetching stats:", error)
    }
  }

  const handleOpenDialog = (investment) => {
    if (investment) {
      setEditingId(investment._id)
      setFormData({
        type: investment.type,
        name: investment.name,
        symbol: investment.symbol || "",
        amount: investment.amount.toString(),
        quantity: investment.quantity !== undefined ? investment.quantity.toString() : "",
        purchasePrice: investment.purchasePrice.toString(),
        currentValue: investment.currentValue.toString(),
        purchaseDate: new Date(investment.purchaseDate),
        note: investment.note || "",
      })
    } else {
      setEditingId(null)
      setFormData({
        type: "stocks",
        name: "",
        symbol: "",
        amount: "",
        quantity: "",
        purchasePrice: "",
        currentValue: "",
        purchaseDate: new Date(),
        note: "",
      })
    }
    setIsDialogOpen(true)
  }

  const handleCloseDialog = () => {
    setIsDialogOpen(false)
    setEditingId(null)
  }

  const handleSave = async () => {
    try {
      const token = localStorage.getItem("token")
      const endpoint = editingId ? `/api/investments/${editingId}` : "/api/investments"
      const method = editingId ? "PUT" : "POST"

      // Always use INR for currency when saving
      const payload = {
        type: formData.type,
        name: formData.name,
        symbol: formData.symbol,
        amount: parseFloat(formData.amount),
        quantity: formData.quantity ? parseFloat(formData.quantity) : undefined,
        purchasePrice: parseFloat(formData.purchasePrice),
        currentValue: formData.currentValue ? parseFloat(formData.currentValue) : parseFloat(formData.amount),
        currency: "INR",
        purchaseDate: formData.purchaseDate.toISOString(),
        note: formData.note,
      }

      const response = await fetch(endpoint, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      })

      if (response.ok) {
        handleCloseDialog()
        fetchInvestments()
        fetchStats()
      }
    } catch (error) {
      console.error("Error saving investment:", error)
    }
  }

  const handleDelete = async () => {
    if (!deleteId) return
    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`/api/investments/${deleteId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      })

      if (response.ok) {
        setInvestments(investments.filter((inv) => inv._id !== deleteId))
        setDeleteId(null)
        setIsDeleteOpen(false)
        fetchStats()
      }
    } catch (error) {
      console.error("Error deleting investment:", error)
    }
  }

  // Helper functions for safe value toFixed
  function safeToFixed(value, digits = 2, fallback = "0.00") {
    if (typeof value === "number" && !isNaN(value)) {
      return value.toFixed(digits)
    }
    if (typeof value === "string" && value.length > 0 && !isNaN(Number(value))) {
      return Number(value).toFixed(digits)
    }
    return fallback
  }

  function safeAbsToFixed(value, digits = 2, fallback = "0.00") {
    if (typeof value === "number" && !isNaN(value)) {
      return Math.abs(value).toFixed(digits)
    }
    if (typeof value === "string" && value.length > 0 && !isNaN(Number(value))) {
      return Math.abs(Number(value)).toFixed(digits)
    }
    return fallback
  }

  return (
    <DashboardLayout userName={userName}>
      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={(open) => !open && handleCloseDialog()}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit Investment" : "Add New Investment"}</DialogTitle>
            <DialogDescription>
              {editingId ? "Update investment details" : "Add a new investment to your portfolio"}
            </DialogDescription>
          </DialogHeader>
          <form
            className="grid gap-4 py-4"
            onSubmit={(e) => {
              e.preventDefault()
              handleSave()
            }}
          >
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="type" className="mb-1 block">Investment Type</Label>
                <Select value={formData.type} onValueChange={(val) => setFormData({ ...formData, type: val })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {INVESTMENT_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name" className="mb-1 block">Investment Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Apple Inc."
                  required
                />
              </div>
              <div>
                <Label htmlFor="symbol" className="mb-1 block">Symbol/Ticker (Optional)</Label>
                <Input
                  id="symbol"
                  value={formData.symbol}
                  onChange={(e) => setFormData({ ...formData, symbol: e.target.value })}
                  placeholder="e.g., AAPL"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="amount" className="mb-1 block">Total Amount Invested</Label>
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  placeholder="0.00"
                  required
                />
              </div>
              <div>
                <Label htmlFor="quantity" className="mb-1 block">Quantity (Optional)</Label>
                <Input
                  id="quantity"
                  type="number"
                  step="0.001"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                  placeholder="0"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="purchasePrice" className="mb-1 block">Purchase Price per Unit</Label>
                <Input
                  id="purchasePrice"
                  type="number"
                  step="0.01"
                  value={formData.purchasePrice}
                  onChange={(e) => setFormData({ ...formData, purchasePrice: e.target.value })}
                  placeholder="0.00"
                  required
                />
              </div>
              <div>
                <Label htmlFor="currentValue" className="mb-1 block">Current Total Value</Label>
                <Input
                  id="currentValue"
                  type="number"
                  step="0.01"
                  value={formData.currentValue}
                  onChange={(e) => setFormData({ ...formData, currentValue: e.target.value })}
                  placeholder="Leave empty to use invested amount"
                />
              </div>
            </div>

            <div>
              <Label className="mb-1 block">Purchase Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !formData.purchaseDate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {formData.purchaseDate ? format(formData.purchaseDate, "PPP") : <span>Pick a date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={formData.purchaseDate}
                    onSelect={(date) => date && setFormData({ ...formData, purchaseDate: date })}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div>
              <Label htmlFor="note" className="mb-1 block">Note (Optional)</Label>
              <Input
                id="note"
                value={formData.note}
                onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                placeholder="Add notes about this investment"
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={handleCloseDialog}>
                Cancel
              </Button>
              <Button type="submit">
                {editingId ? "Update Investment" : "Add Investment"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteOpen} onOpenChange={(open) => !open && setIsDeleteOpen(false)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Investment?</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this investment? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Investment Portfolio</h1>
            <p className="text-muted-foreground mt-1">Manage and track your investments</p>
          </div>
          <Button onClick={() => handleOpenDialog()}>Add Investment</Button>
        </div>

        {/* Portfolio Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800">
            <CardContent className="pt-6">
              <div className="text-sm font-medium text-muted-foreground">Total Invested</div>
              <div className="text-2xl font-bold text-blue-600 dark:text-blue-400 mt-2">
                <IndianRupee className="inline-block h-5 w-5 -mt-1" aria-label="INR" />
                {safeToFixed(stats?.totalInvested, 2, "0.00")}
              </div>
            </CardContent>
          </Card>
          <Card className="bg-purple-50 dark:bg-purple-950/30 border-purple-200 dark:border-purple-800">
            <CardContent className="pt-6">
              <div className="text-sm font-medium text-muted-foreground">Current Value</div>
              <div className="text-2xl font-bold text-purple-600 dark:text-purple-400 mt-2">
                <IndianRupee className="inline-block h-5 w-5 -mt-1" aria-label="INR" />
                {safeToFixed(stats?.totalCurrentValue, 2, "0.00")}
              </div>
            </CardContent>
          </Card>
          <Card className={`${(typeof stats?.totalProfitLoss === "number" && stats.totalProfitLoss >= 0) ? 'bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-800' : 'bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800'}`}>
            <CardContent className="pt-6">
              <div className="text-sm font-medium text-muted-foreground">Profit/Loss</div>
              <div className={`text-2xl font-bold mt-2 flex items-center gap-1 ${(typeof stats?.totalProfitLoss === "number" && stats.totalProfitLoss >= 0) ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                {(typeof stats?.totalProfitLoss === "number" && stats.totalProfitLoss >= 0) ? <TrendingUp className="h-5 w-5" /> : <TrendingDown className="h-5 w-5" />}
                <IndianRupee className="inline-block h-5 w-5 -mt-1" aria-label="INR" />
                {safeAbsToFixed(stats?.totalProfitLoss, 2, "0.00")}
              </div>
            </CardContent>
          </Card>
          <Card className={`${(typeof stats?.profitLossPercent === "number" && stats.profitLossPercent >= 0) ? 'bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-800' : 'bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800'}`}>
            <CardContent className="pt-6">
              <div className="text-sm font-medium text-muted-foreground">Return</div>
              <div className={`text-2xl font-bold mt-2 ${(typeof stats?.profitLossPercent === "number" && stats.profitLossPercent >= 0) ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                {(typeof stats?.profitLossPercent === "number" && stats.profitLossPercent >= 0) ? '+' : ''}{safeToFixed(stats?.profitLossPercent, 2, "0.00")}%
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Investments Table */}
        <Card>
          <CardHeader>
            <CardTitle>Your Investments</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Type</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead className="text-right">Invested</TableHead>
                    <TableHead className="text-right">Current Value</TableHead>
                    <TableHead className="text-right">Profit/Loss</TableHead>
                    <TableHead className="text-right">Return %</TableHead>
                    <TableHead className="text-center">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    [...Array(3)].map((_, idx) => (
                      <TableRow key={idx}>
                        {Array(7).fill(0).map((_, i) => (
                          <TableCell key={i}><Skeleton className="h-5 w-full" /></TableCell>
                        ))}
                      </TableRow>
                    ))
                  ) : investments.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center text-muted-foreground">
                        No investments yet. Click "Add Investment" to get started.
                      </TableCell>
                    </TableRow>
                  ) : (
                    investments.map((inv) => {
                      // guard against undefined/null investment values
                      const hasAmount = typeof inv.amount === "number" && !isNaN(inv.amount)
                      const hasCurrentValue = typeof inv.currentValue === "number" && !isNaN(inv.currentValue)
                      const amount = hasAmount ? inv.amount : 0
                      const currentValue = hasCurrentValue ? inv.currentValue : 0
                      const profitLoss = currentValue - amount
                      const profitLossPercent = amount > 0 ? (profitLoss / amount) * 100 : 0
                      const isProfit = profitLoss >= 0

                      return (
                        <TableRow key={inv._id} className="hover:bg-muted/50">
                          <TableCell>
                            <Badge variant="outline">
                              {(INVESTMENT_TYPES.find(t => t.value === inv.type) && INVESTMENT_TYPES.find(t => t.value === inv.type).label) || inv.type}
                            </Badge>
                          </TableCell>
                          <TableCell className="font-medium">
                            <div>
                              <p className="text-foreground">{inv.name}</p>
                              {inv.symbol && <p className="text-xs text-muted-foreground">{inv.symbol}</p>}
                            </div>
                          </TableCell>
                          <TableCell className="text-right text-foreground">
                            {typeof inv.amount === "number" && !isNaN(inv.amount)
                              ? formatCurrency(inv.amount)
                              : formatCurrency(0)}
                          </TableCell>
                          <TableCell className="text-right text-foreground">
                            {typeof inv.currentValue === "number" && !isNaN(inv.currentValue)
                              ? formatCurrency(inv.currentValue)
                              : formatCurrency(0)}
                          </TableCell>
                          <TableCell className={`text-right font-semibold ${isProfit ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                            {isProfit ? '+' : ''}
                            {formatCurrency(profitLoss)}
                          </TableCell>
                          <TableCell className={`text-right font-semibold ${isProfit ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                            {isProfit ? '+' : ''}{safeToFixed(profitLossPercent, 2, "0.00")}%
                          </TableCell>
                          <TableCell className="text-center">
                            <div className="flex gap-2 justify-center">
                              <Button size="sm" variant="secondary" onClick={() => handleOpenDialog(inv)}>
                                Edit
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => {
                                  setDeleteId(inv._id)
                                  setIsDeleteOpen(true)
                                }}
                              >
                                Delete
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      )
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
