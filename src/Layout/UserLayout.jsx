import React, { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";

export default function UserLayout() {

  const [login , setLogin] = useState(localStorage.getItem("userToken") == null ? false : true);
  const activeUserLink = ({ isActive }) =>
    `flex items-center px-4 py-2.5 rounded transition-colors linkStyle ${
      isActive
        ? "bg-blue-600 font-medium text-secondary-emphasis"
        : "text-gray-600 hover:bg-gray-100"
    }`;
  
  return (
    <div
      className="flex min-h-screen bg-gray-50 text-gray-900 m-0 p-0"
      style={{ backgroundColor: "#f5f5f5" }}
    >
      {/* User Left Sidebar */}
      <aside className="w-64 border-r border-gray-200 p-4 fixed h-full flex flex-col justify-between shadow-sm">
        <div className="w-full space-y-6 d-flex justify-content-between">
          {/* Brand Header */}
          <div className="text-xl font-bold tracking-tight text-blue-600 border-b border-gray-100 pb-2 px-1">
            🛒 E-Shop Customer
          </div>

          {/* User Links */}
          <nav className="flex flex-col space-y-2 ">
            <NavLink to="/" className={activeUserLink} >
              <span className="mr-3">🏠</span>
              <span>Home</span>
            </NavLink>

            <NavLink to="/orders" className={activeUserLink}>
              <span className="mr-3">📦</span>
              <span>My Orders</span>
            </NavLink>

            <NavLink to="/cart" className={activeUserLink}>
              <span className="mr-3">🛒</span>
              <span>Shopping Cart</span>
            </NavLink>
            {/* User Footer Link */}
            {login ? (
              <NavLink onClick={
                () => {setLogin(false);
                 localStorage.removeItem("userToken");
                 window.location.href = "/login";
               }} className={activeUserLink}>
                <span className="mr-3">🚪</span>
                <span>Logout</span>
              </NavLink>
            ) : (
              <NavLink to="/login" className={activeUserLink}>
                <span className="mr-3">🔑</span >
                <span>Login</span>
              </NavLink>
            )}
          </nav>
        </div>
      </aside>

      {/* User Dynamic Page Content Area */}
      <main className="flex-1 ml-64 p-8">
        <Outlet />
      </main>
    </div>
  );
}
