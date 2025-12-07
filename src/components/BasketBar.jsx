import React from "react";
import { NavLink } from "react-router-dom";
import Rating from "@mui/material/Rating";
import PriceDiscount from "./PriceDiscount";
import { Chip } from "@mui/material";

const BasketBar = (props) => {
  const {
    id,
    book_name,
    author_name,
    rank,
    image_path,
    price,
    bestselling,
    status,
    discount,
  } = props.data;

  return (
    <div
      className="d-flex flex-rows border rounded-3 p-2 my-2"
      style={{ minWidth: "400px", height: "150px" }}
    >
      {/* Book Image Section */}
      <div
        className="rounded-3 border position-relative"
        style={{ height: "100%", overflow: "hidden" }}
      >
        {bestselling && (
          <img
            src="/uploads/bestseller.png"
            alt="bestselling"
            style={{
              width: "50px",
              height: "auto",
              position: "absolute",
              top: "0px",
              right: "0px",
              zIndex: 10,
            }}
          />
        )}
        <img
          src={image_path}
          alt="not found"
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
      </div>

      {/* Book Info Section */}
      <div className="mx-2 d-flex flex-column">
        <NavLink
          to={`/bookdescription/${id}`}
          style={{ textDecoration: "none", color: "black" }}
        >
          <p className="blockquote">{book_name}</p>
          <p>Written by {author_name}</p>

          {/* Price */}
          <PriceDiscount discount={discount} price={price} />

          {/* Rating (number + stars in one line) */}
          <div className="d-flex flex-row align-items-center gap-1">
            <span style={{ fontSize: "14px" }}>{rank}</span>
            <Rating
              name="half-rating-read"
              value={rank}
              precision={0.5}
              size="small"
              readOnly
            />
          </div>
        </NavLink>
      </div>

      {/* Status + Cancel Button */}
      <div className="align-self-end ms-auto d-flex flex-column h-100 justify-content-between">
        <Chip
          label={status === "available" ? "Available" : "Not Available"}
          color={status === "available" ? "success" : "error"}
        />
        <div className="align-self-end">
          <button
            className="btn btn-danger"
            onClick={() => props.CancelItem(id)}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default BasketBar;
