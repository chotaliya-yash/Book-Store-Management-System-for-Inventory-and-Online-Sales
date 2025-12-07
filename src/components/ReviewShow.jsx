import axios from "axios";
import React, { useEffect, useState } from "react";
import ReviewCard from "./ReviewCard";
const ReviewShow = ({ BookId, check, setProcess }) => {
  const [reviews, setReviews] = useState([]);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  // Fetch reviews whenever BookId or refresh flag changes
  useEffect(() => {
    setIsLoading(true);
    setError(null);

    axios
      .get(`http://localhost:5000/api/Bookreview?BookId=${BookId}`, {
        withCredentials: true,
      })
      .then((res) => {
        setReviews(res.data || []);
      })
      .catch((err) => {
        setReviews([]);
        if (err.response) {
          if (err.response.status === 401) {
            alert("Unauthorized. Please login.");
            window.location.href = "/login";
          } else if (err.response.status === 403) {
            alert(err.response.data.message || "Forbidden request.");
          } else if (err.response.status === 404) {
            setError("No reviews found for this book.");
          } else if (err.response.status === 500) {
            setError("Internal server error. Please try again later.");
          } else {
            setError(`Unexpected error: ${err.response.status}`);
          }
        } else if (err.request) {
          setError("No response from server. Please check your connection.");
        } else {
          setError(`Error: ${err.message}`);
        }
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [BookId, check]);

  // Delete review
  const handleDelete = (review_id, book_id) => {
    setProcess(true);
    axios
      .delete("http://localhost:5000/api/Bookreview", {
        data: { review_id, book_id },
        withCredentials: true,
      })
      .then((res) => {
        alert(res.data.message || "Review deleted successfully!");
        // trigger refresh
        setReviews((prev) => prev.filter((r) => r.review_id !== review_id));
      })
      .catch((err) => {
        if (err.response) {
          if (err.response.status === 401) {
            alert("Unauthorized. Please login.");
            window.location.href = "/login";
          } else if (err.response.status === 404) {
            alert(err.response.data.message || "Review not found.");
          } else if (err.response.status === 500) {
            alert("Internal server error. Please try again later.");
          } else {
            alert("Failed to delete review. Try again.");
          }
        } else {
          alert("Network error. Please try again.");
        }
      })
      .finally(() => {
        setProcess(false);
      });
  };

  // Format date to "x days ago"
  const formatDate = (dateString) => {
    const now = new Date();
    const pastDate = new Date(dateString);
    const diffInMilliseconds = now - pastDate;

    if (diffInMilliseconds < 0) return "In the future";

    const seconds = Math.floor(diffInMilliseconds / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    const months = Math.floor(days / 30.44);
    const years = Math.floor(days / 365.25);

    if (years > 0) return years === 1 ? "1 year ago" : `${years} years ago`;
    if (months > 0)
      return months === 1 ? "1 month ago" : `${months} months ago`;
    if (days > 0) return days === 1 ? "1 day ago" : `${days} days ago`;
    if (hours > 0) return hours === 1 ? "1 hour ago" : `${hours} hours ago`;
    if (minutes > 0)
      return minutes === 1 ? "1 minute ago" : `${minutes} minutes ago`;
    return "Just now";
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="d-flex justify-content-center">
        <p>Loading reviews...</p>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="d-flex justify-content-center">
        <p>{error}</p>
      </div>
    );
  }

  // Render reviews
  return (
    <div className="w-100">
      {reviews.length > 0 ? (
        reviews.map((r, index) => (
          <ReviewCard
            key={r.review_id || index}
            review={r}
            index={index}
            totalReviews={reviews.length}
            onDelete={handleDelete}
            formatDate={formatDate}
          />
        ))
      ) : (
        <p>There are no reviews for this book.</p>
      )}
    </div>
  );
};

export default ReviewShow;
