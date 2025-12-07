import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
    Dialog, DialogActions, DialogContent, DialogTitle, TextField, 
    Button, Grid, Switch, FormControlLabel, Select, MenuItem, InputLabel, FormControl
} from '@mui/material';

const CouponFormDialog = ({ open, handleClose, coupon, fetchCoupons }) => {
    // Determine if we are creating (coupon === null) or editing
    const isEditing = !!coupon;
    
    // Initial state derived from the 'coupon' prop or empty for creation
    const [formData, setFormData] = useState({
        coupon_code: '',
        coupon_name: '',
        discount_value: '',
        discount_type: 'FIXED', // Default to FIXED
        min_order_amount: 0.00,
        start_date: '',
        expiry_date: '',
        is_active: true,
        // ... include all required fields
    });

    useEffect(() => {
        if (coupon) {
            setFormData({
                ...coupon,
                // Ensure date strings are correctly formatted for the <input type="date">
                start_date: coupon.start_date.split('T')[0],
                expiry_date: coupon.expiry_date ? coupon.expiry_date.split('T')[0] : '',
            });
        } else {
            // Reset for 'Create' mode
            setFormData({
                coupon_code: '',
                coupon_name: '',
                discount_value: '',
                discount_type: 'FIXED',
                min_order_amount: 0.00,
                start_date: new Date().toISOString().split('T')[0], // Default today
                expiry_date: '',
                is_active: true,
            });
        }
    }, [coupon]);

    const handleChange = (e) => {
        const { name, value, checked, type } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }));
    };

    const handleSubmit = async () => {
        // Simple client-side validation check
        if (!formData.coupon_code || !formData.discount_value) {
            alert('Coupon Code and Discount Value are required.');
            return;
        }

        const url = isEditing 
            ? `http://localhost:3000/admin/Coupon/${coupon.coupon_id}` 
            : `http://localhost:3000/admin/Coupon`; // Assuming a POST route for creation

        const method = isEditing ? axios.patch : axios.post;

        try {
            await method(url, formData, { withCredentials: true });
            handleClose();
            fetchCoupons(); // Refresh table
        } catch (err) {
            console.error("Form Submission Error:", err);
            alert(`Failed to ${isEditing ? 'update' : 'create'} coupon. Check form data.`);
        }
    };

    return (
        <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
            <DialogTitle>{isEditing ? `Edit Coupon: ${coupon?.coupon_code}` : "Create New Coupon"}</DialogTitle>
            <DialogContent>
                <Grid container spacing={2} sx={{ pt: 1 }}>
                    {/* Input fields for all columns go here */}
                    <Grid item xs={12}>
                        <TextField 
                            label="Coupon Code" 
                            name="coupon_code" 
                            value={formData.coupon_code} 
                            onChange={handleChange} 
                            fullWidth required
                            helperText="The code customers enter (e.g., SAVE10)"
                        />
                    </Grid>
                    <Grid item xs={12}>
                        <TextField 
                            label="Coupon Name" 
                            name="coupon_name" 
                            value={formData.coupon_name} 
                            onChange={handleChange} 
                            fullWidth
                        />
                    </Grid>
                    
                    {/* Discount Value & Type */}
                    <Grid item xs={6}>
                        <TextField 
                            label="Discount Value" 
                            name="discount_value" 
                            value={formData.discount_value} 
                            onChange={handleChange} 
                            fullWidth required 
                            type="number"
                        />
                    </Grid>
                    <Grid item xs={6}>
                        <FormControl fullWidth required>
                            <InputLabel id="discount-type-label">Type</InputLabel>
                            <Select
                                labelId="discount-type-label"
                                name="discount_type"
                                value={formData.discount_type}
                                label="Type"
                                onChange={handleChange}
                            >
                                <MenuItem value="FIXED">FIXED (₹)</MenuItem>
                                <MenuItem value="PERCENT">PERCENT (%)</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>

                    {/* Min Order & Active Switch */}
                    <Grid item xs={6}>
                        <TextField 
                            label="Min Order Amount (₹)" 
                            name="min_order_amount" 
                            value={formData.min_order_amount} 
                            onChange={handleChange} 
                            fullWidth 
                            type="number"
                        />
                    </Grid>
                    <Grid item xs={6} display="flex" alignItems="center">
                        <FormControlLabel
                            control={
                                <Switch
                                    checked={formData.is_active}
                                    onChange={handleChange}
                                    name="is_active"
                                    color="primary"
                                />
                            }
                            label="Is Active"
                        />
                    </Grid>

                    {/* Date Fields */}
                    <Grid item xs={6}>
                        <TextField 
                            label="Start Date" 
                            name="start_date" 
                            value={formData.start_date} 
                            onChange={handleChange} 
                            fullWidth required
                            type="date"
                            InputLabelProps={{ shrink: true }}
                        />
                    </Grid>
                    <Grid item xs={6}>
                        <TextField 
                            label="Expiry Date" 
                            name="expiry_date" 
                            value={formData.expiry_date} 
                            onChange={handleChange} 
                            fullWidth
                            type="date"
                            InputLabelProps={{ shrink: true }}
                        />
                    </Grid>
                </Grid>
            </DialogContent>
            <DialogActions>
                <Button onClick={handleClose} color="error">
                    Cancel
                </Button>
                <Button onClick={handleSubmit} color="primary" variant="contained">
                    {isEditing ? "Save Changes" : "Create Coupon"}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default CouponFormDialog;