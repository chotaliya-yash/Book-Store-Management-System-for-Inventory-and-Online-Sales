import React from "react";
import Input from "@mui/material/Input";
import SearchIcon from "@mui/icons-material/Search";
import { NavLink } from "react-router-dom";
const ariaLabel = { "aria-label": "description" };
const SearchBox = () => {
  return (
    <NavLink to="/search" style={{ textDecoration: "none" }}>
      <div className="serachbtn">
        <Input placeholder="Search " inputProps={ariaLabel} />
        <button className="btn">
          <SearchIcon />
        </button>
      </div>
    </NavLink>
  );
};

export default SearchBox;