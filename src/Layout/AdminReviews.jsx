import React, { useEffect, useState } from "react";
import axios from "axios";
import DeleteIcon from "@mui/icons-material/Delete";
import { Button, Dialog, DialogActions, DialogTitle } from "@mui/material";

const AdminReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState(null);

  // Fetch reviews
  const fetchReviews = async () => {
    try {
      const res = await axios.get("http://localhost:3000/admin/reviews", {
        withCredentials: true,
      });
      setReviews(res.data);
    } catch (err) {
      console.error("Failed to load reviews", err);
    } finally {
      setLoading(false);
    }
  };

  // Delete review
  const deleteReview = async () => {
    try {
      await axios.delete(`http://localhost:3000/admin/reviews/${deleteId}`, {
        withCredentials: true,
      });
      setReviews((prev) => prev.filter((r) => r.review_id !== deleteId));
      setDeleteId(null);
    } catch (err) {
      console.error("Error deleting review:", err);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  if (loading)
    return (
      <div className="p-3 text-center">
        <h2 className="font-bold">Loading stock data...</h2>
      </div>
    );

  return (
    <div className="container my-5">
      <h2 className="mb-4">Book Reviews</h2>

      {reviews.length === 0 ? (
        <div className="alert alert-info text-center">No reviews found.</div>
      ) : (
        <div className="table-responsive shadow-sm">
          <table className="table table-striped table-bordered align-middle">
            <thead className="table-dark">
              <tr>
                <th>#</th>
                <th>Book</th>
                <th>Author</th>
                <th>Rating ⭐</th>
                <th>Review</th>
                <th>Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {reviews.map((rev, index) => (
                <tr key={rev.review_id}>
                  <td>{index + 1}</td>
                  <td>{rev.book_name}</td>
                  <td>{rev.book_author}</td>
                  <td>{rev.rating}</td>
                  <td style={{ minWidth: "200px" }}>{rev.review_text}</td>
                  <td>{new Date(rev.created_date).toLocaleString()}</td>
                  <td>
                    <Button
                      color="error"
                      onClick={() => setDeleteId(rev.review_id)}
                      startIcon={<DeleteIcon />}
                    >
                      Delete
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Delete confirmation dialog */}
      <Dialog open={!!deleteId} onClose={() => setDeleteId(null)}>
        <DialogTitle>Are you sure you want to delete this review?</DialogTitle>
        <DialogActions>
          <Button onClick={() => setDeleteId(null)}>Cancel</Button>
          <Button color="error" onClick={deleteReview}>
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default AdminReviews;
