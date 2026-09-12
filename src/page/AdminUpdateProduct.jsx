import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import RedirectPageBox from "../components/RedirectPageBox";
export default function AdminUpdateProduct() {

    const { productId } = useParams();
  const [formData, setFormData] = useState({
    name: "",
    price: "",
    description: "",
    color: "",
    size: "",
    category: "",
    available: true,
    brand: ""
  });

  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);


  const getToken = () => {
    const token = localStorage.getItem("adminToken");
    if (!token) throw new Error("Please login again.");
    return token;
  };

  // Authorization Header
  const getAuthHeader = () => ({
    Authorization: `Bearer ${getToken()}`,
  });

  // 1. Fetch Existing Product Data on Mount
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setFetching(true);
        const res = await fetch(`http://localhost:8080/api/products/${productId}`, {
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

        // 2. Handle Server Errors separately without logging the user out
        if (res.status === 500) {
          throw new Error("Server error occurred. Please try again later.");
        }
        if (!res.ok) throw new Error("Failed to fetch product data.");
        
        const data = await res.json();
        
        setFormData({
          name: data.name || "",
          price: data.price || "",
          description: data.description || "",
          color: data.color || "",
          size: data.size || "",
          category: data.category || "",
          available: data.available ?? true,
          brand: data.brand || ""
        });

        try {
        const response = await fetch(`http://localhost:8080/api/products/${productId}/productimage`, {
          method: "GET",
          headers: getAuthHeader(), // Your auth headers function
        });

        if (!response.ok) throw new Error("Failed to fetch image");

        const blob = await response.blob();
        const objectURL = URL.createObjectURL(blob);
        setImagePreview(objectURL);

        // Clean up memory when component unmounts
        return () => URL.revokeObjectURL(objectURL);
      } catch (error) {
        console.error(error);
        setImagePreview("https://placehold.co/300x300?text=No+Image");
      }
      } catch (err) {
        setError(err.message);
      } finally {
        setFetching(false);
      }
    };
    if (productId) {
      fetchProduct();
    }
  }, [productId]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  // 2. Submit Updated Data
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess(false);

    try {
      const formDataPayload = new FormData();

      const parsedData = {
        ...formData,
        price: parseFloat(formData.price) || 0,
        categoryName: formData.category
    };

      formDataPayload.append(
        "product",
        new Blob([JSON.stringify(parsedData)], { type: "application/json" })
      );

      if (selectedFile) {
        formDataPayload.append("imageFile", selectedFile);
      }

      const headers = {
        Authorization: `Bearer ${getToken()}`,
      };
      delete headers["Content-Type"]; // Allow browser to append boundary automatically

      const res = await fetch(`http://localhost:8080/api/products/${productId}`, {
        method: "PUT",
        headers: headers,
        body: formDataPayload,
      });

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(errorText || "Failed to update product.");
      }

      setSuccess(true);
      setTimeout(() => {
        window.location.href = "/productslist";
      }, 10000)
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return <div style={{ textAlign: "center", padding: "40px", fontFamily: "sans-serif" }}>Loading Product Details...</div>;
  }

  return (
    <div style={{ maxWidth: "600px", margin: "40px auto", padding: "25px", border: "1px solid #ddd", borderRadius: "12px", fontFamily: "sans-serif", boxShadow: "0 4px 15px rgba(0,0,0,0.05)", backgroundColor: "#fff" }}>
      <h2 style={{ marginBottom: "20px", color: "#333" }}>Update Product Details</h2>
      
      {success && <p style={{ color: "green", fontWeight: "bold", padding: "10px", backgroundColor: "#e8f5e9", borderRadius: "5px" }}>🎉 Product updated successfully!</p>}
      {error && <p style={{ color: "red", fontWeight: "bold", padding: "10px", backgroundColor: "#ffebee", borderRadius: "5px" }}>❌ Error: {error}</p>}

      <form onSubmit={handleSubmit} style={{ display: "grid", gap: "15px" }}>
        
        <div>
          <label style={labelStyle}>Product Name</label>
          <input type="text" name="name" value={formData.name} onChange={handleInputChange} required style={inputStyle} />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
          <div>
            <label style={labelStyle}>Price (₹)</label>
            <input type="number" name="price" value={formData.price} onChange={handleInputChange} required style={inputStyle} />
          </div>
        </div>

        <div>
          <label style={labelStyle}>Description</label>
          <textarea name="description" value={formData.description} onChange={handleInputChange} style={{ ...inputStyle, height: "80px", resize: "vertical" }} />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
          <div>
            <label style={labelStyle}>Color</label>
            <input type="text" name="color" value={formData.color} onChange={handleInputChange} style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Size</label>
            <input type="text" name="size" value={formData.size} onChange={handleInputChange} style={inputStyle} />
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
          <div>
          <label style={labelStyle}>Category</label>
          <input type="text" name="category" value={formData.category} onChange={handleInputChange} required style={inputStyle} />
        </div>
        <div>
            <label style={labelStyle}>Brand</label>
            <input type="text" name="brand" value={formData.brand} onChange={handleInputChange} style={inputStyle} />
          </div>
        </div>
        

        {/* Available Availability Checkbox */}
        <div style={{ display: "flex", alignItems: "center", gap: "10px", padding: "5px 0" }}>
          <input type="checkbox" id="available" name="available" checked={formData.available} onChange={handleInputChange} style={{ width: "18px", height: "18px", cursor: "pointer" }} />
          <label htmlFor="available" style={{ fontWeight: "bold", color: "#333", cursor: "pointer" }}>Product is Available for Purchase</label>
        </div>
        
        {/* File Image Upload Block */}
        <div style={{ padding: "15px", border: "1px dashed #ccc", borderRadius: "6px", backgroundColor: "#fafafa", display: "flex", gap: "20px", alignItems: "center" }}>
          <div style={{ flex: 1 }}>
            <label style={{ fontWeight: "bold", display: "block", marginBottom: "8px", color: "#555" }}>Change Product Image:</label>
            <input type="file" accept="image/*" onChange={handleFileChange} />
            <small style={{ display: "block", color: "#777", marginTop: "4px" }}>Leave empty to keep the current product image.</small>
          </div>
          
          {/* 1:1 Aspect Ratio Image Visualizer */}
          {imagePreview && (
            <div>
              <img 
                src={imagePreview} 
                alt="Product Preview" 
                style={{ 
                  width: "100px", 
                  height: "100px", 
                  aspectRatio: "1 / 1", 
                  objectFit: "cover", 
                  borderRadius: "6px", 
                  border: "1px solid #ddd",
                  backgroundColor: "#fff"
                }} 
                onError={(e) => {
                  e.target.src = "https://placehold.co/100x100?text=No+Image";
                }}
              />
            </div>
          )}
  
        </div>

        <button type="submit" disabled={loading} style={{ backgroundColor: loading ? "#9ccc65" : "#0288d1", color: "white", padding: "12px", border: "none", borderRadius: "6px", cursor: loading ? "not-allowed" : "pointer", fontWeight: "bold", fontSize: "16px", transition: "0.2s", marginTop: "10px" }}>
          {loading ? "Updating Product..." : "Update Product"}
        </button>
        <RedirectPageBox />
      </form>
    </div>
  );
}

const inputStyle = { width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid #ccc", fontSize: "15px", outline: "none", boxSizing: "border-box" };
const labelStyle = { fontWeight: "bold", display: "block", marginBottom: "5px", fontSize: "14px", color: "#555" };