import React from "react";
import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import { Link, Outlet, redirect, useLoaderData } from "react-router-dom";
import Bar from "./Bar";
import KeyboardArrowRightIcon from "@mui/icons-material/KeyboardArrowRight";
import BookIcon from "@mui/icons-material/Book";
const Showbookcate = () => {
  const popularCategories = useLoaderData();
  return (
    <div>
      <h3 className="text-gray-800 mb-4 ">All Categories</h3>
      <hr />
      {popularCategories.length === 0 ? (
        <p className="text-gray-600 text-center">
          No popular categories available.
        </p>
      ) : (
        <Box sx={{ flexGrow: 1 }}>
          <Grid
            container
            spacing={{ xs: 2, md: 3 }}
            columns={{ xs: 4, sm: 8, md: 12 }}
            justifyContent="flex-start"
          >
            {popularCategories.map((data) => (
              <Grid item xs={4} sm={4} md={4}>
                <Link to={data.category} style={{color : "black" , listStyle : "none" , textDecoration : "none"}}>
                  <div
                    style={{ width: "250px" }}
                    className="redirectCatelogCard"
                  >
                    <div>
                      <h3>{data.category}</h3>
                    </div>
                    <div>
                      <button className="btn">
                        <KeyboardArrowRightIcon />
                      </button>
                    </div>
                  </div>
                </Link>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}
    </div>
  );
};

export default Showbookcate;
// eslint-disable-next-line react-refresh/only-export-components
export const popularCategoryLoader = async () => {
  try {
    const res = await fetch("http://localhost:5000/typeCategory", {
      credentials: "include",
      method: "GET",
    });
    if (res.status === 401) {
      alert("first login");
      return redirect("/login");
    }
    if (!res.ok) {
      throw new Error(
        `Failed to fetch categories: ${res.status} ${res.statusText}`
      );
    }
    const data = await res.json();
    return data;
  } catch (error) {
    console.error("Error in popularCategoryLoader:", error);
    throw error;
  }
};
