import React from "react";
import AdminProfileCard from "../components/AdminProfileCard";
import { useState, useEffect } from "react";
import axios from "axios";
import EmployeeSection from "../components/EmployeeSection";
const AdminProfile = () => {
  const [profileInfo, setProfileInfo] = useState({
    name: "",
    email: "",
    role: "",
  });
  const [Loading, setLoading] = useState(false);
  useEffect(() => {
    document.title = `Profile - admin`;
    setLoading(true);
    axios
      .get(`http://localhost:3000/admin/profile`, { withCredentials: true })
      .then((response) => {
        if (response.status === 200) {
          setProfileInfo({
            id : response.data.user.admin_id,
            name: response.data.user.username,
            email: response.data.user.email,
            role: response.data.user.role,
          });
        }
        if (response.status === 401) {
          window.location.href = "/admin/login";
        }
      })
      .catch((error) => {
        console.error("Error fetching profile info:", error);
        alert("Error fetching profile info. Please try again.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  if (Loading) return <div>Loading...</div>;
  return (
    <div className="container">
      <AdminProfileCard profileInfo={profileInfo} />
      {profileInfo.role === "supervisor" && (
        <EmployeeSection />
      )}
    </div>
  );
};

export default AdminProfile;
