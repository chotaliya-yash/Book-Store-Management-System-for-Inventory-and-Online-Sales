import React, { useState, useEffect } from "react";
import Input from "@mui/material/Input";
import SearchIcon from "@mui/icons-material/Search";
import Bar from "../components/Bar";
import axios from "axios";
import { useNavigate } from "react-router-dom"; // Use useNavigate for navigation

const ariaLabel = { "aria-label": "description" };

const SearchBar = () => {
  document.title = "Searching"
  const [allBooks, setAllBooks] = useState([]);
  const [displayBooks, setDisplayBooks] = useState([]);

  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(false);
  const navigate = useNavigate(); // Hook for navigation

  useEffect(() => {
    const fetchBooks = async () => {
      setLoading(true);
      try {
        const res = await axios.get("http://localhost:5000/category", {
          withCredentials: true,
        });
        setAllBooks(res.data);
        setDisplayBooks(res.data);
      } catch (err) {
        if (err.response) {
          if (err.response.status === 400) {
            navigate("/login");
          } else if (err.response.status === 404) {
            setAllBooks([]);
            setDisplayBooks([]);
          } else {
            alert(
              `Error: ${err.response.status} - ${
                err.response.data?.message || "Unknown error"
              }`
            );
          }
        } else {
          alert("Network or server error: " + err.message);
        }
      } finally {
        setLoading(false);
      }
    };
    fetchBooks();
  }, [navigate]);
  useEffect(() => {
    if (!search) {
      setDisplayBooks(allBooks);
      return;
    }

    const newData = allBooks.filter((book) =>
      book.book_name.toLowerCase().includes(search.toLowerCase())
    );
    setDisplayBooks(newData);
  }, [search, allBooks]);

  // Handle the change in the search input
  const handleSearchChange = (e) => {
    setSearch(e.target.value);
  };

  return (
    <div className="container">
      <div className="serachbtn">
        <Input
          placeholder="Search"
          value={search}
          onChange={handleSearchChange}
          inputProps={ariaLabel}
        />
        <button className="btn">
          <SearchIcon />
        </button>
      </div>
      <hr />

      {loading && (
        <div className="save-container">
          <div className="spinner-border m-5" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      )}

      {!loading && displayBooks.length > 0 && (
        <div className="row g-3">
          {displayBooks.map((dt) => (
            <Bar key={dt.id} dt={dt} />
          ))}
        </div>
      )}

      {!loading && displayBooks.length === 0 && search && (
        <div className="save-container text-center text-gray-500 p-4">
          No books found for this search. "{search}"
        </div>
      )}

      {!loading && displayBooks.length === 0 && !search && (
        <div className="save-container text-center text-gray-500 p-4">
          No books available.
        </div>
      )}
    </div>
  );
};

export default SearchBar;
