import React, { useState, useEffect } from "react";
import {
  Container,
  Card,
  CardContent,
  Typography,
  Grid,
  Chip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
  List,
  ListItem,
  ListItemText,
  IconButton,
  Box,
  CircularProgress,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import ShoppingBagIcon from "@mui/icons-material/ShoppingBag";
import AuthenticatedImage from "../components/AuthenticatedImage";

export default function CustomerOrderPage() {
  const [ordersData, setOrdersData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openModal, setOpenModal] = useState(false);
  const [selectedOrderItems, setSelectedOrderItems] = useState([]);

  // Dynamic API Fetch Function
  const fetchOrders = () => {
    setLoading(true);
    fetch("http://localhost:8080/api/user/order", {
      method: "GET",
      headers: {
        Authorization: `Bearer ${localStorage.getItem("userToken")}`,
      },
    })
      .then((res) => {
        if (res.status === 401) {
          throw new Error("401: Unauthorized. Please log in again.");
        }
        if (res.status === 403) {
          throw new Error(
            "403: Forbidden. You do not have access to this cart.",
          );
        }
        if (!res.ok) {
          throw new Error(`HTTP error! Status: ${res.status}`);
        }
        return res.json();
      })
      .then((data) => {
        setOrdersData(data || []);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching cart:", err);

        if (err.message.includes("401")) {
          alert("Your session has expired. Please log in.");
          window.location.href = "/login";
        } else if (err.message.includes("403")) {
          alert("Access Denied: Customer role required.");
          window.location.href = "/";
        } else {
          alert("Failed to load cart items.");
        }

        setLoading(false);
      });
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleOpenItemsModal = (items) => {
    setSelectedOrderItems(items);
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
  };

  // Loading State Spinner
  if (loading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="60vh"
      >
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h4" fontWeight="bold" gutterBottom sx={{ mb: 3 }}>
        Customer Orders
      </Typography>

      {/* Empty State */}
      {ordersData.length === 0 ? (
        <Typography
          variant="body1"
          color="text.secondary"
          align="center"
          sx={{ py: 6 }}
        >
          No orders found.
        </Typography>
      ) : (
        ordersData.map((order) => {
          const firstItem =
            order.items && order.items.length > 0 ? order.items[0] : null;
          const remainingItemsCount = order.items ? order.items.length - 1 : 0;

          return (
            <Card
              key={order.Id || order.id}
              elevation={3}
              sx={{ mb: 3, borderRadius: 2 }}
            >
              <CardContent>
                {/* Order Header */}
                <Box
                  display="flex"
                  justifyContent="space-between"
                  alignItems="center"
                  mb={2}
                >
                  <Box>
                    <Typography variant="h6" fontWeight="bold">
                      Order #{order.Id || order.id}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {order.dateTime
                        ? new Date(order.dateTime).toLocaleString()
                        : "N/A"}
                    </Typography>
                  </Box>
                  <Box display="flex" gap={1}>
                    <Chip
                      label={order.paymentStatus}
                      color={
                        order.paymentStatus === "PENDING" ? "warning" : "success"
                      }
                      size="small"
                      sx={{ fontWeight: "bold" }}
                    />
                    <Chip
                      label={order.status}
                      color={
                        order.status === "DELIVERED" ? "success" : "warning" 
                      }
                      size="small"
                      sx={{ fontWeight: "bold" }}
                    />
                  </Box>
                </Box>

                <Divider sx={{ mb: 2 }} />

                {/* Customer & Address Details */}
                <Grid container spacing={2} sx={{ mb: 2 }}>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="text.secondary">
                      <strong>Email:</strong> {order.email || "N/A"}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      <strong>Phone:</strong> {order.phone || "N/A"}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="text.secondary">
                      <strong>Address:</strong> {order.address}, {order.city},{" "}
                      {order.state}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      <strong>Transaction ID:</strong>{" "}
                      {order.paymentMethod || "N/A"}
                    </Typography>
                  </Grid>
                </Grid>

                <Divider sx={{ mb: 2 }} />

                {/* Order Items Header */}
                <Typography
                  variant="subtitle1"
                  fontWeight="bold"
                  gutterBottom
                  display="flex"
                  alignItems="center"
                  gap={1}
                >
                  <ShoppingBagIcon fontSize="small" /> Purchased Items
                </Typography>

                {/* Main Preview Item (Displays 1 item) */}
                {firstItem && (
                  <Box
                    p={2}
                    sx={{
                      bgcolor: "grey.50",
                      borderRadius: 1,
                      border: "1px solid",
                      borderColor: "grey.200",
                      display: "flex",
                      alignItems: "center",
                      gap: 2,
                    }}
                  >
                    {/* Item Image */}
                    <Box sx={{ width: 64, height: 64, flexShrink: 0 }}>
                      <AuthenticatedImage
                        productId={firstItem.id}
                        alt={firstItem.name || "Product Image"}
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                          borderRadius: "6px",
                          border: "1px solid #eee",
                        }}
                      />
                    </Box>

                    {/* Item Text Details */}
                    <Box flexGrow={1}>
                      <Typography variant="subtitle2" fontWeight="bold">
                        {firstItem.name} ({firstItem.brand})
                      </Typography>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        display="block"
                      >
                        Category: {firstItem.category} | Qty:{" "}
                        {firstItem.quantity}
                      </Typography>
                    </Box>

                    {/* Item Price */}
                    <Typography
                      variant="subtitle2"
                      fontWeight="bold"
                      color="primary.main"
                    >
                      ₹
                      {firstItem.price
                        ? firstItem.price.toLocaleString("en-IN")
                        : 0}
                    </Typography>
                  </Box>
                )}

                {/* Trigger Button to Open Modal */}
                {remainingItemsCount > 0 && (
                  <Box mt={1.5} display="flex" justifyContent="flex-end">
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => handleOpenItemsModal(order.items)}
                      sx={{ textTransform: "none" }}
                    >
                      + {remainingItemsCount} more item
                      {remainingItemsCount > 1 ? "s" : ""} (View All)
                    </Button>
                  </Box>
                )}

                <Divider sx={{ my: 2 }} />

                {/* Order Footer */}
                <Box
                  display="flex"
                  justifyContent="space-between"
                  alignItems="center"
                >
                  <Typography variant="body2" color="text.secondary">
                    Shipping:{" "}
                    {order.shippingCost === 0
                      ? "FREE"
                      : `₹${order.shippingCost}`}
                  </Typography>
                  <Typography variant="h6" fontWeight="bold">
                    Total: ₹
                    {order.amount ? order.amount.toLocaleString("en-IN") : 0}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          );
        })
      )}

      {/* Item Details Dialog/Modal */}
      <Dialog
        open={openModal}
        onClose={handleCloseModal}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle
          sx={{
            m: 0,
            p: 2,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Typography variant="h6" fontWeight="bold">
            Order Items ({selectedOrderItems.length})
          </Typography>
          <IconButton onClick={handleCloseModal} size="small">
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <Divider />
        <DialogContent dividers>
          <List disablePadding>
            {selectedOrderItems.map((item, index) => (
              <React.Fragment key={item.id}>
                <ListItem alignItems="center" sx={{ px: 0, py: 1.5 }}>
                  {/* Modal Item Image */}
                  <Box sx={{ width: 56, height: 56, mr: 2, flexShrink: 0 }}>
                    <AuthenticatedImage
                      productId={item.id}
                      alt={item.name || "Product Image"}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        borderRadius: "6px",
                        border: "1px solid #eee",
                      }}
                    />
                  </Box>

                  {/* Modal Item Details */}
                  <ListItemText
                    primary={
                      <Box
                        display="flex"
                        justifyContent="space-between"
                        alignItems="center"
                      >
                        <Typography variant="subtitle2" fontWeight="bold">
                          {item.name}
                        </Typography>
                        <Typography
                          variant="subtitle2"
                          color="primary.main"
                          fontWeight="bold"
                        >
                          ₹{item.price ? item.price.toLocaleString("en-IN") : 0}
                        </Typography>
                      </Box>
                    }
                    secondary={
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        component="span"
                        display="block"
                        mt={0.5}
                      >
                        Brand: {item.brand} | Category: {item.category} | Qty:{" "}
                        {item.quantity}
                      </Typography>
                    }
                  />
                </ListItem>
                {index < selectedOrderItems.length - 1 && (
                  <Divider component="li" />
                )}
              </React.Fragment>
            ))}
          </List>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button
            onClick={handleCloseModal}
            variant="contained"
            color="primary"
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}
