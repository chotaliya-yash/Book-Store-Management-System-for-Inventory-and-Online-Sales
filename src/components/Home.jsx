import React, { useEffect, useState } from "react";
import SearchIcon from "@mui/icons-material/Search";
import { Link } from "react-router-dom";
import axios from "axios";

const Home = () => {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState(null);
  const [notFount, setNotFount] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [mostSelling, setMostSelling] = useState([]);
  // const [loading, setLoading] = useState(false);
  useEffect(() => {
    document.title = "Home";
    setLoading(true);

    axios
      .get("http://localhost:5000/api/searchImage")
      .then((res) => {
        console.log(res.data);
        setMostSelling(res.data);
      })
      .catch((err) => setError(err))
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const searchQuery = async () => {
    if (!query.trim()) {
      setResult(null);
      setNotFount(null); // reset state
      return;
    }
    try {
      setLoading(true);
      const response = await axios.get(
        `http://localhost:5000/api/search?q=${query}`
      );

      // If successful response
      setNotFount(false);
      setResult(response.data);
    } catch (error) {
      if (error.response?.status === 404) {
        setNotFount(true);
        setResult(null);
      } else if (error.response?.status === 500) {
        alert(error.response.data.message || "Server error. Try again.");
      } else {
        console.error("Search error:", error);
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading)
    return (
      <div>
        <div className="spinner-border m-5" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  if (error)
    return (
      <div>
        <div>
          <h3>{error}</h3>
        </div>
      </div>
    );

  return (
    <div className="container d-flex flex-column justify-content-start align-items-center w-100">
      {/* Hero Section */}
      <div
        className="d-flex flex-column align-items-start justify-content-start w-100 pt-5"
        style={{ minHeight: "300px" }}
      >
        <h1 style={{ textTransform: "capitalize" }}>
          Find Your Next Favorite Book
        </h1>

        {/* Search Box */}
        <div className="search-box shadow d-flex flex-row py-1 px-3 border rounded-pill">
          <input
            type="text"
            placeholder="Type here... (Book name , auther)"
            className="search-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onClick={(e) => e.key === "Enter" && searchQuery()}
            onKeyDown={(e) => e.key === "Enter" && searchQuery()}
          />
          <button className="btn search-btn" onClick={searchQuery}>
            <SearchIcon />
          </button>
        </div>

        {loading && (
          <div>
            <div className="spinner-border m-5" role="status">
              <span className="visually-hidden">Searching.........</span>
            </div>
          </div>
        )}
        {notFount && <p className="ms-5 my-3">No books found</p>}
        {result && (
          <div className="mt-3">
            {result && (
              <ul style={{ listStyle: "none" }}>
                <p> serach Result </p>
                {result.map((book) => (
                  <li key={book.id}>
                    <Link
                      to={`/BookDescription/${book.id}`}
                      key={book.id}
                      style={{ textDecoration: "none" }}
                    >
                      <span style={{ color: "#2c3e50", fontWeight: "bold" }}>
                        {book.book_name}
                      </span>{" "}
                      <span style={{ color: "#7f8c8d" }}>
                        Written by {book.author_name}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      {/* Most Selling Books */}
      <div className="d-flex flex-column align-items-start justify-content-start w-100">
        <div>
          <h2>Most Selling Books</h2>
          <div className="w-100">
            <div className="d-flex flex-wrap">
              {mostSelling.map((b) => (
                <Link
                  to={`/BookDescription/${b.id}`}
                  key={b.id}
                  style={{ color: "black", textDecoration: "none" }}
                >
                  <div
                    className="mx-3 my-2"
                    style={{
                      width: "150px",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        width: "150px",
                        height: "auto",
                      }}
                      className="text-decoration-none text-dark"
                    >
                      <img
                        src={b.image_path}
                        alt={b.name} // Added for accessibility
                        style={{
                          width: "150px",
                          height: "auto",
                          objectFit: "cover",
                        }}
                      />
                    </div>
                    <div>
                      <small className="text-center mt-2">{b.book_name}</small>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
