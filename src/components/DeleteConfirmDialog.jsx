import React from 'react';
import axios from 'axios';
import { 
    Dialog, DialogActions, DialogContent, DialogContentText, 
    DialogTitle, Button 
} from '@mui/material';

const DeleteConfirmDialog = ({ open, handleClose, coupon, fetchCoupons }) => {

    const handleDelete = async () => {
        if (!coupon) return;

        try {
            await axios.delete(`http://localhost:3000/admin/Coupon/${coupon.coupon_id}`, { withCredentials: true });
            
            // Close the dialog and refresh the table data
            handleClose();
            fetchCoupons(); 
            
        } catch (err) {
            console.error("Delete Error:", err);
            alert("Failed to delete coupon. Please check the server.");
        }
    };

    return (
        <Dialog open={open} onClose={handleClose}>
            <DialogTitle color="error">{"Confirm Deletion"}</DialogTitle>
            <DialogContent>
                <DialogContentText>
                    Are you sure you want to permanently delete the coupon: 
                    <br/>
                    <strong>{coupon?.coupon_code} - {coupon?.coupon_name}?</strong>
                    <br/>
                    This action cannot be undone.
                </DialogContentText>
            </DialogContent>
            <DialogActions>
                <Button onClick={handleClose} color="primary">
                    Cancel
                </Button>
                <Button onClick={handleDelete} color="error" variant="contained">
                    Confirm Delete
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default DeleteConfirmDialog;