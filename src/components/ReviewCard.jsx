import React, { useState } from "react";
import Rating from "@mui/material/Rating";
import DeleteTwoToneIcon from "@mui/icons-material/DeleteTwoTone";

const ReviewCard = ({ review, index, totalReviews, onDelete, formatDate }) => {
  const [isVisible, setVisible] = useState(false);

  return (
    <div
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      key={review.review_id || index}
      style={{ position: "relative" }}
    >
      <h6 style={{ textTransform: "capitalize" }}>{review.customer_name}</h6>
      <h6>{review.review_text}</h6>

      {review.canDelete && (
        <button
          className={`rounded-2 border ${isVisible ? "visible" : "invisible"}`}
          onClick={() => onDelete(review.review_id, review.book_id)}
          style={{ position: "absolute", top: "3px", right: "15px" }}
        >
          <DeleteTwoToneIcon />
        </button>
      )}

      <div className="d-flex justify-content-between">
        <span>
          <Rating
            name="read-only-rating"
            value={review.rating}
            precision={0.5}
            size="small"
            readOnly
          />
        </span>
        <span>{formatDate(review.created_date)}</span>
      </div>

      {totalReviews !== index + 1 && <hr />}
    </div>
  );
};

export default ReviewCard;