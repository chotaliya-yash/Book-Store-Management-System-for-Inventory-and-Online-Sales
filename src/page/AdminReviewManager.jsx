import React, { useState, useEffect, useCallback } from "react";
import {
  Container,
  Paper,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Checkbox,
  IconButton,
  Button,
  Box,
  Rating,
  TablePagination,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Alert,
  CircularProgress,
  Chip,
  Tooltip,
  TextField,
  InputAdornment,
} from "@mui/material";
import {
  Delete,
  WarningAmber,
  Refresh,
  Search,
  Clear,
} from "@mui/icons-material";

const AdminReviewManager = () => {
  // Data States
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  // Search State
  const [searchTerm, setSearchTerm] = useState("");

  // Pagination States
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalElements, setTotalElements] = useState(0);

  // Selection States
  const [selectedIds, setSelectedIds] = useState([]);

  // Modal / Confirmation States
  const [openConfirmDialog, setOpenConfirmDialog] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null); // null = bulk delete, number = single delete ID

  // Fetch reviews using the updated API endpoint
  const fetchReviews = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const token =
        localStorage.getItem("adminToken") || localStorage.getItem("userToken");

      // Updated API Endpoint URL with optional search param
      let url = `http://localhost:8080/api/reviews/products?page=${page}&size=${rowsPerPage}&sortBy=createdAt&sortDir=desc`;
      if (searchTerm.trim() !== "") {
        url += `&search=${searchTerm.trim()}`;
      }

      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem("adminToken");
        localStorage.removeItem("Role");

        window.location.href = "/admin/login";
        return;
      }

      if (!response.ok) {
        throw new Error("Failed to load reviews");
      }

      const data = await response.json();
      setReviews(data.content || []);
      setTotalElements(data.totalElements || 0);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [page, rowsPerPage, searchTerm]);

  // Debounced search trigger (resets page to 0 when typing)
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchReviews();
    }, 400);

    return () => clearTimeout(timer);
  }, [fetchReviews]);

  // Handle Search Input Change
  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setPage(0);
  };

  // Clear Search
  const handleClearSearch = () => {
    setSearchTerm("");
    setPage(0);
  };

  // Handle "Select All" Checkbox
  const handleSelectAllClick = (event) => {
    if (event.target.checked) {
      const newSelected = reviews.map((n) => n.id || n.reviewId);
      setSelectedIds(newSelected);
      return;
    }
    setSelectedIds([]);
  };

  // Handle Row Level Checkbox
  const handleSelectOne = (id) => {
    const selectedIndex = selectedIds.indexOf(id);
    let newSelected = [];

    if (selectedIndex === -1) {
      newSelected = newSelected.concat(selectedIds, id);
    } else if (selectedIndex === 0) {
      newSelected = newSelected.concat(selectedIds.slice(1));
    } else if (selectedIndex === selectedIds.length - 1) {
      newSelected = newSelected.concat(selectedIds.slice(0, -1));
    } else if (selectedIndex > 0) {
      newSelected = newSelected.concat(
        selectedIds.slice(0, selectedIndex),
        selectedIds.slice(selectedIndex + 1),
      );
    }

    setSelectedIds(newSelected);
  };

  // Open Dialog for Single Delete
  const handleOpenSingleDelete = (id) => {
    setItemToDelete(id);
    setOpenConfirmDialog(true);
  };

  // Open Dialog for Bulk Delete
  const handleOpenBulkDelete = () => {
    setItemToDelete(null);
    setOpenConfirmDialog(true);
  };

  // Close Confirmation Dialog
  const handleCloseDialog = () => {
    setOpenConfirmDialog(false);
    setItemToDelete(null);
  };

  // Execute Deletion Process
  const handleConfirmDelete = async () => {
    setDeleting(true);
    setSuccessMsg(null);
    setError(null);
    const token =
      localStorage.getItem("adminToken") || localStorage.getItem("userToken");

    try {
      if (itemToDelete !== null) {
        // Single Delete
        const res = await fetch(
          `http://localhost:8080/api/reviews/${itemToDelete}`,
          {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
          },
        );

        if (!res.ok) throw new Error("Failed to delete the review.");

        setSuccessMsg(`Review #${itemToDelete} deleted successfully.`);
        setSelectedIds((prev) => prev.filter((id) => id !== itemToDelete));
      } else {
        // Bulk Delete
        const res = await fetch(`http://localhost:8080/api/reviews/batch`, {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ ids: selectedIds }),
        });

        if (!res.ok) throw new Error("Failed to delete selected reviews.");

        setSuccessMsg(`${selectedIds.length} reviews deleted successfully.`);
        setSelectedIds([]);
      }

      handleCloseDialog();
      fetchReviews();
    } catch (err) {
      setError(err.message);
      handleCloseDialog();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      {/* Header Bar */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 3,
          flexWrap: "wrap",
          gap: 2,
        }}
      >
        <Typography variant="h4" fontWeight="bold">
          Review Management
        </Typography>

        <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
          {/* Search Bar */}
          <TextField
            size="small"
            placeholder="Search reviews..."
            value={searchTerm}
            onChange={handleSearchChange}
            sx={{ width: 280, bgcolor: "#fff" }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search fontSize="small" color="action" />
                </InputAdornment>
              ),
              endAdornment: searchTerm && (
                <InputAdornment position="end">
                  <IconButton size="small" onClick={handleClearSearch}>
                    <Clear fontSize="small" />
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          <Button
            variant="outlined"
            startIcon={<Refresh />}
            onClick={fetchReviews}
          >
            Refresh
          </Button>

          {/* Bulk Delete Button */}
          {selectedIds.length > 0 && (
            <Button
              variant="contained"
              color="error"
              startIcon={<Delete />}
              onClick={handleOpenBulkDelete}
            >
              Delete Selected ({selectedIds.length})
            </Button>
          )}
        </Box>
      </Box>

      {/* Selected Count */}
      <Box sx={{ mb: 2 }}>
        {selectedIds.length > 0 && (
          <Typography variant="body2" color="text.secondary">
            {selectedIds.length} review
            {selectedIds.length > 1 ? "s" : ""} selected
          </Typography>
        )}
      </Box>
      {/* Notifications */}
      {successMsg && (
        <Alert
          severity="success"
          sx={{ mb: 2 }}
          onClose={() => setSuccessMsg(null)}
        >
          {successMsg}
        </Alert>
      )}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Reviews Table */}
      <Paper
        elevation={2}
        sx={{ width: "100%", overflow: "hidden", borderRadius: 2 }}
      >
        <TableContainer sx={{ maxHeight: 650 }}>
          <Table stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell padding="checkbox">
                  <Checkbox
                    color="primary"
                    indeterminate={
                      selectedIds.length > 0 &&
                      selectedIds.length < reviews.length
                    }
                    checked={
                      reviews.length > 0 &&
                      selectedIds.length === reviews.length
                    }
                    onChange={handleSelectAllClick}
                  />
                </TableCell>
                <TableCell>
                  <strong>ID</strong>
                </TableCell>
                <TableCell>
                  <strong>Product Name</strong>
                </TableCell>
                <TableCell>
                  <strong>User</strong>
                </TableCell>
                <TableCell>
                  <strong>Rating</strong>
                </TableCell>
                <TableCell style={{ minWidth: 250 }}>
                  <strong>Review</strong>
                </TableCell>
                <TableCell>
                  <strong>Date</strong>
                </TableCell>
                <TableCell align="center">
                  <strong>Action</strong>
                </TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 6 }}>
                    <CircularProgress />
                  </TableCell>
                </TableRow>
              ) : reviews.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 6 }}>
                    <Typography color="text.secondary">
                      {searchTerm
                        ? `No reviews found matching "${searchTerm}".`
                        : "No reviews found."}
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                reviews.map((row) => {
                  const rowId = row.id || row.reviewId;
                  const isItemSelected = selectedIds.includes(rowId);

                  return (
                    <TableRow
                      hover
                      key={rowId}
                      selected={isItemSelected}
                      sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                    >
                      <TableCell padding="checkbox">
                        <Checkbox
                          color="primary"
                          checked={isItemSelected}
                          onChange={() => handleSelectOne(rowId)}
                        />
                      </TableCell>
                      <TableCell>#{rowId}</TableCell>
                      <TableCell>
                        {row.productName || `Product #${row.productId}`}
                      </TableCell>
                      <TableCell>
                        {row.username || `User #${row.userId}`}
                      </TableCell>
                      <TableCell>
                        <Rating
                          value={row.starRating || 5}
                          readOnly
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Typography
                          variant="body2"
                          sx={{
                            display: "-webkit-box",
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: "vertical",
                            overflow: "hidden",
                          }}
                        >
                          {row.review || row.reviewText}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={
                            row.createdAt
                              ? new Date(row.createdAt).toLocaleDateString()
                              : "N/A"
                          }
                          size="small"
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Tooltip title="Delete Review">
                          <IconButton
                            color="error"
                            onClick={() => handleOpenSingleDelete(rowId)}
                          >
                            <Delete />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Pagination Footer */}
        <TablePagination
          rowsPerPageOptions={[5, 10, 25, 50]}
          component="div"
          count={totalElements}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={(e, newPage) => setPage(newPage)}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(0);
          }}
        />
      </Paper>

      {/* Warning Confirmation Modal */}
      <Dialog
        open={openConfirmDialog}
        onClose={handleCloseDialog}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            color: "error.main",
          }}
        >
          <WarningAmber color="error" /> Confirm Deletion
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            {itemToDelete !== null ? (
              <>
                Are you sure you want to delete{" "}
                <strong>Review #{itemToDelete}</strong>?
              </>
            ) : (
              <>
                Are you sure you want to delete{" "}
                <strong>{selectedIds.length} selected reviews</strong>?
              </>
            )}
            <br />
            This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button
            onClick={handleCloseDialog}
            color="inherit"
            disabled={deleting}
          >
            Cancel
          </Button>
          <Button
            onClick={handleConfirmDelete}
            color="error"
            variant="contained"
            disabled={deleting}
            startIcon={
              deleting ? (
                <CircularProgress size={18} color="inherit" />
              ) : (
                <Delete />
              )
            }
          >
            {deleting ? "Deleting..." : "Confirm Delete"}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default AdminReviewManager;
