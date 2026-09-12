import React, { useEffect, useState } from "react";
import AuthenticatedImage from "../components/AuthenticatedImage";
import { Link } from "@mui/material";

export default function AdminProductList() {
  const [searchTerm, setSearchTerm] = useState("");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Stock Modal States
  const [isStockModalOpen, setIsStockModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [quantityToAdd, setQuantityToAdd] = useState(1);
  const [stockUpdating, setStockUpdating] = useState(false);

  // Get JWT Token
  const getToken = () => {
    const token = localStorage.getItem("adminToken");
    if (!token) throw new Error("Please login again.");
    return token;
  };

  // Authorization Header
  const getAuthHeader = () => ({
    Authorization: `Bearer ${getToken()}`,
  });

  // Fetch Products
  const fetchProduct = async () => {
    try {
      setLoading(true);
      const res = await fetch("http://localhost:8080/api/products/", {
        method: "GET",
        headers: getAuthHeader(),
      });
      if (res.status === 401 || res.status === 403) {
        // Clear stale tokens if necessary
        localStorage.removeItem("adminToken");
        localStorage.removeItem("Role");

        window.location.href = "/admin/login";
        return;
      }
      if (res.status === 500) {
        throw new Error("Server error occurred. Please try again later.");
      }
      const data = await res.json();
      setProducts(data);
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = (productId) => {
    window.location.href = `/admin/productsupdate/${productId}`;
  };

  // Open Stock Modal
  const handleOpenStockModal = (product) => {
    setSelectedProduct(product);
    setQuantityToAdd(1); // Default quantity
    setIsStockModalOpen(true);
  };

  // Close Stock Modal
  const handleCloseStockModal = () => {
    setIsStockModalOpen(false);
    setSelectedProduct(null);
    setQuantityToAdd(1);
  };

  // Submit Stock Update (PATCH)
  const handleStockSubmit = async (e) => {
    e.preventDefault();
    if (!selectedProduct || quantityToAdd <= 0) return;

    try {
      setStockUpdating(true);
      const res = await fetch(
        `http://localhost:8080/api/products/${selectedProduct.id}/add-stock`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getToken()}`,
          },
          body: JSON.stringify({
            quantityToAdd: parseInt(quantityToAdd, 10),
          }),
        },
      );

      if (!res.ok) {
        const text = await res.json();
        console.error(text);
        throw new Error(text || "Failed to update stock");
      }

      // Close modal and refresh items
      handleCloseStockModal();
      fetchProduct();
    } catch (err) {
      console.error(err);
      alert(`Error updating stock: ${err.message}`);
    } finally {
      setStockUpdating(false);
    }
  };

  const handleDelete = async (productId) => {
    if (!window.confirm("Are you sure you want to delete this product?"))
      return;

    try {
      const res = await fetch(
        `http://localhost:8080/api/products/${productId}`,
        {
          method: "DELETE",
          headers: getAuthHeader(),
        },
      );

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || "Failed to delete product");
      }

      fetchProduct();
    } catch (err) {
      console.error(err);
      setError(err.message);
    }
  };

  useEffect(() => {
    fetchProduct();
  }, []);

  const filteredProducts = products.filter(
    (product) =>
      product.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.category?.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  if (loading) return <h2>Loading...</h2>;
  if (error) return <h2 style={{ color: "red" }}>{error}</h2>;

  return (
    <div
      style={{
        maxWidth: "1200px",
        margin: "30px auto",
        padding: "20px",
        fontFamily: "sans-serif",
      }}
    >
      {/* Top Header Section */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "20px",
        }}
      >
        <h2>Product Management</h2>
        <button
          onClick={() => {
            window.location.href = "/admin/productsadd";
          }}
          style={{
            backgroundColor: "#007BFF",
            color: "white",
            padding: "10px 15px",
            border: "none",
            borderRadius: "5px",
            cursor: "pointer",
            fontWeight: "bold",
          }}
        >
          + Add New Product
        </button>
      </div>

      <div style={{ marginBottom: "20px" }}>
        <input
          type="text"
          placeholder="Search products..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{
            width: "100%",
            padding: "10px",
            fontSize: "16px",
            borderRadius: "4px",
            border: "1px solid #ccc",
          }}
        />
      </div>

      {/* Table Section */}
      <div style={{ overflowX: "auto" }}>
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            backgroundColor: "#fff",
            boxShadow: "0 2px 5px rgba(0,0,0,0.05)",
            borderRadius: "8px",
            overflow: "hidden",
          }}
        >
          <thead>
            <tr
              style={{
                backgroundColor: "#f8f9fa",
                borderBottom: "2px solid #ddd",
                textAlign: "left",
              }}
            >
              <th style={{ padding: "12px" }}>id</th>
              <th style={{ padding: "12px" }}>Image</th>
              <th style={{ padding: "12px" }}>Product Details</th>
              <th style={{ padding: "12px" }}>Price</th>
              <th style={{ padding: "12px" }}>Stock</th>
              <th style={{ padding: "12px" }}>Attributes</th>
              <th style={{ padding: "12px", width: "400px" }}>Description</th>
              <th style={{ padding: "12px" }}>Review</th>
              <th style={{ padding: "12px", textAlign: "center" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredProducts.length === 0 ? (
              <tr>
                <td
                  colSpan="7"
                  style={{
                    textAlign: "center",
                    padding: "20px",
                    color: "#666",
                  }}
                >
                  No products available.
                </td>
              </tr>
            ) : (
              filteredProducts.map((product) => (
                <tr key={product.id} style={{ borderBottom: "1px solid #eee" }}>
                  {/* Image Column */}
                  <td style={{ padding: "12px" }}>
                    <div>{product.id}</div>
                  </td>

                  <td style={{ padding: "12px", width: "80px" }}>
                    <div style={{ width: "60px", height: "60px" }}>
                      <AuthenticatedImage
                        productId={product.id}
                        alt={product.name || "Product Image"}
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                          borderRadius: "6px",
                          border: "1px solid #eee",
                        }}
                      />
                    </div>
                  </td>

                  {/* Product Details Column */}
                  <td style={{ padding: "12px" }}>
                    <h5 style={{ margin: "0 0 5px 0", fontSize: "16px" }}>
                      {product.name}
                    </h5>
                    <span style={{ fontSize: "12px", color: "#666" }}>
                      Brand: {product.brand}
                    </span>
                  </td>

                  {/* Price Column */}
                  <td style={{ padding: "12px", fontSize: "14px" }}>
                    <div>
                      <strong>₹{product.price}</strong>
                    </div>
                    <div>
                      {product.available || product.stock <= 0
                        ? "In Stock"
                        : "Out of Stock"}
                    </div>
                  </td>

                  {/* Stock Column */}
                  <td style={{ padding: "12px" }}>
                    <span
                      style={{
                        color: product.stock <= 5 ? "red" : "inherit",
                        fontWeight: product.stock <= 5 ? "bold" : "normal",
                      }}
                    >
                      {product.stock} units
                    </span>
                  </td>

                  {/* Size & Color Column */}
                  <td style={{ padding: "12px", fontSize: "14px" }}>
                    <div>
                      <strong>Size:</strong> {product.size || "N/A"}
                    </div>
                    <div style={{ textTransform: "capitalize" }}>
                      <strong>Color:</strong> {product.color || "N/A"}
                    </div>
                  </td>

                  {/* Description Column */}
                  <td
                    style={{
                      padding: "12px",
                      fontSize: "13px",
                      color: "#555",
                      lineHeight: "1.4",
                    }}
                  >
                    {product.description}
                  </td>

                  {/* Review Column */}
                  <td
                    style={{
                      padding: "12px",
                      fontSize: "13px",
                      color: "#555",
                      lineHeight: "1.4",
                    }}
                  >
                    <Link
                      to={`/admin/reviews?search=${(product.name || "")}`}
                      style={{
                        color: "#1976d2",
                        textDecoration: "none",
                        fontWeight: 500,
                      }}
                    >
                      {`${product.reviews || 0} ${
                        (product.reviews || product.reviews) === 1
                          ? "Review"
                          : "Reviews"
                      }`}
                    </Link>
                  </td>

                  {/* Actions Column */}
                  <td style={{ padding: "12px", textAlign: "center" }}>
                    <div
                      style={{
                        display: "flex",
                        gap: "8px",
                        justifyContent: "center",
                      }}
                    >
                      <button
                        onClick={() => handleOpenStockModal(product)}
                        style={{
                          backgroundColor: "#b434eb",
                          color: "white",
                          border: "none",
                          padding: "6px 12px",
                          borderRadius: "4px",
                          cursor: "pointer",
                          fontSize: "13px",
                        }}
                      >
                        Stock
                      </button>
                      <button
                        onClick={() => handleUpdate(product.id)}
                        style={{
                          backgroundColor: "#2196F3",
                          color: "white",
                          border: "none",
                          padding: "6px 12px",
                          borderRadius: "4px",
                          cursor: "pointer",
                          fontSize: "13px",
                        }}
                      >
                        Update
                      </button>
                      <button
                        onClick={() => handleDelete(product.id)}
                        style={{
                          backgroundColor: "#f44336",
                          color: "white",
                          border: "none",
                          padding: "6px 12px",
                          borderRadius: "4px",
                          cursor: "pointer",
                          fontSize: "13px",
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Update Stock Dialog / Modal */}
      {isStockModalOpen && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            backgroundColor: "rgba(0, 0, 0, 0.5)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 1000,
          }}
        >
          <div
            style={{
              backgroundColor: "#fff",
              padding: "24px",
              borderRadius: "8px",
              width: "400px",
              boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
            }}
          >
            <h3 style={{ marginTop: 0, marginBottom: "15px" }}>Add Stock</h3>
            <p
              style={{ fontSize: "14px", color: "#555", marginBottom: "15px" }}
            >
              Product: <strong>{selectedProduct?.name}</strong> <br />
              Current Stock: <strong>{selectedProduct?.stock} units</strong>
            </p>

            <form onSubmit={handleStockSubmit}>
              <div style={{ marginBottom: "20px" }}>
                <label
                  style={{
                    display: "block",
                    marginBottom: "6px",
                    fontSize: "14px",
                    fontWeight: "bold",
                  }}
                >
                  Quantity to Add:
                </label>
                <input
                  type="number"
                  min="1"
                  value={quantityToAdd}
                  onChange={(e) => setQuantityToAdd(e.target.value)}
                  required
                  style={{
                    width: "100%",
                    padding: "8px 12px",
                    fontSize: "14px",
                    borderRadius: "4px",
                    border: "1px solid #ccc",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "10px",
                }}
              >
                <button
                  type="button"
                  onClick={handleCloseStockModal}
                  disabled={stockUpdating}
                  style={{
                    padding: "8px 16px",
                    borderRadius: "4px",
                    border: "1px solid #ccc",
                    backgroundColor: "#fff",
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={stockUpdating}
                  style={{
                    padding: "8px 16px",
                    borderRadius: "4px",
                    border: "none",
                    backgroundColor: "#b434eb",
                    color: "white",
                    fontWeight: "bold",
                    cursor: "pointer",
                  }}
                >
                  {stockUpdating ? "Updating..." : "Add Stock"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
