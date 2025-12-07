import React, { useState, useEffect } from "react";
import SearchIcon from "@mui/icons-material/Search";
import OrderTable from "../components/OrderTable";
import axios from "axios";
import { redirect, useNavigate } from "react-router-dom";
import { MenuItem, Select, FormControl } from "@mui/material";
import dayjs from "dayjs";
// Replaced pro/demo imports with standard DatePicker components
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { Stack, Button, TextField } from "@mui/material"; // Added Stack and Button for layout
const OrderSection = () => {
  const sizeofScreen = 3000;
  const [query, setQuery] = useState("");
  const [orders, setOrders] = useState([]); // original orders
  const [filteredOrders, setFilteredOrders] = useState([]); // shown orders
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(false);
  const [updatingOrderId, setUpdatingOrderId] = useState(null);
  const [error, setError] = useState(false);
  const [isSmallScreen, setIsSmallScreen] = useState(
    window.innerWidth < sizeofScreen
  );
  const [sortOrder, setSortOrder] = useState(null); // "asc" or "desc"
  const navigate = useNavigate();
  const today = dayjs();
  const [startDateFilter, setStartDateFilter] = useState(
    dayjs().subtract(7, "day")
  );
  const [endDateFilter, setEndDateFilter] = useState(dayjs());
  useEffect(() => {
    document.title = "Order Section";
    fetchOrders();
    const handleResize = () => {
      setIsSmallScreen(window.innerWidth < sizeofScreen);
    };
    window.addEventListener("resize", handleResize);

    // cleanup
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const fetchOrders = () => {
    setLoading(true);
    setNotFound(false);
    setError(false);

    axios
      .get("http://localhost:3000/admin/orders", { withCredentials: true })
      .then((res) => {
        if (res.status === 401) {
          navigate("/admin/login");
          return;
        }
        if (res.status === 404) {
          setOrders([]);
          setFilteredOrders([]);
          setNotFound(true);
          return;
        }
        setOrders(res.data);
        setFilteredOrders(res.data);
      })
      .catch((err) => {
        setError(err.message || "Error fetching Orders.");
        console.error(err);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const handleDropdownChange = (e) => {
    const value = e.target.value;

    {
      FilterData(value);
    }
  };

  const handleDropdownChangeFilter = (e) => {
    const value = e.target.value;
    sortOrders(value);
  };

  const sortOrders = (orderType) => {
    let sorted = [...filteredOrders]; // work on current filtered data

    sorted.sort((a, b) => {
      const dateA = dayjs(a.order_date);
      const dateB = dayjs(b.order_date);

      if (!dateA.isValid() || !dateB.isValid()) return 0;

      return orderType === "asc" ? dateA - dateB : dateB - dateA;
    });

    setFilteredOrders(sorted);
    setSortOrder(orderType);
  };

  // ✅ Update status
  const updateStatus = (id, newStatus) => {
    setUpdatingOrderId(id);
    // alert("Order ID: " + id + " New Status:" + newStatus);
    axios
      .put(
        `http://localhost:3000/admin/order/updatestatus/${id}`,
        { newStatus },
        { withCredentials: true }
      )
      .then((res) => {
        if (res.status === 404) {
          alert("Order not found");
          return;
        }
        if (res.status === 200) {
          const updatedOrders = orders.map((order) => {
            if (order.id === id) {
              // alert("Order status updated to " + newStatus);
              return {
                ...order,
                status: newStatus,
              };
            }
            return order;
          });
          setOrders(updatedOrders);
          setFilteredOrders(updatedOrders);
          return;
        }
        if (res.status === 401) {
          redirect("/admin/login");
        }
      })
      .catch((err) => {
        console.error("Error updating order status:", err);
        alert("Error updating order status. Please try again.");
      })
      .finally(() => {
        setUpdatingOrderId(null);
      });
  };
  // ✅ Apply filter
  const FilterData = (value) => {
    setLoading(true);
    let filteredData = [...orders];

    if (value === "Today") {
      const today = new Date().toISOString().split("T")[0];
      filteredData = orders.filter((order) =>
        order.order_date.startsWith(today)
      );
    }

    if (value === "This Month") {
      const now = new Date();
      const currentMonth = now.getMonth();
      const currentYear = now.getFullYear();

      filteredData = orders.filter((order) => {
        const orderDate = new Date(order.order_date);
        return (
          orderDate.getMonth() === currentMonth &&
          orderDate.getFullYear() === currentYear
        );
      });
    }

    if (value === "Processing Order") {
      filteredData = orders.filter((order) => order.status === "Processing");
    }

    if (value === "no Filter") {
      filteredData = [...orders];
    }
    if (value === "DateRange") {
      if (!startDateFilter || !endDateFilter) {
        console.error("Please select both start and end dates.");
        setLoading(false);
        return;
      }

      const start = startDateFilter.startOf("day");
      const end = endDateFilter.endOf("day");

      filteredData = orders.filter((order) => {
        const orderDate = dayjs(order.order_date);
        if (!orderDate.isValid()) return false;
        return orderDate.isBetween(start, end, null, "[]");
      });
      if (filteredData.length === 0) {
        setNotFound(true);
      } else {
        setNotFound(false);
      }
    }

    setFilteredOrders(filteredData);
    setLoading(false);
  };

  const handleStartDateChange = (newValue) => {
    setStartDateFilter(newValue); // Ensure Start Date is never after End Date
    if (newValue && endDateFilter && newValue.isAfter(endDateFilter)) {
      setEndDateFilter(newValue);
    }
  }; // Helper function to handle End Date Change and enforce min/max constraints

  const handleEndDateChange = (newValue) => {
    setEndDateFilter(newValue); // Ensure End Date is never before Start Date
    if (newValue && startDateFilter && newValue.isBefore(startDateFilter)) {
      setStartDateFilter(newValue);
    }
  };
  const handleSearch = () => {
    const trimmedQuery = query.trim();
    if (!trimmedQuery) {
      setFilteredOrders(orders);
      setNotFound(false);
      return;
    }

    const lowerQuery = trimmedQuery.toLowerCase();

    const searchResults = orders.filter((order) => {
      // Match against id, reference_id, and customer_id
      const idMatch = order.id?.toString().toLowerCase().includes(lowerQuery);
      const refMatch = order.reference_id?.toLowerCase().includes(lowerQuery);
      const custMatch = order.customer_id
        ?.toString()
        .toLowerCase()
        .includes(lowerQuery);

      return idMatch || refMatch || custMatch;
    });

    setFilteredOrders(searchResults);
    setNotFound(searchResults.length === 0);
  };

  return (
    <div className="container">
      <div className="d-flex justify-content-center align-items-center w-100 mb-2 mt-1">
        <h2>Order Section</h2>
      </div>
      {/*  Search */}
      <div className="d-flex justify-content-center align-items-center w-100 manageBooks">
        <div className="search-box py-1 px-3 border rounded-pill">
          <input
            type="text"
            placeholder="Search by Reference ID, Customer ID, or Book"
            className="search-input"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              handleSearch();
            }}
            onClick={(e) => e.key === "Enter" && handleSearch()}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          />
          <button className="btn search-btn" onClick={handleSearch}>
            <SearchIcon />
          </button>
        </div>
      </div>

      {/* 🔘 Filter Buttons */}
      <div
        className={`d-flex m-1 justify-content-center align-items-center w-100 manageBooks flex-wrap ${
          isSmallScreen ? "gap-2" : "gap-1"
        }`}
      >
        <h6 className="me-2">Filter</h6>
        {isSmallScreen ? (
          // ✅ Dropdown for small screens
          <div style={{ display: "flex", gap: "15px" }}>
            <FormControl size="small" style={{ minWidth: 200 }}>
              <Select
                // style={{ maxWidth: "120px" }}
                displayEmpty
                defaultValue=""
                onChange={handleDropdownChange}
              >
                <MenuItem value="">Select Filter</MenuItem>
                <MenuItem value="Today">Today</MenuItem>
                <MenuItem value="This Month">This Month</MenuItem>
                <MenuItem value="Processing Order">Processing Order</MenuItem>
                <MenuItem value="no Filter">Reset</MenuItem>
              </Select>
            </FormControl>

            <FormControl size="small" style={{ minWidth: 200 }}>
              <Select
                // style={{ maxWidth: "120px" }}
                displayEmpty
                defaultValue="ASC - DESC"
                onChange={handleDropdownChangeFilter}
              >
                <MenuItem value="asc">Date ↑ Asc</MenuItem>
                <MenuItem value="desc">Date ↓ Desc</MenuItem>
              </Select>
            </FormControl>
          </div>
        ) : (
          // ✅ Buttons for large screens
          <>
            <button
              className="btn btn-outline-dark me-2"
              onClick={() => FilterData("Today")}
            >
              Today
            </button>
            <button
              className="btn btn-outline-dark me-2"
              onClick={() => FilterData("This Month")}
            >
              This Month
            </button>
            <button
              className="btn btn-outline-dark me-2"
              onClick={() => FilterData("Processing Order")}
            >
              Processing Order
            </button>
            <button
              className="btn btn-outline-dark me-2"
              onClick={() => FilterData("no Filter")}
            >
              Reset
            </button>
            <button
              className={`btn me-2 ${
                sortOrder === "asc" ? "btn-dark" : "btn-outline-dark"
              }`}
              onClick={() => sortOrders("asc")}
            >
              Date ↑ Asc
            </button>
            <button
              className={`btn me-2 ${
                sortOrder === "desc" ? "btn-dark" : "btn-outline-dark"
              }`}
              onClick={() => sortOrders("desc")}
            >
              Date ↓ Desc
            </button>
          </>
        )}

        <div>
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <Stack direction="row" spacing={1} alignItems="center">
              <DatePicker
                label="Start Date"
                value={startDateFilter}
                onChange={handleStartDateChange}
                maxDate={endDateFilter} // Max date is the current End Date
                slotProps={{
                  textField: { size: "small", style: { width: "150px" } },
                }}
              />
              <DatePicker
                label="End Date"
                value={endDateFilter}
                onChange={handleEndDateChange}
                minDate={startDateFilter} // Min date is the current Start Date
                maxDate={today} // Restrict end date to today
                slotProps={{
                  textField: { size: "small", style: { width: "150px" } },
                }}
              />
              <Button
                variant="contained"
                size="small"
                onClick={() => FilterData("DateRange")}
                style={{ height: "40px" }} // Align button height with pickers
              >
                Apply Date Filter
              </Button>
            </Stack>
          </LocalizationProvider>
        </div>
      </div>

      {/* 📋 Table */}
      <OrderTable
        updatingOrderId={updatingOrderId}
        updateStatus={updateStatus}
        orders={filteredOrders}
        notFound={notFound}
        loading={loading}
        error={error}
      />
    </div>
  );
};

export default OrderSection;
