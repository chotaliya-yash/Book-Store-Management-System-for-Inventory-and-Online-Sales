import React, { useState } from "react";
import ReorderIcon from "@mui/icons-material/Reorder";
import DashboardIcon from '@mui/icons-material/Dashboard';
import RateReviewRoundedIcon from '@mui/icons-material/RateReviewRounded';
import ManageAccountsIcon from '@mui/icons-material/ManageAccounts';
import { Link } from "react-router-dom";
import AddIcon from "@mui/icons-material/Add";
import Avatar from "@mui/material/Avatar";
import LocalShippingRoundedIcon from '@mui/icons-material/LocalShippingRounded';
import ListAltIcon from '@mui/icons-material/ListAlt';
import LogoutIcon from "@mui/icons-material/Logout";
import PersonIcon from "@mui/icons-material/Person";
import ManageSearchIcon from '@mui/icons-material/ManageSearch';
import axios from "axios";

const AdminSidebar = () => {
  const [isExpanded, setIsExpanded] = useState(true);

  const logoutProcess = async () => {
    try {
      const response = await axios.post(
        "http://localhost:3000/admin/logout",
        {},
        { withCredentials: true }
      );

      alert(response.data.message);
      window.location.href = "/admin/login";
    } catch (error) {
      console.error("Logout failed:", error.response?.data || error.message);
      alert("Logout failed. Please try again.");
    }
  };

  return (
    // d-none d-lg-block => hide on <992px, show only on large screens
    <div
      className="sidebar d-none d-lg-block"
      style={{ width: isExpanded ? "250px" : "70px" }}
    >
      {/* Toggle button */}
      <button className="toggle-btn" onClick={() => setIsExpanded(!isExpanded)}>
        <ReorderIcon />
      </button>

      {/* Sidebar items */}
      <div className="sidebar-items">
        <Link to="/admin/" className="sidebar-link">
          <button className="sidebar-btn">
            <DashboardIcon />
            <span className={`item-text ${isExpanded ? "visible" : "hidden"}`}>
              Dashboard
            </span>
          </button>
        </Link>
        <Link to="/admin/managerbook" className="sidebar-link">
          <button className="sidebar-btn">
            <ManageSearchIcon />
            <span className={`item-text ${isExpanded ? "visible" : "hidden"}`}>
              {isExpanded && "Manager Book"}
            </span>
          </button>
        </Link>
        <Link to="/admin/managerusers" className="sidebar-link">
          <button className="sidebar-btn">
            <ManageAccountsIcon />
            <span className={`item-text ${isExpanded ? "visible" : "hidden"}`}>
              {isExpanded && "Manager Users"}
            </span>
          </button>
        </Link>
        <Link to="/admin/ordersection" className="sidebar-link">
          <button className="sidebar-btn">
            <LocalShippingRoundedIcon />
            <span className={`item-text ${isExpanded ? "visible" : "hidden"}`}>
              {isExpanded ? "Order Section" : ""}
            </span>
          </button>
        </Link>
        <Link to="/admin/managestock" className="sidebar-link">
          <button className="sidebar-btn">
            <ListAltIcon />
            <span className={`item-text ${isExpanded ? "visible" : "hidden"}`}>
              {isExpanded ? "Manage Stock" : ""}
            </span>
          </button>
        </Link>
        <Link to="/admin/reviews" className="sidebar-link">
          <button className="sidebar-btn">
            <RateReviewRoundedIcon />
            <span className={`item-text ${isExpanded ? "visible" : "hidden"}`}>
              {isExpanded ? "Book Review" : ""}
            </span>
          </button>
        </Link>
      </div>

      {/* Bottom section */}
      <div className="bottom mb-2">
        <Link to="/admin/newbook" className="sidebar-link">
          <div
            className="btn"
            style={{
              color: "white",
              margin: "0 ",
              padding: "15px",
              borderRadius: "50%",
            }}
          >
            <AddIcon />
          </div>
        </Link>

        <button className="sidebar-btn" id="logoutButton" onClick={logoutProcess}>
          <LogoutIcon />
          <span className={`item-text ${isExpanded ? "visible" : "hidden"}`}>
            Log out
          </span>
        </button>

        <Link to="/admin/profile" className="sidebar-link" style={{ textDecoration: "none" }}>
          <button className="sidebar-btn" style={{ padding: "5px" }}>
            <Avatar sx={{ width: 30, height: 30 }}>
              <PersonIcon />
            </Avatar>
            <span className={`item-text ${isExpanded ? "visible" : "hidden"}`}>
              Profile
            </span>
          </button>
        </Link>
      </div>
    </div>
  );
};

export default AdminSidebar;