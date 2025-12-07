import React from "react";
import { NavLink , Outlet } from "react-router-dom";
import SearchBox from "./SearchBox";

const Catelog = () => {
  return (
    <div className="container Catelog">
      <h2>Fiction</h2>
      <p>Explore our collaction of imaginative stories and novals</p>
      <br />
      <SearchBox />
      <div className="select-items mb-3">
        <NavLink
          to="aii"
          className={({ isActive }) => "items" + (isActive ? " active" : "")}
        >
          <div>all book</div>
        </NavLink>
        <NavLink
          to="/catelog/newrelease"
          className={({ isActive }) => "items" + (isActive ? " active" : "")}
        >
          <div>New release</div>
        </NavLink>
        <NavLink
          to="/catelog/popular"
          className={({ isActive }) => "items" + (isActive ? " active" : "")}
        >
          <div>Popular</div>
        </NavLink>
      </div>
      <Outlet />
    </div>
  );
};

export default Catelog;
