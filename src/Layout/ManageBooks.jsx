import React, { useEffect, useState } from "react";
import SearchIcon from "@mui/icons-material/Search";
import axios from "axios";
import BooksTable from "../components/BooksTable";
import { redirect } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { Alert } from "@mui/material";
const ManageBooks = () => {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState([]);
  const [notFount, setNotFount] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [redAlret, setRedAlret] = useState("");
  const [greenAlret, setGreenAlret] = useState("");
  const navigate = useNavigate();
  const searchQuery = async () => {
    setLoading(true);
    axios
      .get(`http://localhost:3000/admin/books?q=${query}`, {
        withCredentials: true,
      })
      .then((res) => {
        if (res.status === 401) {
          redirect("/admin/login");
        }
        setNotFount(false);
        setResult(res.data);
      })
      .catch((error) => {
        if (error.response?.status === 404) {
          setNotFount(true);
          setResult([]);
        } else if (error.response?.status === 500) {
          alert(error.response.data.message || "Server error. Try again.");
        } else if (error.response?.status === 401) {
          redirect("/admin/login");
        } else {
          console.error("Search error:", error);
        }
      })
      .finally(() => {
        setLoading(false);
        setNotFount(false);
      });
  };

  useEffect(() => {
    document.title = "Manage Books - BookHub";
    searchQuery();
  }, []);

  const ondelete = (id) => {
    axios
      .delete(`http://localhost:3000/admin/books/${id}`, {
        withCredentials: true,
      })
      .then((res) => {
        if (res.status === 401) {
          navigate("/admin/login");
          return;
        }
        if (res.status === 403) {
          alert(res.data.message || "Forbidden");
          return;
        }
        if (res.status === 404) {
          alert(res.data.message || "Book not found");
        }
        setGreenAlret("Book deleted successfully.");
        setQuery("");
        searchQuery();
      })
      .catch((error) => {
        console.error("Delete error:", error);
        redAlret("Failed to delete the book. Please try again.");
      });
    setTimeout(() => {
      setGreenAlret("");
      setRedAlret(false);
    }, 3000);
  };
  const onedit = (id) => {
    navigate(`/admin/edit/${id}`);
  };

  const ondetails = (id) => {
    navigate(`/admin/details/${id}`);
  };

  return (
    <div className="container">
      <div className="d-flex justify-content-center align-items-center w-100 mb-2 mt-1">
        <h2>Manage Books</h2>
      </div>
      <div className="d-flex justify-content-center align-items-center w-100 manageBooks ">
        <div className="search-box py-1 px-3 border rounded-pill">
          <input
            type="text"
            placeholder="Search books by title or author"
            className="search-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onClick={(e) => e.key === "Enter" && searchQuery()}
            onKeyDown={(e) => e.key === "Enter" && searchQuery()}
          />
          {loading && <div className="loader"></div>}
          <button className="btn search-btn" onClick={searchQuery}>
            <SearchIcon />
          </button>
        </div>
      </div>
      <div className="d-flex justify-content-center align-items-center w-100 mb-2 mt-1">
        {redAlret && (
          <Alert
            className="w-100 mt-2"
            style={{ maxWidth: "600px" }}
          >
            {redAlret}
          </Alert>
        )}
        {greenAlret && (
          <Alert
            className="w-100 mt-2"
            style={{ maxWidth: "600px" }}
          >
            {greenAlret}
          </Alert>
        )}
      </div>
      <BooksTable
        books={result}
        NotFount={notFount}
        Error={error}
        seterror={setError}
        onEdit={onedit}
        onDelete={ondelete}
        onDetail={ondetails}
      />
    </div>
  );
};

export default ManageBooks;
