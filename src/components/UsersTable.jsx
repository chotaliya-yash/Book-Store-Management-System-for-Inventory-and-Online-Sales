import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  CircularProgress,
  Typography,
  Switch,
  FormControlLabel,
  Box,
} from "@mui/material";
import BlockIcon from '@mui/icons-material/Block';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';

const UsersTable = ({ users, notFound, loading, onBlockToggle }) => {
  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (notFound) {
    return (
      <Typography variant="h6" color="error" align="center" sx={{ mt: 4 }}>
        No users found.
      </Typography>
    );
  }

  if (!users || users.length === 0) {
    return (
      <Typography variant="h6" align="center" sx={{ mt: 4 }}>
        Start searching for users.
      </Typography>
    );
  }

  return (
    <TableContainer component={Paper} sx={{ mt: 4 }}>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>ID</TableCell>
            <TableCell>Username</TableCell>
            <TableCell>Email</TableCell>
            <TableCell>Phone</TableCell>
            <TableCell>Status</TableCell>
            <TableCell align="right">Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {users.map((user) => (
            <TableRow key={user.id}>
              <TableCell>{user.id}</TableCell>
              <TableCell>{user.username}</TableCell>
              <TableCell>{user.email}</TableCell>
              <TableCell>{user.phone_number}</TableCell>
              <TableCell>
                <FormControlLabel
                  control={
                    <Switch
                      checked={user.is_blocked}
                      onChange={() => onBlockToggle(user.id, !user.is_blocked)}
                    />
                  }
                  label={user.is_blocked ? "Blocked" : "Unblocked"}
                />
              </TableCell>
              <TableCell align="right">
                <IconButton 
                  color={user.is_blocked ? "success" : "error"} 
                  onClick={() => onBlockToggle(user.id, !user.is_blocked)}
                >
                  {user.is_blocked ? <CheckCircleOutlineIcon /> : <BlockIcon />}
                </IconButton>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default UsersTable;