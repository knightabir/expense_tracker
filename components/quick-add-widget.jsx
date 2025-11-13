"use client"

import { useState } from "react"
import { format } from "date-fns"
import { CalendarIcon, IndianRupee } from "lucide-react"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

const categories = [
  "Rent",
  "Groceries",
  "Utilities",
  "Transport",
  "Cigarette",
  "Entertainment",
  "Healthcare",
  "Education",
  "Other",
]

export default function QuickAddWidget({ onTransactionAdded }) {
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState(null)
  const [loading, setLoading] = useState(false)
  // No currency field; INR is hardcoded as the only/default
  const [formData, setFormData] = useState({
    source: "",
    category: "Groceries",
    customName: "",
    amount: "",
    date: new Date(),
    note: "",
  })

  const handleOpen = (type) => {
    setMode(type)
    setFormData({
      source: "",
      category: "Groceries",
      customName: "",
      amount: "",
      date: new Date(),
      note: "",
    })
    setOpen(true)
  }

  const handleClose = () => {
    setOpen(false)
    setMode(null)
    setLoading(false)
    setFormData({
      source: "",
      category: "Groceries",
      customName: "",
      amount: "",
      date: new Date(),
      note: "",
    })
  }

  const handleAddTransaction = async () => {
    if (!formData.amount || loading) return
    setLoading(true)
    try {
      const token = localStorage.getItem("token")
      const endpoint = mode === "income" ? "/api/incomes" : "/api/expenses"

      // Always save as INR; don't include currency in payload; static
      const payload =
        mode === "income"
          ? {
              source: formData.source,
              amount: Number.parseFloat(formData.amount),
              date: formData.date.toISOString(),
              note: formData.note,
            }
          : {
              category: formData.category,
              customName: formData.category === "Other" ? formData.customName : null,
              amount: Number.parseFloat(formData.amount),
              date: formData.date.toISOString(),
              note: formData.note,
            }

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      })

      if (response.ok) {
        handleClose()
        onTransactionAdded()
      }
    } catch (error) {
      console.error("Error adding transaction:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="shadow-sm">
      <CardHeader>
        <CardTitle>Quick Add</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex gap-4 mb-2 justify-center">
          <Dialog open={open} onOpenChange={v => { if (!v) handleClose(); }}>
            <DialogTrigger asChild>
              <Button
                variant="outline"
                className="hover:bg-red-600 hover:text-white dark:hover:bg-red-700"
                onClick={() => handleOpen("expense")}
                tabIndex={0}
              >
                Add Expense
              </Button>
            </DialogTrigger>
            <DialogTrigger asChild>
              <Button
                variant="outline"
                className="hover:bg-green-600 hover:text-white dark:hover:bg-green-700"
                onClick={() => handleOpen("income")}
                tabIndex={0}
              >
                Add Income
              </Button>
            </DialogTrigger>
            {mode && (
              <DialogContent className="max-w-md w-full rounded-xl shadow-xl p-0 overflow-hidden">
                <DialogHeader className="px-6 pt-6">
                  <DialogTitle>
                    {mode === "expense" ? "Add Expense" : "Add Income"}
                  </DialogTitle>
                  <DialogDescription>
                    {mode === "expense"
                      ? "Quickly log a new spending."
                      : "Quickly log a new income."}
                  </DialogDescription>
                </DialogHeader>
                {/* Remove form's onSubmit, control with Save button */}
                <form
                  className="p-6 pt-2 flex flex-col gap-4"
                  autoComplete="off"
                  noValidate
                  onSubmit={e => e.preventDefault()}
                >
                  {mode === "expense" ? (
                    <>
                      <div className="flex flex-col gap-1">
                        <Label htmlFor="category">Category</Label>
                        <Select
                          value={formData.category}
                          onValueChange={val => setFormData(prev => ({ ...prev, category: val }))}
                        >
                          <SelectTrigger id="category" className="w-full">
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectGroup>
                              {categories.map((cat) => (
                                <SelectItem key={cat} value={cat}>
                                  {cat}
                                </SelectItem>
                              ))}
                            </SelectGroup>
                          </SelectContent>
                        </Select>
                      </div>
                      {formData.category === "Other" && (
                        <div className="flex flex-col gap-1">
                          <Label htmlFor="customName">Custom Name</Label>
                          <Input
                            id="customName"
                            type="text"
                            value={formData.customName}
                            onChange={e => setFormData(prev => ({ ...prev, customName: e.target.value }))}
                            placeholder="e.g., Pet Supplies"
                          />
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="flex flex-col gap-1">
                      <Label htmlFor="source">Income Source</Label>
                      <Input
                        id="source"
                        type="text"
                        value={formData.source}
                        onChange={e => setFormData(prev => ({ ...prev, source: e.target.value }))}
                        placeholder="e.g., Salary, Freelance"
                      />
                    </div>
                  )}

                  {/* Remove currency option from amount row; use static INR symbol and icon */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1 col-span-2">
                      <Label htmlFor="amount" className="flex items-center gap-1">
                        Amount
                        <IndianRupee className="inline-block h-4 w-4 -mt-0.5 text-muted-foreground" aria-label="INR" />
                        <span className="text-xs text-muted-foreground">(INR)</span>
                      </Label>
                      <Input
                        id="amount"
                        type="number"
                        value={formData.amount}
                        onChange={e => setFormData(prev => ({ ...prev, amount: e.target.value }))}
                        placeholder="0.00"
                        step="0.01"
                        min="0"
                        required
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1">
                    <Label>Date</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn(
                            "justify-start text-left font-normal",
                            !formData.date && "text-muted-foreground"
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {formData.date ? format(formData.date, "PPP") : <span>Pick a date</span>}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar
                          mode="single"
                          selected={formData.date}
                          onSelect={(date) => date && setFormData(prev => ({ ...prev, date }))}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  </div>

                  <div className="flex flex-col gap-1">
                    <Label htmlFor="note">Note (optional)</Label>
                    <Input
                      id="note"
                      type="text"
                      value={formData.note}
                      onChange={e => setFormData(prev => ({ ...prev, note: e.target.value }))}
                      placeholder="Add a note"
                    />
                  </div>

                  <DialogFooter className="mt-2 flex flex-row gap-3 w-full">
                    <DialogClose asChild>
                      <Button
                        type="button"
                        variant="ghost"
                        className="flex-1 border border-gray-200"
                        onClick={handleClose}
                      >
                        Cancel
                      </Button>
                    </DialogClose>
                    <Button
                      type="button"
                      onClick={handleAddTransaction}
                      disabled={
                        loading ||
                        !formData.amount ||
                        (mode === "income" && !formData.source) ||
                        (mode === "expense" && formData.category === "Other" && !formData.customName)
                      }
                      className={`flex-1 ${
                        mode === "income"
                          ? "bg-green-600 hover:bg-green-700 dark:bg-green-600 dark:hover:bg-green-700"
                          : "bg-red-600 hover:bg-red-700 dark:bg-red-600 dark:hover:bg-red-700"
                      } text-white font-semibold tracking-wide`}
                    >
                      {loading
                        ? mode === "income"
                          ? "Saving Income..."
                          : "Saving Expense..."
                        : "Save"}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            )}
          </Dialog>
        </div>
      </CardContent>
    </Card>
  )
}
