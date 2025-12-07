/* eslint-disable react-refresh/only-export-components */
import React from "react";
import { redirect, useLoaderData } from "react-router-dom";
import Bar from "./Bar";
const Aiibook = () => {
  const DataLoader = useLoaderData();
  return (
    <div className="container">
      {/* g-3 gives consistent gap between cols/rows */}
      <div className="row g-3">
        {DataLoader.map((dt) => (
          <Bar key={dt.id} dt={dt} />
        ))}
      </div>
    </div>
  );
};

export default Aiibook;

export const catelogDataLoader = async () => {
  try {
    const res = await fetch("http://localhost:5000/category", {
      method: "GET",
      credentials: "include", // Ensures the browser sends the session cookie
    });

    if (res.status === 401) {
      console.log("Session invalid, redirecting to login.");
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
    console.error("Error in popularCategoryLoader :", error);
    throw error;
  }
};

export const newReleaseDataLoader = async () => {
  try {
    const res = await fetch("http://localhost:5000/category", {
      method: "GET",
      credentials: "include", // Ensures the browser sends the session cookie
    });

    if (res.status === 401) {
      console.log("Session invalid, redirecting to login.");
      return redirect("/login");
    }
    if (!res.ok) {
      throw new Error(
        `Failed to fetch categories: ${res.status} ${res.statusText}`
      );
    }
    const data = await res.json();
    const datafilter = data.filter((book) => book.type === "new release");
    return datafilter;
  } catch (error) {
    console.error("Error in popularCategoryLoader :", error);
    throw error;
  }
};

export const popularDataLoader = async () => {
  try {
    const res = await fetch("http://localhost:5000/category", {
      method: "GET",
      credentials: "include", // Ensures the browser sends the session cookie
    });

    if (res.status === 401) {
      console.log("Session invalid, redirecting to login.");
      return redirect("/login");
    }

    if (!res.ok) {
      throw new Error(
        `Failed to fetch categories: ${res.status} ${res.statusText}`
      );
    }
    const data = await res.json();
    const datafilter = data.filter((book) => book.type === "popular");
    return datafilter;
  } catch (error) {
    console.error("Error in popularCategoryLoader:", error);
    throw error;
  }
};
