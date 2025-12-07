import axios from "axios";
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState({
    totalBooks : 0 ,
    totalAuthors : 0 ,
    totalCategories : 0 ,
    totalReviews : 0 ,
    lowStockBooks : 0 ,
    recentOrders : 0 ,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [name, setName] = useState("");

  useEffect(() => {
    document.title = "Admin Dashboard - BookHub";

    const fetchDashboardData = async () => {
      try {
        setLoading(true);

        const res = await axios.get(
          "http://localhost:3000/admin/dashboard",
          {
            withCredentials: true,
          }
        );

        // Extract backend data
        setName(res.data.user.username);
        setDashboardData(res.data.dashboard);
      } catch (err) {
        console.error("Error fetching dashboard data:", err);
        if (
          err.response &&
          (err.response.status === 401 || err.response.status === 404)
        ) {
          navigate("/admin/login");
        } else {
          setError("Failed to fetch dashboard data. Please try again later.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [navigate]);

  if (loading) {
    return (
      <div className="alert alert-info text-center m-5" role="alert">
        Loading dashboard data... ⏳
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-danger text-center m-5" role="alert">
        Error: {error}
      </div>
    );
  }

  const {
    totalBooks,
    totalAuthors,
    totalCategories,
    totalReviews,
    lowStockBooks,
    recentOrders,
  } = dashboardData;

  return (
    <div className="container my-5">
      <h1 className="mb-4">Bookstore Admin Dashboard</h1>
      <p className="lead">Welcome back, {name}!</p>

      {/* --- Key Metrics --- */}
      <section className="mb-5">
        <h2 className="mb-4">Key Metrics</h2>
        <div className="row g-4">
          {/* Total Books */}
          <div className="col-sm-6 col-md-3">
            <div className="card text-center h-100 shadow-sm bg-primary text-white">
              <div className="card-body">
                <div className="mb-2 fs-1">📚</div>
                <h5 className="card-title">Total Books</h5>
                <p className="card-text display-4 fw-bold">{totalBooks}</p>
              </div>
            </div>
          </div>

          {/* Total Authors */}
          <div className="col-sm-6 col-md-3">
            <div className="card text-center h-100 shadow-sm bg-success text-white">
              <div className="card-body">
                <div className="mb-2 fs-1">✍️</div>
                <h5 className="card-title">Total Authors</h5>
                <p className="card-text display-4 fw-bold">{totalAuthors}</p>
              </div>
            </div>
          </div>

          {/* Total Categories */}
          <div className="col-sm-6 col-md-3">
            <div className="card text-center h-100 shadow-sm bg-info text-white">
              <div className="card-body">
                <div className="mb-2 fs-1">🏷️</div>
                <h5 className="card-title">Total Categories</h5>
                <p className="card-text display-4 fw-bold">{totalCategories}</p>
              </div>
            </div>
          </div>

          {/* Total Reviews */}
          <div className="col-sm-6 col-md-3">
            <div className="card text-center h-100 shadow-sm bg-warning text-dark">
              <div className="card-body">
                <div className="mb-2 fs-1">⭐</div>
                <h5 className="card-title">Total Reviews</h5>
                <p className="card-text display-4 fw-bold">{totalReviews}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <hr className="my-5" />

      {/* --- Low Stock Books --- */}
      <section className="mb-5">
        <h2 className="mb-4">Low Stock Alerts</h2>
        <div className="card shadow-sm">
          <ul className="list-group list-group-flush">
            {lowStockBooks.length > 0 ? (
              lowStockBooks.map((book) => (
                <li
                  key={book.id}
                  className="list-group-item d-flex justify-content-between align-items-center"
                >
                  <div>
                    <span className="fw-bold">{book.title}</span> by{" "}
                    {book.author}
                  </div>
                  <span className="badge bg-danger">Stock: {book.stock}</span>
                </li>
              ))
            ) : (
              <li className="list-group-item text-muted">
                All books have sufficient stock. 🎉
              </li>
            )}
          </ul>
        </div>
      </section>

      {/* --- Recent Orders (optional) --- */}
      {recentOrders && recentOrders.length > 0 && (
        <>
          <hr className="my-5" />
          <section className="mb-5">
            <h2 className="mb-4">Recent Orders</h2>
            <div className="card shadow-sm">
              <ul className="list-group list-group-flush">
                {recentOrders.map((order) => (
                  <li
                    key={order.orderId}
                    className="list-group-item d-flex justify-content-between align-items-center"
                  >
                    <div>
                      <span className="fw-bold me-2">#{order.orderId}</span>{" "}
                      from {order.customerName}
                    </div>
                    <span
                      className={`badge ${
                        order.status === "Processing"
                          ? "bg-warning text-dark"
                          : order.status === "Shipped"
                          ? "bg-info"
                          : "bg-success"
                      }`}
                    >
                      {order.status}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </>
      )}
    </div>
  );
};

export default AdminDashboard;
