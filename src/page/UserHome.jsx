import React, { useState, useEffect } from "react";
import ProductCard from "../components/ProductCard";

export default function UserHome() {
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [categories, setCategories] = useState([]);
  // Get JWT Token
  const getToken = () => {
    const token = localStorage.getItem("userToken");
    if (!token) throw new Error("Please login again.");
    return token;
  };

  // Authorization Header
  const getAuthHeader = () => ({
    Authorization: `Bearer ${getToken()}`,
  });

  // Fetch Products
  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError(""); // Reset error on retry
      var res;
      if (searchTerm) {
        res = await fetch(
          `http://localhost:8080/api/products/?sreachq=${searchTerm}`,
          {
            method: "GET",
            headers: getAuthHeader(),
          },
        );
        if (res.status === 401 || res.status === 403) {
          localStorage.removeItem("userToken");
          localStorage.removeItem("Role");

          window.location.href = "/login";
          return;
        }

        if (res.status === 500) {
          throw new Error("Server error occurred. Please try again later.");
        }
        if (!res.ok) {
          throw new Error(`Failed to fetch products: ${res.statusText}`);
        }

        const data = await res.json();
        // Ensure data is an array before setting it
        setProducts(Array.isArray(data) ? data : []);
        return;
      }
      res = await fetch(`http://localhost:8080/api/products/`, {
        method: "GET",
        headers: getAuthHeader(),
      });

      if (!res.ok) {
        throw new Error(`Failed to fetch products: ${res.statusText}`);
      }

      const data = await res.json();
      // Ensure data is an array before setting it
      setProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      if (err.message.includes("Please login again")) {
        setError("login page show");
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      setLoading(true);
      setError(""); // Reset error on retry

      const res = await fetch("http://localhost:8080/api/category/", {
        method: "GET",
        headers: getAuthHeader(),
      });

      if (!res.ok) {
        throw new Error(`Failed to fetch categories: ${res.statusText}`);
      }

      const data = await res.json();

      setCategories(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      if (err.message.includes("Please login again")) {
        setError("login page show");
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
    fetchProducts();
  }, []);

  // Filter products based on the search term
  const filteredProducts = products.filter(
    (product) =>
      product.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.category?.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <div style={{ padding: "20px", maxWidth: "1200px", margin: "0 auto" }}>
      <h2>Welcome to Our Store</h2>

      {/* Search Bar */}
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

      {/* Status Messages */}
      {loading && <p>Loading products...</p>}
      {error && (
        <p style={{ color: "red" }}>
          Error:
          {error === "login page show" && (
            <p style={{ color: "red" }}>
              Session expired. Please log in again.<a href="/login">Login</a>
            </p>
          )}
        </p>
      )}
      {/* Product Grid */}
      {!loading && !error && (
        <>
          {categories.length > 0 && (
            <div style={{ gridColumn: "1 / -1", marginBottom: "20px" }}>
              <h3>Categories</h3>
              <ul
                style={{
                  display: "flex",
                  gap: "10px",
                  flexWrap: "wrap",
                  listStyleType: "none",
                  padding: 0,
                }}
              >
                {categories.map((category) => (
                  <li
                    key={category.id}
                    style={{
                      padding: "5px 10px",
                      border: "1px solid #ccc",
                      borderRadius: "4px",
                      cursor: "pointer",
                    }}
                    onClick={() => setSearchTerm(category.name)}
                  >
                    {category.name}
                  </li>
                ))}
              </ul>
            </div>
          )}
          
          {filteredProducts.length > 0 ? (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
                gap: "5px",
              }}
            >
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id || product._id}
                  product={product}
                />
              ))}
            </div>
          ) : (
            <p>No products found matching your search.</p>
          )}
        </>
      )}
    </div>
  );
}
