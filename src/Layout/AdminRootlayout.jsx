import React from "react";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import { Outlet } from "react-router-dom";
import AdminSidebar from "../components/AdminSidebar";
const AdminRootlayout = () => {
  return (
    <div style={{ width: "100vw", height: "100vh" }}>
      <Navbar admin={true} />
      <div className="d-flex flex-row">
        <AdminSidebar />
        <div className="rigthside thick-scrollbar">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default AdminRootlayout;
