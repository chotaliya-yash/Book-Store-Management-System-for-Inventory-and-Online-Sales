import React, { useState } from "react";
import { NavLink } from "react-router-dom";
// 1. Import the Dialog component you created
import OrderCancelConfirmationDialog from "./OrderCancelConfirmationDialog";
// Note: You might also need to import the MUI components used in the Dialog if they aren't fully self-contained.

const OrderCard = ({ order, CancelOrder }) => {
  // 2. State to manage the confirmation dialog
  const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false);

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString();
  };

  // 3. Handlers for the dialog
  const handleOpenCancelDialog = () => {
    setIsCancelDialogOpen(true);
  };

  const handleCloseCancelDialog = () => {
    setIsCancelDialogOpen(false);
  };

  const handleConfirmCancel = () => {
    // 4. Call the external function ONLY after confirmation
    CancelOrder(order.reference_id);
    handleCloseCancelDialog(); // Close the dialog
  };

  // Determine if the order is eligible for cancellation
  const isCancellable =
    order.status === "Processing" || order.status === "Shipping";

  return (
    <>
      {/* 5. Render the Confirmation Dialog */}
      <OrderCancelConfirmationDialog
        isOpen={isCancelDialogOpen}
        onClose={handleCloseCancelDialog}
        onConfirm={handleConfirmCancel}
        orderId={order.reference_id}
        orderTotal={order.total_amount}
      />

      <div
        className="card m-3 shadow rounded-3 d-flex flex-column justify-content-between"
        style={{ maxWidth: "310px", height: "auto" }}
      >
        <div className="card-body flex-grow-1">
          {/* ... (Order Info display remains the same) ... */}
          <div className="d-flex justify-content-between">
            <h5 className="card-title">Order ID: {order.reference_id}</h5>
            <div>
              <span
                className={`badge rounded-pill py-2 px-3 
                                    ${
                                      order.status === "Processing"
                                        ? "bg-warning text-dark"
                                        : ""
                                    }
                                    ${
                                      order.status === "Shipping"
                                        ? "bg-primary text-white"
                                        : ""
                                    }
                                    ${
                                      order.status === "Delivery"
                                        ? "bg-success"
                                        : ""
                                    }
                                    ${
                                      order.status === "Cancel"
                                        ? "bg-danger"
                                        : ""
                                    }`}
              >
                {order.status}
              </span>
            </div>
          </div>

          <p className="text-muted mb-1">
            <strong>Order Date:</strong> {formatDate(order.order_date)}
          </p>
          <p className="text-muted mb-3">
            <strong>Delivery Date:</strong>{" "}
            {formatDate(order.delivery_date) || "Pending"}
          </p>

          <div className="mb-3">
            <div className="d-flex justify-content-between">
              <strong>Books:</strong>
              <NavLink
                to={`/viewbill/${order.reference_id}`}
                style={{ textDecoration: "none", textTransform: "capitalize" }}
              >
                Invoice / Bill
              </NavLink>
            </div>
            <div style={{ maxHeight: "150px", overflow: "auto" }}>
              <ul className="list-group list-group-flush">
                {order.book_id.map((book) => (
                  <li
                    key={book.items}
                    className="list-group-item d-flex justify-content-between"
                  >
                    <div>
                      <span className="me-3">{book.item}</span>
                      <span>{book.book_name}</span>
                    </div>
                    <span>₹{book.price}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="d-flex justify-content-between mt-3">
            <p className="mb-0">
              <strong>Payment:</strong> {order.payment_method}
            </p>
            <p className="mb-0 text-success fw-bold">
              Total: ₹{order.total_amount}
            </p>
          </div>
          {order.discount_amount != 0 && (
            <div className="d-flex justify-content-end mb-2">
              <p className="text-danger fw-bold">Discount : ₹{order.discount_amount}</p>
            </div>
          )}

          <p>
            <strong>Address:</strong> {order.address}
          </p>
        </div>

        {isCancellable && ( // Use the variable for clarity
          <div className="card-footer bg-white border-0 d-flex justify-content-end mb-2">
            <button
              className="rounded-pill btn btn-danger"
              // 6. Call the handler to open the dialog
              onClick={handleOpenCancelDialog}
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </>
  );
};

export default OrderCard;
