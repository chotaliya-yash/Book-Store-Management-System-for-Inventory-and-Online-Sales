import React, { useState } from "react";

const AdminAdd = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("employee"); // default role
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const sendToData = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess(false);

    if (!name || !email || !password || !role) {
      setError("All fields are required.");
      return;
    }

    const data = {
      UserName: name,
      Email: email,
      Password: password,
      Role: role,
    };

    try {
      setLoading(true);
      const response = await fetch("http://localhost:3000/admin/createadmin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        setError(result.message || "Something went wrong");
        throw new Error(result.message);
      }

      setSuccess("Account created successfully!");
      setError("");
      setName("");
      setEmail("");
      setPassword("");
      setRole("employee");
    } catch (err) {
      console.error("Error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="d-flex flex-row justify-content-center w-100">
      <div className="Log_inpage">
        <div className="first">Create Employee</div>

        {loading && <div className="alert alert-info">Loading...</div>}
        {error && <div className="alert alert-danger">Error: {error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form style={{ overflow: "auto" }} onSubmit={sendToData}>
          <div className="form-group">
            <label htmlFor="name">Full Name</label>
            <input
              type="text"
              className="form-control"
              id="name"
              placeholder="Enter full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">Email address</label>
            <input
              type="email"
              className="form-control"
              id="email"
              placeholder="Enter email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              className="form-control"
              id="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="role">Role</label>
            <select
              className="form-control"
              id="role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="supervisor">Supervisor</option>
              <option value="employee">Employee</option>
            </select>
          </div>

          <button type="submit" className="btn btn-primary mt-2">
            Submit
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminAdd;
