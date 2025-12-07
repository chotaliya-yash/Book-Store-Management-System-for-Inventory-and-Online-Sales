import React, { useState } from "react";
import BookmarkIcon from "@mui/icons-material/Bookmark";
import BookmarkBorderIcon from "@mui/icons-material/BookmarkBorder";
import Rating from "@mui/material/Rating";
import PriceDiscount from "./PriceDiscount";
import { NavLink } from "react-router-dom";

/**
 * Bar returns a Bootstrap column (.col-*) so you can render it inside a <div className="row g-3">.
 * - Mobile: 2 cards per row (col-6)
 * - Tablet: 3 per row (col-md-4)
 * - Laptop/desktop: 6 per row (col-lg-2)
 */
const Bar = ({ dt }) => {
  const {
    id,
    book_name,
    author_name,
    price,
    rank,
    status,
    bestselling,
    image_path,
    isBookmarked,
    discount,
  } = dt;

  const [bookmark, setBookmark] = useState(!!isBookmarked);
  const [loading, setLoading] = useState(false);

  const placeholder = "/uploads/placeholder.png"; // replace with your placeholder image path

  const handleBookmarkToggle = async (e) => {
    // prevent the NavLink from activating when clicking the bookmark
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }

    const newState = !bookmark;
    setBookmark(newState);
    setLoading(true);

    try {
      const response = await fetch(`http://localhost:5000/savelist/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ mark: newState }),
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`HTTP ${response.status}: ${errText}`);
      }

      const respJson = await response.json();
      console.log("bookmark update:", respJson);
    } catch (err) {
      console.error("Error updating bookmark:", err);
      // rollback UI change if request fails
      setBookmark(!newState);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="col-6 col-sm-6 col-md-4 col-lg-2">
      <div className="bar card h-100">
        <div className="card-img-wrap">
          {bestselling && (
            <img
              src="/uploads/bestseller.png"
              alt="bestseller"
              className="badge-bestseller"
            />
          )}

          {/* Wrap only the image and meta that should navigate */}
          <NavLink
            to={`/bookdescription/${id}`}
            className="stretched-link-image"
            aria-label={`Open ${book_name} details`}
          >
            <img
              src={image_path || placeholder}
              alt={book_name || "Book"}
              className="book-img"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = placeholder;
              }}
            />
          </NavLink>
        </div>

        <div className="card-body d-flex flex-column">
          {/* Title/author should also navigate; keep NavLink so text is clickable */}
          <NavLink
            to={`/bookdescription/${id}`}
            style={{ textDecoration: "none", color: "inherit" }}
          >
            <h5 className="card-title mb-1">{book_name}</h5>
            <p className="card-subtitle mb-1 text-muted">{author_name}</p>
            <PriceDiscount discount={discount} price={price} />
          </NavLink>

          <div className="mt-auto d-flex justify-content-between align-items-end">
            <div className="d-flex flex-column">
              <small className="text-muted mb-1">{rank}</small>
              <Rating
                name={`rating-${id}`}
                value={Number(rank) || 0}
                precision={0.5}
                size="small"
                readOnly
              />
            </div>

            <div className="text-end d-flex align-items-end">
              <small
                className="me-2"
                style={{ color: status === "available" ? "green" : "red" }}
              >
                {status}
              </small>

              <button
                type="button"
                className="btn btn-link p-0 bookmark-btn"
                onClick={handleBookmarkToggle}
                disabled={loading}
                aria-label={bookmark ? "Remove bookmark" : "Add bookmark"}
                title={bookmark ? "Remove bookmark" : "Add bookmark"}
              >
                {bookmark ? (
                  <BookmarkIcon fontSize="small" />
                ) : (
                  <BookmarkBorderIcon fontSize="small" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Bar;
