import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Grid,
  Paper,
  Typography,
  Button,
  CircularProgress,
  Alert,
  Avatar,
  Chip,
  Card,
  CardContent,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  People,
  AttachMoney,
  ShoppingCart,
  Inventory,
  LocalShipping,
  Badge,
  Refresh,
  TrendingUp,
  AdminPanelSettings,
  CurrencyRupee
} from '@mui/icons-material';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('http://localhost:8080/api/dashboard' , {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('adminToken')}`
        }
      });
      if (response.status === 401 || response.status === 403) {
        // Clear stale tokens if necessary
        localStorage.removeItem("adminToken");
        localStorage.removeItem("Role");

        window.location.href = "/admin/login";
        return;
      }

      // 2. Handle Server Errors separately without logging the user out
      if (response.status === 500) {
        throw new Error("Server error occurred. Please try again later.");
      }
      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }
      const result = await response.json();
      setData(result);
    } catch (err) {
      setError(err.message || 'Failed to connect to backend server');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR', 
      maximumFractionDigits: 0
    }).format(amount || 0);
  };

  // Metric card configurations with custom gradient combinations
  const cardsConfig = [
    {
      title: 'Total Income',
      value: formatCurrency(data?.TotalIncome),
      icon: <CurrencyRupee sx={{ fontSize: 32 }} />,
      gradient: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)',
      badge: '+12.5%'
    },
    {
      title: 'Total Orders',
      value: data?.TotalOrder ?? 0,
      icon: <ShoppingCart sx={{ fontSize: 32 }} />,
      gradient: 'linear-gradient(135deg, #2193b0 0%, #6dd5ed 100%)',
      badge: '+5.4%'
    },
    {
      title: 'Total Products',
      value: data?.TotalProduct ?? 0,
      icon: <Inventory sx={{ fontSize: 32 }} />,
      gradient: 'linear-gradient(135deg, #FF8008 0%, #FFC837 100%)',
      badge: 'Active'
    },
    {
      title: 'Total Shipments',
      value: data?.TotalShipping ?? 0,
      icon: <LocalShipping sx={{ fontSize: 32 }} />,
      gradient: 'linear-gradient(135deg, #8E2DE2 0%, #4A00E0 100%)',
      badge: 'Pending'
    },
    {
      title: 'Total Users',
      value: data?.TotalUser ?? 0,
      icon: <People sx={{ fontSize: 32 }} />,
      gradient: 'linear-gradient(135deg, #ec008c 0%, #fc6767 100%)',
      badge: '+8%'
    },
    {
      title: 'Total Employees',
      value: data?.TotalEmployee ?? 0,
      icon: <Badge sx={{ fontSize: 32 }} />,
      gradient: 'linear-gradient(135deg, #f857a6 0%, #ff5858 100%)',
      badge: 'Staff'
    }
  ];

  if (loading) {
    return (
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)'
        }}
      >
        <CircularProgress size={60} thickness={4} sx={{ color: '#4A00E0' }} />
        <Typography variant="h6" sx={{ mt: 2, color: '#333', fontWeight: 600 }}>
          Fetching Dashboard Metrics...
        </Typography>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: '#f4f6f9',
        pb: 8
      }}
    >
      {/* Top Navigation / Header Bar */}
      <Paper
        elevation={0}
        sx={{
          background: 'linear-gradient(90deg, #1e3c72 0%, #2a5298 100%)',
          color: 'white',
          borderRadius: 0,
          py: 3,
          px: { xs: 2, md: 6 },
          mb: 4
        }}
      >
        <Container maxWidth="xl">
          <Box display="flex" justifyContent="space-between" alignItems="center">
            <Box display="flex" alignItems="center" gap={2}>
              <Avatar sx={{ bgcolor: '#ff5858', width: 48, height: 48 }}>
                <AdminPanelSettings />
              </Avatar>
              <Box>
                <Typography variant="h5" fontWeight="bold">
                  Admin Analytics Dashboard
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.8 }}>
                  Real-time business performance overview
                </Typography>
              </Box>
            </Box>

            <Tooltip title="Refresh Metrics">
              <IconButton
                onClick={fetchDashboardData}
                sx={{
                  bgcolor: 'rgba(255, 255, 255, 0.15)',
                  color: 'white',
                  '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.3)' }
                }}
              >
                <Refresh />
              </IconButton>
            </Tooltip>
          </Box>
        </Container>
      </Paper>

      {/* Main Container */}
      <Container maxWidth="xl">
        {/* Error Alert */}
        {error && (
          <Alert
            severity="error"
            action={
              <Button color="inherit" size="small" onClick={fetchDashboardData}>
                Retry
              </Button>
            }
            sx={{ mb: 4, borderRadius: 3 }}
          >
            {error}
          </Alert>
        )}

        {/* Dashboard Grid Cards */}
        <Grid container spacing={3}>
          {cardsConfig.map((card, index) => (
            <Grid item xs={12} sm={6} md={4} key={index}>
              <Card
                elevation={4}
                sx={{
                  borderRadius: 4,
                  background: card.gradient,
                  color: 'white',
                  transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-6px)',
                    boxShadow: '0 12px 24px rgba(0,0,0,0.2)'
                  }
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                    <Avatar
                      sx={{
                        bgcolor: 'rgba(255, 255, 255, 0.25)',
                        width: 56,
                        height: 56,
                        backdropFilter: 'blur(10px)'
                      }}
                    >
                      {card.icon}
                    </Avatar>
                    <Chip
                      label={card.badge}
                      size="small"
                      sx={{
                        bgcolor: 'rgba(255, 255, 255, 0.25)',
                        color: 'white',
                        fontWeight: 'bold',
                        backdropFilter: 'blur(5px)'
                      }}
                    />
                  </Box>

                  <Box sx={{ mt: 3 }}>
                    <Typography
                      variant="body2"
                      sx={{
                        textTransform: 'uppercase',
                        letterSpacing: 1.2,
                        opacity: 0.9,
                        fontWeight: 600
                      }}
                    >
                      {card.title}
                    </Typography>
                    <Typography variant="h3" fontWeight="bold" sx={{ mt: 0.5 }}>
                      {card.value}
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* Secondary Info Banner */}
        <Paper
          elevation={2}
          sx={{
            mt: 4,
            p: 3,
            borderRadius: 4,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'linear-gradient(135deg, #ffffff 0%, #f9fbfd 100%)',
            borderLeft: '6px solid #4A00E0'
          }}
        >
          <Box display="flex" alignItems="center" gap={2}>
            <TrendingUp sx={{ color: '#4A00E0', fontSize: 36 }} />
            <Box>
              <Typography variant="h6" fontWeight="bold" color="text.primary">
                System Status: Optimal
              </Typography>
              <Typography variant="body2" color="text.secondary">
                All metrics are synced with Spring Boot API on port 8080.
              </Typography>
            </Box>
          </Box>
          <Button
            variant="contained"
            onClick={fetchDashboardData}
            sx={{
              borderRadius: 3,
              background: 'linear-gradient(90deg, #4A00E0 0%, #8E2DE2 100%)',
              textTransform: 'none',
              px: 3,
              py: 1
            }}
          >
            Sync Data
          </Button>
        </Paper>
      </Container>
    </Box>
  );
}