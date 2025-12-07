import React, { useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  IconButton,
  Typography,
  Chip,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import axios from "axios";

import DeleteConfirmDialog from "./DeleteConfirmDialog";
import CreateCouponDialog from "./CreateCouponDialog";
import EditCouponDialog from "./EditCouponDialog";

function CouponListAdmin() {
  const [couponData, setCouponData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Dialog States
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [couponToDelete, setCouponToDelete] = useState(null);

  const [openCreateDialog, setOpenCreateDialog] = useState(false);
  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [couponToEdit, setCouponToEdit] = useState(null);

  useEffect(() => {
    fetchCoupons();
  }, []);

  const fetchCoupons = () => {
    setLoading(true);
    setError(null);
    axios
      .get("http://localhost:3000/admin/Coupon", { withCredentials: true })
      .then((res) => {
        setCouponData(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Coupon Fetch Error:", err);
        setError("Failed to load coupon data. Check backend status.");
        setLoading(false);
      });
  };

  // --- Handlers ---
  const handleDeleteClick = (coupon) => {
    setCouponToDelete(coupon);
    setOpenDeleteDialog(true);
  };

  const handleEditClick = (coupon) => {
    setCouponToEdit(coupon);
    setOpenEditDialog(true);
  };

  const handleCreateClick = () => {
    setOpenCreateDialog(true);
  };

  // --- Render ---
  if (loading) return <p>Loading coupons...</p>;
  if (error) return <p style={{ color: "red" }}>Error: {error}</p>;

  return (
    <Paper sx={{ width: "100%", overflow: "hidden", p: 2 }}>
      <Typography variant="h5" component="h2" gutterBottom>
        Coupon Management
      </Typography>
      <Button
        variant="contained"
        color="primary"
        onClick={handleCreateClick}
        sx={{ mb: 2 }}
      >
        + Add New Coupon
      </Button>

      <TableContainer sx={{ maxHeight: 600 }}>
        <Table stickyHeader aria-label="coupon table">
          <TableHead>
            <TableRow>
              <TableCell>Code</TableCell>
              <TableCell>Name</TableCell>
              <TableCell>Value</TableCell>
              <TableCell>Type</TableCell>
              <TableCell>Min Order Value</TableCell>
              <TableCell>Expiry Date</TableCell>
              <TableCell>Active</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {couponData.map((coupon) => (
              <TableRow hover key={coupon.coupon_id}>
                <TableCell>
                  <strong>{coupon.coupon_code}</strong>
                </TableCell>
                <TableCell>{coupon.coupon_name}</TableCell>
                <TableCell>
                  {coupon.discount_type === "PERCENT"
                    ? `${coupon.discount_value}%`
                    : `₹${coupon.discount_value}`}
                </TableCell>
                <TableCell>{coupon.discount_type}</TableCell>
                <TableCell>₹{coupon.min_order_amount}</TableCell>
                <TableCell>{coupon.expiry_date || "N/A"}</TableCell>
                <TableCell>
                  <Chip
                    label={coupon.is_active ? "Active" : "Inactive"}
                    color={coupon.is_active ? "success" : "error"}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  <IconButton
                    color="primary"
                    onClick={() => handleEditClick(coupon)}
                  >
                    <EditIcon />
                  </IconButton>
                  <IconButton
                    color="error"
                    onClick={() => handleDeleteClick(coupon)}
                  >
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* --- Dialogs --- */}
      <DeleteConfirmDialog
        open={openDeleteDialog}
        handleClose={() => setOpenDeleteDialog(false)}
        coupon={couponToDelete}
        fetchCoupons={fetchCoupons}
      />

      <CreateCouponDialog
        open={openCreateDialog}
        handleClose={() => setOpenCreateDialog(false)}
        fetchCoupons={fetchCoupons}
      />

      <EditCouponDialog
        open={openEditDialog}
        handleClose={() => setOpenEditDialog(false)}
        coupon={couponToEdit}
        fetchCoupons={fetchCoupons}
      />
    </Paper>
  );
}

export default CouponListAdmin;
