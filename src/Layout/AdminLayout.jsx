import React from "react";
import { NavLink, useNavigate, Outlet } from "react-router-dom";
const AdminLayout = () => {
  const navigate = useNavigate();
  const RoleDashboard = ["SUPERVISOR"];
  const RoleProduct = ["SUPERVISOR", "MANAGER"];
  const RoleEmployee = ["SUPERVISOR"];
  const RoleCategories = ["SUPERVISOR", "MANAGER"];
  const RoleReviews = ["SUPERVISOR", "MANAGER"];
  const RolePACKAGE = ["PACKAGEWORKERS"];
  const RoleDELIVERYWORKERS = ["DELIVERYWORKERS"];
  const RoleACCOUNTANT = ["ACCOUNTANT" , "SUPERVISOR"];
  const handleLogout = () => {
    // Clear your token from storage
    localStorage.removeItem("adminToken");
    // Redirect to admin login screen
    navigate("/admin/login");
  };

  // Consistent style handler for active nav links
  const activeAdminLink = ({ isActive }) =>
    `flex items-center px-4 py-4 rounded transition-colors linkStyle text-lowercase font-weight-bold ${
      isActive
        ? "bg-blue-600 text-white font-medium"
        : "text-gray-400 hover:bg-gray-800 hover:text-white"
    }`;

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-800">
      {/* Admin Vertical Sidebar */}
      <aside
        className="w-64 text-white p-3 fixed h-full shadow-2xl justify-between z-40 transition-all duration-300"
        style={{
          backgroundImage: "linear-gradient(180deg, #1e1b4b 0%, #311042 100%)",
        }} // Rich Indigo to deep Violet gradient
      >
        {/* Top Section: Header & Links */}
        <div className="w-full flex flex-col space-y-6 d-flex justify-content-between">
          {/* Title Header */}
          <div className="d-flex align-items-center">
            <span className="text-2xl">⚙️</span>
            <span className="">
              Admin Panel  
            </span>
            <br />
            <span className="badge badge-pill badge-success">
              {localStorage.getItem("Role")}
            </span>
          </div>

          <div className="d-flex align-items-center">
            {/* Navigation Links Stacking Vertically */}
            <nav className="flex flex-col space-y-2 text-lowercase font-weight-bold">
              {RoleDashboard.includes(localStorage.getItem("Role")) && (
                <NavLink to="/admin/dashboard" className={activeAdminLink}>
                  <span className="mr-3 text-base">📈</span>
                  <span>DashBoard</span>
                </NavLink>
              )}
              {RoleProduct.includes(localStorage.getItem("Role")) && (
                <>
                  <NavLink to="/admin/productslist" className={activeAdminLink}>
                    <span className="mr-3 text-base">📦</span>
                    <span>Product List</span>
                  </NavLink>

                  <NavLink to="/admin/productsadd" className={activeAdminLink}>
                    <span className="mr-3 text-base">➕</span>
                    <span>Add Product</span>
                  </NavLink>
                </>
              )}

              {RoleCategories.includes(localStorage.getItem("Role")) && (
                <NavLink to="/admin/categories" className={activeAdminLink}>
                  <span className="mr-3 text-base">🏷️</span>
                  <span>Categories</span>
                </NavLink>
              )}
              {RoleEmployee.includes(localStorage.getItem("Role")) && (
                <NavLink to="/admin/employees" className={activeAdminLink}>
                  <span className="mr-3 text-base">👥</span>
                  <span>employees</span>
                </NavLink>
              )}
              {RolePACKAGE.includes(localStorage.getItem("Role")) && (
                <NavLink to="/package" className={activeAdminLink}>
                  <span className="mr-3 text-base"></span>
                  <span>Packaging</span>
                </NavLink>
              )}
              {RoleDELIVERYWORKERS.includes(localStorage.getItem("Role")) && (
                <NavLink to="/admin/employees" className={activeAdminLink}>
                  <span className="mr-3 text-base"></span>
                  <span>Delivery</span>
                </NavLink>
              )}
              {RoleReviews.includes(localStorage.getItem("Role")) && (
                <NavLink to="/admin/reviews" className={activeAdminLink}>
                  <span className="mr-3 text-base">✍️ </span>
                  <span>Reviews</span>
                </NavLink>
              )}
              {RoleACCOUNTANT.includes(localStorage.getItem("Role")) && (
                <NavLink to="/expense" className={activeAdminLink}>
                  <span className="mr-3 text-base">🧾</span>
                  <span>Expense Tracker</span>
                </NavLink>
              )}
            </nav>
          </div>

          {/* Logout Button inside the layout */}
          <div className="d-flex align-items-center">
          <button
            onClick={handleLogout}
            className="w-full btn btn-danger flex items-center space-x-3"
          >
            <span>Logout</span>
            <span className="text-base">➜</span>
          </button>
          </div>

        </div>

        {/* Bottom Section: Logout Button space preserved */}
      </aside>

      {/* Admin Content Area */}
      {/* Shifted right by ml-64 to perfectly prevent content from clipping behind the sidebar */}
      <main className="flex-1 ml-64 p-8 min-h-screen overflow-y-auto bg-slate-50">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;
