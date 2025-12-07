import React, { useState } from "react";
import { Link  } from "react-router-dom";
const Log_in = () => {
  document.title = "login";
  const [loading, setLoading] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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
      const response = await fetch("http://localhost:5000/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
        credentials: "include",
      });

      const responseData = await response.json();

      if (!response.ok) {
        console.error(`Login failed: ${responseData.message}`);
        setError(
          responseData.message || "Login failed. Please check your credentials."
        );
      } else {
        setSuccess(true);
        console.log(`${responseData.message}`);
        window.location.href = "/";
      }
    } catch (error) {
      console.error("Network or parsing error during login:", error);
      setError(
        error.message || "An unexpected error occurred. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="d-flex flex-row justify-content-center w-100 ">
      <div className="Log_inpage">
        <div className="first">Log in</div>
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
        <hr />
        <div className="other">
          <p>
            New user? <Link to="/signin">Create an account</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Log_in;
