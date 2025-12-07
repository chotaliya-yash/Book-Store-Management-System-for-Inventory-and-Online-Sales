import { useNavigate, useParams } from "react-router-dom";
import React, { useState, useEffect } from "react";
import axios from "axios";
import { Rating } from "@mui/material";
const BookPage = () => {
  const { id } = useParams();
  const [notFound, setNotFound] = useState(false);
  const [book, setBook] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  useEffect(() => {
    const fetchBook = async () => {
      setLoading(true);
      setError(null);
      setNotFound(false);
      axios
        .get(`http://localhost:3000/admin/books/${id}`, {
          withCredentials: true,
        })
        .then((res) => {
          if (res.status === 401) {
            navigate("/admin/login");
            return;
          }

          if (res.status === 404) {
            setNotFound(true);
            setBook(null);
            return;
          }

          const data = res.data;
          setBook(data);
        })
        .catch((err) => {
          setBook(null);
          setError("Failed to fetch book details.");
          console.error("API Error:", err);
        })
        .finally(() => {
          setLoading(false);
        });
    };
    fetchBook();
  }, [id, navigate]);

  if (loading) {
    return <div>Loading book details...</div>;
  }
  if (notFound) {
    return <div>Book information not Found</div>;
  }
  if (error) {
    return <div>Error: {error}</div>;
  }

  if (!book) {
    return <div>No book data available.</div>;
  }

  // Render your book details using bookData
  return (
    <div className="container mx-auto p-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        <div className="rounded-lg shadow-xl cover-fit">
          <img src={book.image_path} alt={book.book_name} style={{width : "200px" , height : "auto" }} />
        </div>
        <div>
          <h1 className="text-4xl font-bold text-gray-800 mb-4">
            {book.book_name}
          </h1>
          <h4 className="text-xl text-gray-600 mb-2">
            by <span className="font-semibold">{book.author_name}</span>
          </h4>
          <div className="flex items-center space-x-4 mb-6">
            <span className="text-yellow-500 flex items-center">
              <Rating name="rank" value={book.rank} precision={0.5} readOnly />
              {book.rank}
            </span>
            {book.bestselling && (
              <span className="px-3 py-1 rounded ms-2" style={{ backgroundColor: "#e4bc35ff", color: "#000" }}>
                Bestseller! 🚀
              </span>
            )}
          </div>
          <p className="text-lg text-gray-700 mb-4">
            <strong>Category:</strong> {book.category}
          </p>
          <p className="text-2xl font-bold text-indigo-700 mb-6">
            Price ₹{book.price}
          </p>
        </div>
      </div>

      {/* Section 2: Detailed Description (Full Width) */}
      <div className="mt-12">
        <h2 className="text-3xl font-bold text-gray-800 mb-2">Description</h2>
        <p className="text-gray-700 leading-relaxed">{book.description}</p>
      </div>

      {/* Section 3: Additional Details (e.g., type, if available) */}
      {book.type && (
        <div className="mt-8">
          <h3 className="text-2xl font-semibold text-gray-800 mb-3">
            Additional Information
          </h3>
          <p className="text-gray-700">
            <strong>Type:</strong> {book.type}
          </p>
        </div>
      )}
    </div>
  );
};

export default BookPage;
