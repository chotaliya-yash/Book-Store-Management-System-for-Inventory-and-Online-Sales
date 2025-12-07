import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Select,
  MenuItem,
  Button,
  Grid,
} from "@mui/material";
import axios from "axios";
const EditEmployee = ({ open, onClose, employee, onUpdate }) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("employee");

  useEffect(() => {
    if (employee) {
      setName(employee.username || "");
      setEmail(employee.email || "");
      setRole(employee.role || "employee");
    }
  }, [employee]);

  const handleSave = async () => {
    const data = {
      UserName: name,
      Email: email,
      Role: role,
    };

    try {
      const res = await axios.put(
        `http://localhost:3000/admin/employee/${employee.admin_id}`,
        data,
        {
          withCredentials: true,
        }
      );
      if(res.status === 403 ){
        alert(`${res.data.message}`);
      }
      const updatedEmployee = res.data.data.admin; 
      onUpdate(updatedEmployee); // Handle the state update in the parent component
      onClose(); // Close the modal/form
    } catch (err) {
      const errorMessage = err.response
        ? err.response.data.message || err.message
        : err.message;
      console.error(errorMessage);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Edit Employee</DialogTitle>
      <DialogContent dividers>
        <Grid container spacing={2} className="mt-2">
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <Select
              fullWidth
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <MenuItem value="supervisor">Supervisor</MenuItem>
              <MenuItem value="employee">Employee</MenuItem>
            </Select>
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} variant="outlined" color="secondary">
          Cancel
        </Button>
        <Button onClick={handleSave} variant="contained" color="primary">
          Save Changes
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default EditEmployee;
