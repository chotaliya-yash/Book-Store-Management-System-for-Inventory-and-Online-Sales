import React, { useState, useEffect } from "react";
import axios from "axios";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import ModeEditOutlineTwoToneIcon from "@mui/icons-material/ModeEditOutlineTwoTone";
import LogoutIcon from "@mui/icons-material/Logout";

const Profile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    document.title = "Profile"
    const fetchProfile = async () => {
      try {
        const response = await axios.get("http://localhost:5000/api/profile", {
          withCredentials: true,
        });
        setProfile(response.data);
      } catch (err) {
        if (err.response && err.response.status === 401) {
          alert("You are not logged in. Please log in to view your profile.");
          navigate("/login"); // ✅ useNavigate instead of redirect
          return;
        } else {
          setError("Failed to fetch profile data. Please try again later.");
        }
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [navigate]);

  const logoutProcess = async () => {
    try {
      const response = await axios.post(
        "http://localhost:5000/api/logout",
        {},
        { withCredentials: true }
      );

      alert(response.data.message);
      window.location.href = "/login";
    } catch (error) {
      console.error("Logout failed:", error.response?.data || error.message);
      alert("Logout failed. Please try again.");
    }
  };

  if (loading) {
    return <div>Loading profile...</div>;
  }

  if (error) {
    return <div style={{ color: "red" }}>{error}</div>;
  }

  return (
    <div className="container">
      <div
        style={{
          padding: "20px",
          fontFamily: "sans-serif",
        }}
      >
        <div className="d-flex flex-rows justify-content-between">
          <h1 className="epunda-slab">Profile</h1>
          <div>
            <button onClick={logoutProcess} className="btn btn-dark me-2">
              <LogoutIcon />
              Log out
            </button>
            <NavLink to={"/editprofile"}>
              <button className="btn btn-outline-dark">
                <ModeEditOutlineTwoToneIcon /> Edit
              </button>
            </NavLink>
          </div>
        </div>
        {profile ? (
          <div className="epunda-slab">
            <p>
              <strong>ID:</strong> {profile.id}
            </p>
            <p>
              <strong>Username:</strong> {profile.username}
            </p>
            <p>
              <strong>Email:</strong> {profile.email}
            </p>
            <p>
              <strong>Phone Number:</strong> {profile.phone_number}
            </p>
            {/* <p>
              <strong>address:</strong> {profile.address}
            </p> */}
          </div>
        ) : (
          <p>No profile data available.</p>
        )}
      </div>

      {/* Navigation buttons */}
      <div
        className="border border-secondary p-1 rounded-pill"
        style={{ width: "fit-content" }}
      >
        <NavLink to="/profile/order">
          {({ isActive }) => (
            <button
              className={`rounded-pill px-3 py-1 ${
                isActive
                  ? "bg-primary shadow text-white fw-bold"
                  : "bg-white text-black border-0"
              }`}
            >
              Order
            </button>
          )}
        </NavLink>
        <NavLink to="/profile/orderhistory">
          {({ isActive }) => (
            <button
              className={`rounded-pill px-3 py-1 ${
                isActive
                  ? "bg-primary shadow text-white fw-bold"
                  : "bg-white text-black border-0"
              }`}
            >
              Order History
            </button>
          )}
        </NavLink>
      </div>
      <Outlet />
    </div>
  );
};

export default Profile;
