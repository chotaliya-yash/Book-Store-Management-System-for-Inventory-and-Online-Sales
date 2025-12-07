import React, { useState, useEffect } from "react";
import { Navigate } from "react-router-dom";
import axios from "axios";

const ProtectedRoute = ({ children }) => {
  const [auth, setAuth] = useState(null);

  useEffect(() => {
    axios
      .get("http://localhost:5000/checkAuthenticated", { withCredentials: true })
      .then(() => setAuth(true))
      .catch(() => setAuth(false));
  }, []);

  if (auth === null) {
    return <div>Loading...</div>; // You can replace with a spinner or skeleton
  }

  return auth ? children : <Navigate to="/login" replace />;
};

export default ProtectedRoute;