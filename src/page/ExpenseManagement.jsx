import React, { useState, useEffect } from "react";
import {
  Box,
  Container,
  Typography,
  Card,
  CardContent,
  Grid,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  IconButton,
  TextField,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  InputAdornment,
  Tooltip,
  Alert,
  CircularProgress,
} from "@mui/material";
import {
  Add as AddIcon,
  Search as SearchIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Receipt as ReceiptIcon,
  TrendingDown as ExpenseIcon,
  AccountBalanceWallet as WalletIcon,
} from "@mui/icons-material";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";

const CATEGORIES = [
  "INVENTORY_PURCHASE",
  "SHIPPING_DELIVERY",
  "SALARIES_WAGES",
  "RENT_UTILITIES",
  "MARKETING_ADVERTISING",
  "EQUIPMENT_SUPPLIES",
  "MAINTENANCE_REPAIRS",
  "OTHER",
];

const PAYMENT_METHODS = [
  "CASH",
  "CREDIT_CARD",
  "BANK_TRANSFER",
  "UPI",
  "CHEQUE",
];

const API_BASE_URL = "http://localhost:8080/api/expenses/";

export default function ExpenseManagement() {
  document.title = "Expense Records - Book Store Management";

  const [expenses, setExpenses] = useState([]);
  const [Selling, setSelling] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [openDialog, setOpenDialog] = useState(false);
  const [alert, setAlert] = useState(null);

  const [formData, setFormData] = useState({
    id: null,
    title: "",
    amount: "",
    category: "INVENTORY_PURCHASE",
    paymentMethod: "CREDIT_CARD",
    expenseDate: new Date().toISOString().split("T")[0],
    description: "",
  });

  // Helper to fetch authorization header
  const getAuthHeaders = () => {
    const token = localStorage.getItem("adminToken");
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
  };

  // 1. API Call: Fetch all expense records
  const fetchExpenses = async () => {
    setLoading(true);
    try {
      const res = await fetch(API_BASE_URL, {
        headers: getAuthHeaders(),
      });

      const resSelling = await fetch(
        "http://localhost:8080/api/account/dashboard",
        {
          headers: getAuthHeaders(),
        },
      );

      if (
        res.status === 401 ||
        res.status === 403 ||
        resSelling.status === 401 ||
        resSelling.status === 403
      ) {
        // Clear stale tokens if necessary
        localStorage.removeItem("adminToken");
        localStorage.removeItem("Role");

        window.location.href = "/admin/login";
        return;
      }

      // 2. Handle Server Errors separately without logging the user out
      if (res.status === 500 || resSelling.status === 500) {
        throw new Error("Server error occurred. Please try again later.");
      }
      if (!resSelling.ok) throw new Error("Failed to fetch expense records");
      if (!res.ok) throw new Error("Failed to fetch expense records");
      const data = await res.json();
      const dataSelling = await resSelling.json();
      setExpenses(data);
      setSelling(dataSelling);
    } catch (err) {
      setAlert({
        type: "error",
        message: err.message || "Failed to load expenses from server",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, []);

  const handleOpenDialog = (expense = null) => {
    if (expense) {
      setFormData({
        id: expense.id,
        title: expense.title || "",
        amount: expense.amount || "",
        category: expense.category || "INVENTORY_PURCHASE",
        paymentMethod: expense.paymentMethod || "CREDIT_CARD",
        expenseDate:
          expense.expenseDate?.split("T")[0] ||
          new Date(),
        description: expense.description || "",
      });
    } else {
      setFormData({
        id: null,
        title: "",
        amount: "",
        category: "INVENTORY_PURCHASE",
        paymentMethod: "CREDIT_CARD",
        expenseDate: new Date().toISOString().split("T")[0],
        description: "",
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => setOpenDialog(false);

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // 2. API Call: Save (POST) or Update (PUT) expense record
  const handleSaveExpense = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.amount) return;

    const payload = {
      ...formData,
      expenseDate: new Date(formData.expenseDate),
      amount: parseFloat(formData.amount),
      recordedBy: localStorage.getItem("Role") || "Manager",
    };
    try {
      const isEditing = Boolean(formData.id);
      const url = isEditing ? `${API_BASE_URL}${formData.id}` : API_BASE_URL;
      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Failed to save expense record");

      setAlert({
        type: "success",
        message: `Expense ${isEditing ? "updated" : "created"} successfully!`,
      });
      handleCloseDialog();
      fetchExpenses(); // Refresh list after saving
    } catch (err) {
      setAlert({ type: "error", message: err.message || "Action failed" });
    }
  };

  // 3. API Call: Delete (DELETE) expense record
  const handleDeleteExpense = async (id) => {
    if (!window.confirm("Are you sure you want to delete this record?")) return;

    try {
      const res = await fetch(`${API_BASE_URL}${id}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });

      if (!res.ok) throw new Error("Failed to delete record");
      const { message } = await res.text();
      setAlert({ type: "info", message: message || "Record deleted" });
      fetchExpenses(); // Refresh list after deletion
    } catch (err) {
      setAlert({ type: "error", message: err.message || "Delete failed" });
    }
  };

  // Filter logic
  const filteredExpenses = expenses.filter((item) => {
    const matchesSearch =
      item.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.recordedBy?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory =
      selectedCategory === "ALL" || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Dashboard Calculations
  const totalExpense = expenses.reduce(
    (acc, curr) => acc + (parseFloat(curr.amount) || 0),
    0,
  );
  const totalCount = expenses.length;

  return (
    <Box sx={{ minHeight: "100vh", backgroundColor: "#f8fafc", py: 4 }}>
      <Container maxWidth="lg">
        {/* Header */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 4,
          }}
        >
          <Box>
            <Typography variant="h4" fontWeight="bold" color="text.primary">
              Expense Tracker
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Manage operational costs and business purchases
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => handleOpenDialog()}
            sx={{
              background: "linear-gradient(90deg, #11998e 0%, #38ef7d 100%)",
              fontWeight: "bold",
              borderRadius: 2,
              px: 3,
              py: 1.2,
              boxShadow: "0px 4px 15px rgba(56, 239, 125, 0.4)",
            }}
          >
            Record Expense
          </Button>
        </Box>

        {alert && (
          <Alert
            severity={alert.type}
            sx={{ mb: 3, borderRadius: 2 }}
            onClose={() => setAlert(null)}
          >
            {alert.message}
          </Alert>
        )}

        {/* selling data  */}
        <Box sx={{ mb: 2 }}>
          <Typography variant="h5" fontWeight="bold" color="text.primary">
            Last Three Month Selling
          </Typography>
        </Box>
        <Grid container spacing={3} sx={{ mb: 4 }}>
          {Selling != null &&
            Selling.map((item) => (
              <Grid item xs={12} md={4}>
                <Card elevation={2} sx={{ borderRadius: 3, p: 1 }}>
                  <CardContent
                    sx={{ display: "flex", alignItems: "center", gap: 2 }}
                  >
                    <Box
                      sx={{
                        p: 1.5,
                        borderRadius: 2,
                        backgroundColor: "rgba(255, 75, 43, 0.1)",
                        color: `${item.different >= 0 ? "#22c55e56" : "#ef444454"}`,
                      }}
                    >
                      {item.different >= 0 ? (
                        <TrendingUpIcon fontSize="large" color="success" />
                      ) : (
                        <ExpenseIcon fontSize="large" />
                      )}
                    </Box>
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        {item.month}
                      </Typography>
                      <Typography variant="h5" fontWeight="bold">
                        ₹{item.amount}
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
        </Grid>

        {/* Dashboard Cards */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} md={4}>
            <Card elevation={2} sx={{ borderRadius: 3, p: 1 }}>
              <CardContent
                sx={{ display: "flex", alignItems: "center", gap: 2 }}
              >
                <Box
                  sx={{
                    p: 1.5,
                    borderRadius: 2,
                    backgroundColor: "rgba(255, 75, 43, 0.1)",
                    color: "#ff4b2b",
                  }}
                >
                  <ExpenseIcon fontSize="large" />
                </Box>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Total Expenses
                  </Typography>
                  <Typography variant="h5" fontWeight="bold">
                    ₹{totalExpense.toFixed(2)}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card elevation={2} sx={{ borderRadius: 3, p: 1 }}>
              <CardContent
                sx={{ display: "flex", alignItems: "center", gap: 2 }}
              >
                <Box
                  sx={{
                    p: 1.5,
                    borderRadius: 2,
                    backgroundColor: "rgba(102, 126, 234, 0.1)",
                    color: "#667eea",
                  }}
                >
                  <ReceiptIcon fontSize="large" />
                </Box>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Total Records
                  </Typography>
                  <Typography variant="h5" fontWeight="bold">
                    {totalCount}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card elevation={2} sx={{ borderRadius: 3, p: 1 }}>
              <CardContent
                sx={{ display: "flex", alignItems: "center", gap: 2 }}
              >
                <Box
                  sx={{
                    p: 1.5,
                    borderRadius: 2,
                    backgroundColor: "rgba(56, 239, 125, 0.1)",
                    color: "#11998e",
                  }}
                >
                  <WalletIcon fontSize="large" />
                </Box>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Avg Transaction
                  </Typography>
                  <Typography variant="h5" fontWeight="bold">
                    ₹
                    {totalCount
                      ? (totalExpense / totalCount).toFixed(2)
                      : "0.00"}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Search & Filter */}
        <Paper elevation={1} sx={{ p: 2, mb: 3, borderRadius: 3 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                placeholder="Search expenses..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  ),
                }}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2 } }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                select
                fullWidth
                label="Category Filter"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2 } }}
              >
                <MenuItem value="ALL">All Categories</MenuItem>
                {CATEGORIES.map((cat) => (
                  <MenuItem key={cat} value={cat}>
                    {cat.replace("_", " ")}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
          </Grid>
        </Paper>

        {/* Data Table */}
        <TableContainer
          component={Paper}
          elevation={3}
          sx={{ borderRadius: 3, overflow: "hidden" }}
        >
          <Table>
            <TableHead sx={{ backgroundColor: "#f1f5f9" }}>
              <TableRow>
                <TableCell>Title</TableCell>
                <TableCell>Amount</TableCell>
                <TableCell>Category</TableCell>
                <TableCell>Payment Method</TableCell>
                <TableCell>Date</TableCell>
                <TableCell>Recorded By</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 5 }}>
                    <CircularProgress />
                  </TableCell>
                </TableRow>
              ) : filteredExpenses.length > 0 ? (
                filteredExpenses.map((row) => (
                  <TableRow key={row.id} hover>
                    <TableCell fontWeight="medium">{row.title}</TableCell>
                    <TableCell sx={{ color: "#d32f2f", fontWeight: "bold" }}>
                      ₹{parseFloat(row.amount).toFixed(2)}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={row.category?.replace("_", " ")}
                        size="small"
                        sx={{
                          fontWeight: 500,
                          backgroundColor: "rgba(102, 126, 234, 0.12)",
                          color: "#764ba2",
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      {row.paymentMethod?.replace("_", " ")}
                    </TableCell>
                    <TableCell>{row.expenseDate?.split("T")[0]}</TableCell>
                    <TableCell>{row.recordedBy || "—"}</TableCell>
                    <TableCell align="right">
                      <Tooltip title="Edit">
                        <IconButton
                          color="primary"
                          onClick={() => handleOpenDialog(row)}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton
                          color="error"
                          onClick={() => handleDeleteExpense(row.id)}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                    <Typography color="text.secondary">
                      No expense records found.
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Modal Form */}
        <Dialog
          open={openDialog}
          onClose={handleCloseDialog}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle
            sx={{
              background: "linear-gradient(90deg, #667eea 0%, #764ba2 100%)",
              color: "white",
            }}
          >
            {formData.id ? "Edit Expense Record" : "Add Expense Record"}
          </DialogTitle>
          <Box component="form" onSubmit={handleSaveExpense}>
            <DialogContent sx={{ p: 3 }}>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    required
                    label="Expense Title"
                    name="title"
                    value={formData.title}
                    onChange={handleFormChange}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    required
                    type="number"
                    label="Amount (₹)"
                    name="amount"
                    value={formData.amount}
                    onChange={handleFormChange}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    required
                    type="date"
                    label="Expense Date"
                    name="expenseDate"
                    value={formData.expenseDate}
                    onChange={handleFormChange}
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    select
                    fullWidth
                    label="Category"
                    name="category"
                    value={formData.category}
                    onChange={handleFormChange}
                  >
                    {CATEGORIES.map((cat) => (
                      <MenuItem key={cat} value={cat}>
                        {cat.replace("_", " ")}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    select
                    fullWidth
                    label="Payment Method"
                    name="paymentMethod"
                    value={formData.paymentMethod}
                    onChange={handleFormChange}
                  >
                    {PAYMENT_METHODS.map((method) => (
                      <MenuItem key={method} value={method}>
                        {method.replace("_", " ")}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    multiline
                    rows={3}
                    label="Description / Notes"
                    name="description"
                    value={formData.description}
                    onChange={handleFormChange}
                  />
                </Grid>
              </Grid>
            </DialogContent>
            <DialogActions sx={{ p: 2 }}>
              <Button onClick={handleCloseDialog} color="inherit">
                Cancel
              </Button>
              <Button type="submit" variant="contained" color="primary">
                Save Record
              </Button>
            </DialogActions>
          </Box>
        </Dialog>
      </Container>
    </Box>
  );
}
