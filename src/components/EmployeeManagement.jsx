import React, { useState, useEffect } from "react";

const EmployeeManagement = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Form State containing your exact required fields
  const [formData, setFormData] = useState({
    username: "",
    password: "",
    email: "",
    phone: "",
    address: "",
    role: "CASHIER",
    position: "",
  });

  const [editingEmployeeId, setEditingEmployeeId] = useState(null);
  const API_URL = "http://localhost:8080/api/employee/";

  // Helper: Get JWT token from storage
  const getAuthHeader = () => {
    const token = localStorage.getItem("adminToken");
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  // 1. FETCH ALL EMPLOYEES
  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const response = await fetch(API_URL, {
        headers: getAuthHeader(),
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
      if (!response.ok) throw new Error("Failed to load employees.");
      const data = await response.json();
      setEmployees(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }   
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  // Handle Input typing changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // 2. ADD OR UPDATE EMPLOYEE
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const url = editingEmployeeId ? `${API_URL}${editingEmployeeId}` : API_URL;
    const method = editingEmployeeId ? "PUT" : "POST";

    try {
      const response = await fetch(url, {
        method: method,
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeader(),
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok)
        throw new Error("Operation failed. Check input details.");

      // Reset form and UI states
      setFormData({
        username: "",
        password: "",
        email: "",
        phone: "",
        address: "",
        role: "PACKAGEWORKERS",
        position: "",
      });
      setEditingEmployeeId(null);
      fetchEmployees();
    } catch (err) {
      setError(err.message);
    }
  };

  // 3. TRIGGER POSITION/ROLE UPDATE MODE
  const handleEditClick = (emp) => {
    setEditingEmployeeId(emp.id);
    setFormData({
      username: emp.username,
      password: "", // Leave blank for security during updates
      email: emp.email,
      phone: emp.phone,
      address: emp.address,
      role: emp.role,
      position: emp.position || "",
    });
  };

  return (
    <div
      style={{
        maxWidth: "1200px",
        margin: "30px auto",
        padding: "20px",
        fontFamily: "sans-serif",
      }}
    >
      <h2>Employee Administration</h2>
      {error && <p style={{ color: "red", fontWeight: "bold" }}>{error}</p>}

      {/* WORKSTATION FORM */}
      <form
        onSubmit={handleSubmit}
        style={{
          background: "#f9f9f9",
          padding: "20px",
          borderRadius: "8px",
          marginBottom: "30px",
          border: "1px solid #eee",
        }}
      >
        <h3>
          {editingEmployeeId
            ? "Modify Position & Details"
            : "Register New Employee"}
        </h3>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: "15px",
            marginBottom: "15px",
          }}
        >
          <div>
            <label>Username</label>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleInputChange}
              style={inputStyle}
              disabled={!!editingEmployeeId}
              required
            />
          </div>

          {!editingEmployeeId && (
            <div>
              <label>Password</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                style={inputStyle}
                required
              />
            </div>
          )}

          <div>
            <label>Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              style={inputStyle}
              required
            />
          </div>

          <div>
            <label>Phone Number</label>
            <input
              type="text"
              name="phone"
              value={formData.phone}
              onChange={handleInputChange}
              style={inputStyle}
              required
            />
          </div>

          <div>
            <label>Current Position</label>
            <input
              type="text"
              name="position"
              placeholder="e.g., Senior Manager"
              value={formData.position}
              onChange={handleInputChange}
              style={inputStyle}
              required
            />
          </div>

          <div>
            <label>System Role</label>
            <select
              name="role"
              value={formData.role}
              onChange={handleInputChange}
              style={inputStyle}
            >
              <option value="MANAGER">MANAGER</option>
              <option value="DELIVERYWORKERS">DELIVERYWORKERS</option>
              <option value="PACKAGEWORKERS">PACKAGEWORKERS</option>
              <option value="ACCOUNTANT">ACCOUNTANT</option>
            </select>
          </div>
        </div>

        <div style={{ marginBottom: "15px" }}>
          <label>Residential Address</label>
          <input
            type="text"
            name="address"
            value={formData.address}
            onChange={handleInputChange}
            style={inputStyle}
            required
          />
        </div>

        <div style={{ display: "flex", gap: "10px" }}>
          <button
            type="submit"
            style={{
              backgroundColor: "#28a745",
              color: "white",
              border: "none",
              padding: "10px 20px",
              borderRadius: "4px",
              cursor: "pointer",
              fontWeight: "bold",
            }}
          >
            {editingEmployeeId ? "Update Employee" : "Register Employee"}
          </button>
          {editingEmployeeId && (
            <button
              type="button"
              onClick={() => setEditingEmployeeId(null)}
              style={{
                backgroundColor: "#6c757d",
                color: "white",
                border: "none",
                padding: "10px 20px",
                borderRadius: "4px",
                cursor: "pointer",
              }}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {/* DATA VIEW TABLE */}
      <h3>Active Personnel Directory</h3>
      {loading ? (
        <p>Loading Directory Records...</p>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              marginTop: "10px",
              boxShadow: "0 2px 5px rgba(0,0,0,0.05)",
            }}
          >
            <thead>
              <tr
                style={{
                  backgroundColor: "#f4f4f4",
                  borderBottom: "2px solid #ddd",
                  textAlign: "left",
                }}
              >
                <th style={cellStyle}>Username</th>
                <th style={cellStyle}>Contact Details</th>
                <th style={cellStyle}>Position Title</th>
                <th style={cellStyle}>Assigned Role</th>
                <th style={cellStyle}>Address</th>
                <th style={{ ...cellStyle, textAlign: "center" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((emp) => (
                <tr key={emp.id} style={{ borderBottom: "1px solid #eee" }}>
                  <td style={cellStyle}>
                    <strong>{emp.username}</strong>
                  </td>
                  <td style={cellStyle}>
                    <div>{emp.email}</div>
                    <div style={{ fontSize: "12px", color: "#666" }}>
                      {emp.phone}
                    </div>
                  </td>
                  <td style={cellStyle}>
                    <span
                      style={{
                        backgroundColor: "#e2f0fe",
                        padding: "4px 8px",
                        borderRadius: "4px",
                        fontSize: "13px",
                      }}
                    >
                      {emp.position || "Not Assigned"}
                    </span>
                  </td>
                  <td style={cellStyle}>
                    <strong>{emp.role}</strong>
                  </td>
                  <td style={cellStyle}>{emp.address}</td>
                  <td style={{ ...cellStyle, textAlign: "center" }}>
                    <button
                      onClick={() => handleEditClick(emp)}
                      style={{
                        backgroundColor: "#007bff",
                        color: "white",
                        border: "none",
                        padding: "6px 12px",
                        borderRadius: "4px",
                        cursor: "pointer",
                      }}
                    >
                      Change Position / Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

// Layout style wrappers
const inputStyle = {
  width: "100%",
  padding: "8px",
  marginTop: "4px",
  boxSizing: "border-box",
  borderRadius: "4px",
  border: "1px solid #ccc",
};
const cellStyle = { padding: "12px", fontSize: "14px" };

export default EmployeeManagement;
