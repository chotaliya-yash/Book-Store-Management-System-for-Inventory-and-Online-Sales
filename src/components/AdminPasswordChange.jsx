import {
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Button,
  TextField,
  Alert,
  CircularProgress,
} from "@mui/material";
import React, { useState } from "react";
import PasswordIcon from "@mui/icons-material/Password";
import axios from "axios";
const AdminPasswordChange = ({ open, onClose, employeeId, onSuccess }) => {
  // State variables for form input and feedback
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const validateForm = () => {
    setError(null);
    if (!oldPassword || !newPassword || !confirmNewPassword) {
      setError("All fields are required.");
      return false;
    }
    if (newPassword !== confirmNewPassword) {
      setError("New password and confirmation must match.");
      return false;
    }
    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters long.");
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsLoading(true);
    const data = { oldPassword, newPassword };

    try {
      // API call to the backend route defined previously
      await axios.put(
        `http://localhost:3000/admin/employee/change-password/${employeeId}`,
        data,
        { withCredentials: true }
      );

      setSuccess(true);
      setError(null);
      if (onSuccess) onSuccess();

      // Close modal after a short delay to show success message
      setTimeout(onClose, 1500);
    } catch (err) {
      const serverMessage = err.response
        ? err.response.data.message ||
          "An unknown error occurred on the server."
        : "Network or system error.";
      setError(serverMessage);
      setSuccess(false);
      console.error("Password change error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle className="flex items-center text-xl font-bold">
        <PasswordIcon className="me-3" />
        Change Password for User ID: {employeeId}
      </DialogTitle>

      <DialogContent>
        {error && (
          <Alert severity="error" className="mt-4">
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success" className="mt-4">
            Password updated successfully!
          </Alert>
        )}
        <form className="space-y-4">
          <TextField
            autoFocus
            margin="dense"
            id="old-password"
            label="Current Password"
            type="password"
            fullWidth
            variant="outlined"
            value={oldPassword}
            onChange={(e) => setOldPassword(e.target.value)}
            disabled={isLoading || success}
            required
          />
          <TextField
            margin="dense"
            id="new-password"
            label="New Password (min 8 characters)"
            type="password"
            fullWidth
            variant="outlined"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            disabled={isLoading || success}
            required
          />
          <TextField
            margin="dense"
            id="confirm-new-password"
            label="Confirm New Password"
            type="password"
            fullWidth
            variant="outlined"
            value={confirmNewPassword}
            onChange={(e) => setConfirmNewPassword(e.target.value)}
            disabled={isLoading || success}
            required
          />
        </form>
      </DialogContent>

      <DialogActions>
        <Button
          onClick={onClose}
          variant="outlined"
          color="primary"
          disabled={isLoading}
        >
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          color="primary"
          disabled={isLoading || success}
          startIcon={
            isLoading && <CircularProgress size={20} color="inherit" />
          }
        >
          {isLoading ? "Updating..." : "Save New Password"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AdminPasswordChange;
