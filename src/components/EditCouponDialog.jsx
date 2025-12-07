import React, { useState, useEffect } from "react";
import {
  Dialog, DialogActions, DialogContent, DialogTitle,
  TextField, Button, Grid, Switch, FormControlLabel,
  Select, MenuItem, InputLabel, FormControl
} from "@mui/material";
import axios from "axios";

const EditCouponDialog = ({ open, handleClose, coupon, fetchCoupons }) => {
  const [formData, setFormData] = useState(null);

  useEffect(() => {
    if (coupon) {
      setFormData({
        ...coupon,
        start_date: coupon.start_date?.split("T")[0] || "",
        expiry_date: coupon.expiry_date ? coupon.expiry_date.split("T")[0] : "",
      });
    }
  }, [coupon]);

  const handleChange = (e) => {
    const { name, value, checked, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async () => {
    if (!formData.coupon_code || !formData.discount_value || !formData.expiry_date) {
      alert("Coupon Code and Discount Value are required.");
      return;
    }
    try {
      await axios.patch(`http://localhost:3000/admin/Coupon/${coupon.coupon_id}`, formData, { withCredentials: true });
      handleClose();
      fetchCoupons();
    } catch (err) {
      console.error("Update Coupon Error:", err);
      alert("Failed to update coupon.");
    }
  };

  if (!formData) return null; // Wait until coupon data loads

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
      <DialogTitle>Edit Coupon: {formData.coupon_code}</DialogTitle>
      <DialogContent>
        <Grid container spacing={2} sx={{ pt: 1 }}>
          {/* Same fields as CreateCouponDialog */}
          <Grid item xs={12}>
            <TextField label="Coupon Code" name="coupon_code"
              value={formData.coupon_code} onChange={handleChange}
              fullWidth required />
          </Grid>
          <Grid item xs={12}>
            <TextField label="Coupon Name" name="coupon_name"
              value={formData.coupon_name} onChange={handleChange} fullWidth />
          </Grid>
          <Grid item xs={6}>
            <TextField label="Discount Value" name="discount_value"
              value={formData.discount_value} onChange={handleChange}
              fullWidth required type="number" />
          </Grid>
          <Grid item xs={6}>
            <FormControl fullWidth required>
              <InputLabel id="discount-type-label">Type</InputLabel>
              <Select labelId="discount-type-label" name="discount_type"
                value={formData.discount_type} onChange={handleChange}>
                <MenuItem value="FIXED">FIXED (₹)</MenuItem>
                <MenuItem value="PERCENT">PERCENT (%)</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={6}>
            <TextField label="Min Order Amount (₹)" name="min_order_amount"
              value={formData.min_order_amount} onChange={handleChange}
              fullWidth type="number" />
          </Grid>
          <Grid item xs={6} display="flex" alignItems="center">
            <FormControlLabel control={
              <Switch checked={formData.is_active}
                onChange={handleChange} name="is_active" color="primary" />}
              label="Is Active" />
          </Grid>
          <Grid item xs={6}>
            <TextField label="Start Date" name="start_date"
              value={formData.start_date} onChange={handleChange}
              fullWidth required type="date" InputLabelProps={{ shrink: true }} />
          </Grid>
          <Grid item xs={6}>
            <TextField label="Expiry Date" name="expiry_date"
              value={formData.expiry_date} onChange={handleChange}
              fullWidth type="date" InputLabelProps={{ shrink: true }} />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} color="error">Cancel</Button>
        <Button onClick={handleSubmit} color="primary" variant="contained">Save Changes</Button>
      </DialogActions>
    </Dialog>
  );
};

export default EditCouponDialog;
