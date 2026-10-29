import React, { useState } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  IconButton,
  InputAdornment,
  Alert,
  CircularProgress,
  Container,
  CssBaseline,
  Link,
  Divider,
} from "@mui/material";
import {
  Visibility,
  VisibilityOff,
  Storefront as StorefrontIcon,
  Home as HomeIcon,
} from "@mui/icons-material";

export default function AuthSignup() {
  document.title = "Register - shopping world";

  const [form, setForm] = useState({
    username: "",
    password: "",
    name: "",
    email: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleClickShowPassword = () => setShowPassword((show) => !show);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      const res = await fetch("http://localhost:8080/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const text = await res.text();
        if (res.status === 409) {
          setMessage({
            type: "error",
            text: "Signup failed — user already exists!",
          });
          return;
        }
        if (res.status === 500) {
          setMessage({
            type: "error",
            text: "Internal Server Error!",
          });
          return;
        }
        throw new Error(text || "Signup failed");
      }

      const data = await res.json();
      setMessage({
        type: "success",
        text: `Signup successful — user ${data.username || form.username} registered!`,
      });
      setForm({ username: "", password: "", name: "", email: "" });
    } catch (err) {
      setMessage({
        type: "error",
        text: err.message || "Network error. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #dadada 0%, #fff3f3 100%)",
        padding: 2,
      }}
    >
      <CssBaseline />
      <Container maxWidth="xs">
        <Card
          elevation={12}
          sx={{
            borderRadius: 4,
            overflow: "hidden",
            backdropFilter: "blur(10px)",
            backgroundColor: "rgba(255, 255, 255, 0.95)",
          }}
        >
          {/* Header Banner */}
          <Box
            sx={{
              background: "linear-gradient(90deg, #ff416c 0%, #ff4b2b 100%)",
              color: "white",
              padding: 3,
              textAlign: "center",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 1,
            }}
          >
            <Box
              sx={{
                width: 50,
                height: 50,
                borderRadius: "50%",
                backgroundColor: "rgba(255, 255, 255, 0.2)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <StorefrontIcon sx={{ fontSize: 30 }} />
            </Box>
            <Typography variant="h5" component="h1" fontWeight="700">
              Create Account
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.9 }}>
              Welcome to Shopping World and start your shopping journey!
            </Typography>
          </Box>

          <CardContent sx={{ padding: 4 }}>
            {/* Status Alert */}
            {message && (
              <Alert
                severity={message.type}
                sx={{ mb: 3, borderRadius: 2 }}
                onClose={() => setMessage(null)}
              >
                {message.text}
              </Alert>
            )}

            <Box component="form" onSubmit={handleSubmit} noValidate>
              <TextField
                fullWidth
                margin="normal"
                label="Full Name"
                name="name"
                value={form.name}
                onChange={handleChange}
                variant="outlined"
                sx={{
                  mb: 1.5,
                  "& .MuiOutlinedInput-root": { borderRadius: 2 },
                }}
              />

              <TextField
                fullWidth
                margin="normal"
                label="Email Address"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                variant="outlined"
                sx={{
                  mb: 1.5,
                  "& .MuiOutlinedInput-root": { borderRadius: 2 },
                }}
              />

              <TextField
                fullWidth
                margin="normal"
                label="Username"
                name="username"
                value={form.username}
                onChange={handleChange}
                required
                variant="outlined"
                sx={{
                  mb: 1.5,
                  "& .MuiOutlinedInput-root": { borderRadius: 2 },
                }}
              />

              <TextField
                fullWidth
                margin="normal"
                label="Password"
                name="password"
                type={showPassword ? "text" : "password"}
                value={form.password}
                onChange={handleChange}
                required
                variant="outlined"
                sx={{
                  mb: 3,
                  "& .MuiOutlinedInput-root": { borderRadius: 2 },
                }}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label="toggle password visibility"
                        onClick={handleClickShowPassword}
                        edge="end"
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />

              <Button
                type="submit"
                fullWidth
                variant="contained"
                disabled={loading}
                sx={{
                  py: 1.5,
                  borderRadius: 2,
                  fontSize: "1rem",
                  fontWeight: "bold",
                  textTransform: "none",
                  background:
                    "linear-gradient(90deg, #11998e 0%, #38ef7d 100%)",
                  boxShadow: "0px 4px 15px rgba(56, 239, 125, 0.4)",
                  "&:hover": {
                    background:
                      "linear-gradient(90deg, #0e8077 0%, #2ed86e 100%)",
                    boxShadow: "0px 6px 20px rgba(56, 239, 125, 0.6)",
                  },
                }}
              >
                {loading ? (
                  <CircularProgress size={24} color="inherit" />
                ) : (
                  "Create Account"
                )}
              </Button>
            </Box>

            <Divider sx={{ my: 3 }} />

            {/* Redirection Links */}
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 1.5,
              }}
            >
              <Typography variant="body2" color="text.secondary">
                Already have an account?{" "}
                <Link
                  href="/login"
                  underline="hover"
                  sx={{ color: "#ff4b2b", fontWeight: "bold" }}
                >
                  Sign In
                </Link>
              </Typography>

              <Link
                href="/"
                underline="hover"
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 0.5,
                  color: "text.secondary",
                  fontSize: "0.875rem",
                  "&:hover": { color: "#764ba2" },
                }}
              >
                <HomeIcon fontSize="small" /> Back to Store Home
              </Link>
            </Box>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}