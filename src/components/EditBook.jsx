import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  TextField,
  Typography,
  CircularProgress,
  Container,
  FormControlLabel,
  Switch,
  Select,
  MenuItem,
  InputLabel,
  FormControl,
} from "@mui/material";
import { Rating } from "@mui/material";
import axios from "axios";

const bookCategories = [
  "Select Type",
  "Literary Fiction",
  "Non-fiction",
  "Science Fiction",
  "Historical Fiction",
  "Horror",
  "Possibly Sci-Fi",
  "True Story",
  "Classic",
  "Adventure fiction",
  "Mystery",
  "false",
  "Fantasy",
  "Thriller",
  "Fantasy Fiction",
  "Memoir",
];

const bookTypes = ["popular", "new release", "both", ""];

const EditBook = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [formData, setFormData] = useState({
    book_name: "",
    author_name: "",
    status: "",
    rank: 0,
    type: "",
    category: "",
    price: 0,
    discount: 0, // discount column (API)
    description: "",
    bestselling: false,
  });

  useEffect(() => {
    const fetchBook = async () => {
      setLoading(true);
      setError(null);
      setNotFound(false);
      try {
        const res = await axios.get(`http://localhost:3000/admin/books/${id}`, {
          withCredentials: true,
        });

        const data = res.data;
        setBook(data);
        setFormData({
          book_name: data.book_name,
          author_name: data.author_name,
          rank: parseFloat(data.rank) || 0,
          type: data.type,
          category: data.category,
          price: data.price,
          discount: data.discount || 0,
          description: data.description,
          bestselling: data.bestselling,
        });
      } catch (err) {
        if (err.response?.status === 401) {
          navigate("/admin/login");
          return;
        }
        if (err.response?.status === 404) {
          setNotFound(true);
          setBook(null);
          return;
        }
        setBook(null);
        setError("Failed to fetch book details.");
        console.error("API Error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchBook();
  }, [id, navigate]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleRatingChange = (event, newValue) => {
    setFormData((prevData) => ({
      ...prevData,
      rank: newValue,
    }));
  };

  const applyDiscount = (percentage) => {
    const discountPrice = formData.price - (formData.price * percentage) / 100;
    setFormData((prevData) => ({
      ...prevData,
      discount: discountPrice.toFixed(2), // save to API column
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await axios.put(
        `http://localhost:3000/admin/books/${id}`,
        formData,
        {
          withCredentials: true,
        }
      );

      setBook(res.data);
      alert("Book updated successfully!");
      navigate(`/admin/managerbook`);
    } catch (err) {
      if (err.response) {
        if (err.response.status === 401) {
          navigate("/admin/login");
        } else if (err.response.status === 403) {
          alert("You do not have permission to edit this book.");
        } else if (err.response.status === 404) {
          alert("Book not found.");
        } else {
          setError(
            err.response.data?.message || "Failed to update book details."
          );
        }
      } else if (err.request) {
        setError("No response from server. Check your network connection.");
      } else {
        setError("Error setting up the request.");
      }
      console.error("Update API Error:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Container
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
        }}
      >
        <CircularProgress />
      </Container>
    );
  }

  if (notFound) {
    return (
      <Container>
        <Typography variant="h4" color="error" sx={{ mt: 4 }}>
          Book Not Found
        </Typography>
        <Typography variant="body1">
          The book you are looking for does not exist.
        </Typography>
      </Container>
    );
  }

  if (error) {
    return (
      <Container>
        <Typography variant="body1">{error}</Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="sm">
      <Box sx={{ mt: 4, mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Edit Book
        </Typography>
        {book && (
          <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
            <TextField
              fullWidth
              label="Book Name"
              name="book_name"
              value={formData.book_name}
              onChange={handleChange}
              margin="normal"
              required
            />
            <TextField
              fullWidth
              label="Author Name"
              name="author_name"
              value={formData.author_name}
              onChange={handleChange}
              margin="normal"
              required
            />

            <Box sx={{ display: "flex", alignItems: "center", mt: 2, mb: 1 }}>
              <Typography component="legend">Rank</Typography>
              <Rating
                name="rank"
                value={formData.rank}
                precision={0.5}
                onChange={handleRatingChange}
              />
            </Box>

            <FormControl fullWidth margin="normal">
              <InputLabel id="type-label">Type</InputLabel>
              <Select
                labelId="type-label"
                name="type"
                value={formData.type}
                label="Type"
                onChange={handleChange}
              >
                {bookTypes.map((type) => (
                  <MenuItem key={type} value={type}>
                    {type === "" ? "-- None --" : type}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth margin="normal">
              <InputLabel id="category-label">Category</InputLabel>
              <Select
                labelId="category-label"
                name="category"
                value={formData.category}
                label="Category"
                onChange={handleChange}
              >
                {bookCategories.map((category) => (
                  <MenuItem key={category} value={category}>
                    {category}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <TextField
              fullWidth
              label="Price"
              name="price"
              type="number"
              value={formData.price}
              onChange={handleChange}
              margin="normal"
              required
            />

            {/* Discount Price Field */}
            <TextField
              fullWidth
              label="Discount Price"
              name="discount"
              type="number"
              value={formData.discount}
              onChange={handleChange}
              margin="normal"
            />

            {/* Discount Buttons */}
            <Box sx={{ display: "flex", gap: 2, mt: 2 }}>
              <Button
                variant="contained"
                color="primary"
                onClick={() => applyDiscount(5)}
              >
                5%
              </Button>
              <Button
                variant="contained"
                color="success"
                onClick={() => applyDiscount(10)}
              >
                10%
              </Button>
              <Button
                variant="contained"
                color="warning"
                onClick={() => applyDiscount(20)}
              >
                20%
              </Button>
            </Box>

            <TextField
              fullWidth
              label="Description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              margin="normal"
              multiline
              rows={4}
              required
            />

            <FormControlLabel
              control={
                <Switch
                  checked={formData.bestselling}
                  onChange={handleChange}
                  name="bestselling"
                />
              }
              label="Bestselling"
            />
            <div>
              <Button
                type="submit"
                variant="contained"
                color="primary"
                sx={{ mt: 3, mb: 2 }}
                disabled={loading}
              >
                {loading ? <CircularProgress size={24} /> : "Update Book"}
              </Button>
            </div>
          </Box>
        )}
      </Box>
    </Container>
  );
};

export default EditBook;
