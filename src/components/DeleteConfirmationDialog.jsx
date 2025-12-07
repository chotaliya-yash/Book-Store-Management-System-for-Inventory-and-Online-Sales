import React from 'react';
import { 
    Dialog, 
    DialogTitle, 
    DialogContent, 
    DialogActions, 
    Button, 
    Typography 
} from '@mui/material';

const DeleteConfirmationDialog = ({ 
    isOpen, 
    onClose, 
    onConfirm, 
    itemId,
    bookName // Assuming you can pass the book name for better context
}) => {
  // MUI Dialog handles the open/close state via the 'open' prop
  return (
    <Dialog 
      open={isOpen} 
      onClose={onClose} 
      aria-labelledby="delete-dialog-title"
    >
      <DialogTitle id="delete-dialog-title">
        Confirm Delete
      </DialogTitle>

      <DialogContent dividers>
        <Typography variant="body1">
          Are you sure you want to **permanently delete** this book 
          (<span style={{ fontWeight: 600 }}>{bookName || `ID: ${itemId}`}</span>)? 
          This action cannot be undone.
        </Typography>
      </DialogContent>

      <DialogActions>
        <Button 
          onClick={onClose} 
          color="primary"
        >
          Cancel
        </Button>
        
        <Button
          onClick={onConfirm}
          color="error" // Red color from MUI theme
          variant="contained" // Solid button style
          autoFocus // Optional: Give focus to the 'Delete' button
        >
          Delete
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default DeleteConfirmationDialog;