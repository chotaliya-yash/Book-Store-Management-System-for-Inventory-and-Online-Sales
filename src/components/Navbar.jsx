import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import ReorderIcon from "@mui/icons-material/Reorder";
import HomeIcon from "@mui/icons-material/Home";
import LibraryBooksIcon from "@mui/icons-material/LibraryBooks";
import CategoryIcon from "@mui/icons-material/Category";
import BookmarksIcon from "@mui/icons-material/Bookmarks";
import ShoppingBasketIcon from "@mui/icons-material/ShoppingBasket";
import SettingsRoundedIcon from "@mui/icons-material/SettingsRounded";
import AddIcon from "@mui/icons-material/Add";
import LogoutIcon from "@mui/icons-material/Logout";
import PersonIcon from "@mui/icons-material/Person";
import { Search } from "@mui/icons-material";
import DashboardIcon from '@mui/icons-material/Dashboard';
import RateReviewRoundedIcon from '@mui/icons-material/RateReviewOutlined'
import ManageAccountsIcon from '@mui/icons-material/ManageAccounts';
import LocalShippingRoundedIcon from '@mui/icons-material/LocalShippingRounded';
import ListAltIcon from '@mui/icons-material/ListAlt';
import ManageSearchIcon from '@mui/icons-material/ManageSearch';
import axios from "axios";
const Navbar = ({ admin }) => {
  const [isMobile, setIsMobile] = useState(window.innerWidth < 992);
  const [open, setOpen] = useState(false);

  // Listen for window resize → switch between mobile/desktop
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 992);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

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

  const AdminlogoutProcess = async () => {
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
    <div
      className="navbar d-flex justify-content-between align-items-center px-3"
      style={{ color: "white" }}
    >
      <div className="container">
        {isMobile && <div></div>}
        {/* Logo */}
        <div></div>
        <h2 style={{ margin: 0 }}>BookStore</h2>
        <div></div>
        {/* Show menu button only on mobile/tablet */}
        {isMobile && (
          <div style={{ position: "relative" }}>
            <button
              onClick={() => setOpen(!open)}
              style={{
                background: "transparent",
                border: "none",
                color: "white",
                fontSize: "26px",
                cursor: "pointer",
              }}
            >
              <ReorderIcon />
            </button>

            {/* Dropdown list (same as Sidebar) */}
            {open && (
              <div
                style={{
                  position: "absolute",
                  right: 0,
                  top: "60px",
                  background: "#374151",
                  borderRadius: "8px",
                  overflow: "hidden",
                  boxShadow: "0px 4px 8px rgba(0,0,0,0.2)",
                  zIndex: 1000,
                  minWidth: "180px",
                }}
              >
                {admin ? (
                  <>
                    <Link to="/admin/" className="dropdown-item text-white p-2">
                      <div className="px-2" onClick={() => setOpen(!open)}>
                        <DashboardIcon /> Dashboard
                      </div>
                    </Link>
                    <Link
                      to="/admin/managerbook"
                      className="dropdown-item text-white p-2"
                    >
                      <div className="px-2" onClick={() => setOpen(!open)}>
                        <ManageSearchIcon /> Manager Book
                      </div>
                    </Link>
                    <Link
                      to="/admin/managerusers"
                      className="dropdown-item text-white p-2"
                    >
                      <div className="px-2" onClick={() => setOpen(!open)}>
                        <ManageAccountsIcon /> Manager Users
                      </div>
                    </Link>
                    <Link to="/admin/ordersection" className="dropdown-item text-white p-2">
                      <div className="px-2" onClick={() => setOpen(!open)}>
                        <LocalShippingRoundedIcon /> Order Section
                      </div>
                    </Link>
                    <Link to="/admin/managestock" className="dropdown-item text-white p-2">
                      <div className="px-2" onClick={() => setOpen(!open)}>
                        <ListAltIcon /> Manage Stock
                      </div>
                    </Link>
                    <Link to="/admin/reviews" className="dropdown-item text-white p-2">
                      <div className="px-2" onClick={() => setOpen(!open)}>
                        <RateReviewRoundedIcon /> Review
                      </div>
                    </Link>
                    <Link
                      to="/admin/newbook"
                      className="dropdown-item text-white p-2"
                    >
                      <div className="px-2" onClick={() => setOpen(!open)}>
                        <AddIcon /> Add Book
                      </div>
                    </Link>
                    <button
                      className="dropdown-item text-white p-2"
                      onClick={AdminlogoutProcess}
                    >
                      <div className="px-2" onClick={() => setOpen(!open)}>
                        <LogoutIcon /> Log out
                      </div>
                    </button>
                    <Link
                      to="/admin/profile"
                      className="dropdown-item text-white p-2"
                    >
                      <div className="px-2" onClick={() => setOpen(!open)}>
                        <PersonIcon />
                        Profile
                      </div>
                    </Link>
                  </>
                ) : (
                  <>
                    <Link to="/" className="dropdown-item text-white p-2">
                      <div className="px-2" onClick={() => setOpen(!open)}>
                        <HomeIcon /> Home
                      </div>
                    </Link>
                    <Link to="/search" className="dropdown-item text-white p-2">
                      <div className="px-2" onClick={() => setOpen(!open)}>
                        <Search /> Search
                      </div>
                    </Link>
                    <Link
                      to="/catelog"
                      className="dropdown-item text-white p-2"
                    >
                      <div className="px-2" onClick={() => setOpen(!open)}>
                        <LibraryBooksIcon /> Catalog
                      </div>
                    </Link>
                    <Link
                      to="/category"
                      className="dropdown-item text-white p-2"
                    >
                      <div className="px-2" onClick={() => setOpen(!open)}>
                        <CategoryIcon /> Category
                      </div>
                    </Link>
                    <Link to="/save" className="dropdown-item text-white p-2">
                      <div className="px-2" onClick={() => setOpen(!open)}>
                        <BookmarksIcon /> Bookmark
                      </div>
                    </Link>
                    <Link to="/basket" className="dropdown-item text-white p-2">
                      <div className="px-2" onClick={() => setOpen(!open)}>
                        <ShoppingBasketIcon /> Basket
                      </div>
                    </Link>
                    <Link
                      to="/setting"
                      className="dropdown-item text-white p-2"
                    >
                      <div className="px-2" onClick={() => setOpen(!open)}>
                        <SettingsRoundedIcon /> Setting
                      </div>
                    </Link>
                    <button
                      className="dropdown-item text-white p-2"
                      onClick={logoutProcess}
                    >
                      <div className="px-2" onClick={() => setOpen(!open)}>
                        <LogoutIcon /> Log out
                      </div>
                    </button>
                    <Link
                      to="/profile"
                      className="dropdown-item text-white p-2"
                    >
                      <div className="px-2" onClick={() => setOpen(!open)}>
                        <PersonIcon />
                        Profile
                      </div>
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Navbar;
