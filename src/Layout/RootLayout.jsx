import React from "react";
import Sidebar from "../components/Sidebar";
import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar";

const RootLayout = () => {
  return (
    <div style={{width : "100vw" , height : "100vh"}}>
      <Navbar a/>
      <div className="d-flex flex-row">
        <Sidebar />
        <div className="rigthside thick-scrollbar" >
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default RootLayout;
