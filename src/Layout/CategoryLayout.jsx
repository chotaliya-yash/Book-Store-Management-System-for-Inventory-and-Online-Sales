import React from "react";
import { Outlet } from "react-router-dom";
import SearchBox from "../components/SearchBox";
const App = () => {
  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center p-4 font-inter">
      <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-2xl mt-8">
        <h2>Categories</h2>
        <br />
        <SearchBox />
        <br />
        <Outlet />
      </div>
    </div>
  );
};

export default App;

