import React, { useState, useEffect } from "react";

export default function OrderPreparePage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [checkedItems, setCheckedItems] = useState({});
  const [processingId, setProcessingId] = useState(null);

  // Pagination state
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  // 1. Fetch Orders from Backend (GET)
  const fetchOrders = async (pageNumber = 0) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(
        `http://localhost:8080/api/delivery/processing?page=${pageNumber}&size=2&sort=id,asc`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("adminToken")}`,
          },
        },
      );
      if (response.status === 401 || response.status === 403) {
       localStorage.removeItem("adminToken");
        localStorage.removeItem("Role");

        window.location.href = "/admin/login";
        return;
      }

      if (response.status === 500) {
        throw new Error("Server error occurred. Please try again later.");
      }
      if (!response.ok) {
        throw new Error(
          `Server returned ${response.status}: Failed to fetch processing orders`,
        );
      }

      const data = await response.json();

      // Handle both paginated Spring Page response and standard Array
      if (data.content) {
        setOrders(data.content);
        setTotalPages(data.totalPages);
      } else if (Array.isArray(data)) {
        setOrders(data);
        setTotalPages(1);
      } else {
        setOrders([data]); // Single order payload safety
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders(page);
  }, [page]);

  // Handle item checkbox toggle per order
  const handleItemCheck = (orderId, itemId) => {
    const key = `${orderId}-${itemId}`;
    setCheckedItems((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  // Helper: Check if all items in an order have been checked by worker
  const isOrderFullyChecked = (order) => {
    if (!order.items || order.items.length === 0) return false;
    return order.items.every(
      (item) => checkedItems[`${order.Id || order.id}-${item.id}`],
    );
  };

  // 2. Mark Order as Packed/Ready (PATCH)
  const handleMarkAsPacked = async (orderId) => {
    setProcessingId(orderId);
    try {
      const response = await fetch(`http://localhost:8080/api/delivery/status/${orderId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("adminToken")}`,
        },
        body: JSON.stringify({
          status: "SHIPPING", // Or your target status e.g., "READY_FOR_SHIPPING"
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to update order status");
      }

      setOrders((prevOrders) =>
        prevOrders.filter((o) => (o.Id || o.id) !== orderId),
      );
      alert(`Order #${orderId} has been successfully packed and marked ready!`);
    } catch (err) {
      alert(`Error: ${err.message}`);
    } finally {
      setProcessingId(null);
    }
  };

  // Safe fallback renderer for masked/null string values
  const renderMaskedValue = (val) => {
    if (!val || val === "null")
      return <span style={styles.maskedBadge}>[ Masked ]</span>;
    return val;
  };

  if (loading && orders.length === 0) {
    return (
      <div style={styles.centerContainer}>
        Loading processing orders for worker...
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <div>
          <h1 style={styles.title}>Package Preparation Station</h1>
          <p style={styles.subtitle}>
            Package Worker View — Verify item counts before sealing packages
          </p>
        </div>
        <button onClick={() => fetchOrders(page)} style={styles.refreshBtn}>
          🔄 Refresh Orders
        </button>
      </header>

      {error && <div style={styles.errorBanner}>Error: {error}</div>}

      {!loading && orders.length === 0 ? (
        <div style={styles.emptyState}>
          <h3>🎉 No pending orders to prepare!</h3>
          <p>All incoming processing orders have been packed.</p>
        </div>
      ) : (
        <div style={styles.orderList}>
          {orders.map((order) => {
            const orderId = order.Id || order.id;
            const readyToShip = isOrderFullyChecked(order);

            return (
              <div key={orderId} style={styles.orderCard}>
                {/* Top Order Bar */}
                <div style={styles.orderCardHeader}>
                  <div>
                    <span style={styles.orderBadge}>Order #{orderId}</span>
                    <span style={styles.statusBadge}>{order.status}</span>
                  </div>
                  <div style={styles.dateTime}>
                    {new Date(order.dateTime).toLocaleString("en-IN", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </div>
                </div>

                {/* Delivery Information (Masked for Worker) */}
                <div style={styles.infoGrid}>
                  <div>
                    <strong>Recipient:</strong> {renderMaskedValue(order.name)}
                  </div>
                  <div>
                    <strong>Phone:</strong> {renderMaskedValue(order.phone)}
                  </div>
                  <div>
                    <strong>Destination:</strong> {order.city}, {order.state}
                  </div>
                  <div>
                    <strong>Payment Status:</strong>{" "}
                    <span
                      style={{
                        color:
                          order.paymentStatus === "PENDING"
                            ? "#d97706"
                            : "#16a34a",
                      }}
                    >
                      {order.paymentStatus}
                    </span>
                  </div>
                </div>

                {/* Items Checklist Table */}
                <div style={styles.itemsSection}>
                  <h4 style={styles.itemsTitle}>
                    Package Checklist ({order.items?.length || 0} items)
                  </h4>
                  <table style={styles.table}>
                    <thead>
                      <tr>
                        <th style={styles.th}>Packed?</th>
                        <th style={styles.th}>Item Details</th>
                        <th style={styles.th}>Brand</th>
                        <th style={styles.th}>Size</th>
                        <th style={styles.th}>Qty</th>
                        <th style={styles.th}>Price</th>
                      </tr>
                    </thead>
                    <tbody>
                      {order.items?.map((item) => {
                        const isChecked =
                          !!checkedItems[`${orderId}-${item.id}`];
                        return (
                          <tr
                            key={item.id}
                            style={{
                              backgroundColor: isChecked
                                ? "#f0fdf4"
                                : "transparent",
                              transition: "background-color 0.2s",
                            }}
                          >
                            <td style={styles.tdCenter}>
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() =>
                                  handleItemCheck(orderId, item.id)
                                }
                                style={styles.checkbox}
                              />
                            </td>
                            <td style={styles.tdBold}>{item.name}</td>
                            <td style={styles.td}>{item.brand}</td>
                            <td style={styles.td}>
                              {item.size !== "null" ? item.size : "-"}
                            </td>
                            <td style={styles.tdHighlight}>x{item.quantity}</td>
                            <td style={styles.td}>
                              ₹{item.price.toLocaleString("en-IN")}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Bottom Action Bar */}
                <div style={styles.orderFooter}>
                  <div style={styles.totalAmount}>
                    Total Valuation:{" "}
                    <strong>₹{order.amount?.toLocaleString("en-IN")}</strong>
                  </div>
                  <button
                    disabled={!readyToShip || processingId === orderId}
                    onClick={() => handleMarkAsPacked(orderId)}
                    style={{
                      ...styles.packBtn,
                      backgroundColor: readyToShip ? "#16a34a" : "#9ca3af",
                      cursor: readyToShip ? "pointer" : "not-allowed",
                    }}
                  >
                    {processingId === orderId
                      ? "Updating..."
                      : readyToShip
                        ? "✓ Complete & Mark Packed"
                        : "Check all items to finish"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div style={styles.pagination}>
          <button
            disabled={page === 0}
            onClick={() => setPage((p) => p - 1)}
            style={styles.pageBtn}
          >
            ← Previous
          </button>
          <span>
            Page <strong>{page + 1}</strong> of {totalPages}
          </span>
          <button
            disabled={page >= totalPages - 1}
            onClick={() => setPage((p) => p + 1)}
            style={styles.pageBtn}
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}

// Clean embedded Inline Styles (No external CSS setup needed)
const styles = {
  container: {
    maxWidth: "900px",
    margin: "0 auto",
    padding: "24px",
    fontFamily: "system-ui, sans-serif",
    color: "#1f2937",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "24px",
  },
  title: { margin: 0, fontSize: "24px", color: "#111827" },
  subtitle: { margin: "4px 0 0 0", color: "#6b7280", fontSize: "14px" },
  refreshBtn: {
    padding: "8px 16px",
    background: "#f3f4f6",
    border: "1px solid #d1d5db",
    borderRadius: "6px",
    cursor: "pointer",
    fontWeight: "500",
  },
  errorBanner: {
    padding: "12px 16px",
    background: "#fef2f2",
    border: "1px solid #fecaca",
    color: "#dc2626",
    borderRadius: "6px",
    marginBottom: "20px",
  },
  centerContainer: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    minHeight: "300px",
    fontSize: "18px",
    color: "#4b5563",
  },
  emptyState: {
    textAlign: "center",
    padding: "48px",
    background: "#f9fafb",
    borderRadius: "8px",
    border: "1px dashed #d1d5db",
  },
  orderList: { display: "flex", flexDirection: "column", gap: "20px" },
  orderCard: {
    background: "#ffffff",
    border: "1px solid #e5e7eb",
    borderRadius: "8px",
    padding: "20px",
    boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
  },
  orderCardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottom: "1px solid #f3f4f6",
    paddingBottom: "12px",
    marginBottom: "12px",
  },
  orderBadge: {
    fontSize: "18px",
    fontWeight: "bold",
    color: "#1e40af",
    marginRight: "12px",
  },
  statusBadge: {
    background: "#fef3c7",
    color: "#92400e",
    padding: "2px 8px",
    borderRadius: "12px",
    fontSize: "12px",
    fontWeight: "600",
  },
  dateTime: { fontSize: "13px", color: "#6b7280" },
  infoGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: "12px",
    background: "#f9fafb",
    padding: "12px",
    borderRadius: "6px",
    marginBottom: "16px",
    fontSize: "14px",
  },
  maskedBadge: {
    background: "#e5e7eb",
    color: "#6b7280",
    padding: "2px 6px",
    borderRadius: "4px",
    fontSize: "12px",
    fontWeight: "500",
  },
  itemsSection: { marginBottom: "16px" },
  itemsTitle: { margin: "0 0 8px 0", fontSize: "14px", color: "#374151" },
  table: { width: "100%", borderCollapse: "collapse", fontSize: "14px" },
  th: {
    textAlign: "left",
    padding: "8px",
    borderBottom: "2px solid #e5e7eb",
    color: "#4b5563",
    fontSize: "12px",
    textTransform: "uppercase",
  },
  td: { padding: "10px 8px", borderBottom: "1px solid #f3f4f6" },
  tdBold: {
    padding: "10px 8px",
    borderBottom: "1px solid #f3f4f6",
    fontWeight: "600",
  },
  tdHighlight: {
    padding: "10px 8px",
    borderBottom: "1px solid #f3f4f6",
    fontWeight: "bold",
    color: "#2563eb",
  },
  tdCenter: {
    padding: "10px 8px",
    borderBottom: "1px solid #f3f4f6",
    textAlign: "center",
  },
  checkbox: { width: "18px", height: "18px", cursor: "pointer" },
  orderFooter: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: "12px",
    borderTop: "1px solid #f3f4f6",
  },
  totalAmount: { fontSize: "15px", color: "#374151" },
  packBtn: {
    padding: "10px 20px",
    color: "#ffffff",
    border: "none",
    borderRadius: "6px",
    fontWeight: "600",
    fontSize: "14px",
  },
  pagination: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    gap: "16px",
    marginTop: "24px",
  },
  pageBtn: {
    padding: "6px 12px",
    background: "#ffffff",
    border: "1px solid #d1d5db",
    borderRadius: "4px",
    cursor: "pointer",
  },
};
