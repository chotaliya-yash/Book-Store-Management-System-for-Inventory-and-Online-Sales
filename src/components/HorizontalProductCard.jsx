import React, { useState } from "react";
import { Plus, Minus, Trash2, ShoppingBag } from "lucide-react";
import AuthenticatedImage from "./AuthenticatedImage";

const HorizontalProductCard = ({ product, onUpdateQuantity, onRemove }) => {
  const [quantity, setQuantity] = useState(product.quantity || 1);
  const [isAdded, setIsAdded] = useState(false);

  const handleIncrement = () => {
    const newQty = quantity + 1;
    setQuantity(newQty);
    if (onUpdateQuantity) onUpdateQuantity(newQty);
  };

  const handleDecrement = () => {
    if (quantity > 1) {
      const newQty = quantity - 1;
      setQuantity(newQty);
      if (onUpdateQuantity) onUpdateQuantity(newQty);
    }
  };

  return (
    <div className="flex flex-col sm:flex-row bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden max-w-2xl w-full transition-all duration-300 hover:shadow-md m-4">
      {/* Left: Product Image */}
      <div className="relative w-full sm:w-48 h-48 sm:h-auto bg-gray-55 flex-shrink-0 flex items-center justify-center p-4">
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
      </div>

      {/* Right: Product Details & Actions */}
      <div className="flex flex-col justify-between flex-grow p-5">
        <div>
          <div className="flex justify-between items-start gap-4">
            <div>
              <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">
                {product.name}
              </span>
              <h3 className="text-lg font-semibold text-gray-800 line-clamp-1 mt-0.5">
                {product.brand}
              </h3>
            </div>

            {/* Price Tag */}
            <div className="text-right flex-shrink-0">
              <span className="text-xl font-bold text-gray-900">
                ₹{product.price}
              </span>
              {/* {product?.originalPrice && (
                <p className="text-xs text-gray-400 line-through">
                  ₹{product.originalPrice}
                </p>
              )} */}
            </div>
          </div>

          {/* Short Description */}
          <p className="text-sm text-gray-500 line-clamp-2 mt-2 leading-relaxed">
            {product?.description ||
              "High-definition sound with active noise cancellation and up to 40 hours of continuous wireless playback."}
          </p>
        </div>

        {/* Action Row */}
        <div className="flex flex-wrap items-center justify-between gap-4 mt-6 pt-4 border-t border-gray-50">
          {/* Conditional Quantity Selector or Add Button */}
          {isAdded ? (
            <div className="flex items-center border border-gray-200 rounded-lg bg-gray-50 p-1">
              <button
                onClick={handleDecrement}
                className="p-1.5 rounded-md hover:bg-white text-gray-500 hover:text-gray-700 transition"
                disabled={quantity <= 1}
              >
                <Minus size={16} />
              </button>
              <input
                type="text"
                className="w-10 text-center font-medium text-gray-800 bg-transparent border-none focus:outline-none pointer-events-none"
                value={quantity}
                readOnly
              />
              <button
                onClick={handleIncrement}
                className="p-1.5 rounded-md hover:bg-white text-gray-500 hover:text-gray-700 transition"
              >
                <Plus size={16} />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setIsAdded(true)}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors duration-200 shadow-sm"
            >
              <ShoppingBag size={16} />
              Add to Cart
            </button>
          )}

          {/* Secondary Actions (Remove / Move to Wishlist) */}
          {isAdded && (
            <button
              onClick={() => {
                setIsAdded(false);
                setQuantity(1);
                if (onRemove) onRemove();
              }}
              className="flex items-center gap-1.5 text-sm text-red-500 hover:text-red-600 font-medium transition-colors"
            >
              <Trash2 size={16} />
              <span>Remove</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default HorizontalProductCard;
