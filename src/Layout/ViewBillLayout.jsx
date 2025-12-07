import axios from "axios";
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

// { orders, user }
const ViewBillLayout = () => {
  const { refId } = useParams();
  const [error, setError] = useState();
  const [billData, setBillData] = useState();
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    setLoading(true);
    axios
      .get(`http://localhost:5000/billdetails?refId=${refId}`, {
        withCredentials: true,
      })
      .then((res) => {
        setError();
        setBillData(res.data);
      })
      .catch((err) => {
        setBillData();
        if (err.response) {
          // Server responded with an error status
          if (err.response.status === 401) {
            alert("Unauthorized. Please login.");
            window.location.href = "/login"; // or use navigate("/login")
          } else if (err.response.status === 403) {
            setError(err.response.data.message || "Forbidden request.");
          } else if (err.response.status === 404) {
            setError(err.response.data.message || "Data not found.");
          } else if (err.response.status === 500) {
            setError("Internal server error. Please try again later.");
          } else {
            setError(`Unexpected error: ${err.response.status}`);
          }
        } else if (err.request) {
          setError("No response from server. Please check your connection.");
        } else {
          setError(`Error: ${err.message}`);
        }
      })
      .finally(() => {
        setLoading(false);
      });
  }, [refId]);
  if (loading)
    return (
      <div>
        <div className="spinner-border m-5" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  if (error) {
    return (
      <div className="d-flex justify-content-center">
        <h2>{error}</h2>
      </div>
    );
  }
  return (
    <div className="container">
      {billData && (
        <div className="card my-3">
          <div className="card-body">
            {/* Header */}
            <div className="text-center">
              <h3>Book Store</h3>
              <p>Invoice / Bill</p>
              {billData.status === "Cancel" && (
                <span className="badge bg-danger">Order Cancel</span>
              )}
            </div>
            {/* Customer & Order Info */}
            <div className="row">
              <div className="col-md-6">
                <h5>Customer Details</h5>
                <p>Name: {billData.username}</p>
                <p>Email: {billData.email} </p>
                <p>Phone: {billData.phone_number} </p>
                <p>Address: {billData.address}</p>
              </div>
              <div className="col-md-6">
                <h5>Order Details</h5>
                <p>Reference ID: {billData.reference_id}</p>
                <p>Order Date: {billData.order_date}</p>
                <p>Delivery Date: {billData.delivery_date}</p>
                {/* <p>Status: </p> */}
                <p>Payment : {billData.payment_method}</p>
              </div>
            </div>
            {/* Items Table */}
            <table className="table table-bordered my-3">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Book Name</th>
                  <th>Qty</th>
                  <th>Price</th>
                  {/* <th>Total</th> */}
                </tr>
              </thead>
              <tbody>
                {billData.book_id.map((book, i) => (
                  <tr key={book.id}>
                    <td>{i + 1}</td>
                    <td>{book.book_name}</td>
                    <td>1</td>
                    <td>{book.price}</td>
                    {/* <td>{book.item * book.price}</td> */}
                  </tr>
                ))}
              </tbody>
              <tbody>
                <tr>
                  <td></td>
                  <td></td>
                  <td>Total amount</td>
                  <td>{billData.total_amount}</td>
                </tr>
              </tbody>
            </table>
            Payment Info
            <div style={{ textTransform: "capitalize" }}>
              {billData.payment_method === "Credit/Debit Cards" && (
                <div>
                  <span>Payment Method : {billData.payment_method}</span>
                  <br />
                  <span>
                    Card Holder Name :{" "}
                    {billData.transaction_info[0].cardholderName}
                  </span>
                  <br />
                  <span>
                    Card Number : XXXXXXXXXXXX
                    {billData.transaction_info[0].cardNumber.slice(12, 16)}<span style={{fontWeight : "bold"}}>({billData.transaction_info[0].cardCompany})</span>
                  </span>
                  <br />
                </div>
              )}
              {billData.payment_method === "Cash on Delivery" && (
                <p>{billData.payment_method}</p>
              )}
              {billData.payment_method === "UPI" && (
                <p>
                  transaction Id : {billData.transaction_info[0].referenceId}
                </p>
              )}
            </div>
            {/* Footer */}
            <div className="text-center">
              <small>Thank you for your purchase!</small>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ViewBillLayout;
