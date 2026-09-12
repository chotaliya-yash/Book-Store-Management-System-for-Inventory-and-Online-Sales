import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Container,
  Grid,
  Box,
  Typography,
  Button,
  Paper,
  Divider,
  CircularProgress,
  Breadcrumbs,
  Link,
  IconButton,
  TextField,
  Rating,
  Pagination,
  Card,
  CardContent,
  Alert,
} from "@mui/material";
import {
  Add,
  Remove,
  ShoppingCart,
  Delete,
  ArrowBack,
  Star,
} from "@mui/icons-material";
import AuthenticatedImage from "../components/AuthenticatedImage";

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  // Product & Cart State
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isAddedToCart, setIsAddedToCart] = useState(false);
  const [itemId, setItemId] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [isActionLoading, setIsActionLoading] = useState(false);

  // Reviews State
  const [reviews, setReviews] = useState([]);
  const [reviewPage, setReviewPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loadingReviews, setLoadingReviews] = useState(false);

  // New Review Form State
  const [newRating, setNewRating] = useState(5);
  const [newReviewText, setNewReviewText] = useState("");
  const [submitLoading, setSubmitLoading] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState(null);
  const [reviewError, setReviewError] = useState(null);

  // Fetch product
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const res = await fetch(
          `http://localhost:8080/api/user/product/${id}`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${localStorage.getItem("userToken")}`,
            },
          }
        );
        if (!res.ok) throw new Error("Product not found.");

        const data = await res.json();
        setProduct(data);

        if (data.cartItem) {
          setIsAddedToCart(true);
          setItemId(data.cartItem);
          setQuantity(data.quantity || 1);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchProduct();
  }, [id]);

  // Fetch Reviews
  const fetchReviews = async (page = 0) => {
    try {
      setLoadingReviews(true);
      const res = await fetch(
        `http://localhost:8080/api/reviews/product/${id}?page=${page}&size=5&sortBy=createdAt&sortDir=desc`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("userToken")}`,
          },
        }
      );
      if (res.ok) {
        const data = await res.json();
        setReviews(data.content || []);
        setTotalPages(data.totalPages || 1);
      }
    } catch (err) {
      console.error("Error fetching reviews:", err);
    } finally {
      setLoadingReviews(false);
    }
  };

  useEffect(() => {
    if (id) fetchReviews(reviewPage - 1);
  }, [id, reviewPage]);

  // Handle Submit New Review
  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setSubmitLoading(true);
    setReviewError(null);
    setReviewSuccess(null);

    // Decoding user ID from token or pulling stored user ID
    const userId = localStorage.getItem("userId"); 

    const reviewPayload = {
      productId: Number(id),
      userId: userId ? Number(userId) : null,
      starRating: newRating,
      review: newReviewText,
    };

    try {
      const res = await fetch("http://localhost:8080/api/reviews", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("userToken")}`,
        },
        body: JSON.stringify(reviewPayload),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.message || "Failed to submit review");
      }

      setReviewSuccess("Thank you! Your review was submitted successfully.");
      setNewReviewText("");
      setNewRating(5);

      // Refresh reviews to show new post
      fetchReviews(0);
      setReviewPage(1);
    } catch (err) {
      setReviewError(err.message);
    } finally {
      setSubmitLoading(false);
    }
  };

  // Cart Handlers
  const handleAddToCart = () => {
    setIsActionLoading(true);
    fetch("http://localhost:8080/api/user/cart/add", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("userToken")}`,
      },
      body: JSON.stringify({ productId: product.id, quantity: 1 }),
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to add to cart");
        return res.json();
      })
      .then((returnedItemId) => {
        setIsAddedToCart(true);
        setItemId(returnedItemId);
        setQuantity(1);
      })
      .catch(() => alert("Failed to add to cart. Please try again."))
      .finally(() => setIsActionLoading(false));
  };

  const handleUpdateQuantity = (newQuantity) => {
    if (!itemId) return;
    if (newQuantity > product.stock) {
      alert(`Only ${product.stock} items left in stock.`);
      return;
    }
    if (newQuantity <= 0) {
      handleRemoveFromCart();
      return;
    }

    setIsActionLoading(true);
    fetch(`http://localhost:8080/api/user/cart/item/${itemId}/${newQuantity}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("userToken")}`,
      },
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to update cart");
        return res.json();
      })
      .then(() => setQuantity(newQuantity))
      .catch(() => alert("Failed to update quantity."))
      .finally(() => setIsActionLoading(false));
  };

  const handleRemoveFromCart = () => {
    if (!itemId) return;

    setIsActionLoading(true);
    fetch(`http://localhost:8080/api/user/cart/items/${itemId}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${localStorage.getItem("userToken")}`,
      },
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to remove item");
        setIsAddedToCart(false);
        setItemId(null);
        setQuantity(1);
      })
      .catch(() => alert("Failed to remove item."))
      .finally(() => setIsActionLoading(false));
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 10, bgcolor: "#f8f9fa", minHeight: "100vh" }}>
        <CircularProgress color="primary" />
      </Box>
    );
  }

  if (error || !product) {
    return (
      <Box sx={{ bgcolor: "#f8f9fa", minHeight: "100vh", py: 8 }}>
        <Container maxWidth="sm">
          <Paper sx={{ p: 4, textAlign: "center", borderRadius: 2 }}>
            <Typography variant="h6" color="error" gutterBottom>
              {error || "Product not found"}
            </Typography>
            <Button variant="outlined" startIcon={<ArrowBack />} onClick={() => navigate("/")} sx={{ mt: 2 }}>
              Back to Store
            </Button>
          </Paper>
        </Container>
      </Box>
    );
  }

  return (
    <Box sx={{ bgcolor: "#f8f9fa", minHeight: "100vh", py: 4 }}>
      <Container maxWidth="lg">
        {/* Breadcrumbs */}
        <Box sx={{ mb: 3 }}>
          <Breadcrumbs aria-label="breadcrumb">
            <Link color="inherit" underline="hover" onClick={() => navigate("/")} sx={{ cursor: "pointer" }}>
              Store
            </Link>
            <Typography color="text.secondary">{product.category}</Typography>
            <Typography color="text.primary" fontWeight="medium">{product.name}</Typography>
          </Breadcrumbs>
        </Box>

        {/* Product Details Section */}
        <Paper elevation={1} sx={{ p: { xs: 2, md: 4 }, borderRadius: 2, bgcolor: "#ffffff", mb: 4 }}>
          <Grid container spacing={4}>
            <Grid item xs={12} md={5}>
              <div style={{ width: "300px", height: "300px" }}>
                <AuthenticatedImage
                  productId={product.id}
                  alt={product.name || "Product Image"}
                  style={{
                    width: "100%",
                    aspectRatio: "1 / 1",
                    objectFit: "cover",
                    borderRadius: "8px",
                    border: "1px solid #eee",
                    display: "block",
                    marginBottom: "10px",
                  }}
                />
              </div>
            </Grid>

            <Grid item xs={12} md={7}>
              <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
                <Typography variant="subtitle2" color="text.secondary" sx={{ textTransform: "uppercase", mb: 0.5 }}>
                  {product.brand}
                </Typography>
                <Typography variant="h5" component="h1" fontWeight="bold" sx={{ color: "#212529", mb: 1 }}>
                  {product.name}
                </Typography>
                <Typography variant="h4" fontWeight="bold" sx={{ color: "#000000", mb: 2 }}>
                  ₹{product.price}
                </Typography>

                <Divider sx={{ my: 2 }} />

                <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
                  Description
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3, lineHeight: 1.6 }}>
                  {product.description}
                </Typography>

                {/* Cart Action Buttons */}
                <Box sx={{ mt: "auto" }}>
                  {isAddedToCart ? (
                    <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                      <Box sx={{ display: "flex", alignItems: "center", border: "1px solid #ced4da", borderRadius: 1, width: "fit-content" }}>
                        <IconButton size="small" disabled={isActionLoading || quantity <= 1} onClick={() => handleUpdateQuantity(quantity - 1)} sx={{ px: 2 }}>
                          <Remove fontSize="small" />
                        </IconButton>
                        <Typography variant="body1" fontWeight="bold" sx={{ px: 3 }}>
                          {quantity}
                        </Typography>
                        <IconButton size="small" disabled={isActionLoading || quantity >= product.stock} onClick={() => handleUpdateQuantity(quantity + 1)} sx={{ px: 2 }}>
                          <Add fontSize="small" />
                        </IconButton>
                      </Box>
                      <Button variant="contained" color="error" startIcon={<Delete />} disabled={isActionLoading} onClick={handleRemoveFromCart} sx={{ textTransform: "none", py: 1, maxWidth: 220 }}>
                        Remove from Cart
                      </Button>
                    </Box>
                  ) : (
                    <Button variant="contained" startIcon={<ShoppingCart />} disabled={!product.available || product.stock === 0 || isActionLoading} onClick={handleAddToCart} sx={{ textTransform: "none", py: 1.2, px: 4 }}>
                      Add to Cart
                    </Button>
                  )}
                </Box>
              </Box>
            </Grid>
          </Grid>
        </Paper>

        {/* REVIEWS & RATING SECTION */}
        <Paper elevation={1} sx={{ p: { xs: 2, md: 4 }, borderRadius: 2, bgcolor: "#ffffff" }}>
          <Typography variant="h5" fontWeight="bold" gutterBottom>
            Customer Reviews
          </Typography>

          <Divider sx={{ mb: 4 }} />

          <Grid container spacing={4}>
            {/* Submit Review Box */}
            <Grid item xs={12} md={5}>
              <Paper variant="outlined" sx={{ p: 3, borderRadius: 2 }}>
                <Typography variant="h6" fontWeight="bold" gutterBottom>
                  Write a Review
                </Typography>

                {reviewSuccess && <Alert severity="success" sx={{ mb: 2 }}>{reviewSuccess}</Alert>}
                {reviewError && <Alert severity="error" sx={{ mb: 2 }}>{reviewError}</Alert>}

                <Box component="form" onSubmit={handleReviewSubmit}>
                  <Typography component="legend" variant="body2" sx={{ mb: 0.5 }}>
                    Your Rating:
                  </Typography>
                  <Rating
                    name="star-rating"
                    value={newRating}
                    onChange={(event, newValue) => setNewRating(newValue || 1)}
                    emptyIcon={<Star style={{ opacity: 0.55 }} fontSize="inherit" />}
                    sx={{ mb: 2 }}
                  />

                  <TextField
                    fullWidth
                    multiline
                    rows={4}
                    label="Write your feedback..."
                    value={newReviewText}
                    onChange={(e) => setNewReviewText(e.target.value)}
                    required
                    sx={{ mb: 2 }}
                  />

                  <Button
                    type="submit"
                    variant="contained"
                    disabled={submitLoading || !newReviewText.trim()}
                    sx={{ textTransform: "none", width: "100%", py: 1 }}
                  >
                    {submitLoading ? <CircularProgress size={24} color="inherit" /> : "Submit Review"}
                  </Button>
                </Box>
              </Paper>
            </Grid>

            {/* Display Reviews List */}
            <Grid item xs={12} md={7}>
              {loadingReviews ? (
                <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
                  <CircularProgress size={30} />
                </Box>
              ) : reviews.length === 0 ? (
                <Typography color="text.secondary">
                  No reviews yet. Be the first to review this product!
                </Typography>
              ) : (
                <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                  {reviews.map((rev) => (
                    <Card key={rev.id || rev.reviewId} variant="outlined" sx={{ borderRadius: 2 }}>
                      <CardContent>
                        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1 }}>
                          <Typography variant="subtitle2" fontWeight="bold">
                            {rev.username || rev.userName || "Verified User"}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {rev.createdAt ? new Date(rev.createdAt).toLocaleDateString() : ""}
                          </Typography>
                        </Box>

                        <Rating value={rev.starRating || 5} readOnly size="small" sx={{ mb: 1 }} />

                        <Typography variant="body2" color="text.secondary">
                          {rev.review || rev.reviewText}
                        </Typography>
                      </CardContent>
                    </Card>
                  ))}

                  {/* Pagination Control */}
                  {totalPages > 1 && (
                    <Box sx={{ display: "flex", justifyContent: "center", mt: 2 }}>
                      <Pagination
                        count={totalPages}
                        page={reviewPage}
                        onChange={(e, value) => setReviewPage(value)}
                        color="primary"
                      />
                    </Box>
                  )}
                </Box>
              )}
            </Grid>
          </Grid>
        </Paper>
      </Container>
    </Box>
  );
};

export default ProductDetails;