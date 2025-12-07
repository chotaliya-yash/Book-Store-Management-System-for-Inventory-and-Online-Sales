import React, { useState } from "react";
import { Link } from "react-router-dom";

document.title = "Sign in";
const Signin = () => {
  const [name, setName] = useState("");
  const [dob, setDob] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rpassword, setRPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const sendToData = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess(false);

    if (password !== rpassword) {
      console.log("password not match");
      setError("Passwords do not match.");
      return;
    }
    console.log("password match");
    if (phone.length !== 10) {
      console.log("phone number is not valid");
      setError("phone number is not valid");
      return;
    }
    console.log("phone number");
    if (dob) {
      const selectedDate = new Date(dob);
      const today = new Date();

      selectedDate.setHours(0, 0, 0, 0);
      today.setHours(0, 0, 0, 0);

      if (selectedDate > today) {
        setError("Date of Birth cannot be in the future.");
        return;
      }
    } else {
      setError("Date of Birth is required.");
      return;
    }

    const data = {
      FullName: name,
      Dob: dob,
      Phone: phone,
      Email: email,
      Password: password,
    };
    try {
      setLoading(true);
      const response = await fetch("http://localhost:5000/api/createdetails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error("API Error Response:", errorData);
        setError(errorData.message);
        throw new Error(
          errorData.message || `HTTP error! Status: ${response.status}`
        );
      } else {
        const result = await response.json();
        console.log(result.message);
        setSuccess("Account Create successfully ");
        setError("");
        setName("");
        setDob("");
        setPhone("");
        setEmail("");
        setPassword("");
        setRPassword("");
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="d-flex flex-row justify-content-center w-100 ">
      <div className="Log_inpage">
        <div className="first">Create Account</div>
        {loading && <div className="alert alert-info">Loading...</div>}
        {error && <div className="alert alert-danger">Error: {error}</div>}
        {success && (
          <div className="alert alert-success">
            Account created successfully!
          </div>
        )}

        <form style={{ overflow: "auto" }} onSubmit={sendToData}>
          <div className="form-group">
            <label htmlFor="exampleInputname">Full Name</label>
            <input
              type="text"
              className="form-control"
              id="exampleInputname"
              placeholder="Full Name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
              }}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="create account">DOB</label>
            <input
              type="date"
              className="form-control"
              id="create account"
              placeholder="Enter Dob"
              value={dob}
              onChange={(e) => {
                setDob(e.target.value);
                console.log("DOB:", e.target.value);
              }}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="exampleInputage">Phone Number</label>
            <div className="input-group ">
              <div className="input-group-prepend">
                <label
                  className="input-group-text"
                  htmlFor="inputGroupSelect01"
                >
                  +91
                </label>
              </div>
              <input
                type="number"
                className="form-control"
                id="exampleInputage"
                placeholder="Phone Number"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                }}
                required
              />
            </div>
            {phone.length > 10 && (
              <small style={{ color: "red" }}>This number is not valid</small>
            )}
          </div>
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
              }}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="exampleInputPassword">Password</label>
            <input
              type="password"
              className="form-control"
              id="exampleInputPassword"
              placeholder="Password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
              }}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="exampleInputPasswordConfirm">
              Confirm Password
            </label>
            <input
              type="password"
              className="form-control"
              id="exampleInputPasswordConfirm"
              placeholder="Password"
              value={rpassword}
              onChange={(e) => {
                setRPassword(e.target.value);
              }}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary mt-1">
            Submit
          </button>
        </form>
        <hr />
        <div className="other">
          <p>
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Signin;
