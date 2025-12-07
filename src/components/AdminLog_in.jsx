import axios from "axios";
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
const Log_in = () => {
  const [loading, setLoading] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  useEffect(() => {
    document.title = "Admin Login";
  });
  const sendToData = async (e) => {
    e.preventDefault();
    console.log(email);
    console.log(password);
    if (email == "" && password == "") {
      setError("empty field");
      return;
    }
    const data = {
      Email: email,
      Password: password,
    };
    setError("");
    setSuccess(false);
    setLoading(true);
    try {
      const response = await axios.post(
        "http://localhost:3000/admin/login",
        data,
        {
          withCredentials: true,
        }
      );

      // Check if the backend returned a success message
      if (response.data && response.data.message === "Login successful") {
        setSuccess(true);
        console.log(`${response.data.message}`);
        window.location.href = "/admin/";
      } else {
        // Handle potential errors returned in the JSON response
        console.error(`Login failed: ${response.data.message}`);
        setError(
          response.data.message ||
            "Login failed. Please check your credentials."
        );
      }
    } catch (error) {
      // Handle network errors or errors thrown by axios (e.g., 401, 500)
      console.error("Network or parsing error during login:", error.message);
      // If the error has a response from the server, use that message
      if (
        error.response &&
        error.response.data &&
        error.response.data.message
      ) {
        setError(error.response.data.message);
      } else {
        setError("An unexpected error occurred. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="d-flex flex-row justify-content-center w-100 h-100 mt-5">
      <div className="Log_inpage">
        <div className="d-flex flex-row justify-content-center w-100 border-bottom">
          <h1>BookStore</h1>
        </div>
        <div className="first"> Admin Log in</div>
        {loading && <div className="alert alert-info">Loading...</div>}
        {error && <div className="alert alert-danger">Error: {error}</div>}
        {success && (
          <div className="alert alert-success">Log in successfully!</div>
        )}
        <form onSubmit={sendToData}>
          <div className="form-group">
            <label htmlFor="exampleInputEmail1">Email address</label>
            <input
              type="email"
              className="form-control"
              id="exampleInputEmail1"
              aria-describedby="emailHelp"
              placeholder="Enter email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                console.log(email);
              }}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="exampleInputPassword1">Password</label>
            <input
              type="password"
              className="form-control"
              id="exampleInputPassword1"
              placeholder="Password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                console.log(password);
              }}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary mt-2">
            Submit
          </button>
        </form>
      </div>
    </div>
  );
};

export default Log_in;
