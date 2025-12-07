import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Bar from "./Bar";
import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";

const Showbook = () => {
  const { name } = useParams(); // from route ":name"
  const [books, setBooks] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBooks = async () => {
      try {
        setLoading(true);
        setError(null);

        const res = await fetch("http://localhost:5000/category", {
          credentials: "include",
          method: "GET",
        });

        if (!res.ok) {
          throw new Error(`Failed to fetch categories: ${res.status}`);
        }

        const data = await res.json();

        if (!Array.isArray(data)) {
          throw new Error("Invalid data format received from API.");
        }

        const filtered = data.filter((book) => book.category === name);
        setBooks(filtered);
      } catch (err) {
        console.error("Error fetching category books:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchBooks();
  }, [name]);

  if (loading) {
    return <p className="text-center text-gray-600">Loading books...</p>;
  }

  if (error) {
    return <p className="text-center text-red-600">❌ {error}</p>;
  }

  return (
    <div>
      <h3 className="text-gray-800 mb-4">{name} Books</h3>
      <hr />
      {books.length === 0 ? (
        <p className="text-gray-600 text-center">
          No popular categories available.
        </p>
      ) : (
        <div className="row g-3">
          {books.map((dt) => (
            <Bar key={dt.id} dt={dt} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Showbook;
