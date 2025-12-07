import React, { useState } from "react";
import BadgeOutlinedIcon from "@mui/icons-material/BadgeOutlined";
import axios from "axios";
import { Chip } from "@mui/material";
import AdminAdd from "./AdminAdd";
import EditEmployee from "./EditEmployee";
import DiscountIcon from '@mui/icons-material/Discount';
import { redirect } from "react-router-dom";
import CouponListAdmin from "./CouponListAdmin";
const EmployeeSection = () => {
  const [EmployeeDetails, setEmployeeDetails] = useState([]);
  const [error, setError] = useState();
  const [notFount, setNotFound] = useState();
  const [Loading, setLoading] = useState();
  const [Toggle, setToggle] = useState();
  const [employeeInfo, setEmployeeInfo] = useState(null);
  const [openEdit, setOpenEdit] = useState(false);
  const getEmployeeDetails = () => {
    setToggle("EmployeeDetails");
    setLoading(true);
    axios
      .get(`http://localhost:3000/admin/employee`, { withCredentials: true })
      .then((res) => {
        setEmployeeDetails(res.data);
      })
      .catch((err) => {
        if (err.status === 401) {
          redirect("/admin/login");
        }
        if (err.response) {
          if (err.response.status === 404) {
            setEmployeeDetails([]);
            setNotFound(err.response.data.message);
          } else {
            console.error("Server error:", err.response.data);
          }
        } else if (err.request) {
          // The request was made but no response was received
          setError(err.status);
          console.error("No response received:", err.request);
        } else {
          // Something happened in setting up the request that triggered an Error
          console.error("Request setup error:", err.message);
        }
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const getCoupon = () => {
    setToggle("Coupon");
  };
  const enrollEmployee = () => {
    setToggle("enrollEmployee");
  };

  const handleEditClick = (emp) => {
    setEmployeeInfo(emp);
    setToggle("editEmployee");
    setOpenEdit(true);
  };

  const handleClose = () => {
    setOpenEdit(false);
    setToggle("EmployeeDetails");
  };

  const handleUpdate = (updatedEmp) => {
    // 1. Update the state (employee list)
    setEmployeeDetails((prevEmployees) => {
      return prevEmployees.map((emp) => {
        if (emp.admin_id === updatedEmp.admin_id) {
          return updatedEmp;
        }
        return emp;
      });
    });
  };

  const handleDelete = (e) => {
    alert("delete" + e.admin_id);
  };
  return (
    <div className="mt-3">
      <button
        className={`btn me-3 ${
          Toggle == "EmployeeDetails"
            ? "btn-secondary"
            : "btn-outline-secondary"
        }`}
        onClick={getEmployeeDetails}
      >
        <BadgeOutlinedIcon className="me-2" /> Employee Details
      </button>
      <button
        className={`btn me-3 ${
          Toggle == "Coupon"
            ? "btn-secondary"
            : "btn-outline-secondary"
        }`}
        onClick={getCoupon}
      >
        <DiscountIcon className="me-2" /> Coupon Code
      </button>
      <button
        className={`btn ${
          Toggle == "enrollEmployee" ? "btn-secondary" : "btn-outline-secondary"
        }`}
        onClick={enrollEmployee}
      >
        <BadgeOutlinedIcon className="me-2" /> Enroll Employee
      </button>
      <div className="mt-4">
        {error && <div>{error}</div>}
        {notFount && <div>{notFount}</div>}
        {Loading && <div>Loading ...</div>}
        {EmployeeDetails && Toggle === "EmployeeDetails" && (
          <div className="container">
            <div className="row g-3">
              {EmployeeDetails.map((e, index) => (
                <div key={index} className="col-12 col-sm-6 col-md-4 col-lg-3">
                  <div
                    className="card shadow-sm p-3 h-100"
                    style={{ backgroundColor: "#F9FAFB", borderRadius: "10px" }}
                  >
                    <h5 className="fw-bold">{e.username}</h5>
                    <h6 className="text-muted">{e.email}</h6>
                    <Chip
                      label={e.role}
                      style={{
                        backgroundColor:
                          e.role === "supervisor" ? "#0077B6" : "#00A896",
                        color: "#fff",
                        fontWeight: "bold",
                      }}
                    />

                    <div className="mt-3 d-grid gap-2">
                      <button
                        className="btn btn-sm btn-outline-primary"
                        onClick={() => handleEditClick(e)}
                      >
                        ✏️ Edit
                      </button>
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleDelete(e)}
                      >
                        🗑️ Delete
                      </button>
                      {/* <button
                        className="btn btn-sm btn-outline-warning"
                        onClick={() => handleBlock(e)}
                      >
                        🚫 Block
                      </button> */}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        {Toggle === "enrollEmployee" && <AdminAdd />}
        {Toggle === "editEmployee" && (
          <EditEmployee
            open={openEdit}
            onClose={handleClose}
            employee={employeeInfo}
            onUpdate={handleUpdate}
          />
        )}
        {Toggle === "Coupon" && <CouponListAdmin />}
      </div>
    </div>
  );
};

export default EmployeeSection;
