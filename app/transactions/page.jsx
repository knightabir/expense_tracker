"use client"

import { useState, useEffect, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { IndianRupee } from "lucide-react";
import { CalendarIcon } from "lucide-react";
import { toast } from "sonner";
import DashboardLayout from "@/components/dashboard-layout";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

const CATEGORY_OPTIONS = [
  "Rent",
  "Groceries",
  "Utilities",
  "Transport",
  "Cigarette",
  "Entertainment",
  "Healthcare",
  "Education",
  "Other",
];

// Static currency code and symbol for INR
const DEFAULT_CURRENCY_CODE = "INR";
const DEFAULT_CURRENCY_SYMBOL = "₹";

function getDefaultEditData(transaction) {
  return {
    category: transaction.category || "",
    customName: transaction.customName || "",
    amount: transaction.amount,
    // currency: transaction.currency || DEFAULT_CURRENCY_CODE, // If used in the future
    date: transaction.date ? new Date(transaction.date) : new Date(),
    note: transaction.note || "",
    source: transaction.source || "",
    type: transaction.type,
  };
}

// ---- API Functions ----

async function fetchTransactionsData(token) {
  const now = new Date();
  const startDate = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
  const endDate = now.toISOString();

  const [incomeRes, expenseRes] = await Promise.all([
    fetch(`/api/incomes?startDate=${startDate}&endDate=${endDate}`, {
      headers: { Authorization: `Bearer ${token}` },
    }),
    fetch(`/api/expenses?startDate=${startDate}&endDate=${endDate}`, {
      headers: { Authorization: `Bearer ${token}` },
    }),
  ]);

  const [incomeData, expenseData] = await Promise.all([
    incomeRes.json(),
    expenseRes.json(),
  ]);

  // Tag with type
  const incomes = Array.isArray(incomeData.data)
    ? incomeData.data.map(i => ({ ...i, type: "income" }))
    : [];

  const expenses = Array.isArray(expenseData.data)
    ? expenseData.data.map(e => ({ ...e, type: "expense" }))
    : [];

  // Combine and sort by date descending
  return [...incomes, ...expenses].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
}

async function deleteTransaction(token, id, type) {
  const endpoint =
    type === "income" ? `/api/incomes/?id=${id}` : `/api/expenses/?id=${id}`;
  return fetch(endpoint, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
}

async function updateTransaction(token, id, data) {
  let endpoint = "";
  let bodyData = {};

  if (data.type === "income") {
    endpoint = `/api/incomes/?id=${id}`;
    bodyData = {
      source: data.source,
      amount: parseFloat(data.amount),
      // currency: DEFAULT_CURRENCY_CODE, // If needed in backend
      date: data.date.toISOString(),
      note: data.note,
    };
  } else {
    endpoint = `/api/expenses/?id=${id}`;
    bodyData = {
      category: data.category,
      customName: data.category === "Other" ? data.customName : "",
      amount: parseFloat(data.amount),
      // currency: DEFAULT_CURRENCY_CODE, // If needed in backend
      date: data.date.toISOString(),
      note: data.note,
    };
  }

  return fetch(endpoint, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(bodyData),
  });
}

// ---- Edit Modal Component ----

function EditTransactionDialog({ open, onOpenChange, editData, setEditData, onSave, onCancel, categories }) {
  return (
    <Dialog open={open} onOpenChange={o => !o && onCancel()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            Edit {editData?.type === "expense" ? "Expense" : "Income"}
          </DialogTitle>
          <DialogDescription>
            Update the details of your {editData?.type}.
          </DialogDescription>
        </DialogHeader>
        <form
          className="flex flex-col gap-4"
          autoComplete="off"
          onSubmit={e => {
            e.preventDefault();
            onSave();
          }}
        >
          <div>
            <Label>Date</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !editData?.date && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {editData?.date
                    ? format(editData.date, "PPP")
                    : <span>Pick a date</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={editData?.date}
                  onSelect={date => date && setEditData({ ...editData, date })}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>
          {editData?.type === "income" ? (
            <div>
              <Label htmlFor="source">Income Source</Label>
              <Input
                id="source"
                type="text"
                value={editData?.source ?? ""}
                onChange={e => setEditData({ ...editData, source: e.target.value })}
                placeholder="e.g. Salary, Freelance"
              />
            </div>
          ) : (
            <>
              <div>
                <Label htmlFor="category">Category</Label>
                <Select
                  value={editData?.category ?? ""}
                  onValueChange={value => setEditData({ ...editData, category: value })}
                  disabled={!editData}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map(cat => (
                      <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {editData?.category === "Other" && (
                <div>
                  <Label htmlFor="customName">Custom Name</Label>
                  <Input
                    id="customName"
                    type="text"
                    value={editData?.customName ?? ""}
                    onChange={e => setEditData({ ...editData, customName: e.target.value })}
                    placeholder="e.g. Pet Supplies"
                  />
                </div>
              )}
            </>
          )}
          {/* Only display Amount input, remove currency selector */}
          <div>
            <Label htmlFor="amount">
              Amount <span className="inline-flex items-center ml-1 text-muted-foreground"><IndianRupee className="inline mr-0.5 w-4 h-4" />({DEFAULT_CURRENCY_CODE})</span>
            </Label>
            <Input
              id="amount"
              type="number"
              value={editData?.amount ?? ""}
              onChange={e => setEditData({ ...editData, amount: e.target.value })}
              min="0"
              step="0.01"
              placeholder="0.00"
              required
            />
          </div>
          <div>
            <Label htmlFor="note">Note</Label>
            <Input
              id="note"
              type="text"
              value={editData?.note ?? ""}
              onChange={e => setEditData({ ...editData, note: e.target.value })}
              placeholder="Note (optional)"
            />
          </div>
          <DialogFooter className="flex justify-end gap-3 mt-3">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
            >
              Cancel
            </Button>
            <Button type="submit" variant="default">Save Changes</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ---- Delete Modal Component ----

function DeleteTransactionDialog({ open, onCancel, onDelete }) {
  return (
    <Dialog open={open} onOpenChange={o => !o && onCancel()}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Are you sure?</DialogTitle>
          <DialogDescription>
            Do you really want to delete this transaction? This process cannot be undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex gap-4 justify-end">
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={onDelete}>
            Yes, Delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ---- Transaction Filter Selectors ----

function FilterSelectors({ filter, setFilter, category, setCategory, categories }) {
  return (
    <div className="flex gap-4">
      <Select value={filter} onValueChange={setFilter}>
        <SelectTrigger className="w-[180px]">
          <SelectValue>
            {filter === "all"
              ? "All Transactions"
              : filter === "income"
              ? "Income"
              : "Expenses"}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Transactions</SelectItem>
          <SelectItem value="income">Income</SelectItem>
          <SelectItem value="expense">Expenses</SelectItem>
        </SelectContent>
      </Select>
      {filter === "expense" && (
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger className="w-[180px]">
            <SelectValue>
              {category === "all" ? "All Categories" : category}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories.map(cat => (
              <SelectItem key={cat} value={cat}>{cat}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    </div>
  );
}

// ---- Transaction Table ----

function TransactionsTable({ loading, transactions, onEdit, onDelete }) {
  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-left font-semibold">Date</TableHead>
            <TableHead className="text-left font-semibold">Description</TableHead>
            <TableHead className="text-left font-semibold">Category</TableHead>
            <TableHead className="text-right font-semibold flex items-center gap-2">
              {/* Added Rupee icon to Amount header */}
              Amount <IndianRupee className="inline w-4 h-4 text-muted-foreground" /><span className="sr-only">(INR)</span>
            </TableHead>
            <TableHead className="text-center font-semibold">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading ? (
            [...Array(5)].map((_, idx) => (
              <TableRow key={idx}>
                {Array(5).fill(0).map((_, i) => (
                  <TableCell key={i}><Skeleton className="h-5 w-full" /></TableCell>
                ))}
              </TableRow>
            ))
          ) : transactions.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="text-center text-muted-foreground">
                No transactions found
              </TableCell>
            </TableRow>
          ) : (
            transactions.map(t => (
              <TableRow key={t._id} className="hover:bg-muted/50">
                <TableCell className="text-foreground">
                  {new Date(t.date).toLocaleDateString()}
                </TableCell>
                <TableCell className="text-foreground">
                  {t.note || t.source || t.category || "N/A"}
                </TableCell>
                <TableCell className="text-foreground">
                  {t.type === "expense" ? (t.category || "N/A") : "Income"}
                </TableCell>
                <TableCell className={`text-right font-semibold ${t.type === "income" ? "text-green-600" : "text-red-600"}`}>
                  {t.type === "income" ? "+" : "-"}
                  {/* Always show rupee symbol and INR currency */}
                  <span className="inline-flex items-center"><IndianRupee className="inline w-4 h-4 mr-0.5" aria-label="INR" />{Number(t.amount).toFixed(2)}</span>
                </TableCell>
                <TableCell className="text-center">
                  <div className="flex gap-2 justify-center">
                    {(t.type === "expense" || t.type === "income") && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => onEdit(t)}
                      >
                        Edit
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => onDelete(t._id, t.type)}
                    >
                      Delete
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}

// ---- Main Page Component ----

export default function TransactionsPage() {
  const router = useRouter();
  const [userName, setUserName] = useState("");
  const [transactions, setTransactions] = useState([]);
  const [filter, setFilter] = useState("all");
  const [category, setCategory] = useState("all");
  const [loading, setLoading] = useState(true);

  // Edit Modal State
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState(null);
  const [isEditOpen, setIsEditOpen] = useState(false);

  // Delete Modal State
  const [deleteId, setDeleteId] = useState(null);
  const [deleteType, setDeleteType] = useState(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  // Initialization
  useEffect(() => {
    const token = localStorage.getItem("token");
    const name = localStorage.getItem("userName");

    if (!token) {
      router.push("/login");
      return;
    }
    setUserName(name || "User");
    loadTransactions();
    // eslint-disable-next-line
  }, [router]);

  const loadTransactions = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const data = await fetchTransactionsData(token);
      setTransactions(data);
    } catch (err) {
      console.error("Error fetching transactions:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Delete handlers
  const openDeleteConfirm = useCallback((id, type) => {
    setDeleteId(id);
    setDeleteType(type);
    setIsDeleteOpen(true);
  }, []);

  const closeDeleteConfirm = useCallback(() => {
    setDeleteId(null);
    setDeleteType(null);
    setIsDeleteOpen(false);
  }, []);

  const handleDelete = useCallback(async () => {
    if (!deleteId || !deleteType) return;
    try {
      const token = localStorage.getItem("token");
      const res = await deleteTransaction(token, deleteId, deleteType);
      if (res.ok) {
        toast.success("Transaction deleted successfully");
        setTransactions(prev => prev.filter(t => t._id !== deleteId));
        closeDeleteConfirm();
      } else {
        toast.error("Failed to delete transaction");
        closeDeleteConfirm();
      }
    } catch (err) {
      console.error("Error deleting transaction:", err);
      toast.error("An error occurred");
      closeDeleteConfirm();
    }
  }, [deleteId, deleteType, closeDeleteConfirm]);

  // Edit handlers
  const handleEdit = useCallback(transaction => {
    setEditingId(transaction._id);
    setEditData(getDefaultEditData(transaction));
    setIsEditOpen(true);
  }, []);

  const handleSaveEdit = useCallback(async () => {
    if (!editingId || !editData) return;
    try {
      const token = localStorage.getItem("token");
      const res = await updateTransaction(token, editingId, editData);

      if (res.ok) {
        toast.success(
          `${editData.type === "income" ? "Income" : "Expense"} updated successfully!`
        );
        setEditingId(null);
        setEditData(null);
        setIsEditOpen(false);
        await loadTransactions();
      } else {
        const errorData = await res.json();
        toast.error(errorData.message || "Failed to update transaction");
      }
    } catch (err) {
      console.error("Error updating transaction:", err);
      toast.error("An error occurred while updating");
    }
  }, [editingId, editData, loadTransactions]);

  const handleCancelEdit = useCallback(() => {
    setEditingId(null);
    setEditData(null);
    setIsEditOpen(false);
  }, []);

  // Memoized filtered list
  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      if (filter !== "all" && t.type !== filter) return false;
      if (filter === "expense" && category !== "all" && t.category !== category)
        return false;
      return true;
    });
  }, [transactions, filter, category]);

  return (
    <DashboardLayout userName={userName}>
      <EditTransactionDialog
        open={isEditOpen}
        onOpenChange={setIsEditOpen}
        editData={editData}
        setEditData={setEditData}
        onSave={handleSaveEdit}
        onCancel={handleCancelEdit}
        categories={CATEGORY_OPTIONS}
      />
      <DeleteTransactionDialog
        open={isDeleteOpen}
        onCancel={closeDeleteConfirm}
        onDelete={handleDelete}
      />
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-foreground">Transactions</h1>
        <Card>
          <CardHeader>
            <FilterSelectors
              filter={filter}
              setFilter={setFilter}
              category={category}
              setCategory={setCategory}
              categories={CATEGORY_OPTIONS}
            />
          </CardHeader>
          <CardContent>
            <TransactionsTable
              loading={loading}
              transactions={filteredTransactions}
              onEdit={handleEdit}
              onDelete={openDeleteConfirm}
            />
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
