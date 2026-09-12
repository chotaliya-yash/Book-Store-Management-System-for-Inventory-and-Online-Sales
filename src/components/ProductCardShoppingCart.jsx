import React from "react";
import AuthenticatedImage from "./AuthenticatedImage";
import { Trash2, Minus, Plus } from "lucide-react";

const ProductCardShoppingCart = ({ product, onUpdateQuantity, onRemove }) => {
  const getStockStatus = (product) => {
    if (product.avaliable) return "Out of Stock";
    if (product.stock < 5) return `Only ${product.stock} left`;
    return;
  };

  const handleUpdateQuantityCheck = (cartItem, newQuantity) => {
    if (newQuantity >= product.stock+1) {
      alert("Stock Limit Exceeded");
      return;
    }
    onUpdateQuantity(cartItem, newQuantity);
  };
  return (
    <div className="bg-white border border-gray-100 rounded-xl p-3 shadow-sm flex flex-col justify-between h-full transition hover:shadow-md rounded">
      <div>
        {/* Product Image Section */}
        <div className="relative mb-3 bg-gray-50 rounded-lg overflow-hidden">
          <AuthenticatedImage
            productId={product.id}
            alt={product.name || "Product Image"}
            className="rounded"
            style={{
              width: "100%",

              aspectRatio: "1 / 1",
              objectFit: "cover",
              display: "block",
            }}
          />
        </div>

        {/* Product Details */}
        <h5 className="text-sm font-semibold text-gray-800 line-clamp-1 mb-1">
          {product.name}
        </h5>
        <p className="text-xs text-gray-400 mb-2">
          {product.brand} {product.size != null || product.size == "null"  && `(${product.size})`}
        </p>
      </div>

      <div>
        {/* Pricing */}
        <div className="flex justify-between items-center mb-1">
          <span className="text-xs text-gray-400">Price </span>
          <span className="text-base font-bold text-gray-900">
            ₹{product.price}
          </span>
        </div>
        <div style={{ color: "red", margin: "10px 0px" }}>
          {getStockStatus(product)}
        </div>
        {/* Quantity Controls & Remove Action */}
        <div className="space-y-3">
          {/* Quantity Input Group */}
          <div className="input-group mb-3 d-flex flex-rows">
            {/* Minus Button */}
            <button
              type="button"
              className="btn btn-outline-secondary"
              disabled={product.quantity <= 1}
              onClick={() =>
                handleUpdateQuantityCheck(
                  product.cartItem,
                  product.quantity - 1,
                )
              }
            >
              -
            </button>

            {/* Middle Quantity Input */}
            <input
              type="text"
              className="form-control text-center"
              value={product.quantity}
              readOnly
            />

            {/* Plus Button */}
            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={() =>
                handleUpdateQuantityCheck(
                  product.cartItem,
                  product.quantity + 1,
                )
              }
            >
              +
            </button>
          </div>

          {/* Remove Button */}
          <button
            type="button"
            onClick={() => onRemove(product.cartItem)}
            className="btn btn-sm btn-danger flex items-center gap-2"
          >
            Remove from Cart
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCardShoppingCart;
