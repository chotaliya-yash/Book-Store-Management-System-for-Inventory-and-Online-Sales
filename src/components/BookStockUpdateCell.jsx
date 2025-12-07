import React, { useState } from "react";
import {
  TableCell,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Typography, // Added Typography for the error message
  Alert, // Although Alert might not be available by default in MUI, using Typography for a warning
} from "@mui/material";
import { styled } from "@mui/system"; // Needed for custom styling

// Simple styled component for clear error messages
const ErrorText = styled(Typography)(() => ({
  color: "red",
  fontWeight: "bold",
  marginTop: "8px",
  marginBottom: "4px",
}));

const BookStockUpdateCell = ({ book, updateStockBook }) => {
  const [openDialog, setOpenDialog] = useState(false);
  const [stockValue, setStockValue] = useState("");
  const [Processing, setProcessing] = useState(false);

  const handleOpen = () => {
    setOpenDialog(true);
    setStockValue(""); // Clear input on open
  };

  const handleClose = () => {
    setOpenDialog(false);
    setStockValue("");
  };

  const handleStockChange = (e) => {
    let value = e.target.value;

    // 1. Remove all characters that are not digits or a minus sign
    value = value.replace(/[^\d-]/g, "");

    // 2. Ensure the minus sign appears at most once, and only at the start
    if (value.startsWith("-")) {
      // Keep the leading minus, remove any other internal minuses
      value = "-" + value.substring(1).replace(/-/g, "");
    } else {
      // Remove all minuses if it doesn't start with one
      value = value.replace(/-/g, "");
    }

    setStockValue(value);
  };

  const updateStock = async () => {
    const trimmedValue = stockValue.trim();

    if (trimmedValue === "" || trimmedValue === "-") {
      console.error("Please enter a valid stock adjustment quantity.");
      return;
    }
    const adjustment = parseInt(trimmedValue, 10);
    if (book.stock + adjustment < 0) {
      console.error(
        `Cannot reduce stock below zero. Current: ${
          book.stock
        }, Attempted reduction: ${Math.abs(adjustment)}`
      );
      return;
    }
    setProcessing(true);
    updateStockBook(book.id, adjustment);

    handleClose();
    setProcessing(false);
  };

  // Check if the adjustment value is valid (not empty and not just a minus sign)
  const isAdjustmentValid = stockValue !== "" && stockValue !== "-";

  // New check: Prevents stock from dropping below zero, mirroring server logic.
  const adjustment = isAdjustmentValid ? parseInt(stockValue, 10) : 0;
  const limitExceeded = adjustment < 0 && book.stock + adjustment < 0;

  return (
    <TableCell style={{ minWidth: "150px" }}>
      {/* Button to open the dialog */}
      <Button
        variant="contained"
        color="secondary"
        style={{ width: "150px", fontSize: "14px", padding: "4px" }}
        onClick={handleOpen}
        disabled={Processing}
      >
        {Processing ? "Processing..." : "Adjust Stock"}
      </Button>

      {/* Material-UI Dialog Component */}
      <Dialog
        open={openDialog}
        onClose={handleClose}
        aria-labelledby="stock-update-dialog-title"
      >
        <DialogTitle id="stock-update-dialog-title">
          Update Stock for: **{book.book_name}**
        </DialogTitle>
        <DialogContent>
          <p>Book ID : {book.id}</p>
          <p>Book Name : {book.book_name}</p>
          <p>Current Stock: **{book.stock}**</p>

          <TextField
            autoFocus
            margin="dense"
            id="stock"
            label="Stock Adjustment (+/-)"
            type="text"
            fullWidth
            variant="outlined"
            value={stockValue}
            onChange={handleStockChange}
            placeholder="e.g., 10 to add, -5 to remove"
            helperText={`Enter a positive or negative number to adjust stock. Current availability: ${book.stock}`}
          />

          {/* Display warning message if limit is exceeded */}
          {limitExceeded && (
            <ErrorText variant="body2">
              ERROR: Cannot reduce stock below zero. You can remove a maximum of{" "}
              {book.stock} units.
            </ErrorText>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} color="primary">
            Cancel
          </Button>
          <Button
            onClick={updateStock}
            color="success"
            variant="contained"
            // Button is disabled if input is invalid OR if the removal exceeds current stock
            disabled={!isAdjustmentValid || limitExceeded}
          >
            Update Stock
          </Button>
        </DialogActions>
      </Dialog>
    </TableCell>
  );
};

export default BookStockUpdateCell;
