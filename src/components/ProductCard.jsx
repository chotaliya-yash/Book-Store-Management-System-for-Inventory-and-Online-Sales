import React, { useState } from "react";
import AuthenticatedImage from "./AuthenticatedImage";

const ProductCard = ({ product }) => {
  const [isAddedToCart, setIsAddedToCart] = useState(!!product.cartItem);
  const [quantity, setQuantity] = useState(product.quantity || 1);
  const [itemId, setItemId] = useState(product.cartItem);

  const handleAddToCart = () => {
    setIsAddedToCart(true);
    const cartItem = {
      productId: product.id,
      quantity: 1,
    };

    fetch("http://localhost:8080/api/user/cart/add", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("userToken")}`,
      },
      body: JSON.stringify(cartItem),
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to add to cart");
        return res.json(); // Backend returns the long ID value directly
      })
      .then((id) => {
        setItemId(id); // Store the returned CartItem long ID
        setQuantity(1);
        console.log("Added to cart. Saved Item ID:", id);
      })
      .catch((err) => {
        console.error(err);
        setIsAddedToCart(false);
        alert("Failed to add to cart. Please try again.");
      });
  };

  // 2. Handled direct input variable to prevent async state lags
  const handleUpdateQuantity = (newQuantity) => {
    if (!itemId) return;

    if (newQuantity >= product.stock) {
      setQuantity(product.stock);
      return;
    }

    fetch(`http://localhost:8080/api/user/cart/item/${itemId}/${newQuantity}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("userToken")}`,
      },
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to update cart");
        return res.json();
      })
      .then((data) => {
        setQuantity(newQuantity);
        console.log("Updated cart successfully:", data);
      })
      .catch((err) => {
        console.error(err);
        alert("Failed to update quantity. Please try again.");
      });
  };

  // 3. Integrated the Delete Endpoint
  const handleRemoveFromCart = () => {
    if (!itemId) return;

    fetch(`http://localhost:8080/api/user/cart/items/${itemId}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${localStorage.getItem("userToken")}`,
      },
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to delete item");
        setIsAddedToCart(false);
        setItemId(null);
        setQuantity(1);
        console.log("Removed from database successfully.");
      })
      .catch((err) => {
        console.error(err);
        alert("Failed to remove item. Try again.");
      });
  };

  const getStockStatus = (product) => {
    if (product.avaliable) return "Out of Stock";
    if (product.stock < 5) return `Only ${product.stock} left`;
    return;
  };

  return (
    <div
      style={{
        border: "1px solid #ccc",
        padding: "16px",
        backgroundColor: "#fff",
        margin: "10px",
        boxShadow: "0 2px 5px rgba(0, 0, 0, 0.1)",
        borderRadius: "8px",
        height: "fit-content",
        hover: { boxShadow: "0 4px 8px rgba(215, 62, 62, 0.2)" },
      }}
      onClick={() => {
        window.location.href = `/product/${product.id}`;
      }}
    >
      <AuthenticatedImage
        productId={product.id}
        alt={product.name || "Product Image"}
        style={{
          width: "100%",
          aspectRatio: "1 / 1",
          objectFit: "cover",
          borderRadius: "8px",
          border: "1px solid #eee",
          display: "block",
          marginBottom: "10px",
        }}
      />
      <h6>{product.name}</h6>
      <spam style={{ fontSize: "16px" }}>₹{product.price}</spam>
      <br />
      <spam>{product.brand}</spam>
      <br />
      <spam style={{ color: "red" }}>{getStockStatus(product)}</spam>
      {isAddedToCart ? (
        <>
          <div className="input-group mb-2 mt-2">
            <button
              className="btn btn-outline-secondary"
              type="button"
              disabled={quantity <= 1}
              onClick={() => handleUpdateQuantity(quantity - 1)}
            >
              -
            </button>
            <input
              type="text"
              className="form-control text-center"
              value={quantity}
              readOnly
            />
            <button
              className="btn btn-outline-secondary"
              type="button"
              onClick={() => handleUpdateQuantity(quantity + 1)}
            >
              +
            </button>
          </div>
          <button
            onClick={handleRemoveFromCart}
            style={{
              backgroundColor: "#dc3545",
              color: "white",
              padding: "4px 6px",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
              width: "100%",
              fontSize: "12px",
            }}
          >
            Remove from Cart
          </button>
        </>
      ) : (
        <button
          onClick={handleAddToCart}
          style={{
            marginTop: "10px",
            backgroundColor: "#007bff",
            color: "white",
            padding: "8px 12px",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
            width: "100%",
          }}
        >
          Add to Cart
        </button>
      )}
    </div>
  );
};

export default ProductCard;
