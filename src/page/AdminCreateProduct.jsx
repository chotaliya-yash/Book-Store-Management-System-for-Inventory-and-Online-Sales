import React, { useEffect, useState } from "react";
import RedirectPageBox from "../components/RedirectPageBox";

export default function AdminCreateProduct() {
  const [formData, setFormData] = useState({
    name: "",
    price: "",
    description: "",
    stock: "",
    color: "",
    size: "",
    category: "",
    brand: "",
  });
  // Change state from arrays to a single file / preview string
  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [categories, setCategories] = useState([]);

  const getToken = () => {
    const token = localStorage.getItem("adminToken");
    if (!token) throw new Error("Please login again.");
    return token;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Handle single image selection & create local preview URL
  const handleFileChange = (e) => {
    const file = e.target.files[0]; // Get only the first file
    if (file) {
      setSelectedFile(file);
      setImagePreview(URL.createObjectURL(file)); // Single string preview
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess(false);

    try {
      const formDataPayload = new FormData();

      if (!formData.category || !categories.includes(formData.category)) {
        throw new Error("Please select a category.");
      }

      const parsedData = {
        ...formData,
        price: parseFloat(formData.price) || 0,
        stock: parseInt(formData.stock, 10) || 0,
        categoryName: formData.category,
      };

      formDataPayload.append(
        "product",
        new Blob([JSON.stringify(parsedData)], { type: "application/json" }),
      );

      console.log("Sending payload:", parsedData.category);
      if (!selectedFile) {
        throw new Error("Please select a product image.");
      }

      formDataPayload.append("imageFile", selectedFile);

      // Get authorization token
      const headers = {
        Authorization: `Bearer ${getToken()}`,
      };

      delete headers["Content-Type"];

      const res = await fetch("http://localhost:8080/api/products/", {
        method: "POST",
        headers: headers,
        body: formDataPayload,
      });

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(errorText || "Failed to create product.");
      }

      setSuccess(true);

      // Reset form
      setFormData({
        name: "",
        price: "",
        description: "",
        stock: "",
        color: "",
        size: "",
        category: "",
        brand: "",
      });
      setSelectedFile(null);
      setImagePreview("");
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = () => {
    fetch("http://localhost:8080/api/category/", {
      headers: {
        Authorization: `Bearer ${getToken()}`,
      },
    })
      .then((res) => {
        if (res.status === 401 || res.status === 403) {
          // Clear stale tokens if necessary
          localStorage.removeItem("adminToken");
          localStorage.removeItem("Role");

          window.location.href = "/admin/login";
          return;
        }

        // 2. Handle Server Errors separately without logging the user out
        if (res.status === 500) {
          throw new Error("Server error occurred. Please try again later.");
        }
        if (!res.ok) {
          throw new Error("Failed to fetch categories.");
        }
        return res;
      })
      .then((res) => res.json())
      .then((data) => {
        const dataCategories = data.map((category) => category.name);
        setCategories(dataCategories);
      })
      .catch((err) => console.error(err));
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  return (
    <div
      style={{
        maxWidth: "600px",
        margin: "40px auto",
        padding: "25px",
        border: "1px solid #ddd",
        borderRadius: "12px",
        fontFamily: "sans-serif",
        boxShadow: "0 4px 15px rgba(0,0,0,0.05)",
        backgroundColor: "#fff",
      }}
    >
      <h2 style={{ marginBottom: "20px", color: "#333" }}>Add New Product</h2>

      {success && (
        <p
          style={{
            color: "green",
            fontWeight: "bold",
            padding: "10px",
            backgroundColor: "#e8f5e9",
            borderRadius: "5px",
          }}
        >
          🎉 Product created successfully!
        </p>
      )}
      {error && (
        <p
          style={{
            color: "red",
            fontWeight: "bold",
            padding: "10px",
            backgroundColor: "#ffebee",
            borderRadius: "5px",
          }}
        >
          ❌ Error: {error}
        </p>
      )}

      <form onSubmit={handleSubmit} style={{ display: "grid", gap: "15px" }}>
        <input
          type="text"
          name="name"
          placeholder="Product Name"
          value={formData.name}
          onChange={handleInputChange}
          required
          style={inputStyle}
        />
        <input
          type="number"
          name="price"
          placeholder="Price (₹)"
          value={formData.price}
          onChange={handleInputChange}
          required
          style={inputStyle}
        />
        <textarea
          name="description"
          placeholder="Description"
          value={formData.description}
          onChange={handleInputChange}
          style={{ ...inputStyle, height: "80px", resize: "vertical" }}
        />
        <input
          type="number"
          name="stock"
          placeholder="Stock Quantity"
          value={formData.stock}
          onChange={handleInputChange}
          style={inputStyle}
        />
        <input
          type="text"
          name="color"
          placeholder="Color"
          value={formData.color}
          onChange={handleInputChange}
          style={inputStyle}
        />
        <input
          type="text"
          name="size"
          placeholder="Size"
          value={formData.size}
          onChange={handleInputChange}
          style={inputStyle}
        />
        <select
          name="category"
          value={formData.category}
          onChange={handleInputChange}
          style={inputStyle}
          required
        >
          <option value="">Select a Category</option>
          {categories.map((cat) => (
            <option value={cat}>{cat}</option>
          ))}
        </select>
        <input
          type="text"
          name="brand"
          placeholder="Brand"
          value={formData.brand}
          onChange={handleInputChange}
          style={inputStyle}
        />

        {/* File Upload Block */}
        <div
          style={{
            padding: "10px",
            border: "1px dashed #ccc",
            borderRadius: "6px",
            backgroundColor: "#fafafa",
          }}
        >
          <label
            style={{
              fontWeight: "bold",
              display: "block",
              marginBottom: "8px",
              color: "#555",
            }}
          >
            Upload Product Image:
          </label>
          {/* Removed the 'multiple' attribute */}
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            required
          />

          {/* Single Local Image Preview */}
          {imagePreview && (
            <div style={{ marginTop: "15px" }}>
              <img
                src={imagePreview}
                alt="Preview"
                width="80"
                height="80"
                style={{
                  objectFit: "cover",
                  borderRadius: "6px",
                  border: "1px solid #ddd",
                }}
              />
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{
            backgroundColor: loading ? "#9ccc65" : "#4CAF50",
            color: "white",
            padding: "12px",
            border: "none",
            borderRadius: "6px",
            cursor: loading ? "not-allowed" : "pointer",
            fontWeight: "bold",
            fontSize: "16px",
            transition: "0.2s",
          }}
        >
          {loading ? "Uploading & Saving..." : "Save Product"}
        </button>
        <RedirectPageBox />
      </form>
    </div>
  );
}

const inputStyle = {
  padding: "12px",
  borderRadius: "6px",
  border: "1px solid #ccc",
  fontSize: "15px",
  outline: "none",
};
