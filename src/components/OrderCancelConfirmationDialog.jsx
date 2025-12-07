import React from "react";
import { 
    Dialog, 
    DialogTitle, 
    DialogContent, 
    DialogActions, 
    Button, 
    Typography 
} from '@mui/material';

const OrderCancelConfirmationDialog = ({
    isOpen,
    onClose,
    onConfirm,
    orderId, // Use orderId to be explicit for orders
    // orderTotal, // Optional: Include total for context
}) => {
    return (
        <Dialog
            open={isOpen}
            onClose={onClose}
            aria-labelledby="cancel-dialog-title"
        >
            <DialogTitle id="cancel-dialog-title">
                Confirm Order Cancellation
            </DialogTitle>

            <DialogContent dividers>
                <Typography variant="body1">
                    You are about to **cancel** Order ID: 
                    <span style={{ fontWeight: 600, color: '#d32f2f' }}> {orderId}</span>.
                </Typography>
                <Typography variant="body2" sx={{ mt: 1 }}>
                    Are you sure you want to proceed? This action may not be reversible, 
                    and any payment made might be refunded according to our policy.
                </Typography>
            </DialogContent>

            <DialogActions>
                {/* Keep/Go Back Button */}
                <Button onClick={onClose} color="primary">
                    Keep Order
                </Button>

                {/* Cancel Order Button */}
                <Button
                    onClick={onConfirm}
                    color="warning"
                    variant="contained" 
                    autoFocus 
                >
                    Yes, Cancel Order
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default OrderCancelConfirmationDialog;