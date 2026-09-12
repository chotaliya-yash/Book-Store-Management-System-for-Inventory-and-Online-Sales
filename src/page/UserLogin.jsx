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
} from "@mui/material";
import {
  Visibility,
  VisibilityOff,
  LockOutlined as LockIcon,
  MenuBook as BookIcon,
} from "@mui/icons-material";
import { Link } from "react-router-dom";

export default function UserLogin() {
  document.title = "User Login - Book Store Management System";

  const [form, setForm] = useState({ username: "", password: "" });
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
      const res = await fetch("http://localhost:8080/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || "Login failed");
      }

      const data = await res.json();

      if (data.token && data.role !== undefined) {
        localStorage.setItem("Role", String(data.role));

        if (data.role === "CUSTOMERS") {
          localStorage.setItem("userToken", data.token);
          setTimeout(() => {
            window.location.href = "/";
          }, 600);
        } else {
          localStorage.setItem("adminToken", data.token);
          if (data.role === "SUPERVISOR") {
            setTimeout(() => {
              window.location.href = "/admin/dashboard";
            }, 600);
          } else if (data.role === "MANAGER") {
            setTimeout(() => {
              window.location.href = "/admin/productslist";
            }, 600);
          } else if (data.role === "PACKAGEWORKERS") {
            setTimeout(() => {
              window.location.href = "/package";
            }, 600);
          } else if (data.role === "DELIVERYWORKERS") {
            setTimeout(() => {
              window.location.href = "/delivery";
            }, 600);
          }  else if (data.role === "ACCOUNTANT") {
            setTimeout(() => {
              window.location.href = "/expense";
            }, 600);
          }
        }
        setMessage({
          type: "success",
          text: "Login successful! Redirecting...",
        });
      }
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
              <BookIcon sx={{ fontSize: 30 }} />
            </Box>
            <Typography variant="h5" component="h1" fontWeight="700">
              Book Store Portal
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.9 }}>
              Sign in to manage your account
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
                label="Username"
                name="username"
                value={form.username}
                onChange={handleChange}
                required
                variant="outlined"
                sx={{
                  mb: 2,
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 2,
                  },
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
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 2,
                  },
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
                  "Sign In"
                )}
              </Button>

              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 1.5,
                  mt: 3,
                }}
              >
                <Link to="/register" style={{ textDecoration: "none" }}>
                  Don't have an account
                </Link>
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}
