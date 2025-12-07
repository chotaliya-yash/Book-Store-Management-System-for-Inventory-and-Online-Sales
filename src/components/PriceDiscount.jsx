import React from "react";

const PriceDiscount = ({discount , price}) => {
  return (
    <div>
      {discount == 0 ? (
        <p style={{ color: "green" }}>₹{price}</p>
      ) : (
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <p style={{ color: "green", margin: 0 }}>₹{discount}</p>
          <p
            style={{
              textDecoration: "line-through",
              color: "red",
              margin: 0,
            }}
          >
            ₹{price}
          </p>
        </div>
      )}
    </div>
  );
};

export default PriceDiscount;
