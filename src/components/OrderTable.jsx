import React from "react";
import { Select, MenuItem } from "@mui/material";
import {
  Box,
  CircularProgress,
  Typography,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  TableContainer,
  Paper,
  Button,
  Chip,
} from "@mui/material";

const formatDate = (dateString) => {
  if (!dateString) return "-";
  const date = new Date(dateString);
  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

const checkCancel = (orderDate) => {
  // If no order date is provided, return false.
  if (!orderDate) {
    return false;
  }

  const orderTime = new Date(orderDate);
  const currentTime = new Date();

  const differents = currentTime.getTime() - orderTime.getTime();

  return differents <= 86400000;
};

const OrderTable = ({
  orders,
  updateStatus,
  notFound,
  loading,
  error,
  updatingOrderId,
}) => {
  // Loading state
  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  // Not found
  if (notFound) {
    return (
      <Typography variant="h6" color="error" align="center" sx={{ mt: 4 }}>
        No Orders found.
      </Typography>
    );
  }

  // Error
  if (error) {
    return (
      <Typography variant="h6" color="error" align="center" sx={{ mt: 4 }}>
        {error}
      </Typography>
    );
  }

  // Empty orders
  if (!Array.isArray(orders) || orders.length === 0) {
    return (
      <Typography variant="h6" align="center" sx={{ mt: 4 }}>
        No Orders found.
      </Typography>
    );
  }

  return (
    <TableContainer className="border rounded-3" sx={{ mt: 3 }}>
      <Table>
        <TableHead>
          <TableRow sx={{ backgroundColor: "#212529" }}>
            <TableCell sx={{ color: "#fff" }}>No.</TableCell>
            <TableCell sx={{ color: "#fff" }}>ID</TableCell>
            <TableCell sx={{ color: "#fff" }}>Reference ID</TableCell>
            <TableCell sx={{ color: "#fff" }}>Customer ID</TableCell>
            <TableCell sx={{ color: "#fff" }}>Order Date</TableCell>
            <TableCell sx={{ color: "#fff" }}>Total Amount</TableCell>
            <TableCell sx={{ color: "#fff" }}>Payment Method</TableCell>
            <TableCell sx={{ color: "#fff" }} style={{ minWidth: "23a0px" }}>
              Books
            </TableCell>
            <TableCell sx={{ color: "#fff" }}>Status</TableCell>
            <TableCell sx={{ color: "#fff" }}>Action</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {orders.map((order, index) => (
            <TableRow key={order.id} hover>
              <TableCell>{index + 1}</TableCell>
              <TableCell>{order.id}</TableCell>
              <TableCell>{order.reference_id}</TableCell>
              <TableCell>{order.customer_id}</TableCell>
              <TableCell>{formatDate(order.order_date)}</TableCell>
              <TableCell>₹{order.total_amount}</TableCell>
              <TableCell>{order.payment_method}</TableCell>
              <TableCell>
                {order.book_id && order.book_id.length > 0 ? (
                  <ul
                    style={{
                      margin: 0,
                      paddingLeft: "1rem",
                      listStyle: "none",
                    }}
                  >
                    {order.book_id.map((book) => (
                      <li key={book.id}>
                        {book.book_name} (₹{book.price})
                      </li>
                    ))}
                  </ul>
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    No books found
                  </Typography>
                )}
              </TableCell>
              <TableCell>
                <Chip
                  label={order.status}
                  color={
                    order.status === "Processing"
                      ? "warning"
                      : order.status === "Shipping"
                      ? "primary"
                      : order.status === "Delivery"
                      ? "success"
                      : order.status === "Cancel"
                      ? "error"
                      : "default"
                  }
                  variant="filled"
                />
              </TableCell>

              <TableCell>
                {updatingOrderId === order.id ? (
                  <Button variant="contained" disabled size="small">
                    Updating...
                  </Button>
                ) : (
                  <>
                    {order.status !== "Delivery" &&
                      order.status !== "Cancel" && (
                        <Select
                          size="small"
                          value={order.status}
                          onChange={(e) =>
                            updateStatus(order.id, e.target.value)
                          }
                        >
                          <MenuItem value="Processing">Processing</MenuItem>
                          <MenuItem value="Shipping">Shipped</MenuItem>
                          <MenuItem value="Cancel">Cancel</MenuItem>
                        </Select>
                      )}

                    {(order.status === "Delivery" ||
                      order.status === "Cancel") && (
                      <span
                        style={{
                          padding: "4px 8px",
                          borderRadius: "4px",
                          fontWeight: "bold",
                          backgroundColor:
                            order.status === "Delivery" ? "#e6ffe6" : "#ffe6e6",
                          color:
                            order.status === "Delivery" ? "#006600" : "#cc0000",
                        }}
                      >
                        {order.status}
                      </span>
                    )}

                    {order.status === "Cancel" &&
                    checkCancel(order.order_date) ? (
                      <Button
                        variant="outlined"
                        size="small"
                        color="primary"
                        onClick={() => updateStatus(order.id, "Processing")}
                      >
                        <span>Reorder (Set to Processing)</span>
                      </Button>
                    ) : null}
                  </>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default OrderTable;
