import React, { useState } from "react";
import ReorderIcon from "@mui/icons-material/Reorder";
import HomeIcon from "@mui/icons-material/Home";
import SettingsRoundedIcon from "@mui/icons-material/SettingsRounded";
import LibraryBooksIcon from "@mui/icons-material/LibraryBooks";
import { Link } from "react-router-dom";
import AddIcon from "@mui/icons-material/Add";
import Avatar from "@mui/material/Avatar";
import CategoryIcon from "@mui/icons-material/Category";
import BookmarksIcon from "@mui/icons-material/Bookmarks";
import ShoppingBasketIcon from "@mui/icons-material/ShoppingBasket";
import LogoutIcon from "@mui/icons-material/Logout";
import PersonIcon from "@mui/icons-material/Person";
import { Search } from "@mui/icons-material";
import axios from "axios";

const Sidebar = () => {
  const [isExpanded, setIsExpanded] = useState(true);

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
        <Link to="/" className="sidebar-link">
          <button className="sidebar-btn">
            <HomeIcon />
            <span className={`item-text ${isExpanded ? "visible" : "hidden"}`}>
              Home
            </span>
          </button>
        </Link>
        <Link to="/search" className="sidebar-link">
          <button className="sidebar-btn">
            <Search />
            <span className={`item-text ${isExpanded ? "visible" : "hidden"}`}>
              Search
            </span>
          </button>
        </Link>
        <Link to="/catelog" className="sidebar-link">
          <button className="sidebar-btn">
            <LibraryBooksIcon />
            <span className={`item-text ${isExpanded ? "visible" : "hidden"}`}>
              Catalog
            </span>
          </button>
        </Link>
        <Link to="/category" className="sidebar-link">
          <button className="sidebar-btn">
            <CategoryIcon />
            <span className={`item-text ${isExpanded ? "visible" : "hidden"}`}>
              Category
            </span>
          </button>
        </Link>
        <Link to="/save" className="sidebar-link">
          <button className="sidebar-btn">
            <BookmarksIcon />
            <span className={`item-text ${isExpanded ? "visible" : "hidden"}`}>
              Bookmark
            </span>
          </button>
        </Link>
        <Link to="/basket" className="sidebar-link">
          <button className="sidebar-btn">
            <ShoppingBasketIcon />
            <span className={`item-text ${isExpanded ? "visible" : "hidden"}`}>
              Basket
            </span>
          </button>
        </Link>
        <Link to="/setting" className="sidebar-link">
          <button className="sidebar-btn">
            <SettingsRoundedIcon />
            <span className={`item-text ${isExpanded ? "visible" : "hidden"}`}>
              Setting
            </span>
          </button>
        </Link>
      </div>

      {/* Bottom section */}
      <div className="bottom mb-2">
        <button
          className="sidebar-btn"
          id="logoutButton"
          onClick={logoutProcess}
        >
          <LogoutIcon />
          <span className={`item-text ${isExpanded ? "visible" : "hidden"}`}>
            Log out
          </span>
        </button>

        <Link
          to="/profile"
          className="sidebar-link"
          style={{ textDecoration: "none" }}
        >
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

export default Sidebar;
