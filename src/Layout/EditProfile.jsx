import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const EditProfile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [username, setUsername] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    document.title = "Edit Profile";
    const fetchProfile = async () => {
      try {
        const response = await axios.get("http://localhost:5000/api/profile", {
          withCredentials: true,
        });

        setProfile(response.data);
        setUsername(response.data.username || "");
        setPhone(response.data.phone_number || "");
        setEmail(response.data.email || "");
      } catch (err) {
        if (err.response && err.response.status === 401) {
          setError("You are not logged in. Please log in to view your profile.");
          navigate("/login");
        } else {
          setError("Failed to fetch profile data. Please try again later.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [navigate]);

  const sendUpdateData = async () => {
    setError(""); // clear old error
    setSuccess(""); // clear old success

    if (!username.trim()) {
      setError("Username cannot be empty");
      return;
    }
    if (phone && phone.length !== 10) {
      setError("Phone number must be 10 digits");
      return;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address");
      return;
    }

    // Check if any value actually changed
    if (
      username === profile.username &&
      phone === profile.phone &&
      email === profile.email
    ) {
      setError("No changes detected.");
      return;
    }

    try {
      const res = await axios.put(
        "http://localhost:5000/api/profile",
        { username, phone, email },
        { withCredentials: true }
      );
      if(res.status === 409){
        setError("That email is already in use by another account.");
      }
      setSuccess("✅ Profile updated successfully!");
      setProfile(res.data);
        window.location.href = "/profile";

    } catch (err) {
      console.error(err);
      setError("Failed to update profile");
    }
  };

  return (
    <div className="container my-4 d-flex justify-content-center w-100">
      <div
        className="shadow-lg p-4 rounded-3 card"
        style={{ minWidth: "400px", maxWidth: "500px" }}
      >
        <h2 className="mb-4 text-center">Edit Profile</h2>

        {/* Alert Boxes */}
        {loading && <div className="alert alert-info">⏳ Loading...</div>}
        {error && <div className="alert alert-danger">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        {profile ? (
          <form className="d-flex flex-column gap-3">
            {/* Username */}
            <div>
              <label htmlFor="username" className="form-label">
                Username
              </label>
              <input
                type="text"
                id="username"
                className="form-control"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>

            {/* Phone */}
            <div>
              <label htmlFor="phone" className="form-label">
                Phone Number
              </label>
              <div className="input-group">
                <span className="input-group-text">+91</span>
                <input
                  type="number"
                  id="phone"
                  className="form-control"
                  placeholder="Phone Number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
              {phone && phone.length !== 10 && (
                <small className="text-danger">Phone must be 10 digits</small>
              )}
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className="form-label">
                Email address
              </label>
              <input
                type="email"
                id="email"
                className="form-control"
                placeholder="Enter email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            {/* Save button */}
            <div className="d-flex justify-content-end">
              <button
                type="button"
                className="btn btn-primary"
                onClick={sendUpdateData}
                disabled={loading}
              >
                Save Changes
              </button>
            </div>
          </form>
        ) : (
          !loading && <p>No profile data available.</p>
        )}
      </div>
    </div>
  );
};

export default EditProfile;
