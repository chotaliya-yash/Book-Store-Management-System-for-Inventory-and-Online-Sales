import React, { useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Select,
  MenuItem,
} from "@mui/material";
import axios from "axios";
import { redirect } from "react-router-dom";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import SearchIcon from "@mui/icons-material/Search";
import BookStockUpdateCell from "../components/BookStockUpdateCell";

const ManageStock = () => {
  const [stockData, setStockData] = useState([]);
  const [searchTerm, setSearchTerm] = useState([]); // filtered books
  const [query, setQuery] = useState(""); // 🔍 search query
  const [error, setError] = useState(null);
  const [notFount, setNotFount] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    document.title = "Manage Stock - Admin";
    setLoading(true);
    axios
      .get(`http://localhost:3000/admin/books?q=`, {
        withCredentials: true,
      })
      .then((res) => {
        if (res.status === 401) {
          redirect("/admin/login");
        }
        setNotFount(false);
        setStockData(res.data);
        setSearchTerm(res.data);
      })
      .catch((error) => {
        if (error.response?.status === 404) {
          setNotFount(true);
          setStockData([]);
        } else if (error.response?.status === 500) {
          alert(error.response.data.message || "Server error. Try again.");
        } else if (error.response?.status === 401) {
          redirect("/admin/login");
        } else {
          setError(error.message);
          console.error("Search error:", error);
        }
      })
      .finally(() => {
        setLoading(false);
        setNotFount(false);
      });
  }, []);

  // 🔍 Search function
  const searchQuery = () => {
    const trimmed = query.trim().toLowerCase();

    if (!trimmed) {
      setSearchTerm(stockData);
      return;
    }
    if (!isNaN(trimmed) && Number.isInteger(Number(trimmed))) {
      const filtered = stockData.filter((book) => book.id === Number(trimmed));
      setSearchTerm(filtered);
      return;
    }
    const filtered = stockData.filter(
      (book) =>
        book.book_name?.toLowerCase().includes(trimmed) ||
        book.author_name?.toLowerCase().includes(trimmed)
    );
    setSearchTerm(filtered);
  };

  const FilterData = (value) => {
    if (value === "") {
      setSearchTerm(stockData);
      return;
    }
    setSearchTerm(
      stockData.filter(
        (item) => item.status.toLowerCase() === value.toLowerCase()
      )
    );
  };

  const updateStock = (id, newStock) => {
    axios
      .put(
        `http://localhost:3000/admin/stock/${id}`,
        { stock: newStock },
        { withCredentials: true }
      )
      .then((res) => {
        if (res.status === 200) {
          const updatedBook = res.data.book;
          setStockData((prevData) =>
            prevData.map((book) =>
              book.id === id
                ? {
                    ...book,
                    stock: updatedBook.stock,
                    status: updatedBook.status,
                  }
                : book
            )
          );
          setSearchTerm((prevData) =>
            prevData.map((book) =>
              book.id === id
                ? {
                    ...book,
                    stock: updatedBook.stock,
                    status: updatedBook.status,
                  }
                : book
            )
          );
        }
      })
      .catch((error) => {
        if (error.response?.status === 401) {
          redirect("/admin/login");
        } else {
          console.error(
            error.response?.data?.message || "Error updating stock. Try again."
          );
        }
      });
  };

  if (loading) {
    return (
      <div className="p-3 text-center">
        <h2 className="font-bold">Loading stock data...</h2>
      </div>
    );
  }

  if (notFount) {
    return (
      <div className="p-3 text-center">
        <h2 className="font-bold text-red-500">No stock page found</h2>
      </div>
    );
  }

  if (stockData.length === 0) {
    return (
      <div className="p-3 text-center">
        <h2 className="font-bold text-gray-500">No stock items available</h2>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-3 text-center">
        <h2 className="font-bold text-red-600">⚠️ Error loading stock data</h2>
      </div>
    );
  }

  return (
    <TableContainer component={Paper} Component="div">
      <div className="d-flex justify-content-between align-items-center">
        <h2 className="p-3 font-bold">📦 Manage Stock</h2>
        <div>
          <button
            className="m-3 btn rounded-circle"
            onClick={() => window.location.reload()}
          >
            <RestartAltIcon />
          </button>
        </div>
      </div>

      {/* 🔍 Search Bar */}
      <div className="d-flex justify-content-center align-items-center w-100 manageBooks p-3">
        <div className="search-box py-1 px-3 border rounded-pill">
          <input
            type="text"
            placeholder="Search books by Id , title or author"
            className="search-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && searchQuery()}
          />
          {loading && <div className="loader"></div>}
          <button className="btn search-btn" onClick={searchQuery}>
            <SearchIcon />
          </button>
        </div>
      </div>

      <Table>
        <TableHead>
          <TableRow>
            <TableCell>ID</TableCell>
            <TableCell>Book Name</TableCell>
            <TableCell>Author</TableCell>
            <TableCell>Category</TableCell>
            <TableCell>Price</TableCell>
            <TableCell>Stock Quantity</TableCell>
            <TableCell>
              <Select
                size="small"
                label="Status"
                defaultValue=""
                style={{ minWidth: "120px" }}
              >
                <MenuItem
                  value="available"
                  onClick={() => FilterData("available")}
                >
                  available
                </MenuItem>
                <MenuItem
                  value="not available"
                  onClick={() => FilterData("not available")}
                >
                  not available
                </MenuItem>
                <MenuItem value="All" onClick={() => FilterData("")}>
                  All
                </MenuItem>
              </Select>
            </TableCell>
            <TableCell>Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {searchTerm.map((book) => (
            <TableRow key={book.id}>
              <TableCell>{book.id}</TableCell>
              <TableCell style={{ minWidth: "200px" }}>
                {book.book_name}
              </TableCell>
              <TableCell style={{ minWidth: "150px" }}>
                {book.author_name}
              </TableCell>
              <TableCell style={{ minWidth: "90px" }}>
                {book.category}
              </TableCell>
              <TableCell style={{ minWidth: "50px" }}>₹{book.price}</TableCell>
              <TableCell style={{ minWidth: "150px" }}>{book.stock}</TableCell>
              <TableCell>
                <Chip
                  label={
                    book.status === "available" ? "Available" : "Not Available"
                  }
                  color={book.status === "available" ? "success" : "error"}
                />
              </TableCell>
              <BookStockUpdateCell
                book={book}
                updateStockBook={updateStock}
                CurrentStock={book.stock}
              />
            </TableRow>
          ))}
          {searchTerm.length === 0 && (<TableRow><TableCell>No search Found</TableCell></TableRow>)}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default ManageStock;
