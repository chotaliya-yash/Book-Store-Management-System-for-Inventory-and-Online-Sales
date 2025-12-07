import React, { useState } from "react";
import { Rating } from "@mui/material";
import axios from "axios";

const ReviewBox = ({ BookId, setcheck }) => {
  const [reviewBox, setReviewBox] = useState(false);
  const [reviewWrite, setReviewWrite] = useState("");
  const [rating, setRating] = useState(0);
  const [error, setError] = useState(null);
  const [successfully, setSuccessfully] = useState(null);
  const [loading, setLoading] = useState(false);

  const SendReview = async () => {
    if (!reviewWrite || rating === 0) {
      setError("Please write a review and give a rating.");
      return;
    }

    setLoading(true);
    setError(null);
    setSuccessfully(null);

    try {
      const res = await axios.post(
        `http://localhost:5000/api/Bookreview?BookId=${BookId}`,
        {
          Text: reviewWrite,
          Rating: rating,
        },
        {
          withCredentials: true, // ✅ correct placement
        }
      );

      setSuccessfully(res.data.message || "Review submitted successfully!");
      setReviewWrite("");
      setRating(0);
      setReviewBox(false);
      setcheck(new Date());
    } catch (err) {
      if (err.response) {
        if (err.response.status === 401) {
          alert("Unauthorized. Please login.");
          window.location.href = "/login";
        } else {
          setError(err.response.data.message || "Something went wrong!");
        }
      } else if (err.request) {
        setError("No response from server. Please check your connection.");
      } else {
        setError(`Error: ${err.message}`);
      }
    } finally {
      setLoading(false);
      clearTimeout(timer);
    }
  };

  const timer = setTimeout(() => {
    setSuccessfully(null); // Set the state back to null to hide the message.
    setError(null); // Set the state back to null to hide the message.
  }, 10000);

  return (
    <div>
      <div className="d-flex justify-content-between w-100 p-2">
        <div className="p-2">
          {error && <spam className="text-danger px-2">{error}</spam>}
          {successfully && (
            <spam className="text-success px-2">{successfully}</spam>
          )}
        </div>
        <button
          className="btn btn-dark rounded-pill"
          onClick={() => setReviewBox((prev) => !prev)}
        >
          {reviewBox ? "Cancel" : "Write Review"}
        </button>
      </div>

      <div className="flex flex-col items-center">
        <div
          style={{ maxHeight: reviewBox ? "250px" : "0px" }}
          className="flex flex-col-reverse justify-end transition-all duration-500 ease-in-out overflow-hidden bg-light mx-2"
        >
          <div className="rounded border p-2">
            <div className="px-1 m-2 w-64 text-sm text-gray-700 border rounded">
              <textarea
                placeholder="Write your review..."
                className="search-input"
                value={reviewWrite}
                style={{ height: "80px" }}
                onChange={(e) => setReviewWrite(e.target.value)}
              />
            </div>

            <div className="d-flex justify-content-between align-items-center w-100 p-2">
              <Rating
                name="rating"
                value={rating}
                precision={0.5}
                onChange={(e, newValue) => setRating(newValue)}
              />
              <button
                className="btn btn-danger rounded-pill"
                onClick={SendReview}
                disabled={loading}
              >
                {loading ? "Submitting..." : "Submit"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReviewBox;
