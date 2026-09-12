import React, { useState, useEffect } from "react";
import CategoriesView from "../components/CategoriesView";
const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [categoryName, setCategoryName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const API_URL = "http://localhost:8080/api/category/";

  // 1. VIEW: Fetch all categories on component load
  const fetchCategories = async () => {
    setLoading(true);
    try {
      const response = await fetch(API_URL, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("adminToken")}`,
        },
        method: "GET",
      });
      if (response.status === 401 || response.status === 403) {
          // Clear stale tokens if necessary
          localStorage.removeItem("adminToken");
          localStorage.removeItem("Role");

          window.location.href = "/admin/login";
          return;
        }

        // 2. Handle Server Errors separately without logging the user out
        if (response.status === 500) {
          throw new Error("Server error occurred. Please try again later.");
        }
      if (!response.ok) throw new Error("Failed to fetch categories");
      const data = await response.json();
      setCategories(data);
      setError("");
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // 2. ADD: Create a new category
  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!categoryName.trim()) return;

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("adminToken")}`,
        },
        body: JSON.stringify({ categoryName: categoryName }),
      });

      if (!response.status === 201) throw new Error("Failed to add category");

      setCategoryName("");
      fetchCategories();
    } catch (err) {
      setError(err.message);
    }
  };

  // 3. REMOVE: Delete a category by ID
  const handleRemoveCategory = async (id) => {
    try {
      // Assumes your backend handles DELETE at /api/category/{id}
      const response = await fetch(`${API_URL}${id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Failed to delete category");

      // Refresh list
      fetchCategories();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRenameCategory = async (id, rename) => {
    if (rename === "" || categories.find((item) => item.name === rename)) {
      return;
    }
    try {
        // Assumes your backend handles DELETE at /api/category/{id}
        const response = await fetch(`${API_URL}${id}`, {
            method: 'PUT',
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${localStorage.getItem("adminToken")}`,
            },
            body: JSON.stringify({ categoryName: rename }),
        });
        if (!response.ok) throw new Error('Failed to delete category');
        fetchCategories();
    } catch (err) {
        setError(err.message);
    }
  };

  return (
    <div style={{ padding: "20px", maxWidth: "600px", margin: "0 auto" }}>
      <h2>Category Management</h2>

      {error && <p style={{ color: "red" }}>{error}</p>}

      {/* ADD CATEGORY FORM */}
      <form onSubmit={handleAddCategory} style={{ marginBottom: "20px" }}>
        <div style={{ display: "flex", gap: "10px" }}>
          <input
            type="text"
            placeholder="e.g., Electronics"
            value={categoryName}
            onChange={(e) => setCategoryName(e.target.value)}
            style={{ padding: "8px", flex: "1" }}
            required
          />
          <button
            type="submit"
            style={{ padding: "8px 16px", cursor: "pointer" }}
          >
            Add Category
          </button>
        </div>
      </form>

      <hr />

      {/* VIEW & REMOVE CATEGORIES */}
      <h3>Available Categories</h3>
      {loading ? (
        <p>Loading categories...</p>
      ) : (
        <ul style={{ listStyleType: "none", padding: 0 }}>
          {categories.length === 0 ? (
            <p>No categories found.</p>
          ) : (
            categories.map((category, index) => (
              <li
                key={category.id}
                style={{
                  width: "100%",
                  display: "flex",
                  justifyContent: "space-between",
                  padding: "10px",
                  borderBottom: "1px solid #ccc",
                  alignItems: "center",
                }}
              >
                <CategoriesView
                  index={index}
                  category={category}
                  removeCategory={handleRemoveCategory}
                  renameCategory={handleRenameCategory}
                />
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
};

export default Categories;
