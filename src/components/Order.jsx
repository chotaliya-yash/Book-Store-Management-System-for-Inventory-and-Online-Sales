import React, { useEffect, useState } from "react";
import { useParams, useNavigate, redirect } from "react-router-dom"; 
import axios from "axios";
import OrderCard from "./OrderCard";

const Order = () => {
  const { type } = useParams();
  const navigate = useNavigate(); 
  const [loading, setLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [data, setData] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    const getOrderHistory = async () => {
      try {
        setLoading(true);

        const response = await axios.get(
          `http://localhost:5000/api/orderstatus/${type}`,
          { withCredentials: true }
        );

        // ✅ if no data found
        if (response.status === 404) {
          setNotFound(true);
          setData([]);
          return;
        }

        setNotFound(false);
        setData(response.data);
      } catch (error) {
        console.error("Order fetch error:", error);

        if (error.response) {
          const { status, data } = error.response;

          if (status === 503) {
            setError(data?.message || "Service unavailable. Try again later.");
            return;
          }

          if (status === 404) {
            setNotFound(true);
            setData([]);
            return;
          }

          if (status === 401) {
            alert(data?.message || "Unauthorized access.");
            navigate("/login"); // ✅ navigate instead of redirect
            return;
          }
        }

        setError("Something went wrong. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    getOrderHistory();
  }, [type, navigate]);

  const CancelOrder = async (ref_ID) => {
    try {
      const response = await axios.put(
        `http://localhost:5000/api/ordercancel?q=${ref_ID}`,
        {},
        { withCredentials: true }
      );
      if (response.status === 401) {
        alert("Please login to continue.");
        redirect("/login");
      }
      if (response.status === 404) {
        alert(response.data.message);
      }
      if (response.status === 200) {
        alert("Order cancelled successfully!");
        window.location.href = "/profile/order";
      } else {
        alert(response.data.message || "Something went wrong!");
      }
    } catch (error) {
      if (error.response) {
        if (error.response.status === 403) {
          alert(error.response.data.message || "You are not allowed.");
        } else {
          alert(error.response.data.message || "Something went wrong!");
        }
      } else {
        alert("Network error. Please try again.");
      }
      console.error("Cancel order error:", error);
    }
  };

  // ✅ Loading state
  if (loading) {
    return (
      <div className="d-flex justify-content-center">
        <div className="spinner-border m-5" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  // ✅ Error state
  if (error) {
    return (
      <div className="d-flex justify-content-center align-items-center flex-column">
        <img
          src="/uploads/Error.png"
          alt="Error"
          style={{ width: "150px", height: "auto" }}
        />
        <p className="text-danger mt-2">{error}</p>
      </div>
    );
  }

  return (
    <div>
      <p style={{ fontSize: "30px", textTransform: "capitalize" }}>{type}</p>

      {notFound && (
        <div className="alert alert-warning">No orders found for {type}</div>
      )}

      {data.length > 0 && (
        <div className="d-flex flex-row align-content-start flex-wrap ">
          {data.map((order) => (
            <OrderCard key={order.id} order={order} CancelOrder={CancelOrder} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Order;
