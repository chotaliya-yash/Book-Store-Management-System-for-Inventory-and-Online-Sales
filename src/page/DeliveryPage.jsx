import React, { useState } from "react";
import {
  Box,
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  Alert,
  CircularProgress,
  Snackbar,
  Grid,
  Avatar,
  Stack,
} from "@mui/material";
import {
  Search,
  LocalShipping,
  Person,
  Phone,
  Home,
  Payment,
  CheckCircle,
  Cancel,
  LocationOn,
} from "@mui/icons-material";

export default function DeliveryPage() {
  const [orderIdInput, setOrderIdInput] = useState("");
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  // Format currency to Indian Rupees
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount || 0);
  };

  // 1. Fetch Order Details (GET)
  const handleFetchOrder = async (e) => {
    if (e) e.preventDefault();
    if (!orderIdInput.trim()) return;

    setLoading(true);
    setErrorMessage("");
    setOrder(null);

    try {
      const response = await fetch(
        `http://localhost:8080/api/delivery/order/${orderIdInput.trim()}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("adminToken")}`,
          },
        },
      );

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error(`Order #${orderIdInput} not found.`);
        }
        if (response.status === 409) {
          throw new Error(
            `this Order is not ready for delivery`,
          );
        }

        if (response.status === 404) {
          throw new Error(
            `message: this Order is not found, please check your Order ID and try again`,
          );
        }
        if (response.status === 500) {
          throw new Error(
            `message: this Order is not found, please check your Order ID and try again`,
          );
        }
        throw new Error(
          `Failed to fetch order (Status: ${response.status} , message: this Order is not ready for delivery)`,
        );
      }

      const data = await response.json();
      setOrder(data);
    } catch (err) {
      setErrorMessage(err.message || "Error connecting to backend API");
    } finally {
      setLoading(false);
    }
  };

  // 2. Update Order Status (PATCH)
  const handleUpdateStatus = async (newStatus) => {
    if (!order) return;

    setUpdating(true);
    try {
      const response = await fetch(
        `http://localhost:8080/api/delivery/status/${order.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            authorization: `Bearer ${localStorage.getItem("adminToken")}`,
          },
          body: JSON.stringify({ status: newStatus }),
        },
      );

      if (!response.ok) {
        throw new Error(`Failed to update status (Status: ${response.status})`);
      }

      // Update local state to reflect change immediately
      setOrder((prev) => ({
        ...prev,
        orderStatus: newStatus,
        paymentStatus: "PAID",
      }));
      setSnackbar({
        open: true,
        message: `Order status successfully updated to ${newStatus}!`,
        severity: "success",
      });
    } catch (err) {
      setSnackbar({
        open: true,
        message: err.message || "Failed to update order status.",
        severity: "error",
      });
    } finally {
      setUpdating(false);
    }
  };

  const isCancelled = order?.orderStatus === "CANCELLED";
  const isDelivered = order?.orderStatus === "DELIVERED";

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#f0f2f5", pb: 6 }}>
      {/* Header Bar */}
      <Paper
        elevation={0}
        sx={{
          background: "linear-gradient(90deg, #111827 0%, #1f2937 100%)",
          color: "white",
          borderRadius: 0,
          py: 2.5,
          px: 3,
          mb: 4,
        }}
      >
        <Container maxWidth="sm">
          <Stack direction="row" spacing={2} alignItems="center">
            <Avatar sx={{ bgcolor: "#2563eb" }}>
              <LocalShipping />
            </Avatar>
            <Box>
              <Typography variant="h6" fontWeight="bold">
                Express Delivery Portal
              </Typography>
              <Typography variant="caption" sx={{ opacity: 0.8 }}>
                Agent Console • Rajkot Zone
              </Typography>
            </Box>
          </Stack>
        </Container>
      </Paper>

      <Container maxWidth="sm">
        {/* Search Box */}
        <Paper elevation={3} sx={{ p: 3, borderRadius: 3, mb: 3 }}>
          <Typography
            variant="subtitle2"
            color="text.secondary"
            sx={{ mb: 1.5, fontWeight: 600 }}
          >
            LOOKUP ORDER
          </Typography>
          <Box
            component="form"
            onSubmit={handleFetchOrder}
            display="flex"
            gap={1.5}
          >
            <TextField
              fullSize
              size="small"
              placeholder="Enter Order ID (e.g. 4)"
              value={orderIdInput}
              onChange={(e) => setOrderIdInput(e.target.value)}
              type="number"
              variant="outlined"
            />
            <Button
              type="submit"
              variant="contained"
              disabled={loading || !orderIdInput}
              sx={{
                bgcolor: "#2563eb",
                "&:hover": { bgcolor: "#1d4ed8" },
                px: 3,
                textTransform: "none",
                fontWeight: "bold",
              }}
            >
              {loading ? (
                <CircularProgress size={24} color="inherit" />
              ) : (
                <Search />
              )}
            </Button>
          </Box>
        </Paper>

        {/* Error Notification */}
        {errorMessage && (
          <Alert severity="error" sx={{ borderRadius: 3, mb: 3 }}>
            {errorMessage}
          </Alert>
        )}

        {/* Order Details Display Card */}
        {order && (
          <Card elevation={4} sx={{ borderRadius: 4, overflow: "hidden" }}>
            {/* Status Top Banner */}
            <Box
              sx={{
                p: 2,
                bgcolor: isCancelled
                  ? "#ef4444"
                  : isDelivered
                    ? "#10b981"
                    : "#3b82f6",
                color: "white",
                display: "flex",
                justify: "space-between",
                alignItems: "center",
              }}
            >
              <Stack direction="row" spacing={1} alignItems="center">
                {isCancelled ? <Cancel /> : <CheckCircle />}
                <Typography variant="subtitle1" fontWeight="bold">
                  Order #{order.id}
                </Typography>
              </Stack>
              <Chip
                label={order.orderStatus}
                size="small"
                sx={{
                  bgcolor: "rgba(255, 255, 255, 0.25)",
                  color: "white",
                  fontWeight: "bold",
                }}
              />
            </Box>

            <CardContent sx={{ p: 3 }}>
              {/* CANCELLED ORDER WARNING MESSAGE */}
              {isCancelled ? (
                <Alert
                  severity="error"
                  icon={<Cancel fontSize="inherit" />}
                  sx={{ borderRadius: 2, mb: 2 }}
                >
                  <Typography variant="subtitle2" fontWeight="bold">
                    THIS ORDER HAS BEEN CANCELLED!
                  </Typography>
                  Do not proceed with delivery. Contact dispatch if required.
                </Alert>
              ) : null}

              {/* Customer Info */}
              <Grid container spacing={2} sx={{ mb: 2 }}>
                <Grid item xs={6}>
                  <Stack
                    direction="row"
                    spacing={1}
                    alignItems="center"
                    color="text.secondary"
                  >
                    <Person fontSize="small" />
                    <Typography variant="caption" fontWeight="bold">
                      CUSTOMER
                    </Typography>
                  </Stack>
                  <Typography variant="body1" fontWeight="600" sx={{ mt: 0.5 }}>
                    {order.name || "N/A"}
                  </Typography>
                </Grid>

                <Grid item xs={6}>
                  <Stack
                    direction="row"
                    spacing={1}
                    alignItems="center"
                    color="text.secondary"
                  >
                    <Phone fontSize="small" />
                    <Typography variant="caption" fontWeight="bold">
                      PHONE
                    </Typography>
                  </Stack>
                  <Typography variant="body1" fontWeight="600" sx={{ mt: 0.5 }}>
                    {order.phone ? order.phone : "Not Provided"}
                  </Typography>
                </Grid>
              </Grid>

              <Divider sx={{ my: 2 }} />

              {/* Payment Details */}
              <Grid container spacing={2} sx={{ mb: 2 }}>
                <Grid item xs={6}>
                  <Stack
                    direction="row"
                    spacing={1}
                    alignItems="center"
                    color="text.secondary"
                  >
                    <Payment fontSize="small" />
                    <Typography variant="caption" fontWeight="bold">
                      PAYMENT METHOD
                    </Typography>
                  </Stack>
                  <Typography variant="body2" fontWeight="600" sx={{ mt: 0.5 }}>
                    {order.paymentMethod} ({order.paymentStatus})
                  </Typography>
                </Grid>

                <Grid item xs={6}>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    fontWeight="bold"
                  >
                    AMOUNT TO COLLECT
                  </Typography>
                  <Typography
                    variant="h6"
                    fontWeight="bold"
                    color={
                      order.paymentStatus === "PAID"
                        ? "success.main"
                        : "warning.main"
                    }
                  >
                    {formatCurrency(order.amount)}
                  </Typography>
                </Grid>
              </Grid>

              <Divider sx={{ my: 2 }} />

              {/* Delivery Address */}
              <Box sx={{ mb: 3 }}>
                <Stack
                  direction="row"
                  spacing={1}
                  alignItems="center"
                  color="text.secondary"
                  sx={{ mb: 0.5 }}
                >
                  <LocationOn fontSize="small" color="error" />
                  <Typography variant="caption" fontWeight="bold">
                    DELIVERY ADDRESS
                  </Typography>
                </Stack>
                <Paper
                  variant="outlined"
                  sx={{ p: 1.5, bgcolor: "#f8fafc", borderRadius: 2 }}
                >
                  <Typography variant="body2" fontWeight="500">
                    {order.address}
                  </Typography>
                </Paper>
              </Box>

              {/* ACTION BUTTON (Disabled if Cancelled) */}
              {!isCancelled && (
                <Box sx={{ mt: 3 }}>
                  <Button
                    fullWidth
                    variant="contained"
                    size="large"
                    color={isDelivered ? "success" : "primary"}
                    disabled={updating || isDelivered}
                    onClick={() => handleUpdateStatus("DELIVERED")}
                    sx={{
                      py: 1.5,
                      borderRadius: 3,
                      fontWeight: "bold",
                      fontSize: "1rem",
                      textTransform: "none",
                    }}
                  >
                    {updating ? (
                      <CircularProgress size={26} color="inherit" />
                    ) : isDelivered ? (
                      "Order Already Delivered"
                    ) : (
                      "Mark as Delivered"
                    )}
                  </Button>
                </Box>
              )}
            </CardContent>
          </Card>
        )}
      </Container>

      {/* Toast Feedback */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert
          severity={snackbar.severity}
          sx={{ width: "100%", borderRadius: 2 }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
